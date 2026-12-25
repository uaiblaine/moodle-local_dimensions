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
use core_competency\competency_rule_all;
use core_external\external_api;
use local_dimensions\external\browse_structure;
use local_dimensions\external\get_structure_node;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * What core's three move services do, as the hub's workspace counts on it.
 *
 * Every move of the workspace is made of these calls and decided in the browser (js/esm/src/hubv2/moves.ts), so a core
 * release that changes one of the facts must fail here. The cases are fixtures/core_move_cases.json, which the Jest tests
 * run against their own copy of core (js/esm/tests/hubv2/fakecore.ts): the copy cannot drift from core.
 *
 * A case names the competencies by a letter, with `number` for the stored sort order, and lists its calls as
 * [service, competency, new parent or null, answer]. Where two siblings have one number a case tells the numbers and no
 * order, since no query of core or of the hub says which of the two comes first.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(browse_structure::class)]
#[CoversClass(get_structure_node::class)]
final class core_move_facts_test extends \advanced_testcase {
    /** @var string The service that gives a new parent. */
    private const string PARENT = 'core_competency_set_parent_competency';

    /** @var string The service that moves one place up. */
    private const string UP = 'core_competency_move_up_competency';

    /** @var string The service that moves one place down. */
    private const string DOWN = 'core_competency_move_down_competency';

    /** @var int The framework's id. */
    private int $frameworkid;

    /** @var array Competency ids by their letter in the case. */
    private array $ids = [];

    /**
     * The table both sides run.
     *
     * @return array
     */
    public static function case_provider(): array {
        $cases = json_decode((string) file_get_contents(__DIR__ . '/../fixtures/core_move_cases.json'), true);
        return array_map(static fn(array $case): array => [$case], array_column($cases, null, 'name'));
    }

    /**
     * Core leaves the numbers, the parents, the paths and the rules the case tells, and the hub's reads show them.
     *
     * @param array $case The case.
     * @return void
     */
    #[DataProvider('case_provider')]
    public function test_core_moves_as_the_table_says(array $case): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant($case['start']);
        $this->assertEquals($this->filled($case['start']), $this->stored(), 'the fixture itself');

        foreach ($case['calls'] as $index => [$service, $moved, $target, $expected]) {
            $response = $this->call($service, $moved, $target);
            $this->assertSame($expected, $response['error'] ? 'refused' : $response['data'], "answer of call $index");
        }

        $this->assertEquals($this->filled($case['end']), $this->stored());
        $this->assert_reads_agree($case['end']);
    }

    /**
     * Whoever may only see competencies is refused each of the three, and the same call of a manager changes the row.
     *
     * @return void
     */
    public function test_a_reader_is_refused_every_move(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant([
            'A' => ['number' => 0],
            'A1' => ['parent' => 'A', 'number' => 0],
            'B' => ['number' => 1],
            'C' => ['number' => 2],
        ]);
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

        foreach ([['up', 'B', null], ['down', 'B', null], ['parent', 'A1', 'C']] as [$service, $moved, $target]) {
            $before = $this->stored();
            $this->setUser($users['reader']);
            $this->assertTrue(has_capability('moodle/competency:competencyview', $context), 'the reader does see it');
            $response = $this->call($service, $moved, $target);
            $this->assertTrue($response['error'], "$service by a reader");
            $this->assertSame('nopermissions', $response['exception']->errorcode);
            $this->assertEquals($before, $this->stored(), "$service by a reader changes nothing");

            $this->setUser($users['manager']);
            $this->assertFalse($this->call($service, $moved, $target)['error'], "$service by a manager");
            $this->assertNotEquals($before, $this->stored(), "$service by a manager changes the row");
        }
    }

    /**
     * With competencies turned off core refuses each of the three.
     *
     * @return void
     */
    public function test_nothing_moves_with_competencies_turned_off(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant(['A' => ['number' => 0], 'B' => ['number' => 1], 'C' => ['number' => 2]]);
        $before = $this->stored();

        set_config('enabled', 0, 'core_competency');
        foreach ([['up', 'B', null], ['down', 'B', null], ['parent', 'B', 'C']] as [$service, $moved, $target]) {
            $this->assertTrue($this->call($service, $moved, $target)['error'], $service);
        }
        $this->assertEquals($before, $this->stored());

        set_config('enabled', 1, 'core_competency');
        $this->assertFalse($this->call('up', 'B', null)['error'], 'the same call, turned on');
        $this->assertNotEquals($before, $this->stored());
    }

    /**
     * No move leaves an event, so nothing on the site hears of one: the workspace reads the result itself.
     *
     * @return void
     */
    public function test_a_move_triggers_no_event(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant(['A' => ['number' => 0, 'rule' => true], 'B' => ['number' => 1], 'C' => ['number' => 2]]);
        $before = $this->stored();

        $sink = $this->redirectEvents();
        foreach ([['up', 'C', null], ['down', 'C', null], ['parent', 'C', 'A']] as [$service, $moved, $target]) {
            $this->assertTrue($this->call($service, $moved, $target)['data'], $service);
        }
        $this->assertNotEquals($before, $this->stored(), 'they did move');
        $this->assertSame([], $sink->get_events());

        // The sink does hear core's competency events.
        \core_competency\api::update_competency((object) ['id' => $this->ids['B'], 'shortname' => 'Renamed']);
        $this->assertCount(1, $sink->get_events());
    }

    /**
     * Create a case's competencies, with the numbers and the rules it gives.
     *
     * @param array $rows The competencies by letter, each after its parent.
     * @return void
     */
    private function plant(array $rows): void {
        global $DB;
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $this->frameworkid = (int) $generator->create_framework()->get('id');
        $this->ids = [];
        foreach ($rows as $letter => $row) {
            $this->ids[$letter] = (int) $generator->create_competency([
                'competencyframeworkid' => $this->frameworkid,
                'shortname' => $letter,
                'parentid' => isset($row['parent']) ? $this->ids[$row['parent']] : 0,
            ])->get('id');
        }
        foreach ($rows as $letter => $row) {
            $ruled = !empty($row['rule']);
            $DB->update_record(competency::TABLE, (object) [
                'id' => $this->ids[$letter],
                'sortorder' => $row['number'],
                'ruletype' => $ruled ? competency_rule_all::class : null,
                'ruleoutcome' => $ruled ? competency::OUTCOME_COMPLETE : competency::OUTCOME_NONE,
            ]);
        }
    }

    /**
     * Call one of the three services as the page does.
     *
     * @param string $service Which: 'parent', 'up' or 'down'.
     * @param string $moved The competency's letter.
     * @param string|null $target The new parent's letter, null for the top level; a letter no competency has is an id none has.
     * @return array The response, with `error`, and `data` or `exception`.
     */
    private function call(string $service, string $moved, ?string $target): array {
        $_POST['sesskey'] = sesskey();
        $id = $this->ids[$moved];
        $parentid = $target === null ? 0 : ($this->ids[$target] ?? max($this->ids) + 1000);
        return match ($service) {
            'parent' => external_api::call_external_function(self::PARENT, ['competencyid' => $id, 'parentid' => $parentid], true),
            'up' => external_api::call_external_function(self::UP, ['id' => $id], true),
            'down' => external_api::call_external_function(self::DOWN, ['id' => $id], true),
        };
    }

    /**
     * A case's rows with every member, and the path their parents make.
     *
     * @param array $rows The rows by letter.
     * @return array The rows, sorted by letter.
     */
    private function filled(array $rows): array {
        $filled = [];
        foreach ($rows as $letter => $row) {
            $path = '/';
            for ($above = $row['parent'] ?? null; $above !== null; $above = $rows[$above]['parent'] ?? null) {
                $path = '/' . $above . $path;
            }
            $filled[$letter] = [
                'parent' => $row['parent'] ?? null,
                'number' => $row['number'],
                'rule' => !empty($row['rule']),
                'path' => '/0' . $path,
            ];
        }
        ksort($filled);
        return $filled;
    }

    /**
     * What the database holds, in the same shape.
     *
     * @return array The rows, sorted by letter.
     */
    private function stored(): array {
        global $DB;
        $letters = array_flip($this->ids);
        $rows = [];
        foreach ($DB->get_records(competency::TABLE, ['competencyframeworkid' => $this->frameworkid]) as $record) {
            $rows[$letters[(int) $record->id]] = [
                'parent' => $record->parentid ? $letters[(int) $record->parentid] : null,
                'number' => (int) $record->sortorder,
                'rule' => $record->ruletype !== null || (int) $record->ruleoutcome !== competency::OUTCOME_NONE,
                'path' => preg_replace_callback(
                    '~\d+~',
                    static fn(array $found): string => $found[0] === '0' ? '0' : $letters[(int) $found[0]],
                    $record->path
                ),
            ];
        }
        ksort($rows);
        return $rows;
    }

    /**
     * The hub's two reads tell the same tree: the order and the total of each branch, and each path and rule.
     *
     * @param array $rows The rows by letter.
     * @return void
     */
    private function assert_reads_agree(array $rows): void {
        $rows = $this->filled($rows);
        $letters = array_flip($this->ids);
        foreach (array_merge([null], array_keys($rows)) as $parent) {
            $numbers = array_column(array_filter($rows, static fn(array $row): bool => $row['parent'] === $parent), 'number');
            sort($numbers);
            $page = browse_structure::execute($this->frameworkid, $parent === null ? 0 : $this->ids[$parent], 0, 100);
            $read = array_map(static fn(array $node): int => $rows[$letters[$node['id']]]['number'], $page['items']);
            $this->assertSame($numbers, $read, 'the branch of ' . ($parent ?? 'the top level'));
            $this->assertSame(count($numbers), $page['total']);
        }
        foreach ($rows as $letter => $row) {
            $answer = get_structure_node::execute($this->ids[$letter]);
            $above = array_map(static fn(int $id): string => $letters[$id], $answer['pathids']);
            $this->assertSame($row['path'], implode('/', array_merge(['/0'], $above, [''])), "the path of $letter");
            $this->assertSame($row['rule'], $answer['node']['ruletype'] !== null, "the rule of $letter");
        }
    }
}
