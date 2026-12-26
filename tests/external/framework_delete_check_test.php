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
 * Tests for the framework_delete_check external function.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\competency_framework;
use core_external\external_api;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests that the question asked before a structure is deleted answers as core's deletion does, to the same people.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(framework_delete_check::class)]
final class framework_delete_check_test extends \advanced_testcase {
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
     * @param int $frameworkid The structure.
     * @return array core's response: error, data and exception.
     */
    private function check(int $frameworkid): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function('local_dimensions_framework_delete_check', ['frameworkid' => $frameworkid]);
    }

    /**
     * A structure of a category, one competency in it.
     *
     * @return array Keys: context, frameworkid, competencyid.
     */
    private function fixture(): array {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $context = \context_coursecat::instance($this->getDataGenerator()->create_category()->id);
        $framework = $ccg->create_framework(['contextid' => $context->id]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        return [
            'context' => $context,
            'frameworkid' => (int) $framework->get('id'),
            'competencyid' => (int) $competency->get('id'),
        ];
    }

    /**
     * The answer is core's: no while a competency of the structure is in use, yes once none is.
     *
     * @return void
     */
    public function test_the_answer_is_what_core_then_does(): void {
        $f = $this->fixture();
        $course = $this->getDataGenerator()->create_course();
        api::add_competency_to_course($course->id, $f['competencyid']);

        $this->assertSame(
            ['error' => false, 'data' => ['candelete' => false, 'competencycount' => 1]],
            $this->check($f['frameworkid'])
        );
        $this->assertFalse(api::delete_framework($f['frameworkid']));

        api::remove_competency_from_course($course->id, $f['competencyid']);
        $this->assertSame(
            ['error' => false, 'data' => ['candelete' => true, 'competencycount' => 1]],
            $this->check($f['frameworkid'])
        );
        // Asking deletes nothing.
        $this->assertTrue(competency_framework::record_exists($f['frameworkid']));
        $this->assertTrue(api::delete_framework($f['frameworkid']));
    }

    /**
     * The question names how many competencies go now, at every level, not how many the page listed.
     *
     * @return void
     */
    public function test_the_count_is_the_one_of_now(): void {
        $f = $this->fixture();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $elsewhere = $ccg->create_framework(['contextid' => $f['context']->id]);
        $ccg->create_competency(['competencyframeworkid' => $elsewhere->get('id')]);
        $listed = array_column(helper::framework_rows($f['context']), 'competencycount', 'id');
        $this->assertSame(1, (int) $listed[$f['frameworkid']], 'Control: what the page says');

        // After the page: one competency beside the first and one under it.
        $ccg->create_competency(['competencyframeworkid' => $f['frameworkid']]);
        $ccg->create_competency(['competencyframeworkid' => $f['frameworkid'], 'parentid' => $f['competencyid']]);
        $this->assertSame(
            ['error' => false, 'data' => ['candelete' => true, 'competencycount' => 3]],
            $this->check($f['frameworkid'])
        );
    }

    /**
     * Only somebody who may delete the structure is answered: a manager of its category is, one who reads it there
     * or manages another category is not.
     *
     * @return void
     */
    public function test_only_who_may_delete_is_answered(): void {
        $f = $this->fixture();
        $dg = $this->getDataGenerator();
        $elsewhere = \context_coursecat::instance($dg->create_category()->id);
        $people = [
            'manager here' => ['competencymanage', $f['context'], null],
            'reader here' => ['competencyview', $f['context'], 'nopermissions'],
            'manager elsewhere' => ['competencymanage', $elsewhere, 'nopermissions'],
        ];
        foreach ($people as $who => [$capability, $context, $refusal]) {
            $roleid = $dg->create_role();
            assign_capability('moodle/competency:' . $capability, CAP_ALLOW, $roleid, $context->id, true);
            $user = $dg->create_user();
            role_assign($roleid, $user->id, $context->id);
            $this->setUser($user);
            $response = $this->check($f['frameworkid']);
            $this->assertSame($refusal, $response['error'] ? $response['exception']->errorcode : null, $who);
        }
    }

    /**
     * Nobody is answered while competencies are disabled, nor about a structure that does not exist.
     *
     * @return void
     */
    public function test_disabled_competencies_and_missing_structures_are_refused(): void {
        $f = $this->fixture();
        $response = $this->check($f['frameworkid'] + 1000);
        $this->assertTrue($response['error']);
        $this->assertSame('framework_gone', $response['exception']->errorcode);

        set_config('enabled', 0, 'core_competency');
        $response = $this->check($f['frameworkid']);
        $this->assertTrue($response['error']);
        $this->assertSame('competenciesarenotenabled', $response['exception']->errorcode);
    }
}
