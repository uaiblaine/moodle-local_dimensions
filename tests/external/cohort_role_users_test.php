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

use core_competency\api as competencyapi;
use core_external\external_api;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the search of people who can be given a role over a template's cohorts.
 *
 * Every call goes through core's service door, as the picker's does.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\search_cohort_role_users::class)]
#[CoversClass(\local_dimensions\local\user_search::class)]
final class cohort_role_users_test extends \advanced_testcase {
    /**
     * resetAfterTest() does not restore superglobals, and the unaccent memo outlives the extension a test creates.
     *
     * @return void
     */
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        helper::reset_unaccent_memo();
        parent::tearDown();
    }

    /**
     * Managing roles in the system context is asked, and nothing else a manager of templates holds stands for it.
     *
     * @return void
     */
    public function test_managing_roles_is_asked_in_the_system(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $someone = $this->create_person('Someone');
        $roleid = $this->act_as_manager();
        $system = \context_system::instance();
        foreach (['templateview', 'templatemanage', 'planmanage', 'competencymanage'] as $capability) {
            assign_capability('moodle/competency:' . $capability, CAP_ALLOW, $roleid, $system->id);
        }
        // The same viewer is answered by the search of who can be assigned a plan.
        $assignable = $this->call('local_dimensions_search_assignable_users', $templateid, 'Kappa');
        $this->assertContains($someone, array_column($assignable['data']['items'], 'id'));

        $refused = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa');
        $this->assertTrue($refused['error']);
        $this->assertSame('nopermissions', $refused['exception']->errorcode);

        assign_capability('moodle/role:manage', CAP_ALLOW, $roleid, $system->id);
        $this->assertSame([$someone], $this->found($templateid, 'Kappa'));
    }

    /**
     * Reading templates is asked in the template's own context: a right over one category opens no template of another.
     *
     * @return void
     */
    public function test_reading_templates_is_asked_where_the_template_is(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $here = \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $there = \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $templateid = $this->create_template(['contextid' => $here->id]);
        $elsewhere = $this->create_template(['contextid' => $there->id]);
        $someone = $this->create_person('Someone');
        $roleid = $this->act_as_manager();
        assign_capability('moodle/role:manage', CAP_ALLOW, $roleid, \context_system::instance()->id);
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $there->id);

        $refused = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa');
        $this->assertTrue($refused['error']);
        $this->assertSame('nopermissions', $refused['exception']->errorcode);
        $this->assertSame([$someone], $this->found($elsewhere, 'Kappa'));

        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $here->id);
        $this->assertSame([$someone], $this->found($templateid, 'Kappa'));
    }

    /**
     * A template that is not there is an error and never an empty list, which is how a picker that named none went unseen.
     *
     * @return void
     */
    public function test_a_template_that_is_not_there_is_an_error(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $someone = $this->create_person('Someone');
        foreach ([0, $templateid + 1000] as $missing) {
            $refused = $this->call('local_dimensions_search_cohort_role_users', $missing, 'Kappa');
            $this->assertTrue($refused['error'], (string) $missing);
            $this->assertSame('invalidtemplate', $refused['exception']->errorcode);
        }
        $this->assertSame([$someone], $this->found($templateid, 'Kappa'));
    }

    /**
     * The guest is refused as a guest, before anything is looked for.
     *
     * @return void
     */
    public function test_the_guest_is_refused_first(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $someone = $this->create_person('Someone');
        $this->assertSame([$someone], $this->found($templateid, 'Kappa'));

        $this->setGuestUser();
        foreach ([$templateid, $templateid + 1000] as $asked) {
            $refused = $this->call('local_dimensions_search_cohort_role_users', $asked, 'Kappa');
            $this->assertTrue($refused['error']);
            $this->assertSame('noguest', $refused['exception']->errorcode);
        }
    }

    /**
     * Nothing is answered while competencies are off.
     *
     * @return void
     */
    public function test_competencies_have_to_be_on(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $someone = $this->create_person('Someone');
        $this->assertSame([$someone], $this->found($templateid, 'Kappa'));

        set_config('enabled', 0, 'core_competency');
        $this->assertTrue($this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa')['error']);
    }

    /**
     * Whoever has a plan of the template can be given a role over its cohorts, and is left out of the plan's picker alone.
     *
     * @return void
     */
    public function test_a_person_with_a_plan_of_the_template_is_found(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $planned = $this->create_person('Planned');
        $free = $this->create_person('Unplanned');
        add_template_user_plan::execute($templateid, $planned);

        $assignable = $this->call('local_dimensions_search_assignable_users', $templateid, 'Kappa');
        $this->assertSame([$free], array_column($assignable['data']['items'], 'id'));
        $this->assertSame([$planned, $free], $this->found($templateid, 'Kappa'));
    }

    /**
     * The search offers exactly the accounts that assigning accepts, whoever is on the site.
     *
     * @return void
     */
    public function test_it_offers_who_assigning_accepts(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $cohortid = (int) $this->getDataGenerator()->create_cohort()->id;
        competencyapi::create_template_cohort($templateid, $cohortid);
        $roleid = (int) $this->getDataGenerator()->create_role();
        set_role_contextlevels($roleid, [CONTEXT_USER]);
        $active = $this->create_person('Active');
        $this->create_person('Suspended', ['suspended' => 1]);
        $this->create_person('Unconfirmed', ['confirmed' => 0]);
        $deleted = $this->create_person('Deleted');
        delete_user($DB->get_record('user', ['id' => $deleted]));

        $accepted = [];
        foreach ($DB->get_fieldset('user', 'id') as $userid) {
            try {
                add_cohort_role::execute($templateid, (int) $userid, $roleid, $cohortid);
                $accepted[] = (int) $userid;
            } catch (\moodle_exception $e) {
                $this->assertFalse($DB->record_exists('tool_cohortroles', ['userid' => $userid]));
            }
        }
        $this->assertEqualsCanonicalizing([$active, (int) get_admin()->id], $accepted);
        $this->assertEqualsCanonicalizing($accepted, $this->found($templateid, ''));
    }

    /**
     * Identity fields follow core's rule in the system context: the ones the site lists, for whoever may see them, and no
     * other column, whatever showuseridentity says. What is not shown is not searched.
     *
     * @return void
     */
    public function test_identity_fields_follow_cores_rule(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('showuseridentity', 'email,password');
        $category = \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $templateid = $this->create_template(['contextid' => $category->id]);
        $someone = $this->create_person('Someone', ['email' => 'kappa.someone@example.com', 'idnumber' => 'EMPK-1']);
        $roleid = $this->act_as_manager();
        $system = \context_system::instance();
        assign_capability('moodle/role:manage', CAP_ALLOW, $roleid, $system->id);
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $system->id);
        // In the template's category alone: the people are the whole site's.
        assign_capability('moodle/site:viewuseridentity', CAP_ALLOW, $roleid, $category->id);

        $byname = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa')['data']['items'];
        $this->assertSame([['id' => $someone, 'fullname' => 'Kappa Someone', 'identity' => '']], $byname);
        $this->assertSame([], $this->found($templateid, 'kappa.someone@'));

        assign_capability('moodle/site:viewuseridentity', CAP_ALLOW, $roleid, $system->id, true);
        $byemail = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'kappa.someone@')['data']['items'];
        $this->assertSame('kappa.someone@example.com', $byemail[0]['identity']);
        $this->assertSame([], $this->found($templateid, 'EMPK-1'));
    }

    /**
     * A page holds no more than its cap, whatever is asked, and the total says whether others follow.
     *
     * @return void
     */
    public function test_a_page_is_capped_and_says_whether_others_follow(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $templateid = $this->create_template();
        $ids = array_map(fn(string $lastname): int => $this->create_person($lastname), ['Ada', 'Bia', 'Cid']);

        $first = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa', 0, 2)['data'];
        $this->assertSame([array_slice($ids, 0, 2), 3], [array_column($first['items'], 'id'), $first['total']]);
        $last = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa', 2, 2)['data'];
        $this->assertSame([array_slice($ids, 2), 3], [array_column($last['items'], 'id'), $last['total']]);

        for ($i = 0; $i < 100; $i++) {
            $this->create_person(sprintf('Zed %03d', $i));
        }
        $capped = $this->call('local_dimensions_search_cohort_role_users', $templateid, 'Kappa', 0, 5000)['data'];
        $this->assertCount(100, $capped['items']);
        $this->assertSame(101, $capped['total']);
    }

    /**
     * A name is found without its accents.
     *
     * @return void
     */
    public function test_a_name_is_found_without_its_accents(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        if ($DB->get_dbfamily() === 'postgres' && !helper::ensure_unaccent()) {
            $this->markTestSkipped('PostgreSQL unaccent extension is unavailable in this environment.');
        }
        $templateid = $this->create_template();
        $someone = $this->create_person('Conceição');
        $this->assertSame([$someone], $this->found($templateid, 'conceicao'));
    }

    /**
     * A template.
     *
     * @param array $more What differs from a visible one of the site.
     * @return int Its id.
     */
    private function create_template(array $more = []): int {
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        return (int) $generator->create_template($more + ['visible' => 1])->get('id');
    }

    /**
     * A person whose first name is Kappa.
     *
     * @param string $lastname Their last name.
     * @param array $more What else the account has.
     * @return int Their id.
     */
    private function create_person(string $lastname, array $more = []): int {
        return (int) $this->getDataGenerator()->create_user(['firstname' => 'Kappa', 'lastname' => $lastname] + $more)->id;
    }

    /**
     * Become a user who holds a role in the system context with no capability of its own.
     *
     * @return int The role.
     */
    private function act_as_manager(): int {
        $roleid = (int) $this->getDataGenerator()->create_role();
        $manager = $this->getDataGenerator()->create_user(['firstname' => 'Man', 'lastname' => 'Ager']);
        role_assign($roleid, (int) $manager->id, \context_system::instance()->id);
        $this->setUser($manager);
        return $roleid;
    }

    /**
     * Call one of the two searches as the picker does.
     *
     * @param string $service The service.
     * @param int $templateid The template.
     * @param string $query The text.
     * @param int $limitfrom The offset.
     * @param int $limitnum The page size.
     * @return array Core's answer: error, and data or exception.
     */
    private function call(string $service, int $templateid, string $query, int $limitfrom = 0, int $limitnum = 25): array {
        accesslib_clear_all_caches_for_unit_testing();
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function($service, [
            'templateid' => $templateid,
            'query' => $query,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
        ], true);
    }

    /**
     * The people found, in their order.
     *
     * @param int $templateid The template.
     * @param string $query The text.
     * @return array Their ids.
     */
    private function found(int $templateid, string $query): array {
        $answer = $this->call('local_dimensions_search_cohort_role_users', $templateid, $query);
        $this->assertFalse($answer['error'], json_encode($answer['exception'] ?? null));
        return array_column($answer['data']['items'], 'id');
    }
}
