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
use core_competency\related_competency;
use core_external\external_api;
use local_dimensions\external\list_related_competencies;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * What core's two services that relate competencies do, as the hub's workspace counts on it.
 *
 * The workspace writes a relation between two readings of the list, in one request, and tells what became of it from the two
 * (js/esm/src/hubv2/relations.ts), since core answers a new pair and one that was there alike. A core release that changes one of
 * these facts must fail here. The cases are fixtures/core_relation_cases.json, which the Jest tests run against their own copy of
 * core (js/esm/tests/hubv2/fakecore.ts): the copy cannot drift from core.
 *
 * A case names the competencies by a letter and lists its calls as [what, first, second or null, answer]; an answer in words is a
 * refusal: "gone" for one that is not there, "invalid" for what core's validation refuses.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(list_related_competencies::class)]
final class core_relation_facts_test extends \advanced_testcase {
    /** @var array The service of each call. */
    private const array SERVICES = [
        'add' => 'core_competency_add_related_competency',
        'remove' => 'core_competency_remove_related_competency',
        'move' => 'core_competency_set_parent_competency',
        'list' => 'local_dimensions_list_related_competencies',
    ];

    /** @var array The error code of each refusal, with debugging on. */
    private const array REFUSALS = ['gone' => 'invalidrecord', 'invalid' => 'invalidpersistenterror'];

    /** @var array Competency ids by their letter in the case. */
    private array $ids = [];

    /**
     * Drop the sesskey the calls plant in $_POST, which resetAfterTest() does not restore.
     *
     * @return void
     */
    #[\Override]
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        parent::tearDown();
    }

    /**
     * The table both sides run.
     *
     * @return array
     */
    public static function case_provider(): array {
        $cases = json_decode((string) file_get_contents(__DIR__ . '/../fixtures/core_relation_cases.json'), true);
        return array_map(static fn(array $case): array => [$case], array_column($cases, null, 'name'));
    }

    /**
     * Core answers each call as the case tells, and leaves the rows it tells.
     *
     * @param array $case The case.
     * @return void
     */
    #[DataProvider('case_provider')]
    public function test_core_relates_as_the_table_says(array $case): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant($case['competencies'], $case['relations']);
        $this->assertSame($case['relations'], $this->stored(), 'the fixture itself');

        foreach ($case['calls'] as $index => [$what, $first, $second, $expected]) {
            $response = $this->call($what, $first, $second);
            // Core reads one of two rows with a word for the developer; the page never hears it.
            $this->resetDebugging();
            if (is_string($expected)) {
                $this->assertTrue($response['error'], "call $index is refused");
                $this->assertSame(self::REFUSALS[$expected], $response['exception']->errorcode, "refusal of call $index");
                continue;
            }
            $this->assertFalse($response['error'], "call $index: " . json_encode($response['exception'] ?? null));
            $this->assertSame($expected, $what === 'list' ? $this->listed($response) : $response['data'], "answer of call $index");
        }

        $this->assertSame($case['end'], $this->stored());
    }

    /**
     * Whoever may only see competencies is refused both, and the same call of a manager changes the row.
     *
     * @return void
     */
    public function test_a_reader_is_refused_both(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant(['A' => [], 'B' => [], 'C' => []], [['A', 'B']]);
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

        foreach ([['add', 'A', 'C'], ['remove', 'A', 'B']] as [$what, $first, $second]) {
            $before = $this->stored();
            $this->setUser($users['reader']);
            $this->assertTrue(has_capability('moodle/competency:competencyview', $context), 'the reader does see them');
            $this->assertFalse($this->call('list', $first)['error'], 'and may read what they are related to');
            $response = $this->call($what, $first, $second);
            $this->assertTrue($response['error'], "$what by a reader");
            $this->assertSame('nopermissions', $response['exception']->errorcode);
            $this->assertSame($before, $this->stored(), "$what by a reader changes nothing");

            $this->setUser($users['manager']);
            $response = $this->call($what, $first, $second);
            $this->assertFalse($response['error'], "$what by a manager");
            $this->assertTrue($response['data']);
            $this->assertNotSame($before, $this->stored(), "$what by a manager changes the rows");
        }
    }

    /**
     * The right is asked in the structure's own context: who manages one category is refused what belongs to another.
     *
     * @return void
     */
    public function test_a_manager_of_another_category_is_refused_both(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $own = \core\context\coursecat::instance($this->getDataGenerator()->create_category()->id);
        $other = \core\context\coursecat::instance($this->getDataGenerator()->create_category()->id);
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, \core\context\system::instance()->id);
        $user = $this->getDataGenerator()->create_user();
        role_assign($roleid, $user->id, $own->id);

        foreach (['other' => $other, 'own' => $own] as $whose => $context) {
            $this->setAdminUser();
            $this->plant(['A' => [], 'B' => [], 'C' => []], [['A', 'B']], $context->id);
            $this->setUser($user);
            foreach ([['add', 'A', 'C'], ['remove', 'A', 'B']] as [$what, $first, $second]) {
                $before = $this->stored();
                $response = $this->call($what, $first, $second);
                $this->assertSame($whose === 'other', $response['error'], "$what in the $whose category");
                if ($whose === 'other') {
                    $this->assertSame('nopermissions', $response['exception']->errorcode);
                    $this->assertSame($before, $this->stored());
                } else {
                    $this->assertNotSame($before, $this->stored());
                }
            }
        }
    }

    /**
     * With competencies turned off core refuses both.
     *
     * @return void
     */
    public function test_nothing_is_related_with_competencies_turned_off(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant(['A' => [], 'B' => [], 'C' => []], [['A', 'B']]);
        $before = $this->stored();

        set_config('enabled', 0, 'core_competency');
        foreach ([['add', 'A', 'C'], ['remove', 'A', 'B']] as [$what, $first, $second]) {
            $this->assertTrue($this->call($what, $first, $second)['error'], $what);
        }
        $this->assertSame($before, $this->stored());

        set_config('enabled', 1, 'core_competency');
        $this->assertFalse($this->call('remove', 'A', 'B')['error'], 'the same call, turned on');
        $this->assertSame([], $this->stored());
    }

    /**
     * An Undo of a removal makes a row of its own: nothing of the old one comes back, and nothing of the hub may count on its id.
     *
     * @return void
     */
    public function test_what_is_related_again_is_another_row(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant(['A' => [], 'B' => []], [['A', 'B']]);
        $before = $DB->get_field(related_competency::TABLE, 'id', [], MUST_EXIST);

        $this->assertTrue($this->call('remove', 'A', 'B')['data']);
        $this->assertTrue($this->call('add', 'B', 'A')['data']);
        $this->assertSame([['A', 'B']], $this->stored());
        $this->assertNotEquals($before, $DB->get_field(related_competency::TABLE, 'id', [], MUST_EXIST));
    }

    /**
     * No event tells of a relation made or undone: the workspace reads the result itself.
     *
     * @return void
     */
    public function test_a_relation_triggers_no_event(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant(['A' => [], 'B' => []], []);

        $sink = $this->redirectEvents();
        $this->assertTrue($this->call('add', 'A', 'B')['data']);
        $this->assertSame([['A', 'B']], $this->stored(), 'it was made');
        $this->assertTrue($this->call('remove', 'A', 'B')['data']);
        $this->assertSame([], $this->stored(), 'and undone');
        $this->assertSame([], $sink->get_events());

        // The sink does hear core's competency events.
        api::update_competency((object) ['id' => $this->ids['B'], 'shortname' => 'Renamed']);
        $this->assertCount(1, $sink->get_events());
    }

    /**
     * Create a case's competencies and their relations, the rows as the case gives them.
     *
     * @param array $rows The competencies by letter, each after its parent.
     * @param array $relations Pairs of letters.
     * @param int|null $contextid The structure's context, the site's when none is given.
     * @return void
     */
    private function plant(array $rows, array $relations, ?int $contextid = null): void {
        global $DB;
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $contextid ??= \core\context\system::instance()->id;
        $here = (int) $generator->create_framework(['contextid' => $contextid])->get('id');
        $elsewhere = (int) $generator->create_framework(['contextid' => $contextid])->get('id');
        $this->ids = [];
        foreach ($rows as $letter => $row) {
            $this->ids[$letter] = (int) $generator->create_competency([
                'competencyframeworkid' => empty($row['elsewhere']) ? $here : $elsewhere,
                'shortname' => $letter,
                'parentid' => isset($row['parent']) ? $this->ids[$row['parent']] : 0,
            ])->get('id');
        }
        // Past core's own door, which makes one row of a pair: two people who press at once leave two.
        $DB->delete_records(related_competency::TABLE);
        foreach ($relations as [$first, $second]) {
            $DB->insert_record(related_competency::TABLE, (object) [
                'competencyid' => $this->ids[$first],
                'relatedcompetencyid' => $this->ids[$second],
                'timecreated' => 1,
                'timemodified' => 1,
                'usermodified' => 2,
            ]);
        }
    }

    /**
     * Call a service as the page does.
     *
     * @param string $what Which of SERVICES.
     * @param string $first The first competency's letter; a letter no competency has is an id none has.
     * @param string|null $second The second's, or the new parent's for a move.
     * @return array The response, with `error`, and `data` or `exception`.
     */
    private function call(string $what, string $first, ?string $second = null): array {
        $_POST['sesskey'] = sesskey();
        $idof = fn(string $letter): int => $this->ids[$letter] ?? max($this->ids) + 1000;
        $args = ['competencyid' => $idof($first)];
        if ($second !== null) {
            $args[$what === 'move' ? 'parentid' : 'relatedcompetencyid'] = $idof($second);
        }
        return external_api::call_external_function(self::SERVICES[$what], $args, true);
    }

    /**
     * The letters a reading of the list tells, sorted: core promises an order by the path alone.
     *
     * @param array $response The response.
     * @return array The letters.
     */
    private function listed(array $response): array {
        $letters = array_flip($this->ids);
        $listed = array_map(static fn(array $item): string => $letters[$item['id']], $response['data']['items']);
        sort($listed);
        return $listed;
    }

    /**
     * What the database holds: each row as a pair of letters, the lower id first as it is stored.
     *
     * @return array The pairs, sorted.
     */
    private function stored(): array {
        global $DB;
        $letters = array_flip($this->ids);
        $pairs = [];
        foreach ($DB->get_records(related_competency::TABLE) as $row) {
            $this->assertLessThan((int) $row->relatedcompetencyid, (int) $row->competencyid, 'the lower id comes first');
            $pairs[] = [$letters[(int) $row->competencyid], $letters[(int) $row->relatedcompetencyid]];
        }
        sort($pairs);
        return $pairs;
    }
}
