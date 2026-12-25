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
 * Tests for the template_delete_check external function.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\plan;
use core_competency\template;
use core_external\external_api;
use local_dimensions\helper;

/**
 * Tests that the question asked before a template is deleted counts its plans now, for the people core lets delete it.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers \local_dimensions\external\template_delete_check
 */
final class template_delete_check_test extends \advanced_testcase {
    /**
     * Drop the sesskey the calls plant in $_POST, which resetAfterTest() does not restore.
     *
     * @return void
     */
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        parent::tearDown();
    }

    /**
     * Call the web service as the current user.
     *
     * @param int $templateid The template.
     * @return array core's response: error, data and exception.
     */
    private function check(int $templateid): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function('local_dimensions_template_delete_check', ['templateid' => $templateid]);
    }

    /**
     * A template of a category, with no plan.
     *
     * @return array Keys: context, templateid.
     */
    private function fixture(): array {
        $this->resetAfterTest();
        $this->setAdminUser();
        $context = \context_coursecat::instance($this->getDataGenerator()->create_category()->id);
        $template = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_template(['contextid' => $context->id]);
        return ['context' => $context, 'templateid' => (int) $template->get('id')];
    }

    /**
     * Create a plan of a template for a new user.
     *
     * @param int $templateid The template.
     * @param int $status The plan's status.
     * @return void
     */
    private function add_plan(int $templateid, int $status = plan::STATUS_ACTIVE): void {
        $this->getDataGenerator()->get_plugin_generator('core_competency')->create_plan([
            'userid' => $this->getDataGenerator()->create_user()->id,
            'templateid' => $templateid,
            'status' => $status,
        ]);
    }

    /**
     * The number is the one of now, whatever the plans' status: those core unlinks or deletes with the template.
     *
     * @return void
     */
    public function test_the_count_is_the_one_core_acts_on(): void {
        $f = $this->fixture();
        $other = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_template();
        $this->add_plan((int) $other->get('id'));
        $listed = helper::count_plans_by_template([$f['templateid']])[$f['templateid']] ?? 0;
        $this->assertSame(['error' => false, 'data' => ['plancount' => 0, 'completedcount' => 0]], $this->check($f['templateid']));
        $this->assertFalse(api::template_has_related_data($f['templateid']));

        // After the page was drawn.
        $this->assertSame(0, $listed, 'Control: what the page says');
        $this->add_plan($f['templateid']);
        $this->add_plan($f['templateid'], plan::STATUS_COMPLETE);
        $this->assertSame(['error' => false, 'data' => ['plancount' => 2, 'completedcount' => 1]], $this->check($f['templateid']));
        $this->assertTrue(api::template_has_related_data($f['templateid']));

        // Asking deletes nothing, and the deletion that takes the plans takes that many.
        $this->assertTrue(template::record_exists($f['templateid']));
        $before = plan::count_records();
        $this->assertTrue(api::delete_template($f['templateid'], true));
        $this->assertSame($before - 2, plan::count_records());
    }

    /**
     * Core refuses to delete a template and keep its plans while one of them is completed, and only then.
     *
     * The dialogue takes that choice away on this fact: were core to unlink a completed plan, the choice should be
     * given back.
     *
     * @return void
     */
    public function test_core_unlinks_no_completed_plan(): void {
        $f = $this->fixture();
        $this->add_plan($f['templateid']);
        $this->add_plan($f['templateid'], plan::STATUS_COMPLETE);
        $this->assertSame(1, $this->check($f['templateid'])['data']['completedcount']);
        try {
            api::delete_template($f['templateid'], false);
            $this->fail('Core unlinked a completed plan.');
        } catch (\coding_exception $e) {
            // Moodle 4.5's own spelling.
            $this->assertStringContainsString('Only draft or active plan can be unliked', $e->getMessage());
        }

        // Control: the same deletion with plans of every other status.
        $other = (int) $this->getDataGenerator()->get_plugin_generator('core_competency')->create_template()->get('id');
        $statuses = [plan::STATUS_DRAFT, plan::STATUS_ACTIVE, plan::STATUS_WAITING_FOR_REVIEW, plan::STATUS_IN_REVIEW];
        foreach ($statuses as $status) {
            $this->add_plan($other, $status);
        }
        $this->assertSame(['plancount' => 4, 'completedcount' => 0], $this->check($other)['data']);
        $this->assertTrue(api::delete_template($other, false));
        $this->assertSame(4, plan::count_records(['origtemplateid' => $other]));
    }

    /**
     * Only somebody who may delete the template is answered: a manager of its category is; one who reads it there,
     * one who manages another category and one with nothing are not.
     *
     * @return void
     */
    public function test_only_who_may_delete_is_answered(): void {
        $f = $this->fixture();
        $dg = $this->getDataGenerator();
        $this->add_plan($f['templateid']);
        $elsewhere = \context_coursecat::instance($dg->create_category()->id);
        $people = [
            'manager here' => ['templatemanage', $f['context'], null],
            'reader here' => ['templateview', $f['context'], 'nopermissions'],
            'manager elsewhere' => ['templatemanage', $elsewhere, 'nopermissions'],
            'nobody' => [null, null, 'nopermissions'],
        ];
        foreach ($people as $who => [$capability, $context, $refusal]) {
            $user = $dg->create_user();
            if ($capability !== null) {
                $roleid = $dg->create_role();
                assign_capability('moodle/competency:' . $capability, CAP_ALLOW, $roleid, $context->id, true);
                role_assign($roleid, $user->id, $context->id);
            }
            $this->setUser($user);
            $response = $this->check($f['templateid']);
            $this->assertSame($refusal, $response['error'] ? $response['exception']->errorcode : null, $who);
            $answer = $refusal === null ? ['plancount' => 1, 'completedcount' => 0] : null;
            $this->assertSame($answer, $response['data'] ?? null, $who);
            // The same people core lets delete it.
            $this->assertSame($refusal === null, (new template($f['templateid']))->can_manage(), $who);
        }
    }

    /**
     * Nobody is answered while competencies are disabled, nor about a template that does not exist.
     *
     * @return void
     */
    public function test_disabled_competencies_and_missing_templates_are_refused(): void {
        $f = $this->fixture();
        $this->assertFalse($this->check($f['templateid'])['error'], 'Control');
        foreach ([$f['templateid'] + 1000, 0] as $missing) {
            $response = $this->check($missing);
            $this->assertTrue($response['error']);
            $this->assertSame('invalidrecord', $response['exception']->errorcode);
        }

        set_config('enabled', 0, 'core_competency');
        $response = $this->check($f['templateid']);
        $this->assertTrue($response['error']);
        $this->assertSame('competenciesarenotenabled', $response['exception']->errorcode);
    }
}
