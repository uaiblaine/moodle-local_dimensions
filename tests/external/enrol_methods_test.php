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
use local_dimensions\task\process_enrol_method;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the Enrolment methods tab web services.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\list_enrol_competencies::class)]
#[CoversClass(\local_dimensions\external\list_enrol_courses::class)]
#[CoversClass(\local_dimensions\external\queue_enrol_action::class)]
#[CoversClass(\local_dimensions\external\get_enrol_queue_status::class)]
#[CoversClass(\local_dimensions\external\set_enrol_instance_status::class)]
#[CoversClass(\local_dimensions\local\enrol_methods::class)]
final class enrol_methods_test extends \advanced_testcase {
    /**
     * Two competencies over two courses in different categories, plus a linked cohort.
     *
     * Competency 1 links course A (category A) and course B (category B); competency 2 links
     * only course B.
     *
     * @return array Keys: templateid, comp1id, comp2id, coursea, courseb, cataid, catbid,
     *               cohortid, studentroleid.
     */
    private function build_fixture(): array {
        global $DB;

        $dg = $this->getDataGenerator();
        $lpg = $dg->get_plugin_generator('core_competency');
        $framework = $lpg->create_framework();
        $comp1 = $lpg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $comp2 = $lpg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $template = $lpg->create_template();
        $lpg->create_template_competency([
            'templateid' => $template->get('id'),
            'competencyid' => $comp1->get('id'),
        ]);
        $lpg->create_template_competency([
            'templateid' => $template->get('id'),
            'competencyid' => $comp2->get('id'),
        ]);
        $cata = $dg->create_category(['name' => 'Category A']);
        $catb = $dg->create_category(['name' => 'Category B']);
        $coursea = $dg->create_course(['category' => $cata->id, 'shortname' => 'CA']);
        $courseb = $dg->create_course(['category' => $catb->id, 'shortname' => 'CB']);
        $lpg->create_course_competency(['competencyid' => $comp1->get('id'), 'courseid' => $coursea->id]);
        $lpg->create_course_competency(['competencyid' => $comp1->get('id'), 'courseid' => $courseb->id]);
        $lpg->create_course_competency(['competencyid' => $comp2->get('id'), 'courseid' => $courseb->id]);
        $cohort = $dg->create_cohort();
        competencyapi::create_template_cohort($template->get('id'), $cohort->id);
        $studentrole = $DB->get_record('role', ['shortname' => 'student'], '*', MUST_EXIST);

        return [
            'templateid' => (int) $template->get('id'),
            'comp1id' => (int) $comp1->get('id'),
            'comp2id' => (int) $comp2->get('id'),
            'coursea' => $coursea,
            'courseb' => $courseb,
            'cataid' => (int) $cata->id,
            'catbid' => (int) $catb->id,
            'cohortid' => (int) $cohort->id,
            'studentroleid' => (int) $studentrole->id,
        ];
    }

    /**
     * A user with template management sitewide but enrolment capabilities only in some courses.
     *
     * @param array $capcourses Course records the user may configure.
     * @return int User id.
     */
    private function create_restricted_manager(array $capcourses): int {
        $dg = $this->getDataGenerator();
        $user = $dg->create_user();
        $syscontext = \context_system::instance();
        $sysroleid = $dg->create_role(['shortname' => 'tplmanager']);
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $sysroleid, $syscontext->id);
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $sysroleid, $syscontext->id);
        role_assign($sysroleid, $user->id, $syscontext->id);
        $courseroleid = $dg->create_role(['shortname' => 'enroladmin']);
        foreach (process_enrol_method::REQUIRED_CAPS as $cap) {
            assign_capability($cap, CAP_ALLOW, $courseroleid, $syscontext->id);
        }
        // No enrolment, so the role itself must open the course, as a manager's does.
        assign_capability('moodle/course:view', CAP_ALLOW, $courseroleid, $syscontext->id);
        foreach ($capcourses as $course) {
            role_assign($courseroleid, $user->id, \context_course::instance($course->id)->id);
        }
        return (int) $user->id;
    }

    /**
     * Competency counts respect the per-course capability filter and omit empty competencies.
     *
     * @return void
     */
    public function test_list_competencies_filters_by_capability(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $userid = $this->create_restricted_manager([$fixture['coursea']]);
        $this->setUser($userid);

        $result = list_enrol_competencies::execute($fixture['templateid'], 0, false, true);
        $result = \core_external\external_api::clean_returnvalue(list_enrol_competencies::execute_returns(), $result);

        // Only competency 1 survives (course A); competency 2 has no configurable course.
        $this->assertSame(1, $result['total']);
        $this->assertCount(1, $result['items']);
        $this->assertSame($fixture['comp1id'], (int) $result['items'][0]['competencyid']);
        $this->assertSame(1, (int) $result['items'][0]['coursecount']);
        $this->assertSame(1, $result['totalcourses']);

        // Bootstrap: student is eligible and preselected; only course A's category is offered.
        $roleids = array_map('intval', array_column($result['bootstrap']['roles'], 'id'));
        $this->assertContains($fixture['studentroleid'], $roleids);
        $this->assertSame($fixture['studentroleid'], (int) $result['bootstrap']['defaultroleid']);
        $catids = array_map('intval', array_column($result['bootstrap']['categories'], 'id'));
        $this->assertSame([$fixture['cataid']], $catids);
        $this->assertTrue($result['bootstrap']['cohortenabled']);
        $this->assertTrue($result['bootstrap']['selfenabled']);
    }

    /**
     * Category and hidden filters plus pagination behave as declared.
     *
     * @return void
     */
    public function test_list_competencies_filters_and_pagination(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();

        // As admin both competencies list; page size 1 still reports total 2.
        $result = list_enrol_competencies::execute($fixture['templateid'], 0, false, false, '', 0, 1);
        $this->assertSame(2, $result['total']);
        $this->assertCount(1, $result['items']);
        $this->assertSame(2, $result['totalcourses']);

        // Category filter: category A only reaches competency 1 via course A.
        $result = list_enrol_competencies::execute($fixture['templateid'], $fixture['cataid']);
        $this->assertSame(1, $result['total']);
        $this->assertSame($fixture['comp1id'], (int) $result['items'][0]['competencyid']);

        // Hidden courses are excluded by default and included on demand.
        $DB->set_field('course', 'visible', 0, ['id' => $fixture['coursea']->id]);
        $result = list_enrol_competencies::execute($fixture['templateid'], $fixture['cataid']);
        $this->assertSame(0, $result['total']);
        $result = list_enrol_competencies::execute($fixture['templateid'], $fixture['cataid'], true);
        $this->assertSame(1, $result['total']);

        // Competency name filter: case- and accent-insensitive.
        $DB->set_field('course', 'visible', 1, ['id' => $fixture['coursea']->id]);
        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $lpg->create_framework();
        $accented = $lpg->create_competency([
            'competencyframeworkid' => $framework->get('id'),
            'shortname' => 'Comunicação avançada',
        ]);
        $lpg->create_template_competency([
            'templateid' => $fixture['templateid'],
            'competencyid' => $accented->get('id'),
        ]);
        $lpg->create_course_competency([
            'competencyid' => $accented->get('id'),
            'courseid' => $fixture['coursea']->id,
        ]);
        $result = list_enrol_competencies::execute($fixture['templateid'], 0, false, false, 'COMUNICACAO');
        $this->assertSame(1, $result['total']);
        $this->assertSame('Comunicação avançada', $result['items'][0]['shortname']);
        $result = list_enrol_competencies::execute($fixture['templateid'], 0, false, false, 'avançada');
        $this->assertSame(1, $result['total']);
        $result = list_enrol_competencies::execute($fixture['templateid'], 0, false, false, 'nomatchxyz');
        $this->assertSame(0, $result['total']);
    }

    /**
     * Course rows carry both methods' status against the selected cohort.
     *
     * @return void
     */
    public function test_list_courses_statuses(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;

        // Pre-configure cohort sync on course A and queue a self-enrolment task for it.
        enrol_get_plugin('cohort')->add_instance($fixture['coursea'], [
            'customint1' => $fixture['cohortid'],
            'roleid' => $fixture['studentroleid'],
            'customint2' => 0,
        ]);
        process_enrol_method::queue(
            process_enrol_method::ACTION_APPLY,
            $courseaid,
            process_enrol_method::METHOD_SELF,
            $fixture['cohortid'],
            $fixture['studentroleid'],
            $fixture['templateid'],
            (int) get_admin()->id
        );

        $result = list_enrol_courses::execute($fixture['templateid'], $fixture['comp1id'], $fixture['cohortid']);
        $result = \core_external\external_api::clean_returnvalue(list_enrol_courses::execute_returns(), $result);
        $this->assertSame(2, $result['total']);
        $byid = array_column($result['items'], null, 'courseid');
        $rowa = $byid[$courseaid];
        $this->assertSame('configured', $rowa['cohortstatus']);
        $this->assertNotSame('', $rowa['cohortconfiguredsince']);
        $this->assertSame('processing', $rowa['selfstatus']);
        $this->assertSame('', $rowa['selfconfiguredsince']);
        $rowb = $byid[(int) $fixture['courseb']->id];
        $this->assertSame('notconfigured', $rowb['cohortstatus']);
        $this->assertSame('notconfigured', $rowb['selfstatus']);
        $this->assertTrue($rowa['visible']);
        $this->assertStringContainsString('/course/view.php', $rowa['courseurl']);

        // The configured instance carries its enabled state and assigned role name.
        $this->assertTrue($rowa['cohortactive']);
        $this->assertNotSame('', $rowa['cohortrolename']);
        $this->assertFalse($rowb['cohortactive']);
        $this->assertSame('', $rowb['cohortrolename']);

        // A disabled instance still reads configured, but inactive.
        $DB->set_field('enrol', 'status', ENROL_INSTANCE_DISABLED, ['enrol' => 'cohort', 'courseid' => $courseaid]);
        $result = list_enrol_courses::execute($fixture['templateid'], $fixture['comp1id'], $fixture['cohortid']);
        $byid = array_column($result['items'], null, 'courseid');
        $this->assertSame('configured', $byid[$courseaid]['cohortstatus']);
        $this->assertFalse($byid[$courseaid]['cohortactive']);
    }

    /**
     * A competency outside the template yields nothing; an unlinked cohort throws.
     *
     * @return void
     */
    public function test_list_courses_guards(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();

        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $otherframework = $lpg->create_framework();
        $foreign = $lpg->create_competency(['competencyframeworkid' => $otherframework->get('id')]);
        $result = list_enrol_courses::execute($fixture['templateid'], (int) $foreign->get('id'), $fixture['cohortid']);
        $this->assertSame(0, $result['total']);
        $this->assertCount(0, $result['items']);

        $unlinked = $this->getDataGenerator()->create_cohort();
        try {
            list_enrol_courses::execute($fixture['templateid'], $fixture['comp1id'], (int) $unlinked->id);
            $this->fail('A cohort the template does not hold was accepted.');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_roles_cohortnotlinked', $e->errorcode);
        }
    }

    /**
     * A negative offset reads the first page, not the tail, and a page size below 1 reads the
     * default page, not nothing, in both lists of the tab.
     *
     * @return void
     */
    public function test_paging_is_clamped(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $allcourses = [(int) $fixture['coursea']->id, (int) $fixture['courseb']->id];
        $allcompetencies = [$fixture['comp1id'], $fixture['comp2id']];

        // The control is the first pair: the page the tab asks for.
        foreach ([[0, 25], [-1, 25], [0, 0], [-5, -3]] as [$limitfrom, $limitnum]) {
            $label = "limitfrom $limitfrom, limitnum $limitnum";
            $courses = list_enrol_courses::execute(
                $fixture['templateid'],
                $fixture['comp1id'],
                $fixture['cohortid'],
                0,
                false,
                $limitfrom,
                $limitnum
            );
            $this->assertSame($allcourses, array_column($courses['items'], 'courseid'), $label);
            $this->assertSame(2, $courses['total'], $label);
            $competencies = list_enrol_competencies::execute($fixture['templateid'], 0, false, false, '', $limitfrom, $limitnum);
            $this->assertSame($allcompetencies, array_column($competencies['items'], 'competencyid'), $label);
            $this->assertSame(2, $competencies['total'], $label);
        }
    }

    /**
     * Queueing creates one task per course, reports re-queues as processing and skips
     * unauthorised courses; different combinations queue in parallel.
     *
     * @return void
     */
    public function test_queue_enrol_action(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;
        $coursebid = (int) $fixture['courseb']->id;

        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid, $coursebid]
        );
        $this->assertSame(2, $result['queued']);
        $statuses = array_column($result['results'], 'status', 'courseid');
        $this->assertSame('queued', $statuses[$courseaid]);
        $this->assertSame('queued', $statuses[$coursebid]);
        $this->assertCount(2, \core\task\manager::get_adhoc_tasks(process_enrol_method::class));

        // Re-queueing the same combinations is refused while they are pending.
        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid, $coursebid]
        );
        $this->assertSame(0, $result['queued']);
        $statuses = array_column($result['results'], 'status', 'courseid');
        $this->assertSame('processing', $statuses[$courseaid]);
        $this->assertCount(2, \core\task\manager::get_adhoc_tasks(process_enrol_method::class));

        // The same course accepts a different combination (other method) in parallel.
        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_SELF,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid]
        );
        $this->assertSame(1, $result['queued']);
        $this->assertCount(3, \core\task\manager::get_adhoc_tasks(process_enrol_method::class));

        // A course the user cannot configure is skipped server-side; a foreign id too.
        $restricted = $this->create_restricted_manager([$fixture['coursea']]);
        $this->setUser($restricted);
        $foreigncourse = $this->getDataGenerator()->create_course();
        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_SELF,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$coursebid, (int) $foreigncourse->id]
        );
        $this->assertSame(0, $result['queued']);
        $statuses = array_column($result['results'], 'status', 'courseid');
        $this->assertSame('skipped', $statuses[$coursebid]);
        $this->assertSame('skipped', $statuses[(int) $foreigncourse->id]);
    }

    /**
     * Queue validation: ineligible role and missing template capability are rejected.
     *
     * @return void
     */
    public function test_queue_enrol_action_validation(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $manager = $DB->get_record('role', ['shortname' => 'manager'], '*', MUST_EXIST);

        try {
            queue_enrol_action::execute(
                $fixture['templateid'],
                $fixture['cohortid'],
                process_enrol_method::METHOD_COHORT,
                (int) $manager->id,
                process_enrol_method::ACTION_APPLY,
                [(int) $fixture['coursea']->id]
            );
            $this->fail('An ineligible role must be rejected.');
        } catch (\invalid_parameter_exception $e) {
            $this->assertStringContainsString('not eligible', $e->debuginfo ?? $e->getMessage());
        }

        $this->setUser($this->getDataGenerator()->create_user());
        $this->expectException(\required_capability_exception::class);
        queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [(int) $fixture['coursea']->id]
        );
    }

    /**
     * The status toggle disables and re-enables every matching instance, and no-ops gracefully.
     *
     * @return void
     */
    public function test_set_enrol_instance_status(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;

        // No matching instance yet: graceful no-op.
        $result = set_enrol_instance_status::execute(
            $fixture['templateid'],
            $courseaid,
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            false
        );
        $this->assertFalse($result['configured']);

        enrol_get_plugin('cohort')->add_instance($fixture['coursea'], [
            'customint1' => $fixture['cohortid'],
            'roleid' => $fixture['studentroleid'],
            'customint2' => 0,
        ]);
        $result = set_enrol_instance_status::execute(
            $fixture['templateid'],
            $courseaid,
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            false
        );
        $this->assertTrue($result['configured']);
        $this->assertFalse($result['active']);
        $instances = process_enrol_method::get_instances($courseaid, 'cohort', $fixture['cohortid']);
        $this->assertSame(ENROL_INSTANCE_DISABLED, (int) reset($instances)->status);

        $result = set_enrol_instance_status::execute(
            $fixture['templateid'],
            $courseaid,
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            true
        );
        $this->assertTrue($result['active']);
        $instances = process_enrol_method::get_instances($courseaid, 'cohort', $fixture['cohortid']);
        $this->assertSame(ENROL_INSTANCE_ENABLED, (int) reset($instances)->status);

        // A user without the course-level enrolment capabilities is refused.
        $restricted = $this->create_restricted_manager([$fixture['coursea']]);
        $this->setUser($restricted);
        $this->expectException(\required_capability_exception::class);
        set_enrol_instance_status::execute(
            $fixture['templateid'],
            (int) $fixture['courseb']->id,
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            false
        );
    }

    /**
     * The poll reflects the queue and reports fresh configured state after the tasks run.
     *
     * @return void
     */
    public function test_get_enrol_queue_status(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;

        queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid]
        );
        $result = get_enrol_queue_status::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            [$courseaid]
        );
        $result = \core_external\external_api::clean_returnvalue(get_enrol_queue_status::execute_returns(), $result);
        $this->assertSame([$courseaid], array_map('intval', $result['pendingcourseids']));
        $this->assertFalse($result['items'][0]['configured']);

        // The other method's queue is empty for the same course.
        $other = get_enrol_queue_status::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_SELF,
            [$courseaid]
        );
        $this->assertCount(0, $other['pendingcourseids']);

        $this->runAdhocTasks(process_enrol_method::class);
        $result = get_enrol_queue_status::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            [$courseaid]
        );
        $this->assertCount(0, $result['pendingcourseids']);
        $this->assertTrue((bool) $result['items'][0]['configured']);
    }

    /**
     * When the task ends the poll answers with the details of the instance it created, as the list does.
     *
     * The site requires an enrolment key: both answers say the self enrolment asks for one, neither gives it
     * away, and the pane is told in advance that a key will be generated.
     *
     * @return void
     */
    public function test_a_finished_self_enrolment_is_reported_with_its_state_role_and_key(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;
        $bootstrap = fn(): array => list_enrol_competencies::execute($fixture['templateid'], 0, false, true)['bootstrap'];
        $this->assertFalse($bootstrap()['selfneedskey'], 'Control: the site asks for no key');
        set_config('requirepassword', 1, 'enrol_self');
        $this->assertTrue($bootstrap()['selfneedskey']);

        queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_SELF,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid]
        );
        $this->runAdhocTasks(process_enrol_method::class);

        $key = (string) $DB->get_field('enrol', 'password', ['courseid' => $courseaid, 'enrol' => 'self',
            'customint5' => $fixture['cohortid']], MUST_EXIST);
        $this->assertNotSame('', $key);
        $rolename = \local_dimensions\helper::plain_role_names([$fixture['studentroleid']])[$fixture['studentroleid']];
        foreach ([process_enrol_method::METHOD_SELF => true, process_enrol_method::METHOD_COHORT => false] as $method => $done) {
            $poll = \core_external\external_api::clean_returnvalue(
                get_enrol_queue_status::execute_returns(),
                get_enrol_queue_status::execute($fixture['templateid'], $fixture['cohortid'], $method, [$courseaid])
            );
            $item = $poll['items'][0];
            $this->assertSame($done, $item['configured'], $method);
            $this->assertSame($done, $item['active'], $method);
            $this->assertSame($done ? $rolename : '', $item['rolename'], $method);
            $this->assertSame($done, $item['haskey'], $method);
            $this->assertSame($done, $item['configuredsince'] !== '', $method);
            $this->assertStringNotContainsString($key, json_encode($poll));
        }

        $list = \core_external\external_api::clean_returnvalue(
            list_enrol_courses::execute_returns(),
            list_enrol_courses::execute($fixture['templateid'], $fixture['comp1id'], $fixture['cohortid'])
        );
        $row = array_column($list['items'], null, 'courseid')[$courseaid];
        $this->assertTrue($row['selfactive']);
        $this->assertTrue($row['selfhaskey']);
        $this->assertStringNotContainsString($key, json_encode($list));
    }

    /**
     * Queueing skips a course where the role is not assignable to the requester; an assignable role queues.
     *
     * @return void
     */
    public function test_queue_enrol_action_skips_a_role_not_assignable_in_the_course(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;
        $manager = $this->create_restricted_manager([$fixture['coursea']]);
        $syscontext = \context_system::instance();
        $courseroleid = (int) $DB->get_field('role', 'id', ['shortname' => 'enroladmin'], MUST_EXIST);
        assign_capability('moodle/role:assign', CAP_ALLOW, $courseroleid, $syscontext->id);
        core_role_set_assign_allowed($courseroleid, $fixture['studentroleid']);
        $teacherid = (int) $DB->get_field('role', 'id', ['shortname' => 'editingteacher'], MUST_EXIST);
        $this->setUser($manager);

        // Eligible for the tab (gradebook role) but not assignable by this requester in the course.
        set_config('gradebookroles', $fixture['studentroleid'] . ',' . $teacherid);
        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $teacherid,
            process_enrol_method::ACTION_APPLY,
            [$courseaid]
        );
        $this->assertSame(0, $result['queued']);
        $this->assertSame('skipped', $result['results'][0]['status']);

        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid]
        );
        $this->assertSame(1, $result['queued']);
    }

    /**
     * Queueing skips a course whose context cannot see the cohort; a system cohort queues.
     *
     * The cohort sits in the category of course B, linked to the template; course A is elsewhere.
     *
     * @return void
     */
    public function test_queue_enrol_action_skips_a_cohort_not_visible_from_the_course(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $fixture = $this->build_fixture();
        $courseaid = (int) $fixture['coursea']->id;
        $coursebid = (int) $fixture['courseb']->id;
        $catcohort = $this->getDataGenerator()->create_cohort([
            'contextid' => \context_coursecat::instance($fixture['catbid'])->id,
        ]);
        competencyapi::create_template_cohort($fixture['templateid'], $catcohort->id);

        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            (int) $catcohort->id,
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid, $coursebid]
        );
        $statuses = array_column($result['results'], 'status', 'courseid');
        $this->assertSame('skipped', $statuses[$courseaid]);
        $this->assertSame('queued', $statuses[$coursebid]);

        $result = queue_enrol_action::execute(
            $fixture['templateid'],
            $fixture['cohortid'],
            process_enrol_method::METHOD_COHORT,
            $fixture['studentroleid'],
            process_enrol_method::ACTION_APPLY,
            [$courseaid]
        );
        $this->assertSame(1, $result['queued']);
    }
}
