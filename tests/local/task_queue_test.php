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
 * Tests for queueing a task once.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use local_dimensions\task\sync_cohort_roles;
use local_dimensions\task\sync_template_cohort;

/**
 * A request is queued once, and one whose attempts are used up does not stand in the way of the next.
 *
 * @covers \local_dimensions\local\task_queue
 * @covers \local_dimensions\task\sync_cohort_roles::queue
 * @covers \local_dimensions\task\sync_template_cohort::queue
 */
final class task_queue_test extends \advanced_testcase {
    /**
     * The rows of a task class.
     *
     * @param string $class The class, with no leading separator.
     * @return array The attempts left of each row, by row id.
     */
    private function rows(string $class): array {
        global $DB;
        return $DB->get_records_menu('task_adhoc', ['classname' => '\\' . $class], 'id', 'id, attemptsavailable');
    }

    /**
     * Both background syncs can be asked for again once core has given up on them.
     *
     * Changes that must make it fail: queue through core alone, which drops the request on Moodle 4.5 and leaves two rows
     * on 5.1 and 5.2; compare the attempts of a live task.
     *
     * @return void
     */
    public function test_an_exhausted_request_makes_way(): void {
        global $DB;
        $this->resetAfterTest();
        $userid = (int) $this->getDataGenerator()->create_user()->id;
        $queues = [
            sync_template_cohort::class => static fn() => sync_template_cohort::queue(7, 8, $userid),
            sync_cohort_roles::class => static fn() => sync_cohort_roles::queue($userid),
        ];
        foreach ($queues as $class => $queue) {
            $queue();
            $first = $this->rows($class);
            $this->assertCount(1, $first, $class);

            // Control: one attempt left, so the request is already on its way.
            $DB->set_field('task_adhoc', 'attemptsavailable', 1, ['id' => key($first)]);
            $queue();
            $this->assertSame([key($first)], array_keys($this->rows($class)), $class);

            $DB->set_field('task_adhoc', 'attemptsavailable', 0, ['id' => key($first)]);
            $queue();
            $again = $this->rows($class);
            $this->assertCount(1, $again, $class);
            $this->assertNotSame(key($first), key($again), $class);
            $this->assertGreaterThan(0, (int) current($again), $class);
        }
    }

    /**
     * Only an identical request makes way: another cohort's and another person's stay as they are.
     *
     * @return void
     */
    public function test_another_request_is_left_alone(): void {
        global $DB;
        $this->resetAfterTest();
        $first = (int) $this->getDataGenerator()->create_user()->id;
        $second = (int) $this->getDataGenerator()->create_user()->id;
        sync_template_cohort::queue(7, 8, $first);
        sync_template_cohort::queue(7, 9, $first);
        sync_template_cohort::queue(7, 8, $second);
        $before = $this->rows(sync_template_cohort::class);
        $this->assertCount(3, $before);
        $DB->set_field('task_adhoc', 'attemptsavailable', 0, ['classname' => '\\' . sync_template_cohort::class]);

        sync_template_cohort::queue(7, 8, $first);

        $after = $this->rows(sync_template_cohort::class);
        $ids = array_keys($before);
        $this->assertCount(3, $after);
        $this->assertArrayNotHasKey($ids[0], $after);
        $this->assertArrayHasKey($ids[1], $after);
        $this->assertArrayHasKey($ids[2], $after);
    }
}
