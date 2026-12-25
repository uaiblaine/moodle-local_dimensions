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

namespace local_dimensions\task;

use core_competency\api;
use core_competency\template;
use local_dimensions\external\add_template_user_plan;
use local_dimensions\held_lock_factory;

/**
 * Tests for the template cohort sync task when core would refuse to create the plans.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \local_dimensions\task\sync_template_cohort
 * @covers \local_dimensions\task\sync_template_cohort
 * @covers \local_dimensions\external\add_template_user_plan
 */
final class sync_template_cohort_test extends \advanced_testcase {
    /** @var int Template id. */
    protected $templateid;

    /** @var \stdClass The cohort attached to the template. */
    protected $cohort;

    /**
     * A visible template with a cohort of two members attached to it.
     */
    protected function setUp(): void {
        parent::setUp();
        $this->resetAfterTest();
        $this->setAdminUser();

        $generator = $this->getDataGenerator();
        $this->templateid = (int) $generator->get_plugin_generator('core_competency')
            ->create_template(['visible' => 1])->get('id');
        $this->cohort = $generator->create_cohort();
        foreach ([$generator->create_user(), $generator->create_user()] as $member) {
            cohort_add_member($this->cohort->id, $member->id);
        }
        api::create_template_cohort($this->templateid, (int) $this->cohort->id);
    }

    /**
     * Run the task for the fixture's pair as the current user.
     *
     * @return string What the task printed.
     */
    protected function run_task(): string {
        $task = new sync_template_cohort();
        $task->set_custom_data([
            'templateid' => $this->templateid,
            'cohortid' => (int) $this->cohort->id,
            'recreateunlinked' => false,
        ]);
        ob_start();
        try {
            $task->execute();
        } finally {
            $output = ob_get_clean();
        }
        return $output;
    }

    /**
     * Plans created from the fixture's template.
     *
     * @return int
     */
    protected function plans(): int {
        global $DB;

        return $DB->count_records('competency_plan', ['templateid' => $this->templateid]);
    }

    /**
     * A user who may read the template gets its plans: the control every refusal below departs from.
     *
     * @return void
     */
    public function test_the_task_creates_the_plans(): void {
        $this->assertSame('', $this->run_task());

        $this->assertSame(2, $this->plans());
    }

    /**
     * A template hidden after the task was queued ends the task instead of throwing.
     *
     * @return void
     */
    public function test_a_hidden_template_finishes_without_plans(): void {
        $template = new template($this->templateid);
        $template->set('visible', 0);
        $template->update();

        $this->assertStringContainsString('the template is hidden', $this->run_task());

        $this->assertSame(0, $this->plans());
    }

    /**
     * A task user who can no longer view the template ends the task instead of throwing.
     *
     * @return void
     */
    public function test_a_user_who_cannot_view_the_template_finishes_without_plans(): void {
        $user = $this->getDataGenerator()->create_user();
        $this->setUser($user);
        $this->assertFalse((new template($this->templateid))->can_read());

        $this->assertStringContainsString('cannot view the template', $this->run_task());

        $this->assertSame(0, $this->plans());
    }

    /**
     * Competencies turned off after the task was queued end the task instead of throwing.
     *
     * @return void
     */
    public function test_disabled_competencies_finish_without_plans(): void {
        set_config('enabled', 0, 'core_competency');

        $this->assertStringContainsString('competencies are disabled', $this->run_task());

        $this->assertSame(0, $this->plans());
    }

    /**
     * A cohort row gone while its relation stays ends the task instead of throwing.
     *
     * @return void
     */
    public function test_a_missing_cohort_finishes_without_plans(): void {
        global $DB;

        $DB->delete_records('cohort', ['id' => $this->cohort->id]);

        $this->assertStringContainsString('the cohort no longer exists', $this->run_task());

        $this->assertSame(0, $this->plans());
    }

    /**
     * A hidden cohort the task user may not view ends the task instead of throwing.
     *
     * @return void
     */
    public function test_a_hidden_cohort_the_user_cannot_view_finishes_without_plans(): void {
        global $DB;

        $DB->set_field('cohort', 'visible', 0, ['id' => $this->cohort->id]);
        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        $systemcontext = \context_system::instance();
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $systemcontext->id);
        role_assign($roleid, (int) $user->id, $systemcontext->id);
        $this->setUser($user);
        $this->assertTrue((new template($this->templateid))->can_read());
        $this->assertFalse(has_capability('moodle/cohort:view', $systemcontext));

        $this->assertStringContainsString('cannot view the hidden cohort', $this->run_task());

        $this->assertSame(0, $this->plans());
    }

    /**
     * Two runs for the same pair are serialised: while the lock is held elsewhere the task
     * creates nothing and throws, so core retries it; with the lock free (the control above,
     * test_the_task_creates_the_plans) it creates the plans.
     *
     * @return void
     */
    public function test_the_task_waits_for_a_run_of_the_same_pair(): void {
        global $CFG;
        require_once(__DIR__ . '/../fixtures/refusing_lock_factory.php');
        $CFG->lock_factory = '\\local_dimensions\\refusing_lock_factory';

        try {
            $this->run_task();
            $this->fail('The task ran without the lock.');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_plans_busy', $e->errorcode);
        } finally {
            unset($CFG->lock_factory);
        }
        $this->assertSame(0, $this->plans());
    }

    /**
     * A cohort taken off the template while the task waits for another run gets no plan.
     *
     * Change that must make it fail: ask for the relation before the lock.
     *
     * @return void
     */
    public function test_a_cohort_removed_during_the_wait_gets_no_plan(): void {
        require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
        $asked = false;
        \local_dimensions\held_lock_factory::$meanwhile = function () use (&$asked): void {
            $asked = true;
            api::delete_template_cohort($this->templateid, (int) $this->cohort->id);
        };
        $this->with_held([], fn() => $this->run_task());

        $this->assertTrue($asked, 'Control: the task waited for the lock.');
        $this->assertSame(0, $this->plans());
    }

    /**
     * Two cohorts that share a member are serialised too: the lock is the template's, not the pair's.
     *
     * While another run holds the template's lock, neither the second cohort's task nor a single plan
     * added from the hub creates anything; once it is free the shared member gets one plan.
     *
     * @return void
     */
    public function test_plans_of_one_template_are_created_one_run_at_a_time(): void {
        global $DB;
        $shared = $this->getDataGenerator()->create_user();
        $second = $this->getDataGenerator()->create_cohort();
        cohort_add_member($this->cohort->id, $shared->id);
        cohort_add_member($second->id, $shared->id);
        api::create_template_cohort($this->templateid, (int) $second->id);
        $task = new sync_template_cohort();
        $task->set_custom_data(['templateid' => $this->templateid, 'cohortid' => (int) $second->id]);

        // The locks a run for the first cohort holds, for another process to be holding below.
        require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
        $held = $this->locks_taken(fn() => $this->run_task());
        $this->assertSame(3, $this->plans(), 'Control: the first cohort ran and gave its three members a plan.');
        $DB->delete_records('competency_plan', ['templateid' => $this->templateid]);
        $attempts = [
            'the second cohort' => fn() => $task->execute(),
            'a single plan' => fn() => add_template_user_plan::execute($this->templateid, (int) $shared->id),
        ];
        foreach ($attempts as $label => $attempt) {
            try {
                $this->with_held($held, $attempt);
                $this->fail("Plans were created for $label during another run of the template.");
            } catch (\moodle_exception $e) {
                $this->assertSame('central_plans_busy', $e->errorcode, $label);
            }
            $this->assertSame(0, $this->plans(), $label);
        }

        // Another template's plans do not wait.
        $other = (int) $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_template(['visible' => 1])->get('id');
        $this->with_held($held, fn() => add_template_user_plan::execute($other, (int) $shared->id));
        $this->assertSame(1, $DB->count_records('competency_plan', ['templateid' => $other]));

        $this->run_task();
        $task->execute();
        $this->assertSame(1, $DB->count_records('competency_plan', [
            'templateid' => $this->templateid,
            'userid' => $shared->id,
        ]));
    }

    /**
     * The lock keys an action takes.
     *
     * @param callable $action The action.
     * @return array
     */
    private function locks_taken(callable $action): array {
        held_lock_factory::$taken = [];
        $this->with_held([], $action);
        return held_lock_factory::$taken;
    }

    /**
     * Run an action while another process holds some locks.
     *
     * @param array $held The lock keys held elsewhere.
     * @param callable $action The action.
     * @return void
     */
    private function with_held(array $held, callable $action): void {
        global $CFG;
        held_lock_factory::$held = $held;
        $CFG->lock_factory = '\\local_dimensions\\held_lock_factory';
        try {
            $action();
        } finally {
            unset($CFG->lock_factory);
            held_lock_factory::$held = [];
        }
    }
}
