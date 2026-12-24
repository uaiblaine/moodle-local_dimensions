<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Tests for whose ratings and which competencies the Rules tab's web service answers for.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_rule_all;
use core_competency\plan;
use core_external\external_api;

/**
 * The rule data answers only a viewer who may read the plan owner's ratings, and only for a competency the plan reaches.
 *
 * The covers tag stays in this docblock because moodle-cs for Moodle 4.5 cannot see PHPUnit
 * attributes.
 *
 * @covers \local_dimensions\external\get_competency_rule_data
 */
final class competency_rule_data_scope_test extends \advanced_testcase {
    /** @var string Web service under test. */
    private const WSNAME = 'local_dimensions_get_competency_rule_data';

    /** @var string A name whose plain and escaped spellings differ; a competency name cannot hold other tags. */
    private const PLAINNAME = 'R&D < Ops';

    /** @var string PLAINNAME wrapped in a tag, for a scale item, which nothing cleans on the way in. */
    private const TAGGEDNAME = '<b>R&D</b> < Ops';

    /** @var string A multilang competency name, which only format_string() resolves. */
    private const MULTILANGNAME = '<span lang="en" class="multilang">Alpha</span><span lang="pt_br" class="multilang">Alfa</span>';

    /**
     * The plan owner reads the rule and the rated children, their names formatted in the plain spelling.
     *
     * The accordion escapes each value once as it builds the HTML, so an escaped name here would
     * show its entities to the learner, and an unformatted one its markup.
     *
     * @return void
     */
    public function test_plan_owner_gets_the_ratings(): void {
        $this->resetAfterTest();
        filter_set_global_state('multilang', TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        $fixture = $this->build_fixture(plan::STATUS_ACTIVE);
        $this->setUser($fixture['ownerid']);

        $response = $this->call($fixture['inplan'], $fixture['planid']);

        $this->assertFalse($response['error'], json_encode($response));
        $data = json_decode($response['data'], true);
        $this->assertTrue($data['hasrule']);
        $this->assertSame(2, $data['childcount']);
        $children = array_column($data['children'], null, 'id');
        $rated = $children[$fixture['ratedchild']];
        $this->assertSame(self::PLAINNAME, $rated['shortname']);
        $this->assertSame(self::PLAINNAME, $rated['gradename']);
        $this->assertTrue($rated['hasgrade']);
        $this->assertTrue($rated['isproficient']);
        $this->assertSame('Alpha', $children[$fixture['unratedchild']]['shortname']);
        $this->assertFalse($children[$fixture['unratedchild']]['hasgrade']);
        $this->assertStringNotContainsString('&amp;', $response['data']);
        $this->assertStringNotContainsString('&lt;', $response['data']);
    }

    /**
     * A viewer holding only planviewdraft reads a draft plan, but not its owner's ratings.
     *
     * The control grants the rating capability to the same role and the same call succeeds, so the
     * refusal is the ratings check and nothing else.
     *
     * @return void
     */
    public function test_draft_reader_without_rating_access_is_refused(): void {
        $this->resetAfterTest();
        $fixture = $this->build_fixture(plan::STATUS_DRAFT);
        $viewer = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        $syscontextid = \context_system::instance()->id;
        assign_capability('moodle/competency:planviewdraft', CAP_ALLOW, $roleid, $syscontextid);
        role_assign($roleid, (int) $viewer->id, $syscontextid);
        $this->setUser($viewer);
        // The precondition: core lets this viewer read the draft plan.
        $this->assertSame($fixture['planid'], (int) api::read_plan($fixture['planid'])->get('id'));

        $response = $this->call($fixture['inplan'], $fixture['planid']);

        $this->assertTrue($response['error']);
        $this->assertSame('nopermissions', $response['exception']->errorcode);
        $this->assertSame(
            get_string('nopermissions', 'error', get_capability_string('moodle/competency:usercompetencyview')),
            $response['exception']->message
        );
        $this->assertArrayNotHasKey('data', $response);

        assign_capability('moodle/competency:usercompetencyview', CAP_ALLOW, $roleid, $syscontextid);

        $response = $this->call($fixture['inplan'], $fixture['planid']);
        $this->assertFalse($response['error'], json_encode($response));
        $this->assertSame(2, json_decode($response['data'], true)['childcount']);
    }

    /**
     * A competency the plan does not reach is refused, exactly like a missing one.
     *
     * @return void
     */
    public function test_competency_outside_the_scope_is_refused(): void {
        global $DB;

        $this->resetAfterTest();
        $fixture = $this->build_fixture(plan::STATUS_ACTIVE);
        $this->setUser($fixture['ownerid']);
        // The control: the owner is answered for the plan's own competency.
        $this->assertFalse($this->call($fixture['inplan'], $fixture['planid'])['error']);
        $missingid = (int) $DB->get_field_sql('SELECT MAX(id) FROM {competency}') + 1000;

        foreach ([$fixture['unrelated'], $missingid] as $competencyid) {
            $response = $this->call($competencyid, $fixture['planid']);
            $this->assertTrue($response['error'], 'Competency id ' . $competencyid);
            $this->assertSame('competency_id_missing', $response['exception']->errorcode, 'Competency id ' . $competencyid);
            $this->assertArrayNotHasKey('data', $response);
        }
    }

    /**
     * A related competency the accordion links to is answered while the link is on, and refused once it is off.
     *
     * @return void
     */
    public function test_related_competency_in_scope_is_accepted(): void {
        $this->resetAfterTest();
        $fixture = $this->build_fixture(plan::STATUS_ACTIVE);
        $this->setUser($fixture['ownerid']);

        $response = $this->call($fixture['related'], $fixture['planid']);
        $this->assertFalse($response['error'], json_encode($response));
        $data = json_decode($response['data'], true);
        $this->assertTrue($data['hasrule']);
        $this->assertSame(1, $data['childcount']);

        set_config('showrelatedlink', 0, 'local_dimensions');

        $response = $this->call($fixture['related'], $fixture['planid']);
        $this->assertTrue($response['error']);
        $this->assertSame('competency_id_missing', $response['exception']->errorcode);
    }

    /**
     * A completed plan answers from the ratings archived at completion, never from a live rating
     * given since, and an archived child without a grade stays unrated.
     *
     * Both children are on the plan when it completes, so core archives both: the rated one with its
     * grade and the unrated one without. Both live ratings then change. A third child joins the rule
     * afterwards; the plan never held it, so no archive exists for it and its live rating is the only
     * one there is.
     *
     * @return void
     */
    public function test_a_completed_plan_reads_the_archived_ratings(): void {
        global $DB;

        $this->resetAfterTest();
        $fixture = $this->build_fixture(plan::STATUS_ACTIVE);
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        foreach ([$fixture['ratedchild'], $fixture['unratedchild']] as $childid) {
            $ccg->create_plan_competency(['planid' => $fixture['planid'], 'competencyid' => $childid]);
        }
        $this->setAdminUser();
        api::complete_plan($fixture['planid']);
        $frameworkid = (int) competency::get_record(['id' => $fixture['inplan']])->get('competencyframeworkid');
        $outsidechild = (int) $ccg->create_competency([
            'competencyframeworkid' => $frameworkid,
            'parentid' => $fixture['inplan'],
        ])->get('id');
        $ccg->create_user_competency([
            'userid' => $fixture['ownerid'],
            'competencyid' => $outsidechild,
            'grade' => 1,
            'proficiency' => 1,
        ]);
        // The live ratings move on after completion.
        $DB->set_field(
            'competency_usercomp',
            'grade',
            2,
            ['userid' => $fixture['ownerid'], 'competencyid' => $fixture['ratedchild']]
        );
        $DB->set_field(
            'competency_usercomp',
            'proficiency',
            0,
            ['userid' => $fixture['ownerid'], 'competencyid' => $fixture['ratedchild']]
        );
        $ccg->create_user_competency([
            'userid' => $fixture['ownerid'],
            'competencyid' => $fixture['unratedchild'],
            'grade' => 2,
            'proficiency' => 1,
        ]);
        // The precondition: core archived the unrated child without a grade.
        $archived = $DB->get_record('competency_usercompplan', [
            'userid' => $fixture['ownerid'],
            'competencyid' => $fixture['unratedchild'],
            'planid' => $fixture['planid'],
        ], '*', MUST_EXIST);
        $this->assertNull($archived->grade);
        $this->setUser($fixture['ownerid']);

        $response = $this->call($fixture['inplan'], $fixture['planid']);

        $this->assertFalse($response['error'], json_encode($response));
        $children = array_column(json_decode($response['data'], true)['children'], null, 'id');
        $this->assertCount(3, $children);
        $this->assertTrue($children[$fixture['ratedchild']]['hasgrade']);
        $this->assertSame(self::PLAINNAME, $children[$fixture['ratedchild']]['gradename']);
        $this->assertTrue($children[$fixture['ratedchild']]['isproficient']);
        $this->assertFalse($children[$fixture['unratedchild']]['hasgrade']);
        $this->assertFalse($children[$fixture['unratedchild']]['isproficient']);
        $this->assertTrue($children[$outsidechild]['hasgrade']);
        $this->assertTrue($children[$outsidechild]['isproficient']);
    }

    /**
     * A plan that is not complete reads live ratings, whatever row sits in the archive table.
     *
     * The archive row is written by hand: core writes one only on completion and removes it on
     * reopening, so an active plan meets one only if something else left it behind.
     *
     * @return void
     */
    public function test_an_active_plan_ignores_an_archived_rating(): void {
        global $DB;

        $this->resetAfterTest();
        $fixture = $this->build_fixture(plan::STATUS_ACTIVE);
        $DB->insert_record('competency_usercompplan', (object) [
            'userid' => $fixture['ownerid'],
            'competencyid' => $fixture['unratedchild'],
            'planid' => $fixture['planid'],
            'grade' => 1,
            'proficiency' => 1,
            'sortorder' => 0,
            'timecreated' => time(),
            'timemodified' => time(),
            'usermodified' => $fixture['ownerid'],
        ]);
        $this->setUser($fixture['ownerid']);

        $response = $this->call($fixture['inplan'], $fixture['planid']);

        $this->assertFalse($response['error'], json_encode($response));
        $children = array_column(json_decode($response['data'], true)['children'], null, 'id');
        $this->assertFalse($children[$fixture['unratedchild']]['hasgrade']);
        // The control: the live rating is read.
        $this->assertTrue($children[$fixture['ratedchild']]['hasgrade']);
    }

    /**
     * A stored rule configuration that is a JSON scalar or malformed decodes to no configuration.
     *
     * The control decodes a real points configuration, so the guard does not read every value as none.
     *
     * @return void
     */
    public function test_scalar_or_malformed_rule_config_decodes_to_null(): void {
        $decode = new \ReflectionMethod(get_competency_rule_data::class, 'decode_rule_config');

        foreach (['5', '1.5', 'true', '"points"', 'null', '{"base":', 'not json'] as $raw) {
            $this->assertNull($decode->invoke(null, $raw), 'Rule config ' . $raw);
        }

        $config = $decode->invoke(null, '{"base":{"points":2},"competencies":[]}');
        $this->assertSame(['base' => ['points' => 2], 'competencies' => []], $config);
    }

    /**
     * A competency whose stored rule configuration is a JSON scalar is still answered.
     *
     * The control is the same call over the generator's configuration, before the scalar is stored.
     *
     * @return void
     */
    public function test_scalar_rule_config_is_answered(): void {
        global $DB;

        $this->resetAfterTest();
        $fixture = $this->build_fixture(plan::STATUS_ACTIVE);
        $this->setUser($fixture['ownerid']);
        $this->assertFalse($this->call($fixture['inplan'], $fixture['planid'])['error']);
        $DB->set_field('competency', 'ruleconfig', '5', ['id' => $fixture['inplan']]);

        $response = $this->call($fixture['inplan'], $fixture['planid']);

        $this->assertFalse($response['error'], json_encode($response));
        $data = json_decode($response['data'], true);
        $this->assertTrue($data['hasrule']);
        $this->assertSame(2, $data['childcount']);
    }

    /**
     * A learner's plan over one competency whose rule counts two children, one of them rated.
     *
     * The scale's first item is TAGGEDNAME, the rated child is named PLAINNAME and the other child
     * MULTILANGNAME. A related competency and an unrelated one each carry a rule of their own, so a
     * refusal is never an empty rule. Both related-competency switches are on at the site.
     *
     * @param int $status The plan status.
     * @return array Keys: ownerid, planid, inplan, ratedchild, unratedchild, related, unrelated.
     */
    private function build_fixture(int $status): array {
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $scale = $dg->create_scale(['scale' => self::TAGGEDNAME . ',Proficient']);
        $frameworkid = (int) $ccg->create_framework(['scaleid' => $scale->id])->get('id');
        $rule = [
            'competencyframeworkid' => $frameworkid,
            'ruletype' => competency_rule_all::class,
            'ruleoutcome' => competency::OUTCOME_EVIDENCE,
        ];
        $inplan = (int) $ccg->create_competency($rule)->get('id');
        $ratedchild = (int) $ccg->create_competency([
            'competencyframeworkid' => $frameworkid,
            'parentid' => $inplan,
            'shortname' => self::PLAINNAME,
        ])->get('id');
        $unratedchild = (int) $ccg->create_competency([
            'competencyframeworkid' => $frameworkid,
            'parentid' => $inplan,
            'shortname' => self::MULTILANGNAME,
        ])->get('id');
        $related = (int) $ccg->create_competency($rule)->get('id');
        $ccg->create_competency(['competencyframeworkid' => $frameworkid, 'parentid' => $related]);
        $ccg->create_related_competency(['competencyid' => $inplan, 'relatedcompetencyid' => $related]);
        $unrelated = (int) $ccg->create_competency($rule)->get('id');
        $ccg->create_competency(['competencyframeworkid' => $frameworkid, 'parentid' => $unrelated]);

        $owner = $dg->create_user();
        $planid = (int) $ccg->create_plan(['userid' => $owner->id, 'status' => $status])->get('id');
        $ccg->create_plan_competency(['planid' => $planid, 'competencyid' => $inplan]);
        $ccg->create_user_competency([
            'userid' => $owner->id,
            'competencyid' => $ratedchild,
            'grade' => 1,
            'proficiency' => 1,
        ]);
        set_config('showrelated', 1, 'local_dimensions');
        set_config('showrelatedlink', 1, 'local_dimensions');

        return [
            'ownerid' => (int) $owner->id,
            'planid' => $planid,
            'inplan' => $inplan,
            'ratedchild' => $ratedchild,
            'unratedchild' => $unratedchild,
            'related' => $related,
            'unrelated' => $unrelated,
        ];
    }

    /**
     * Call the web service as the current user.
     *
     * @param int $competencyid The competency id.
     * @param int $planid The plan id.
     * @return array The call_external_function() response.
     */
    private function call(int $competencyid, int $planid): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function(self::WSNAME, [
            'competencyid' => $competencyid,
            'planid' => $planid,
        ]);
    }

    /**
     * The children of an "all children" rule come in the structure's own order.
     *
     * @return void
     */
    public function test_the_children_come_in_the_structures_order(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $f = $this->build_fixture(plan::STATUS_ACTIVE);
        $this->setUser($f['ownerid']);
        $order = function () use ($f): array {
            $response = $this->call($f['inplan'], $f['planid']);
            $this->assertFalse($response['error'], json_encode($response));
            return array_column(json_decode($response['data'], true)['children'], 'id');
        };
        foreach ([[$f['ratedchild'], $f['unratedchild']], [$f['unratedchild'], $f['ratedchild']]] as $expected) {
            // Written last to first, so a database that answers in the order of its writes is caught.
            foreach (array_reverse($expected, true) as $position => $id) {
                $DB->set_field('competency', 'sortorder', $position, ['id' => $id]);
            }
            $this->assertEquals($expected, $order());
        }
    }
}
