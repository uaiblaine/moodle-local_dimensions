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

namespace local_dimensions\external;

use core_competency\template_cohort;
use local_dimensions\task\sync_template_cohort as sync_task;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the template-cohort external functions and the sync adhoc task.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\add_template_cohort::class)]
#[CoversClass(\local_dimensions\external\list_template_cohorts::class)]
#[CoversClass(\local_dimensions\external\remove_template_cohort::class)]
#[CoversClass(\local_dimensions\external\sync_template_cohort::class)]
#[CoversClass(\local_dimensions\task\sync_template_cohort::class)]
final class template_cohorts_test extends \advanced_testcase {
    /**
     * Set up a visible template and a cohort with two members.
     *
     * @return array [int $templateid, int $cohortid, array $userids]
     */
    private function setup_fixture(): array {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $template = $ccg->create_template(['visible' => 1]);
        $cohort = $this->getDataGenerator()->create_cohort();
        $u1 = $this->getDataGenerator()->create_user();
        $u2 = $this->getDataGenerator()->create_user();
        cohort_add_member($cohort->id, $u1->id);
        cohort_add_member($cohort->id, $u2->id);
        return [(int) $template->get('id'), (int) $cohort->id, [(int) $u1->id, (int) $u2->id]];
    }

    /**
     * Attaching a cohort creates the relation and queues a sync task (no plans yet).
     *
     * @return void
     */
    public function test_add_queues_sync(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();

        $result = add_template_cohort::execute($templateid, $cohortid);
        $this->assertTrue($result['success']);
        $this->assertTrue(template_cohort::get_relation($templateid, $cohortid)->get('id') > 0);

        $tasks = \core\task\manager::get_adhoc_tasks(sync_task::class);
        $this->assertCount(1, $tasks);
        $data = reset($tasks)->get_custom_data();
        $this->assertSame($templateid, (int) $data->templateid);
        $this->assertSame($cohortid, (int) $data->cohortid);

        $this->assertSame(0, $DB->count_records('competency_plan', ['templateid' => $templateid]));
    }

    /**
     * The list service reports member and plan counts.
     *
     * @return void
     */
    public function test_list_counts(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();
        add_template_cohort::execute($templateid, $cohortid);

        $list = list_template_cohorts::execute($templateid);
        $this->assertCount(1, $list['cohorts']);
        $this->assertSame($cohortid, $list['cohorts'][0]['cohortid']);
        $this->assertSame(2, $list['cohorts'][0]['members']);
        $this->assertSame(0, $list['cohorts'][0]['plans']);
    }

    /**
     * Running the queued task creates the missing plans.
     *
     * @return void
     */
    public function test_task_creates_plans(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid, $userids] = $this->setup_fixture();
        add_template_cohort::execute($templateid, $cohortid);

        foreach (\core\task\manager::get_adhoc_tasks(sync_task::class) as $task) {
            $task->execute();
        }

        $this->assertSame(2, $DB->count_records('competency_plan', ['templateid' => $templateid]));
        foreach ($userids as $userid) {
            $this->assertTrue($DB->record_exists('competency_plan', ['templateid' => $templateid, 'userid' => $userid]));
        }

        $list = list_template_cohorts::execute($templateid);
        $this->assertSame(2, $list['cohorts'][0]['plans']);
    }

    /**
     * Detaching a cohort removes the relation but keeps the plans.
     *
     * @return void
     */
    public function test_remove_keeps_plans(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();
        add_template_cohort::execute($templateid, $cohortid);
        foreach (\core\task\manager::get_adhoc_tasks(sync_task::class) as $task) {
            $task->execute();
        }

        $result = remove_template_cohort::execute($templateid, $cohortid);
        $this->assertTrue($result['success']);
        $this->assertSame(0, (int) template_cohort::get_relation($templateid, $cohortid)->get('id'));
        $this->assertSame(2, $DB->count_records('competency_plan', ['templateid' => $templateid]));
    }

    /**
     * Detaching a cohort goes through core, so it is refused while competencies are disabled on
     * the site, and nothing is removed.
     *
     * @return void
     */
    public function test_remove_is_refused_while_competencies_are_disabled(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();
        add_template_cohort::execute($templateid, $cohortid);
        set_config('enabled', 0, 'core_competency');

        try {
            remove_template_cohort::execute($templateid, $cohortid);
            $this->fail('A cohort was detached while competencies were disabled.');
        } catch (\moodle_exception $e) {
            $this->assertSame('competenciesarenotenabled', $e->errorcode);
        }
        $this->assertTrue(template_cohort::get_relation($templateid, $cohortid)->get('id') > 0);

        // The control: enabled again, the same call detaches it.
        set_config('enabled', 1, 'core_competency');
        $this->assertTrue(remove_template_cohort::execute($templateid, $cohortid)['success']);
        $this->assertSame(0, (int) template_cohort::get_relation($templateid, $cohortid)->get('id'));
    }

    /**
     * The sync service queues the adhoc task without creating a relation.
     *
     * @return void
     */
    public function test_sync_queues_task(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();
        \core_competency\api::create_template_cohort($templateid, $cohortid);

        $result = sync_template_cohort::execute($templateid, $cohortid);
        $this->assertTrue($result['success']);
        $this->assertCount(1, \core\task\manager::get_adhoc_tasks(sync_task::class));
    }

    /**
     * The sync service refuses a cohort not attached to the template and queues nothing.
     *
     * @return void
     */
    public function test_sync_refuses_a_cohort_not_linked_to_the_template(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();
        $other = $this->getDataGenerator()->create_cohort();
        \core_competency\api::create_template_cohort($templateid, $cohortid);

        try {
            sync_template_cohort::execute($templateid, (int) $other->id);
            $this->fail('A cohort not linked to the template was synced.');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_roles_cohortnotlinked', $e->errorcode);
        }
        $this->assertCount(0, \core\task\manager::get_adhoc_tasks(sync_task::class));

        // The control: the linked cohort queues its task.
        $this->assertTrue(sync_template_cohort::execute($templateid, $cohortid)['success']);
        $this->assertCount(1, \core\task\manager::get_adhoc_tasks(sync_task::class));
    }

    /**
     * The lists of a template's cohorts cost the same for one cohort and for five, each with its own figures;
     * a cohort nobody is in is listed with zeros.
     *
     * @return void
     */
    public function test_the_reads_do_not_grow_with_the_cohorts(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid, $userids] = $this->setup_fixture();
        \core_competency\api::create_template_cohort($templateid, $cohortid);
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $ccg->create_plan(['userid' => $userids[0], 'templateid' => $templateid]);
        $measure = static function (string $service) use ($DB, $templateid): array {
            $service::execute($templateid);
            $before = $DB->perf_get_reads();
            $result = $service::execute($templateid);
            return [$DB->perf_get_reads() - $before, $result];
        };
        $services = [list_template_cohorts::class, list_template_participants::class];
        $one = array_map($measure, $services);

        $expected = [$cohortid => [2, 1]];
        for ($i = 0; $i < 4; $i++) {
            $cohort = (int) $this->getDataGenerator()->create_cohort()->id;
            for ($member = 0; $member < $i; $member++) {
                cohort_add_member($cohort, $userids[$member] ?? $this->getDataGenerator()->create_user()->id);
            }
            \core_competency\api::create_template_cohort($templateid, $cohort);
            $expected[$cohort] = [$i, $i > 0 ? 1 : 0];
        }
        $five = array_map($measure, $services);
        $this->assertSame(array_column($one, 0), array_column($five, 0));
        $listed = [];
        foreach ($five[0][1]['cohorts'] as $row) {
            $listed[$row['cohortid']] = [$row['members'], $row['plans']];
        }
        ksort($listed);
        $this->assertSame($expected, $listed);
        $this->assertSame(1, $five[1][1]['total']);
    }

    /**
     * The audit event is written when a cohort is attached, and not when it already was; its sync is asked for
     * both times.
     *
     * @return void
     */
    public function test_an_attached_cohort_is_logged_once(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid] = $this->setup_fixture();
        $sink = $this->redirectEvents();
        $logged = static fn(): int => count(array_filter(
            $sink->get_events(),
            static fn($event): bool => $event instanceof \local_dimensions\event\template_cohort_added
        ));

        $this->assertTrue(add_template_cohort::execute($templateid, $cohortid)['success']);
        $this->assertSame(1, $logged());
        $DB->delete_records('task_adhoc');
        $this->assertTrue(add_template_cohort::execute($templateid, $cohortid)['success']);
        $this->assertSame(1, $logged());
        $this->assertCount(1, \core\task\manager::get_adhoc_tasks(sync_task::class));
    }
}
