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

namespace local_dimensions\local;

use core_competency\competency;
use core_competency\plan;
use core_competency\template;
use local_dimensions\constants;
use local_dimensions\customfield\lp_handler;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * What the Learning plans tab tells of one template, judged and formatted in the template's own context.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(template_detail::class)]
final class template_detail_test extends \advanced_testcase {
    use plan_template_places;

    /**
     * What the service tells of a template.
     *
     * @param int $templateid The template.
     * @return array The answer.
     */
    private function told(int $templateid): array {
        return $this->answer('get_template', ['templateid' => $templateid]);
    }

    /**
     * Names, place, dates, colours and labels of a template.
     *
     * @return void
     */
    public function test_a_template_is_told_with_its_place_and_its_labels(): void {
        $now = time();
        $this->mock_clock_with_frozen($now);
        $parent = $this->category('Arts & Crafts');
        $category = $this->category('Clay', $parent);
        $duedate = $now + WEEKSECS;
        $id = $this->template('Potter & co', $category, [
            'idnumber' => 'P-1', 'bgcolor' => '#112233', 'duedate' => $duedate, 'description' => '<p>Makes <b>pots</b></p>',
        ]);
        lp_handler::create()->instance_form_save((object) [
            'id' => $id, 'customfield_' . constants::CFIELD_DISPLAYMODE => constants::DISPLAYMODE_PLAN,
        ]);

        $expected = [
            'id' => $id, 'shortname' => 'Potter & co', 'idnumber' => 'P-1',
            'visible' => true, 'duedate' => $duedate,
            'duedatelong' => userdate($duedate, get_string('strftimedate', 'langconfig')), 'past' => false,
            'contextid' => (int) $category->id, 'kind' => 'coursecat', 'categoryid' => (int) $category->instanceid,
            'contextname' => 'Clay', 'contextpath' => 'Arts & Crafts / Clay', 'canmanage' => true, 'canread' => true,
            'bgcolor' => '#112233', 'textcolor' => '', 'tag1' => '', 'tag2' => '', 'type' => '',
            'displaymode' => get_string('displaymode_plan', 'local_dimensions'),
        ];
        $told = $this->told($id)['template'];
        $this->assertSame($expected, array_intersect_key($told, $expected));
        $this->assertStringContainsString('<p>Makes <b>pots</b></p>', $told['description']);
        $this->mock_clock_with_frozen($duedate + 1);
        $this->assertTrue($this->told($id)['template']['past']);

        $site = $this->told($this->template('Site', $this->site))['template'];
        $this->assertSame(
            ['system', 0, '', '', 0, '', false],
            array_map(
                static fn(string $key) => $site[$key],
                ['kind', 'categoryid', 'contextname', 'contextpath', 'duedate', 'duedatelong', 'past']
            )
        );
    }

    /**
     * Names and the description go through the filters of the template's own context, not those of the page's.
     *
     * @return void
     */
    public function test_texts_are_formatted_in_the_templates_own_context(): void {
        $category = $this->category('Arts');
        filter_set_global_state('multilang', TEXTFILTER_OFF);
        filter_set_local_state('multilang', $category->id, TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        $text = '<span lang="en" class="multilang">Painter</span><span lang="xx" class="multilang">Pintor</span>';
        foreach (['filtered' => $category, 'as it is' => $this->site] as $how => $context) {
            $id = $this->template($text, $context, ['description' => $text]);
            $this->competency($text, [$id]);
            $told = $this->told($id);
            $read = [
                $told['template']['shortname'],
                strip_tags($told['template']['description']),
                $told['competencies'][0]['shortname'],
            ];
            $this->assertSame(array_fill(0, 3, $how === 'filtered' ? 'Painter' : 'PainterPintor'), $read, $how);
        }
    }

    /**
     * Plans are counted by status, those of a status core gives to no plan of a template together, and cohorts beside them.
     *
     * @return void
     */
    public function test_plans_are_told_by_status(): void {
        $id = $this->template('Painter', $this->site);
        $other = $this->template('Other', $this->site);
        $generator = $this->getDataGenerator();
        $plans = [
            [$id, plan::STATUS_ACTIVE], [$id, plan::STATUS_ACTIVE], [$id, plan::STATUS_ACTIVE], [$id, plan::STATUS_COMPLETE],
            [$id, plan::STATUS_COMPLETE], [$id, plan::STATUS_DRAFT], [$other, plan::STATUS_ACTIVE],
        ];
        foreach ($plans as [$templateid, $status]) {
            $generator->get_plugin_generator('local_dimensions')->create_template_plan([
                'templateid' => $templateid, 'userid' => $generator->create_user()->id, 'status' => $status,
            ]);
        }
        \core_competency\api::create_template_cohort($id, $generator->create_cohort()->id);
        $this->assertSame(['active' => 3, 'complete' => 2, 'other' => 1, 'cohorts' => 1], $this->told($id)['counts']);
    }

    /**
     * The competencies come in the template's order, each with its structure, where it stands in it and whether the viewer may edit
     * it there, which managing the template does not give.
     *
     * @return void
     */
    public function test_competencies_come_in_order_with_their_structures(): void {
        $category = $this->category('Arts');
        $id = $this->template('Painter', $category);
        $structures = [];
        foreach (['Here' => $category, 'There' => $this->site] as $name => $context) {
            $structures[$name] = (int) $this->competencies()->create_framework([
                'shortname' => $name, 'contextid' => $context->id, 'taxonomies' => 'behaviour,value',
            ])->get('id');
        }
        $root = $this->competency('Root', [], $structures['There']);
        $below = $this->competency('Below', [$id], $structures['There'], ['parentid' => $root, 'idnumber' => 'B-1']);
        $first = $this->competency('First', [$id], $structures['Here'], ['idnumber' => 'F-1']);

        $this->become([['competency:templatemanage', $category], ['competency:competencymanage', $category]]);
        $told = $this->told($id);
        $this->assertSame([
            ['id' => $below, 'shortname' => 'Below', 'idnumber' => 'B-1', 'frameworkid' => $structures['There'],
                'frameworkname' => 'There', 'path' => 'Root', 'taxonomy' => get_string('taxonomy_value', 'core_competency'),
                'bgcolor' => '', 'canedit' => false, 'parentid' => $root, 'structurehidden' => false, 'canputback' => true,
                'coursecount' => null, 'byrule' => false],
            ['id' => $first, 'shortname' => 'First', 'idnumber' => 'F-1', 'frameworkid' => $structures['Here'],
                'frameworkname' => 'Here', 'path' => '', 'taxonomy' => get_string('taxonomy_behaviour', 'core_competency'),
                'bgcolor' => '', 'canedit' => true, 'parentid' => 0, 'structurehidden' => false, 'canputback' => true,
                'coursecount' => null, 'byrule' => false],
        ], $told['competencies']);
        $this->assertTrue($told['template']['canmanage']);
    }

    /**
     * Rights are those of the template's own context: who manages a category's templates manages this one, and whoever only
     * manages them has not the right to read them that the export asks for.
     *
     * @return void
     */
    public function test_rights_are_those_of_its_own_context(): void {
        $parent = $this->category('Parent');
        $child = $this->category('Child', $parent);
        $above = $this->template('Above', $parent);
        $below = $this->template('Below', $child);
        $rights = function (int $id): array {
            $told = $this->told($id);
            return [$told['template']['canmanage'], $told['template']['canread'], $told['links']['cancohortpage']];
        };
        $this->become([['competency:templateview', $parent], ['competency:templatemanage', $child], ['cohort:view', $child]]);
        $this->assertSame([false, true, false], $rights($above));
        $this->assertSame([true, true, true], $rights($below));
        $this->become([['competency:templatemanage', $child]]);
        $this->assertSame([true, false, false], $rights($below));
        $links = ['canassignroles' => false, 'cancohortpage' => false, 'canuserpage' => false, 'canenrolpage' => false];
        $this->assertSame($links, $this->told($below)['links']);
        $this->setAdminUser();
        $this->assertSame(array_map(static fn(): bool => true, $links), $this->told($below)['links']);
    }

    /**
     * Each choice of how the plan behaves comes with the words of the form, and says whether it is the form's own default: one
     * nobody made, and one that was made and is that.
     *
     * @return void
     */
    public function test_behaviours_are_told_by_the_forms_own_words(): void {
        $string = static fn(string $key): string => get_string($key, 'local_dimensions');
        $id = $this->template('Painter', $this->site);
        $behaviours = fn(): array => array_column($this->told($id)['template']['behaviours'], null, 'label');
        $untouched = $behaviours();
        $this->assertSame(
            array_map($string, ['enrollmentfilter', 'singlecourseredirect', 'lockedcardmode', 'showlockeddate', 'showrelated',
                'showrelatedlink', 'subline_source']),
            array_keys($untouched)
        );
        $this->assertSame(array_fill(0, 7, true), array_column($untouched, 'isdefault'));
        $this->assertSame($string('enrollmentfilter_inherit'), $untouched[$string('enrollmentfilter')]['value']);

        $place = static fn(array $options, string $key): int => array_search($key, array_keys($options), true) + 1;
        lp_handler::create()->instance_form_save((object) [
            'id' => $id,
            'customfield_' . constants::CFIELD_ENROLLMENTFILTER =>
                $place(constants::enrollmentfilter_options(), constants::ENROLLMENTFILTER_ACTIVE),
            'customfield_' . constants::CFIELD_LOCKEDCARDMODE =>
                $place(constants::lockedcardmode_options(), constants::LOCKEDCARDMODE_INHERIT),
            'customfield_' . constants::CFIELD_SUBLINE_SOURCE =>
                $place(constants::subline_source_options(), constants::SUBLINE_NONE),
        ]);
        $chosen = $behaviours();
        $this->assertSame(
            [[$string('enrollmentfilter_active'), false], [$string('lockedcardmode_inherit'), true],
                [$string('subline_source_none'), false], [$string('showrelated_inherit'), true]],
            array_map(
                static fn(string $key): array => [$chosen[$string($key)]['value'], $chosen[$string($key)]['isdefault']],
                ['enrollmentfilter', 'lockedcardmode', 'subline_source', 'showrelated']
            )
        );
        $this->assertSame(array_keys($untouched), array_keys($chosen));
    }

    /**
     * A competency whose structure is hidden, or whose structure the viewer may not read, could not be added again once it left;
     * the rule that answers is the one the addition asks.
     *
     * @return void
     */
    public function test_what_could_not_be_put_back_is_told(): void {
        global $DB;
        $category = $this->category('Arts');
        $closed = $this->category('Closed');
        $id = $this->template('Painter', $category);
        $ids = [];
        $structures = ['open' => [$this->site, 1], 'hidden' => [$this->site, 0], 'unread' => [$closed, 1]];
        foreach ($structures as $name => [$context, $visible]) {
            $structure = ['contextid' => $context->id, 'visible' => $visible];
            $frameworkid = (int) $this->competencies()->create_framework($structure)->get('id');
            $ids[$name] = $this->competency($name, [$id], $frameworkid);
        }
        $user = $this->become([['competency:templatemanage', $category]]);
        $roleid = (int) $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $closed->id);
        role_assign($roleid, (int) $user->id, $closed->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);

        $told = array_column($this->told($id)['competencies'], null, 'shortname');
        $this->assertSame(['open' => true, 'hidden' => false, 'unread' => false], array_column($told, 'canputback', 'shortname'));
        $hidden = array_column($told, 'structurehidden', 'shortname');
        $this->assertSame(['open' => false, 'hidden' => true, 'unread' => false], $hidden);
        foreach ($ids as $name => $competencyid) {
            $asked = ['templateid' => $id, 'competencyids' => [$competencyid]];
            $this->answer('remove_template_competencies', $asked);
            $added = $this->answer('add_template_competencies', $asked)['results'][0]['status'] === 'added';
            $this->assertSame($told[$name]['canputback'], $added, "{$name}: what it told is what the addition does");
        }
        $this->setAdminUser();
        $DB->set_field('competency_framework', 'visible', 1);
        $this->answer('add_template_competencies', ['templateid' => $id, 'competencyids' => array_values($ids)]);
        $this->assertSame([true, true, true], array_column($this->told($id)['competencies'], 'canputback'), 'Control');
    }

    /**
     * That a structure is hidden is not told of one the viewer may not read, which they are told is hidden once they may.
     *
     * @return void
     */
    public function test_that_an_unread_structure_is_hidden_is_not_told(): void {
        $category = $this->category('Arts');
        $closed = $this->category('Closed');
        $id = $this->template('Painter', $category);
        $this->hold_hidden($id, ['read' => $this->site, 'unread' => $closed]);
        $this->become([['competency:templatemanage', $category]]);
        $this->assertSame(['read' => true, 'unread' => true], $this->hidden_told($id), 'Control: who reads both');

        $user = $this->become([['competency:templatemanage', $category]]);
        $roleid = (int) $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $closed->id);
        role_assign($roleid, (int) $user->id, $closed->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        $this->assertSame(['read' => true, 'unread' => false], $this->hidden_told($id));
    }

    /**
     * Nor is it told of one in a category withheld by local_unlistedcourses.
     *
     * @return void
     */
    public function test_that_a_withheld_structure_is_hidden_is_not_told(): void {
        $secret = $this->category('Secret');
        $id = $this->template('Painter', $this->site);
        $this->hold_hidden($id, ['read' => $this->site, 'withheld' => $secret]);
        $this->unlist($secret);
        $this->assertSame(['read' => true, 'withheld' => true], $this->hidden_told($id), 'Control: the administrator');
        $this->become_unrelated('competency:templatemanage');
        $this->assertSame(['read' => true, 'withheld' => false], $this->hidden_told($id));
    }

    /**
     * Give a template a competency of a hidden structure in each of some places.
     *
     * @param int $templateid The template.
     * @param array $places The competency's name => the structure's context.
     * @return void
     */
    private function hold_hidden(int $templateid, array $places): void {
        foreach ($places as $name => $context) {
            $structure = ['contextid' => $context->id, 'visible' => 0];
            $this->competency($name, [$templateid], (int) $this->competencies()->create_framework($structure)->get('id'));
        }
    }

    /**
     * Of each competency, whether its structure is told to be hidden. None of them can be put back.
     *
     * @param int $templateid The template.
     * @return array Name => whether it is.
     */
    private function hidden_told(int $templateid): array {
        $told = $this->told($templateid)['competencies'];
        $this->assertSame([false], array_values(array_unique(array_column($told, 'canputback'))));
        return array_column($told, 'structurehidden', 'shortname');
    }

    /**
     * A competency is completed by its rule when it has one whose outcome is to complete it, and by no other outcome.
     *
     * @return void
     */
    public function test_a_rule_that_completes_is_told(): void {
        $id = $this->template('Painter', $this->site);
        $outcomes = [
            'None' => null, 'Completes' => competency::OUTCOME_COMPLETE, 'Recommends' => competency::OUTCOME_RECOMMEND,
            'Evidence' => competency::OUTCOME_EVIDENCE, 'Nothing' => competency::OUTCOME_NONE,
        ];
        foreach ($outcomes as $name => $outcome) {
            $rule = $outcome === null ? [] : ['ruletype' => \core_competency\competency_rule_all::class, 'ruleoutcome' => $outcome];
            $this->competency($name, [$id], 0, $rule);
        }
        $this->assertSame(
            ['None' => false, 'Completes' => true, 'Recommends' => false, 'Evidence' => false, 'Nothing' => false],
            array_column($this->told($id)['competencies'], 'byrule', 'shortname')
        );
    }

    /**
     * Who the numbers of statements are counted for.
     *
     * @return array Data sets of [whether it is the administrator].
     */
    public static function counted_viewer_provider(): array {
        return ['the administrator' => [true], 'who manages the courses of the site by a role' => [false]];
    }

    /**
     * Twenty competencies of eight structures, each linked to two courses, take as many statements as two of two.
     *
     * @param bool $admin Whether the viewer is the administrator.
     * @return void
     */
    #[DataProvider('counted_viewer_provider')]
    public function test_the_number_of_statements_is_constant(bool $admin): void {
        global $DB;
        $courses = [$this->getDataGenerator()->create_course(), $this->getDataGenerator()->create_course()];
        $detail = function (int $structures, int $competencies) use ($DB, $courses, $admin): array {
            $this->setAdminUser();
            $id = $this->template('Painter', $this->category("Of {$competencies}"));
            $frameworks = [];
            for ($i = 0; $i < $structures; $i++) {
                $context = $this->category("Structure {$i} of {$competencies}");
                $frameworks[] = (int) $this->competencies()->create_framework(['contextid' => $context->id])->get('id');
            }
            for ($i = 0; $i < $competencies; $i++) {
                $frameworkid = $frameworks[$i % $structures];
                $parentid = $this->competency("P{$i}", [], $frameworkid);
                $competencyid = $this->competency("C{$i}", [$id], $frameworkid, ['parentid' => $parentid]);
                foreach ($courses as $course) {
                    $this->competencies()->create_course_competency(['courseid' => $course->id, 'competencyid' => $competencyid]);
                }
            }
            if (!$admin) {
                $this->become([
                    ['competency:templatemanage', $this->site], ['competency:coursecompetencymanage', $this->site],
                    ['course:view', $this->site], ['course:viewhiddencourses', $this->site],
                ]);
            }
            $ask = static function () use ($DB, $id): array {
                \context_helper::reset_caches();
                \cache::make('core', 'coursecatrecords')->purge();
                \cache::make('local_dimensions', 'template_metadata')->purge();
                \cache::make('local_dimensions', 'competency_metadata')->purge();
                $template = new template($id);
                $before = $DB->perf_get_reads();
                $told = template_detail::export($template);
                $reads = $DB->perf_get_reads() - $before;
                self::assertSame([2], array_values(array_unique(array_column($told['competencies'], 'coursecount'))), 'Premise');
                return [count($told['competencies']), $reads];
            };
            $ask();
            return $ask();
        };
        [$two, $few] = $detail(2, 2);
        $this->assertSame(2, $two);
        $this->assertSame([20, $few], $detail(8, 20));
    }

    /**
     * Reading a template makes none of the fields it looks for.
     *
     * @return void
     */
    public function test_reading_makes_no_field(): void {
        global $DB;
        $id = $this->template('Painter', $this->site);
        $DB->delete_records('customfield_field');
        lp_handler::create()->reset_configuration_cache();
        $this->assertSame('', $this->told($id)['template']['idnumber']);
        $this->assertSame(['Painter'], array_column($this->answer('list_templates', ['query' => 'pain'])['items'], 'shortname'));
        $this->assertSame(0, $DB->count_records('customfield_field'));
        $this->assertNull(helper::find_field_by_shortname(constants::CFIELD_TEMPLATE_IDNUMBER, helper::AREA_LP));
    }
}
