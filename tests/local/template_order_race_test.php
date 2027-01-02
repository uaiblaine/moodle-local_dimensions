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
use local_dimensions\external\add_template_competencies;
use local_dimensions\external\place_template_competency;
use local_dimensions\external\remove_template_competencies;
use local_dimensions\fiber_lock_factory;
use local_dimensions\fixtures\interleaved_requests;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\held_lock_factory;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');
require_once(__DIR__ . '/../fixtures/interleaved_requests.php');
require_once(__DIR__ . '/../fixtures/stopping_database.php');
require_once(__DIR__ . '/../fixtures/fiber_lock_factory.php');
require_once(__DIR__ . '/../fixtures/held_lock_factory.php');

/**
 * Two people who change one template's competencies at once.
 *
 * The second comes at every statement of the first in turn, and then the two change places, each with a connection and a
 * transaction of its own. With the lock the template ends as one after the other leaves it. The control is the same meeting under
 * a lock that is granted to both.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(template_order::class)]
final class template_order_race_test extends \advanced_testcase {
    use interleaved_requests;
    use plan_template_places;

    /** @var int The template of five. */
    private int $templateid;

    /** @var int[] Competency ids by their letter: A to E are the template's, F is not. */
    private array $ids = [];

    /**
     * What two people ask at once, and whether it goes wrong when nothing keeps them in line.
     *
     * @return array Data sets of [one act, the other, what is wrong afterwards without the lock]. An act is its name and letters.
     */
    public static function crossing_provider(): array {
        return [
            'the first to the end, the last to the start' => [['place', 'A', 'E'], ['place', 'E', null], 'ties'],
            'two that change the same neighbours' => [['place', 'B', 'D'], ['place', 'C', null], 'ties'],
            'one added by both' => [['add', 'F'], ['add', 'F'], 'twice'],
            'one that leaves while another moves over it' => [['remove', 'B'], ['place', 'A', 'E'], ''],
            'one that comes while another moves' => [['add', 'F'], ['place', 'A', 'E'], ''],
            'one removed by both' => [['remove', 'B'], ['remove', 'B'], ''],
        ];
    }

    /**
     * With the lock the template ends as one after the other leaves it, wherever the second came; without it, as said.
     *
     * @param array $one An act.
     * @param array $other The other.
     * @param string $wrong What is wrong without the lock: ties, twice, or '' for what this test does not claim.
     * @return void
     */
    #[DataProvider('crossing_provider')]
    public function test_two_at_once_end_as_one_after_the_other(array $one, array $other, string $wrong): void {
        $this->plant();
        $serial = [$this->one_after_the_other($one, $other), $this->one_after_the_other($other, $one)];

        $meetings = $this->meet($one, $other, '\\' . fiber_lock_factory::class, true);
        foreach ($meetings as $place => $state) {
            $this->assertContains($state, $serial, $place);
        }
        $this->assertGreaterThan(6, count($meetings), 'Premise: the second came at many places');

        if ($wrong === '') {
            return;
        }
        // The control: both are granted the lock. Two moves write the same rows, and apart would wait for each other for ever.
        $loose = $this->meet($one, $other, '\\' . held_lock_factory::class, $wrong === 'twice');
        $found = array_filter($loose, static function (string $state) use ($wrong): bool {
            $rows = array_map(static fn(string $row): array => explode(':', $row), explode(' ', $state));
            $values = array_column($rows, $wrong === 'twice' ? 1 : 0);
            return count(array_unique($values)) < count($values);
        });
        $this->assertNotSame([], $found, 'Control: without the lock ' . $wrong);
    }

    /**
     * Core's own page adds without the lock. One that it added before ours came to it is told as there already, or our Undo would
     * take it away.
     *
     * @return void
     */
    public function test_what_cores_page_added_meanwhile_is_not_told_as_ours(): void {
        $this->plant();
        $statuses = [];
        for ($stop = 0, $met = true; $met; $stop++) {
            $this->start_again();
            $core = $ours = null;
            $this->stop_before('competency_templatecomp', false);
            try {
                $met = $this->interleave(
                    function () use (&$ours): void {
                        $ours = add_template_competencies::execute($this->templateid, [$this->ids['F']])['results'][0]['status'];
                    },
                    function () use (&$core): void {
                        $core = api::add_competency_to_template($this->templateid, $this->ids['F']);
                    },
                    $stop
                );
            } finally {
                $this->stop_no_more();
            }
            $statuses[] = ($core ? 'core ' : 'nobody else ') . $ours;
        }
        // It comes before our reading of the rows, then before core's look for the one we ask for. After that look both store one.
        // Once ours is stored core finds it there.
        $this->assertSame(['core already', 'core already'], array_slice($statuses, 0, 2));
        $this->assertSame(['core added', 'core added'], array_slice($statuses, 2, 2));
        $this->assertSame(['nobody else added'], array_values(array_unique(array_slice($statuses, 4))));
    }

    /**
     * Two acts at once, the second at each statement of the first, and then with the two changed.
     *
     * @param array $one An act.
     * @param array $other The other.
     * @param string $factory The class that grants the locks.
     * @param bool $apart Whether each has a connection and transactions of its own.
     * @return string[] How the template ended, by where the second came; none after one that did not.
     */
    private function meet(array $one, array $other, string $factory, bool $apart): array {
        global $CFG;
        $CFG->lock_factory = $factory;
        $states = [];
        foreach ([[$one, $other], [$other, $one]] as $way => [$first, $second]) {
            for ($stop = 0, $met = true; $met; $stop++) {
                $this->start_again();
                $this->stop_before('competency_templatecomp', $apart);
                try {
                    $met = $this->interleave($this->request($first), $this->request($second), $stop);
                } catch (\dml_exception) {
                    return $states + ["way {$way}, statement {$stop}" => 'one waits in the database for the other'];
                } finally {
                    $this->stop_no_more();
                }
                $states["way {$way}, statement {$stop}"] = $this->state();
            }
        }
        return $states;
    }

    /**
     * The five in their order, and the sixth beside them.
     *
     * @return void
     */
    private function plant(): void {
        // The two connections see what is committed.
        $this->preventResetByRollback();
        $this->templateid = $this->template('Painter', $this->site);
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        foreach (['A', 'B', 'C', 'D', 'E', 'F'] as $letter) {
            $this->ids[$letter] = $this->competency($letter, [], $frameworkid);
        }
        // The events are another test's.
        $this->redirectEvents();
    }

    /**
     * Put the template's rows back as they were planted.
     *
     * @return void
     */
    private function start_again(): void {
        global $DB;
        $DB->delete_records('competency_templatecomp', ['templateid' => $this->templateid]);
        foreach (['A', 'B', 'C', 'D', 'E'] as $number => $letter) {
            $DB->insert_record('competency_templatecomp', (object) [
                'templateid' => $this->templateid, 'competencyid' => $this->ids[$letter], 'sortorder' => $number,
                'timecreated' => 0, 'timemodified' => 0, 'usermodified' => 0,
            ]);
        }
    }

    /**
     * The template's rows, as "number:letter" in their order.
     *
     * @return string
     */
    private function state(): string {
        global $DB;
        $letters = array_flip($this->ids);
        $rows = $DB->get_records('competency_templatecomp', ['templateid' => $this->templateid], 'sortorder, id');
        return implode(' ', array_map(
            static fn(\stdClass $row): string => "{$row->sortorder}:" . $letters[(int) $row->competencyid],
            $rows
        ));
    }

    /**
     * How the template ends when one waits for the other.
     *
     * @param array $first An act.
     * @param array $second The one after it.
     * @return string
     */
    private function one_after_the_other(array $first, array $second): string {
        $this->start_again();
        $this->request($first)();
        $this->request($second)();
        return $this->state();
    }

    /**
     * The request of an act, through its service.
     *
     * @param array $act place, the letter and the one it goes after, null for the start; or add or remove, and the letter.
     * @return \Closure
     */
    private function request(array $act): \Closure {
        [$what, $letter] = $act;
        $id = $this->ids[$letter];
        return fn(): array => match ($what) {
            'place' => place_template_competency::execute($this->templateid, $id, isset($act[2]) ? $this->ids[$act[2]] : 0),
            'add' => add_template_competencies::execute($this->templateid, [$id]),
            'remove' => remove_template_competencies::execute($this->templateid, [$id]),
        };
    }
}
