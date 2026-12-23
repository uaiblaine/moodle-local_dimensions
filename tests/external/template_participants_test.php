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

use core_competency\api;
use core_competency\plan;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the template participant external functions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\list_template_participants::class)]
#[CoversClass(\local_dimensions\external\add_template_user_plan::class)]
#[CoversClass(\local_dimensions\external\unlink_template_user_plan::class)]
#[CoversClass(\local_dimensions\external\delete_template_user_plan::class)]
final class template_participants_test extends \advanced_testcase {
    /**
     * Make a visible template, a cohort with two members, and one extra non-cohort user.
     *
     * @return array [int templateid, int cohortid, array cohortuserids, int extrauserid]
     */
    private function fixture(): array {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $template = $ccg->create_template(['visible' => 1]);
        $cohort = $this->getDataGenerator()->create_cohort();
        $u1 = $this->getDataGenerator()->create_user(['lastname' => 'Alpha']);
        $u2 = $this->getDataGenerator()->create_user(['lastname' => 'Bravo']);
        $u3 = $this->getDataGenerator()->create_user(['lastname' => 'Charlie']);
        cohort_add_member($cohort->id, $u1->id);
        cohort_add_member($cohort->id, $u2->id);
        return [(int) $template->get('id'), (int) $cohort->id, [(int) $u1->id, (int) $u2->id], (int) $u3->id];
    }

    /**
     * add creates a linked plan (idempotent); list shows linked-only by default with origin columns.
     *
     * @return void
     */
    public function test_add_and_list(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid, $cohortusers, $extra] = $this->fixture();
        api::create_template_cohort($templateid, $cohortid);
        api::create_plans_from_template_cohort($templateid, $cohortid, false);

        $created = add_template_user_plan::execute($templateid, $extra);
        $this->assertTrue($created['created']);
        $this->assertFalse(add_template_user_plan::execute($templateid, $extra)['created']);

        $list = list_template_participants::execute($templateid, 0, '', false, 0, 50);
        $this->assertSame(3, $list['total']);
        $byuser = [];
        foreach ($list['items'] as $item) {
            $byuser[$item['userid']] = $item;
            $this->assertFalse($item['isindividual']);
        }
        $this->assertNotSame('', $byuser[$cohortusers[0]]['cohorts']);
        $this->assertSame('', $byuser[$extra]['cohorts']);
    }

    /**
     * The cohort filter restricts to that cohort's members.
     *
     * @return void
     */
    public function test_cohort_filter(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, $cohortid, , $extra] = $this->fixture();
        api::create_template_cohort($templateid, $cohortid);
        api::create_plans_from_template_cohort($templateid, $cohortid, false);
        add_template_user_plan::execute($templateid, $extra);

        $list = list_template_participants::execute($templateid, $cohortid, '', false, 0, 50);
        $this->assertSame(2, $list['total']);
    }

    /**
     * unlink hides the plan from the default list and shows it when individuals are included.
     *
     * @return void
     */
    public function test_unlink_makes_individual(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, , , $extra] = $this->fixture();
        add_template_user_plan::execute($templateid, $extra);
        $plans = api::list_plans_for_template($templateid);
        $planid = (int) reset($plans)->get('id');

        unlink_template_user_plan::execute($planid);
        $this->assertSame(0, list_template_participants::execute($templateid, 0, '', false, 0, 50)['total']);
        $withindividual = list_template_participants::execute($templateid, 0, '', true, 0, 50);
        $this->assertSame(1, $withindividual['total']);
        $this->assertTrue($withindividual['items'][0]['isindividual']);
        $plan = plan::get_record(['id' => $planid]);
        $this->assertNull($plan->get('templateid'));
        $this->assertSame($templateid, (int) $plan->get('origtemplateid'));
    }

    /**
     * delete removes the plan from the list.
     *
     * @return void
     */
    public function test_delete(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, , , $extra] = $this->fixture();
        add_template_user_plan::execute($templateid, $extra);
        $plans = api::list_plans_for_template($templateid);
        $planid = (int) reset($plans)->get('id');

        delete_template_user_plan::execute($planid);
        $this->assertSame(0, list_template_participants::execute($templateid, 0, '', true, 0, 50)['total']);
    }

    /**
     * Name search filters by user name.
     *
     * @return void
     */
    public function test_name_search(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, , , $extra] = $this->fixture();
        add_template_user_plan::execute($templateid, $extra);
        $this->assertSame(1, list_template_participants::execute($templateid, 0, 'Charlie', false, 0, 50)['total']);
        $this->assertSame(0, list_template_participants::execute($templateid, 0, 'Zzz', false, 0, 50)['total']);
    }

    /**
     * Each row says whether the caller may unlink or delete that plan: yes for the administrator,
     * no for a manager who only reads templates in the category the template lives in.
     *
     * @return void
     */
    public function test_each_row_reports_whether_the_caller_may_manage_the_plan(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $category = $this->getDataGenerator()->create_category();
        $categorycontext = \context_coursecat::instance((int) $category->id);
        $template = $ccg->create_template(['visible' => 1, 'contextid' => $categorycontext->id]);
        $templateid = (int) $template->get('id');
        $learner = $this->getDataGenerator()->create_user();
        add_template_user_plan::execute($templateid, (int) $learner->id);

        $rows = list_template_participants::execute($templateid, 0, '', false, 0, 50)['items'];
        $this->assertCount(1, $rows);
        $this->assertSame(1, $rows[0]['canmanage']);

        $viewer = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $categorycontext->id);
        role_assign($roleid, (int) $viewer->id, $categorycontext->id);
        $this->setUser($viewer);

        $rows = list_template_participants::execute($templateid, 0, '', false, 0, 50)['items'];
        $this->assertCount(1, $rows);
        $this->assertSame(0, $rows[0]['canmanage']);
    }

    /**
     * A plan unlinked from the template is listed and counted only for whoever may read its owner's plans.
     *
     * Both readers hold templateview in the template's category; one also holds planview over one of the three
     * learners. A draft asks for its own capability.
     *
     * @return void
     */
    public function test_an_unlinked_plan_needs_the_right_to_read_its_owners_plans(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $categorycontext = \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $templateid = (int) $ccg->create_template(['contextid' => $categorycontext->id])->get('id');
        $planids = [];
        $userids = [];
        foreach (['linked', 'read', 'draft', 'other'] as $label) {
            $userids[$label] = (int) $this->getDataGenerator()->create_user(['lastname' => $label])->id;
            add_template_user_plan::execute($templateid, $userids[$label]);
            $planids[$label] = (int) plan::get_record(['templateid' => $templateid, 'userid' => $userids[$label]])->get('id');
            if ($label !== 'linked') {
                unlink_template_user_plan::execute($planids[$label]);
            }
        }
        $DB->set_field('competency_plan', 'status', plan::STATUS_DRAFT, ['id' => $planids['draft']]);

        $viewer = $this->getDataGenerator()->create_user();
        $templaterole = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $templaterole, $categorycontext->id);
        role_assign($templaterole, (int) $viewer->id, $categorycontext->id);
        $listed = function (int $limitnum = 50) use ($templateid): array {
            $list = list_template_participants::execute($templateid, 0, '', true, 0, $limitnum);
            return [$list['total'], array_column($list['items'], 'planid')];
        };

        $this->setUser($viewer);
        $this->assertSame([1, [$planids['linked']]], $listed());

        $planrole = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:planview', CAP_ALLOW, $planrole, \context_system::instance()->id);
        foreach (['read', 'draft'] as $label) {
            role_assign($planrole, (int) $viewer->id, \context_user::instance($userids[$label])->id);
        }
        $this->assertSame([2, [$planids['linked'], $planids['read']]], $listed());
        // The total is of the readable ones on a short page too.
        $this->assertSame([2, [$planids['linked']]], $listed(1));

        assign_capability('moodle/competency:planviewdraft', CAP_ALLOW, $planrole, \context_system::instance()->id);
        $this->assertSame([3, [$planids['draft'], $planids['linked'], $planids['read']]], $listed());
    }

    /**
     * A learner holding only planmanageown may unlink and delete their own plan, as core and the
     * grid's canmanage allow, and neither on someone else's.
     *
     * @return void
     */
    public function test_an_owner_with_planmanageown_manages_only_their_own_plan(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, , [$ownerid, $otherid]] = $this->fixture();
        add_template_user_plan::execute($templateid, $ownerid);
        add_template_user_plan::execute($templateid, $otherid);
        $ownplanid = (int) plan::get_record(['templateid' => $templateid, 'userid' => $ownerid])->get('id');
        $otherplanid = (int) plan::get_record(['templateid' => $templateid, 'userid' => $otherid])->get('id');
        $roleid = $this->getDataGenerator()->create_role();
        $syscontextid = \context_system::instance()->id;
        assign_capability('moodle/competency:planmanageown', CAP_ALLOW, $roleid, $syscontextid);
        role_assign($roleid, $ownerid, $syscontextid);
        $this->setUser($ownerid);
        // The precondition: the owner holds planmanageown and not planmanage.
        $this->assertFalse(has_capability('moodle/competency:planmanage', \context_user::instance($ownerid)));
        $this->assertTrue(plan::can_manage_user($ownerid));

        foreach (['unlink', 'delete'] as $action) {
            try {
                $this->manage($action, $otherplanid);
                $this->fail("The owner could $action another learner's plan.");
            } catch (\required_capability_exception $e) {
                $this->assertSame('nopermissions', $e->errorcode);
            }
        }
        $this->assertSame($templateid, (int) plan::get_record(['id' => $otherplanid])->get('templateid'));

        $this->assertTrue($this->manage('unlink', $ownplanid)['success']);
        $this->assertNull(plan::get_record(['id' => $ownplanid])->get('templateid'));
        $this->assertTrue($this->manage('delete', $ownplanid)['success']);
        $this->assertFalse(plan::record_exists($ownplanid));
    }

    /**
     * Unlink or delete a plan through its web service.
     *
     * @param string $action unlink or delete.
     * @param int $planid The plan id.
     * @return array The service's result.
     */
    private function manage(string $action, int $planid): array {
        return $action === 'unlink'
            ? unlink_template_user_plan::execute($planid)
            : delete_template_user_plan::execute($planid);
    }

    /**
     * A template manager without planmanage over a user cannot learn whether that user holds a
     * plan from the template: the call is refused whether the plan exists or not, as core refuses
     * it. The administrator (the control) is told the plan already exists.
     *
     * @return void
     */
    public function test_add_does_not_tell_a_template_manager_who_holds_a_plan(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$templateid, , $cohortusers, $extra] = $this->fixture();
        api::create_plan_from_template($templateid, $cohortusers[0]);
        $this->assertFalse(add_template_user_plan::execute($templateid, $cohortusers[0])['created'], 'Control');

        $manager = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, \context_system::instance()->id);
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, \context_system::instance()->id);
        role_assign($roleid, (int) $manager->id, \context_system::instance()->id);
        $this->setUser($manager);

        foreach (['has a plan' => $cohortusers[0], 'has none' => $extra] as $label => $userid) {
            try {
                add_template_user_plan::execute($templateid, $userid);
                $this->fail("The call answered for a user who $label.");
            } catch (\required_capability_exception $e) {
                $this->assertSame('nopermissions', $e->errorcode, $label);
            }
        }
    }
}
