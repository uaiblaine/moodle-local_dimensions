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
use core_competency\template;
use local_dimensions\event\template_competencies_reordered;
use local_dimensions\event\template_competency_added;
use local_dimensions\event\template_competency_removed;
use local_dimensions\fixtures\interleaved_requests;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\held_lock_factory;
use local_dimensions\watching_lock_factory;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');
require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
require_once(__DIR__ . '/../fixtures/interleaved_requests.php');
require_once(__DIR__ . '/../fixtures/stopping_database.php');
require_once(__DIR__ . '/../fixtures/watching_lock_factory.php');

/**
 * What placing, removing and adding a template's competencies leaves, and what it mends.
 *
 * Who may is in {@see \local_dimensions\external\template_competencies_test}, and two at once in {@see template_order_race_test}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(template_order::class)]
#[CoversClass(template_competency_added::class)]
#[CoversClass(template_competency_removed::class)]
#[CoversClass(template_competencies_reordered::class)]
final class template_order_test extends \advanced_testcase {
    use interleaved_requests;
    use plan_template_places;

    /** @var template The template of five. */
    private template $template;

    /** @var int[] Competency ids by their letter: A to E are the template's, F and G are not. */
    private array $ids = [];

    /**
     * The template and its five, and two more competencies of the same structure.
     *
     * @return void
     */
    private function plant(): void {
        $this->template = new template($this->template('Painter', $this->site));
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        foreach (['A', 'B', 'C', 'D', 'E', 'F', 'G'] as $letter) {
            $templates = $letter < 'F' ? [(int) $this->template->get('id')] : [];
            $this->ids[$letter] = $this->competency($letter, $templates, $frameworkid);
        }
        held_lock_factory::$meanwhile = null;
        held_lock_factory::$held = [];
        watching_lock_factory::$said = [];
    }

    /**
     * The ids of some letters.
     *
     * @param string $letters The letters, in order.
     * @return int[]
     */
    private function ids(string $letters): array {
        return array_map(fn(string $letter): int => $this->ids[$letter], str_split($letters));
    }

    /**
     * The letters of some ids.
     *
     * @param int[] $ids The ids.
     * @return string
     */
    private function letters(array $ids): string {
        $letters = array_flip($this->ids);
        return implode('', array_map(static fn(int $id): string => $letters[$id], $ids));
    }

    /**
     * The template's rows as stored: each letter with its number, in order.
     *
     * @return string
     */
    private function stored(): string {
        global $DB;
        $rows = $DB->get_records('competency_templatecomp', ['templateid' => $this->template->get('id')], 'sortorder, id');
        return implode(' ', array_map(
            fn(\stdClass $row): string => $this->letters([(int) $row->competencyid]) . $row->sortorder,
            $rows
        ));
    }

    /**
     * How {@see stored()} tells an order numbered from 0.
     *
     * @param string $letters The order.
     * @return string
     */
    private static function numbered(string $letters): string {
        $letters = str_split($letters);
        return implode(' ', array_map(static fn(string $of, int $at): string => $of . $at, $letters, array_keys($letters)));
    }

    /**
     * Give a competency's row a number, as two of core's moves at once leave it.
     *
     * @param string $letter The competency.
     * @param int $number The number.
     * @return void
     */
    private function renumber(string $letter, int $number): void {
        global $DB;
        $row = ['templateid' => $this->template->get('id'), 'competencyid' => $this->ids[$letter]];
        $DB->set_field('competency_templatecomp', 'sortorder', $number, $row);
    }

    /**
     * Store a competency's row again, as two of core's additions at once do.
     *
     * @param string $letter The competency.
     * @param int $number The number of the second row.
     * @return void
     */
    private function repeat(string $letter, int $number): void {
        global $DB;
        $DB->insert_record('competency_templatecomp', (object) [
            'templateid' => $this->template->get('id'), 'competencyid' => $this->ids[$letter], 'sortorder' => $number,
            'timecreated' => 0, 'timemodified' => 0, 'usermodified' => 0,
        ]);
    }

    /**
     * Place a competency by letters.
     *
     * @param string $letter The competency.
     * @param string|null $after The one it goes after, '' for the start, null for not known.
     * @param string|null $before The one it goes before, null for not known.
     * @param string $expected The order it is for, '' for any.
     * @return string The status, and the order as letters.
     */
    private function place(string $letter, ?string $after, ?string $before = null, string $expected = ''): string {
        $id = fn(?string $of): ?int => match ($of) {
            null => null, '' => 0, default => $this->ids[$of],
        };
        $expected = $expected === '' ? [] : $this->ids($expected);
        $answer = template_order::place($this->template, $this->ids[$letter], $id($after), $id($before), $expected);
        return "{$answer['status']} {$this->letters($answer['order'])}";
    }

    /**
     * Every one of five to every place among the others, by the two it goes between: the order is the one aimed at, numbered from
     * 0, and an order that is the same is told so.
     *
     * @return void
     */
    public function test_every_row_goes_to_every_place(): void {
        $this->plant();
        $now = 'ABCDE';
        $same = 0;
        foreach (str_split('ABCDE') as $letter) {
            for ($slot = 0; $slot < 5; $slot++) {
                $rest = str_replace($letter, '', $now);
                $wanted = substr($rest, 0, $slot) . $letter . substr($rest, $slot);
                $status = $wanted === $now ? 'same' : 'placed';
                $same += $wanted === $now ? 1 : 0;
                $this->assertSame(
                    "{$status} {$wanted}",
                    $this->place($letter, $slot > 0 ? $rest[$slot - 1] : '', $rest[$slot] ?? null),
                    "{$letter} in {$now} to {$slot}"
                );
                $this->assertSame(self::numbered($wanted), $this->stored());
                $now = $wanted;
            }
        }
        $this->assertGreaterThan(0, $same, 'Premise');
    }

    /**
     * Where somebody moved one of the two neighbours meanwhile, the one it goes after decides; where that one is gone, the other;
     * where both are, nothing is written.
     *
     * @return void
     */
    public function test_the_neighbours_that_are_left_decide(): void {
        $this->plant();
        // Seen as A B C D E, B is dropped between D and E; somebody put D first meanwhile.
        api::reorder_template_competency($this->template->get('id'), $this->ids['D'], $this->ids['A']);
        $this->assertSame('D0 A1 B2 C3 E4', $this->stored(), 'Precondition');
        $this->assertSame('placed DBACE', $this->place('B', 'D', 'E'));
        $this->assertSame('placed DACBE', $this->place('B', 'F', 'E'), 'After one that is gone');
        $this->assertSame('D0 A1 C2 B3 E4', $this->stored());

        $this->assertSame('changed DACBE', $this->place('B', 'F', 'G'));
        $this->assertSame('changed DACBE', $this->place('B', 'F'), 'Not the end');
        $this->assertSame('changed DACBE', $this->place('B', null));
        $this->assertSame('changed DACBE', $this->place('B', 'B', 'B'), 'Itself is no neighbour');
        $this->assertSame('gone DACBE', $this->place('F', 'D'));
        $this->assertSame('D0 A1 C2 B3 E4', $this->stored());
    }

    /**
     * Two rows of one number, which core's own move answers with success and leaves, are numbered by the first write, and by a
     * place that is the same as well.
     *
     * @return void
     */
    public function test_ties_are_mended(): void {
        $this->plant();
        foreach (['place' => 'placed ACBDE', 'same' => 'same ABCDE'] as $case => $expected) {
            $this->renumber('B', 1);
            $this->renumber('C', 1);
            $this->assertSame('A0 B1 C1 D3 E4', $this->stored(), 'Precondition');
            $this->assertSame($expected, $case === 'place' ? $this->place('C', 'A', 'B') : $this->place('B', 'A', 'C'));
            $this->assertSame($case === 'place' ? 'A0 C1 B2 D3 E4' : 'A0 B1 C2 D3 E4', $this->stored());
            $this->place('B', 'A');
        }
    }

    /**
     * One that is there twice keeps its first row through a move, an addition and a removal of others, and a removal of its own
     * takes both.
     *
     * @return void
     */
    public function test_one_that_is_there_twice_is_mended(): void {
        $this->plant();
        $this->repeat('B', 5);
        $this->assertSame('placed BCDEA', $this->place('A', 'E'));
        $this->assertSame('B0 C1 D2 E3 A4', $this->stored());

        $this->repeat('C', 2);
        $answer = template_order::add($this->template, $this->ids('CF'), null, null);
        $this->assertSame(['already', 'added'], array_column($answer['results'], 'status'));
        $this->assertSame('B0 C1 D2 E3 A4 F5', $this->stored());

        $this->repeat('C', 0);
        $this->repeat('C', 3);
        $this->assertSame('BCDEAF', $this->letters(template_order::remove($this->template, $this->ids('G'))['order']));
        $this->assertSame(8, count(explode(' ', $this->stored())), 'Nothing was asked, and nothing is written');
        $answer = template_order::remove($this->template, $this->ids('C'));
        $between = ['id' => $this->ids['C'], 'afterid' => $this->ids['B'], 'beforeid' => $this->ids['D']];
        $this->assertSame([$between], $answer['removed']);
        $this->assertSame('BDEAF', $this->letters($answer['order']));
        $this->assertSame('B0 D1 E2 A3 F4', $this->stored());
    }

    /**
     * What a removal answers puts each competency back where it was, the order and the numbers as before.
     *
     * @return void
     */
    public function test_a_removal_and_its_undo_leave_the_order_before(): void {
        $this->plant();
        foreach (['A', 'C', 'E', 'AB', 'DB', 'CDE', 'ABCDE'] as $letters) {
            $answer = template_order::remove($this->template, $this->ids($letters));
            $left = str_replace(str_split($letters), '', 'ABCDE');
            $this->assertSame($left, $this->letters($answer['order']), $letters);
            $this->assertCount(strlen($letters), $answer['removed']);
            foreach ($answer['removed'] as ['id' => $id, 'afterid' => $after, 'beforeid' => $before]) {
                $this->assertSame('added', template_order::add($this->template, [$id], $after, $before)['results'][0]['status']);
            }
            $this->assertSame('A0 B1 C2 D3 E4', $this->stored(), $letters);
        }
    }

    /**
     * Several are added as a block, in the order asked for, where the neighbours say, else at the end.
     *
     * @return void
     */
    public function test_several_come_as_a_block(): void {
        $this->plant();
        $add = fn(?string $after, ?string $before): string => $this->letters(template_order::add(
            $this->template,
            $this->ids('GF'),
            $after === '' ? 0 : ($after ? $this->ids[$after] : null),
            $before ? $this->ids[$before] : null
        )['order']);
        $places = [
            [null, null, 'ABCDEGF'], ['B', 'D', 'ABGFCDE'], ['', null, 'GFABCDE'], [null, 'A', 'GFABCDE'], ['E', null, 'ABCDEGF'],
        ];
        foreach ($places as [$after, $before, $expected]) {
            $this->assertSame($expected, $add($after, $before));
            $this->assertSame(self::numbered($expected), $this->stored());
            template_order::remove($this->template, $this->ids('FG'));
        }
        template_order::remove($this->template, $this->ids('CD'));
        $this->assertSame('ABEGF', $add('C', 'D'), 'Both neighbours gone: the end');
    }

    /**
     * A move that is for one order is made over that one alone: not after a colleague's, nor after one left or came.
     *
     * @return void
     */
    public function test_an_expected_order_is_the_whole_one(): void {
        $this->plant();
        foreach (['ABDCE', 'ABCD', 'ABCDEF', 'EDCBA'] as $seen) {
            $this->assertSame('changed ABCDE', $this->place('A', 'E', null, $seen), $seen);
        }
        $this->assertSame('A0 B1 C2 D3 E4', $this->stored());
        $this->assertSame('gone ABCDE', $this->place('F', 'E', null, 'ABCDE'));
        $this->assertSame('placed BCDEA', $this->place('A', 'E', null, 'ABCDE'), 'Control: the order it is for');
    }

    /**
     * What another request wrote while this one waited for the lock is what it decides from, and a template that was deleted by
     * then is gone.
     *
     * @return void
     */
    public function test_the_rows_are_read_once_the_lock_is_held(): void {
        global $CFG;
        $this->plant();
        $CFG->lock_factory = '\\' . held_lock_factory::class;
        $templateid = (int) $this->template->get('id');
        held_lock_factory::$meanwhile = fn() => $this->place('E', '');
        $this->assertSame('placed EBCDA', $this->place('A', 'D', 'E'));
        $this->assertSame('E0 B1 C2 D3 A4', $this->stored());
        held_lock_factory::$meanwhile = fn() => template_order::add($this->template, $this->ids('F'), null, null);
        $answer = template_order::add($this->template, $this->ids('F'), null, null);
        $this->assertSame('already', $answer['results'][0]['status']);
        held_lock_factory::$meanwhile = fn() => template_order::remove($this->template, $this->ids('F'));
        $this->assertSame([], template_order::remove($this->template, $this->ids('F'))['removed']);
        $this->assertSame('E0 B1 C2 D3 A4', $this->stored());

        $acts = [
            'place' => fn() => $this->place('A', ''),
            'remove' => fn() => template_order::remove($this->template, $this->ids('A')),
            'add' => fn() => template_order::add($this->template, $this->ids('F'), null, null),
        ];
        foreach ($acts as $name => $act) {
            held_lock_factory::$meanwhile = function () use ($templateid): void {
                global $DB;
                $DB->delete_records('competency_template', ['id' => $templateid]);
            };
            try {
                $act();
                $this->fail("{$name} answered for a template that is gone");
            } catch (\moodle_exception $e) {
                $this->assertSame('template_gone', $e->errorcode, $name);
            }
        }
    }

    /**
     * The lock is the template's own, and is given back once the transaction is over: before its end the next one would read the
     * order from before. It is given back after a refusal too.
     *
     * @return void
     */
    public function test_the_lock_is_given_back_after_the_commit(): void {
        global $CFG;
        $this->plant();
        // So that the act's transaction is the outermost one, as in a request.
        $this->preventResetByRollback();
        $CFG->lock_factory = '\\' . watching_lock_factory::class;
        $key = 'template_order_' . $this->template->get('id');
        $expected = [];
        $acts = [
            fn() => $this->place('A', 'E'),
            fn() => $this->place('A', 'F'),
            fn() => template_order::add($this->template, $this->ids('F'), null, null),
            fn() => template_order::remove($this->template, $this->ids('F')),
        ];
        foreach ($acts as $act) {
            $act();
            array_push($expected, "{$key} taken", "{$key} released");
        }
        $this->assertSame($expected, watching_lock_factory::$said, 'No transaction is open at either');
        $this->assertSame('B0 C1 D2 E3 A4', $this->stored(), 'Premise: they wrote');
    }

    /**
     * An addition that breaks half way leaves the rows as they were, and gives the lock back.
     *
     * @return void
     */
    public function test_a_failure_leaves_nothing_half_done(): void {
        global $CFG;
        $this->plant();
        // So that the act's transaction is the outermost one, as in a request.
        $this->preventResetByRollback();
        $CFG->lock_factory = '\\' . watching_lock_factory::class;
        $add = fn(): array => template_order::add($this->template, $this->ids('FG'), null, null);
        $this->stop_before('competency_templatecomp', true);
        $request = new \Fiber($add);
        try {
            for ($said = $request->start(), $writes = 0; $writes < 2; $said = $request->resume()) {
                $writes += $said === 'write' ? 1 : 0;
                if ($writes === 2) {
                    $request->throw(new \moodle_exception('dmlwriteexception'));
                }
            }
            $this->fail('The second writing was let through');
        } catch (\moodle_exception $e) {
            $this->assertSame('dmlwriteexception', $e->errorcode);
        } finally {
            $this->stop_no_more();
        }
        $this->assertSame('A0 B1 C2 D3 E4', $this->stored());
        $this->assertStringEndsWith(' released', end(watching_lock_factory::$said));
        $add();
        $this->assertSame('A0 B1 C2 D3 E4 F5 G6', $this->stored(), 'Control');
    }

    /**
     * Core deletes a competency without the template's lock: one that goes between its addition and the reading of the rows is
     * gone, and the others are logged.
     *
     * @return void
     */
    public function test_one_deleted_as_it_is_added_is_gone(): void {
        global $DB;
        $this->plant();
        // The request has a connection of its own, which sees what was planted only once that is committed.
        $this->preventResetByRollback();
        $sink = $this->redirectEvents();
        $this->stop_before('competency_templatecomp', true);
        $request = new \Fiber(fn(): array => template_order::add($this->template, $this->ids('FG'), null, null));
        try {
            for ($said = $request->start(), $writes = 0; !$request->isTerminated(); $said = $request->resume()) {
                if ($writes === 2 && $said === 'read') {
                    $DB->delete_records('competency', ['id' => $this->ids['F']]);
                }
                $writes += $said === 'write' ? 1 : 0;
            }
        } finally {
            $this->stop_no_more();
        }
        $this->assertFalse($DB->record_exists('competency', ['id' => $this->ids['F']]), 'Premise: it was deleted in between');
        $answer = $request->getReturn();
        [$f, $g] = $this->ids('FG');
        $this->assertSame([['id' => $f, 'status' => 'gone'], ['id' => $g, 'status' => 'added']], $answer['results']);
        $this->assertSame('ABCDEG', $this->letters($answer['order']));
        $events = array_filter($sink->get_events(), static fn($event): bool => $event instanceof template_competency_added);
        $sink->close();
        $this->assertSame([$g], array_values(array_map(static fn($event): int => $event->other['competencyid'], $events)));
    }

    /**
     * Each that came and each that left is logged once, with its row, in the template's context; an order only when it is another.
     *
     * @return void
     */
    public function test_what_was_done_is_logged(): void {
        global $DB;
        $this->plant();
        $category = $this->category('Arts');
        $templateid = $this->template('Of a category', $category);
        $template = new template($templateid);
        $sink = $this->redirectEvents();
        $told = static function () use ($sink): array {
            $events = array_filter($sink->get_events(), static fn($event): bool => $event->component === 'local_dimensions');
            $sink->clear();
            return array_values(array_map(static fn($event): array => [
                $event::class, (int) $event->objectid, (int) $event->contextid, $event->other,
            ], $events));
        };
        $row = static fn(int $id): int => (int) $DB->get_field(
            'competency_templatecomp',
            'id',
            ['templateid' => $templateid, 'competencyid' => $id],
            MUST_EXIST
        );
        [$a, $b] = $this->ids('AB');
        $of = static fn(int $id): array => ['templateid' => $templateid, 'competencyid' => $id];

        template_order::add($template, [$a, $b, $a], null, null);
        $rows = [$a => $row($a), $b => $row($b)];
        $this->assertSame([
            [template_competency_added::class, $rows[$a], (int) $category->id, $of($a)],
            [template_competency_added::class, $rows[$b], (int) $category->id, $of($b)],
        ], $told());
        template_order::add($template, [$a], null, null);
        template_order::place($template, $a, 0, null, []);
        template_order::place($template, $a, $this->ids['C'], null, []);
        $this->assertSame([], $told(), 'What changed nothing is not logged');

        template_order::place($template, $b, 0, null, []);
        $this->assertSame([
            [template_competencies_reordered::class, $templateid, (int) $category->id, ['competencyid' => $b, 'afterid' => 0]],
        ], $told());
        template_order::remove($template, [$a, $this->ids['C']]);
        $this->assertSame([[template_competency_removed::class, $rows[$a], (int) $category->id, $of($a)]], $told());
        $sink->close();
    }

    /**
     * The three events have a name of their own and say who did what, and no id of theirs is looked for in a restored course.
     *
     * @return void
     */
    public function test_the_events_say_what_happened(): void {
        $this->plant();
        $sink = $this->redirectEvents();
        template_order::add($this->template, $this->ids('F'), null, null);
        template_order::place($this->template, $this->ids['F'], 0, null, []);
        template_order::remove($this->template, $this->ids('F'));
        $events = array_values(array_filter($sink->get_events(), static fn($e): bool => $e->component === 'local_dimensions'));
        $sink->close();
        $this->assertCount(3, $events);
        $this->assertCount(3, array_unique(array_map(static fn($event): string => $event::get_name(), $events)));
        foreach ($events as $event) {
            foreach ([$this->ids['F'], (int) $this->template->get('id')] as $id) {
                $this->assertStringContainsString("'{$id}'", $event->get_description());
            }
            $this->assertSame(\core\event\base::NOT_MAPPED, $event::get_objectid_mapping());
            $this->assertFalse($event::get_other_mapping());
        }
        $this->assertDebuggingNotCalled();
    }

    /**
     * A row whose competency is gone is neither told nor in the way: core refuses to store such a row again.
     *
     * @return void
     */
    public function test_a_row_without_a_competency_is_not_in_the_way(): void {
        $this->plant();
        $this->ids['X'] = max($this->ids) + 1000;
        $this->repeat('X', 2);
        $this->assertSame('gone ABCDE', $this->place('X', ''));
        $this->assertSame('placed BCDEA', $this->place('A', 'E'));
        $this->assertSame('B0 C1 D2 X2 E3 A4', $this->stored());
    }

    /**
     * What is asked of a structure is asked of all of them at once: one of a context that is gone is nowhere.
     *
     * @return void
     */
    public function test_a_structure_with_no_context_gives_nothing(): void {
        global $DB;
        $this->plant();
        $category = $this->category('Arts');
        $frameworkid = (int) $this->competencies()->create_framework(['contextid' => $category->id])->get('id');
        $id = $this->competency('Lost', [], $frameworkid);
        $this->assertSame('added', template_order::add($this->template, [$id], null, null)['results'][0]['status'], 'Control');
        template_order::remove($this->template, [$id]);
        $DB->delete_records('context', ['id' => $category->id]);
        \context_helper::reset_caches();
        $this->assertSame('gone', template_order::add($this->template, [$id], null, null)['results'][0]['status']);
    }
}
