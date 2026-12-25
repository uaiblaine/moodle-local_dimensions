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
 * Queue a background task once, an exhausted request of the same kind aside.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core\task\adhoc_task;
use core\task\manager;

/**
 * The one way the plugin queues a task that must not be queued twice.
 *
 * Core keeps the row of a task whose attempts are used up for weeks and never runs it again. Moodle 4.5 counts that row
 * as an identical task already queued, so the same request would be dropped without a word until the row goes; Moodle
 * 5.1 and 5.2 queue a second row beside it; Moodle 5.3 revives it. Here the exhausted row makes way for the new one.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class task_queue {
    /**
     * Queue a task unless an identical one is still going to run.
     *
     * @param adhoc_task $task The task, with its user and its custom data.
     * @return void
     */
    public static function queue_once(adhoc_task $task): void {
        global $DB;

        foreach (manager::get_adhoc_tasks(get_class($task)) as $queued) {
            if (
                $queued->get_attempts_available() <= 0
                && (int) $queued->get_userid() === (int) $task->get_userid()
                && (string) $queued->get_custom_data_as_string() === (string) $task->get_custom_data_as_string()
            ) {
                $DB->delete_records('task_adhoc', ['id' => $queued->get_id()]);
            }
        }
        manager::queue_adhoc_task($task, true);
    }
}
