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

use core_competency\api;
use core_competency\competency;
use core_competency\competency_rule_all;
use core_competency\competency_rule_points;
use core_competency\user_competency;
use core_external\external_api;
use local_dimensions\external\get_structure_node;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * What core takes of a competency's rule and what a rule that is met does, as the hub's rule window counts on it.
 *
 * The window decides in the browser what may be sent (js/esm/src/hubv2/rulefacts.ts) and says what will follow from it, so a core
 * release that changes one of the facts must fail here. The points are fixtures/core_rule_cases.json, which the Jest tests run
 * against the window's own judgement: the two cannot drift apart.
 *
 * A case names the children by a letter with [points, required]. P is the competency with the rule, X one of another branch.
 * `core` says whether core takes it, `window` what the window says of each field, for the cases it can be given, and `leftout` the
 * children the list does not name, for the others.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(get_structure_node::class)]
final class core_rule_facts_test extends \advanced_testcase {
    /** @var array Competency ids by their letter in the case. */
    private array $ids = [];

    /**
     * The table both sides run.
     *
     * @return array
     */
    public static function case_provider(): array {
        $cases = json_decode((string) file_get_contents(__DIR__ . '/../fixtures/core_rule_cases.json'), true);
        return array_map(static fn(array $case): array => [$case], array_column($cases, null, 'name'));
    }

    /**
     * Core's service stores the configurations the table says it takes, as they were sent, and leaves the rule there was over the
     * others.
     *
     * @param array $case The case.
     * @return void
     */
    #[DataProvider('case_provider')]
    public function test_core_takes_what_the_table_says(array $case): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant();
        $this->assertFalse($this->store(competency_rule_all::class, competency::OUTCOME_EVIDENCE, null)['error']);
        $before = $this->stored();

        $config = $this->config($case['needed'], $case['children']);
        $response = $this->store(competency_rule_points::class, competency::OUTCOME_COMPLETE, $config);

        $this->assertSame(!$case['core'], $response['error']);
        $this->assertSame(
            $case['core'] ? [competency_rule_points::class, competency::OUTCOME_COMPLETE, $config] : $before,
            $this->stored()
        );
        // The hub's reading hands the configuration on as it is stored.
        $node = get_structure_node::execute($this->ids['P'])['node'];
        $this->assertSame($this->stored(), [$node['ruletype'], $node['ruleoutcome'], $node['ruleconfig']]);
    }

    /**
     * The other rule has no configuration, and neither has a competency without a rule: both are sent with none.
     *
     * @return void
     */
    public function test_a_rule_without_points_has_no_configuration(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant();
        $config = $this->config(5, ['A' => [3, 1], 'B' => [2, 0], 'C' => [0, 0]]);
        $rules = [[competency_rule_all::class, competency::OUTCOME_RECOMMEND], [null, competency::OUTCOME_NONE]];
        foreach ($rules as [$type, $does]) {
            $this->assertFalse($this->store(competency_rule_points::class, competency::OUTCOME_COMPLETE, $config)['error']);
            $this->assertTrue($this->store($type, $does, $config)['error'], 'with points of another rule');
            $this->assertSame([competency_rule_points::class, competency::OUTCOME_COMPLETE, $config], $this->stored());
            $this->assertFalse($this->store($type, $does, null)['error']);
            $this->assertSame([$type, $does, null], $this->stored());
        }
    }

    /**
     * Whoever may only see competencies stores no rule, and the same call of a manager does.
     *
     * @return void
     */
    public function test_a_reader_stores_no_rule(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant();
        $context = \core\context\system::instance();
        $users = [];
        foreach (['reader' => ['view'], 'manager' => ['view', 'manage']] as $name => $rights) {
            $roleid = $this->getDataGenerator()->create_role();
            foreach ($rights as $right) {
                assign_capability('moodle/competency:competency' . $right, CAP_ALLOW, $roleid, $context->id);
            }
            $users[$name] = $this->getDataGenerator()->create_user();
            role_assign($roleid, $users[$name]->id, $context->id);
        }

        $this->setUser($users['reader']);
        $this->assertTrue(get_structure_node::execute($this->ids['P'])['found'], 'the reader does see it');
        $response = $this->store(competency_rule_all::class, competency::OUTCOME_COMPLETE, null);
        $this->assertTrue($response['error']);
        $this->assertSame('nopermissions', $response['exception']->errorcode);
        $this->assertSame([null, competency::OUTCOME_NONE, null], $this->stored());

        $this->setUser($users['manager']);
        $this->assertFalse($this->store(competency_rule_all::class, competency::OUTCOME_COMPLETE, null)['error']);
        $this->assertSame([competency_rule_all::class, competency::OUTCOME_COMPLETE, null], $this->stored());
    }

    /**
     * A rule that is met with "Mark as complete" gives the scale's default value, proficient or not, and nothing to somebody who
     * is rated already. Saving the rule itself completes nobody.
     *
     * @return void
     */
    public function test_complete_gives_the_default_value_to_who_is_not_rated(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        foreach ([[2, 1], [1, 0]] as [$default, $proficient]) {
            $this->plant($default);
            $early = (int) $this->getDataGenerator()->create_user()->id;
            $fresh = (int) $this->getDataGenerator()->create_user()->id;
            $rated = (int) $this->getDataGenerator()->create_user()->id;
            foreach (['A', 'B', 'C'] as $child) {
                api::grade_competency($early, $this->ids[$child], 2);
            }
            api::grade_competency($rated, $this->ids['P'], 3);

            $this->assertFalse($this->store(competency_rule_all::class, competency::OUTCOME_COMPLETE, null)['error']);
            $this->assertNull($this->rating($early), 'saving it completes nobody');

            foreach ([$fresh, $rated] as $userid) {
                foreach (['A', 'B'] as $child) {
                    api::grade_competency($userid, $this->ids[$child], 2);
                }
            }
            $this->assertNull($this->rating($fresh), 'one child is still to be completed');
            foreach ([$fresh, $rated] as $userid) {
                api::grade_competency($userid, $this->ids['C'], 2);
            }
            $this->assertSame([$default, $proficient], $this->rating($fresh));
            $this->assertSame([3, 1], $this->rating($rated));
        }
    }

    /**
     * Core empties the rule of a competency that is given a child or loses one, so the one the window read is not there any more.
     *
     * @return void
     */
    public function test_a_child_that_comes_or_goes_empties_the_rule(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant();
        $changes = [
            'comes' => fn() => api::create_competency((object) [
                'shortname' => 'New', 'idnumber' => 'new', 'parentid' => $this->ids['P'],
                'competencyframeworkid' => (new competency($this->ids['P']))->get('competencyframeworkid'),
            ]),
            'goes' => fn() => api::delete_competency($this->ids['B']),
        ];
        foreach ($changes as $change => $make) {
            $this->assertFalse($this->store(competency_rule_all::class, competency::OUTCOME_COMPLETE, null)['error']);
            $this->assertNotFalse($make());
            $this->assertSame([null, competency::OUTCOME_NONE, null], $this->stored(), $change);
        }
    }

    /**
     * Create a competency with three children, and one beside it, over a scale of three values, the last two proficient.
     *
     * @param int $default The scale's default value.
     * @return void
     */
    private function plant(int $default = 2): void {
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $scaleid = (int) $this->getDataGenerator()->create_scale(['scale' => 'Not yet,Competent,Excellent'])->id;
        $marks = array_map(static fn(int $value): array => [
            'id' => $value, 'scaledefault' => (int) ($value === $default), 'proficient' => (int) ($value > 1),
        ], [1, 2, 3]);
        $frameworkid = (int) $generator->create_framework([
            'scaleid' => $scaleid,
            'scaleconfiguration' => json_encode([['scaleid' => (string) $scaleid], ...$marks]),
        ])->get('id');
        $this->ids = [];
        foreach (['P' => null, 'X' => null, 'A' => 'P', 'B' => 'P', 'C' => 'P'] as $letter => $parent) {
            $this->ids[$letter] = (int) $generator->create_competency([
                'competencyframeworkid' => $frameworkid,
                'shortname' => $letter,
                'parentid' => $parent === null ? 0 : $this->ids[$parent],
            ])->get('id');
        }
    }

    /**
     * A points configuration as the window writes it.
     *
     * @param mixed $needed The points needed.
     * @param array $children [points, required] by letter.
     * @return string The JSON.
     */
    private function config(mixed $needed, array $children): string {
        $listed = [];
        foreach ($children as $letter => [$points, $required]) {
            $listed[] = ['id' => $this->ids[$letter], 'points' => $points, 'required' => $required];
        }
        return json_encode(['base' => ['points' => $needed], 'competencies' => $listed]);
    }

    /**
     * Store the rule of P as the window does: the id and the three fields of a rule, through core's service.
     *
     * @param string|null $type The rule's class, null for none.
     * @param int $does What it does when it is met.
     * @param string|null $config Its configuration.
     * @return array The response, with `error`, and `data` or `exception`.
     */
    private function store(?string $type, int $does, ?string $config): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function('core_competency_update_competency', ['competency' => [
            'id' => $this->ids['P'], 'ruletype' => $type, 'ruleoutcome' => $does, 'ruleconfig' => $config,
        ]], true);
    }

    /**
     * The rule the database holds for P.
     *
     * @return array Its class, what it does and its configuration.
     */
    private function stored(): array {
        global $DB;
        $record = $DB->get_record(competency::TABLE, ['id' => $this->ids['P']], '*', MUST_EXIST);
        return [$record->ruletype, (int) $record->ruleoutcome, $record->ruleconfig];
    }

    /**
     * Somebody's rating in P.
     *
     * @param int $userid The person.
     * @return array|null The value and whether it is proficient, null for no rating.
     */
    private function rating(int $userid): ?array {
        $record = user_competency::get_record(['userid' => $userid, 'competencyid' => $this->ids['P']]);
        return $record && $record->get('grade') !== null
            ? [(int) $record->get('grade'), (int) $record->get('proficiency')] : null;
    }
}
