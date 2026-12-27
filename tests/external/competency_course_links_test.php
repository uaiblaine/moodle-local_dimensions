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

use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the competency course-link external functions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\get_competency_links::class)]
#[CoversClass(\local_dimensions\external\link_competency_course::class)]
#[CoversClass(\local_dimensions\external\unlink_competency_course::class)]
#[CoversClass(\local_dimensions\external\set_course_link_outcome::class)]
final class competency_course_links_test extends \advanced_testcase {
    /**
     * Create a framework (visible by default) with one competency, and two courses.
     *
     * @param int $frameworkvisible Whether the framework is visible.
     * @return array [int $competencyid, int $courseid1, int $courseid2]
     */
    private function fixture(int $frameworkvisible = 1): array {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => $frameworkvisible]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $course1 = $this->getDataGenerator()->create_course();
        $course2 = $this->getDataGenerator()->create_course();
        return [(int) $competency->get('id'), (int) $course1->id, (int) $course2->id];
    }

    /**
     * get_competency_links returns linked courses with outcome, paginated.
     *
     * @return void
     */
    public function test_get_links_lists_courses(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid] = $this->fixture();

        link_competency_course::execute($competencyid, $courseid);

        $result = get_competency_links::execute($competencyid, '', 0, 25);
        $this->assertSame(1, $result['total']);
        $this->assertTrue($result['canlink']);
        $this->assertSame($courseid, (int) $result['items'][0]['courseid']);
        $this->assertSame(1, (int) $result['items'][0]['canmanage']);
        $this->assertSame(0, (int) $result['items'][0]['modulecount']);
        $this->assertSame(0, (int) $result['items'][0]['hascompletion']);
        $this->assertStringContainsString('/course/view.php', $result['items'][0]['courseurl']);
        // Admins hold moodle/course:update, so the completion settings link is present.
        $this->assertStringContainsString('/course/completion.php', $result['items'][0]['completionurl']);
    }

    /**
     * excludecourseids omits the courses already shown while total stays the full count, so the
     * client fetches the next unshown page without a numeric cursor.
     *
     * @return void
     */
    public function test_get_links_excludes_shown_courses(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $courseid1 = (int) $this->getDataGenerator()->create_course()->id;
        $courseid2 = (int) $this->getDataGenerator()->create_course()->id;
        $courseid3 = (int) $this->getDataGenerator()->create_course()->id;
        link_competency_course::execute($competencyid, $courseid1);
        link_competency_course::execute($competencyid, $courseid2);
        link_competency_course::execute($competencyid, $courseid3);

        // No exclusion returns every link.
        $all = get_competency_links::execute($competencyid, '', 0, 25, '');
        $this->assertSame(3, $all['total']);
        $this->assertCount(3, $all['items']);

        // Excluding one keeps the full total but drops it from the page.
        $some = get_competency_links::execute($competencyid, '', 0, 25, (string) $courseid1);
        $this->assertSame(3, $some['total']);
        $this->assertCount(2, $some['items']);
        $shownids = array_map(static fn($item): int => (int) $item['courseid'], $some['items']);
        $this->assertNotContains($courseid1, $shownids);

        // A garbled list (empty element, stray zero) excludes only the real ids and never throws.
        $rest = get_competency_links::execute($competencyid, '', 0, 25, $courseid1 . ',,' . $courseid2 . ',0');
        $this->assertSame(3, $rest['total']);
        $this->assertCount(1, $rest['items']);
        $this->assertSame($courseid3, (int) $rest['items'][0]['courseid']);
    }

    /**
     * A user who reads competencies on the site and manages the competencies of some courses.
     *
     * @param array $courseids The courses.
     * @return \stdClass The user.
     */
    private function manager_of(array $courseids): \stdClass {
        $dg = $this->getDataGenerator();
        $user = $dg->create_user();
        $system = \core\context\system::instance();
        $reader = $dg->create_role();
        assign_capability('moodle/competency:competencyview', CAP_ALLOW, $reader, $system->id);
        role_assign($reader, $user->id, $system->id);
        $manager = $dg->create_role();
        assign_capability('moodle/competency:coursecompetencymanage', CAP_ALLOW, $manager, $system->id);
        assign_capability('moodle/course:view', CAP_ALLOW, $manager, $system->id);
        foreach ($courseids as $courseid) {
            role_assign($manager, $user->id, \core\context\course::instance($courseid)->id);
        }
        accesslib_clear_all_caches_for_unit_testing();
        return $user;
    }

    /**
     * The list is found by a course's ID number as the picker is. One the viewer does not manage is neither listed nor counted for
     * it, or the search would tell that it is linked.
     *
     * @return void
     */
    public function test_the_list_is_found_by_id_number(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        [$competencyid, $other] = $this->fixture();
        $mine = (int) $dg->create_course(['fullname' => 'Mine', 'shortname' => 'M1', 'idnumber' => 'EXT-77A'])->id;
        $theirs = (int) $dg->create_course(['fullname' => 'Theirs', 'shortname' => 'T1', 'idnumber' => 'EXT-77B'])->id;
        foreach ([$other, $mine, $theirs] as $courseid) {
            link_competency_course::execute($competencyid, $courseid);
        }
        $find = static function () use ($competencyid): array {
            $result = \core_external\external_api::clean_returnvalue(
                get_competency_links::execute_returns(),
                get_competency_links::execute($competencyid, 'ext-77', 0, 25)
            );
            // The number is searched and never given.
            self::assertStringNotContainsString('EXT-77', json_encode($result));
            return [array_column($result['items'], 'courseid'), $result['total']];
        };

        $this->assertSame([[$mine, $theirs], 2], $find(), 'The administrator');
        $this->setUser($this->manager_of([$other, $mine]));
        $this->assertSame([[$mine], 1], $find(), 'Who manages one of the two');
    }

    /**
     * One course can be asked for alone, to know what is stored after a write nobody answered: by the same rule as the list, and
     * a number that names no course asks for none, never for all.
     *
     * @return void
     */
    public function test_one_course_is_read_alone(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $mine, $theirs] = $this->fixture();
        $free = (int) $this->getDataGenerator()->create_course()->id;
        link_competency_course::execute($competencyid, $mine);
        link_competency_course::execute($competencyid, $theirs);
        $read = static function (?int $courseid) use ($competencyid): array {
            $result = get_competency_links::execute($competencyid, '', 0, 25, '', $courseid);
            return [array_column($result['items'], 'courseid'), $result['total']];
        };

        $this->assertSame([[$theirs], 1], $read($theirs));
        $this->assertSame([[], 0], $read($free), 'Not linked');
        $this->assertSame([[], 0], $read(0));
        $this->assertSame(2, $read(null)[1]);
        $this->setUser($this->manager_of([$mine]));
        $this->assertSame([[$mine], 1], $read($mine));
        $this->assertSame([[], 0], $read($theirs), 'Not theirs to know of');
    }

    /**
     * What the window of the links tells by the number of an outcome: the one that does nothing, of a course and of an activity
     * alike. The others it takes from the page, since a link's numbers are not those of a competency's own rule.
     *
     * @return void
     */
    public function test_the_outcome_that_does_nothing_is_zero(): void {
        $this->assertSame(0, \core_competency\course_competency::OUTCOME_NONE);
        $this->assertSame(0, \core_competency\course_module_competency::OUTCOME_NONE);
        $this->assertNotSame(
            \core_competency\competency::OUTCOME_COMPLETE,
            \core_competency\course_competency::OUTCOME_COMPLETE
        );
        $numbers = static fn(array $options): array => array_map(intval(...), array_column($options, 'value'));
        $this->assertSame(
            array_keys(\core_competency\course_competency::get_ruleoutcome_list()),
            $numbers(\local_dimensions\helper::course_outcome_options())
        );
        $this->assertSame(
            array_keys(\core_competency\course_module_competency::get_ruleoutcome_list()),
            $numbers(\local_dimensions\helper::module_outcome_options())
        );
    }

    /**
     * The course row exposes completion-rule state and the linked-activity count.
     *
     * @return void
     */
    public function test_get_links_completion_and_module_counts(): void {
        global $CFG, $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        require_once($CFG->dirroot . '/completion/criteria/completion_criteria.php');
        set_config('enablecompletion', 1);
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $course = $this->getDataGenerator()->create_course(['enablecompletion' => 1]);
        $courseid = (int) $course->id;
        $assign = $this->getDataGenerator()->create_module('assign', ['course' => $courseid]);
        $this->getDataGenerator()->create_module('assign', ['course' => $courseid]);
        $DB->insert_record('course_completion_criteria', (object) [
            'course' => $courseid,
            'criteriatype' => COMPLETION_CRITERIA_TYPE_SELF,
        ]);

        link_competency_course::execute($competencyid, $courseid);
        link_competency_module::execute($competencyid, (int) $assign->cmid);

        $result = get_competency_links::execute($competencyid, '', 0, 25);
        $item = $result['items'][0];
        $this->assertSame(1, (int) $item['modulecount']);
        $this->assertSame(1, (int) $item['hascompletion']);
    }

    /**
     * get_competency_links scopes the total and list to the viewer's manageable courses.
     *
     * @return void
     */
    public function test_get_links_respects_manageable_courses(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid1, $courseid2] = $this->fixture();

        link_competency_course::execute($competencyid, $courseid1);
        link_competency_course::execute($competencyid, $courseid2);

        // Site admin sees both.
        $adminresult = get_competency_links::execute($competencyid, '', 0, 25);
        $this->assertSame(2, $adminresult['total']);
        $this->assertCount(2, $adminresult['items']);

        // A user who can view competencies but manages course competencies only in course 1 sees 1.
        $user = $this->getDataGenerator()->create_user();
        $systemcontext = \core\context\system::instance();
        $coursecontext = \core\context\course::instance($courseid1);
        $viewrole = $this->getDataGenerator()->create_role(['shortname' => 'compviewer']);
        assign_capability('moodle/competency:competencyview', CAP_ALLOW, $viewrole, $systemcontext->id);
        role_assign($viewrole, $user->id, $systemcontext->id);
        $managerole = $this->getDataGenerator()->create_role(['shortname' => 'ccmanager']);
        assign_capability('moodle/competency:coursecompetencymanage', CAP_ALLOW, $managerole, $coursecontext->id);
        assign_capability('moodle/course:view', CAP_ALLOW, $managerole, $coursecontext->id);
        role_assign($managerole, $user->id, $coursecontext->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);

        $scoped = get_competency_links::execute($competencyid, '', 0, 25);
        $this->assertSame(1, $scoped['total']);
        $this->assertCount(1, $scoped['items']);
        $this->assertSame($courseid1, (int) $scoped['items'][0]['courseid']);
    }

    /**
     * canlink is false when the competency's framework is hidden.
     *
     * @return void
     */
    public function test_get_links_canlink_false_for_hidden_framework(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid] = $this->fixture(0);

        $result = get_competency_links::execute($competencyid, '', 0, 25);
        $this->assertFalse($result['canlink']);
    }

    /**
     * Linking, setting the outcome, and unlinking a course round-trips.
     *
     * @return void
     */
    public function test_link_set_outcome_unlink(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid] = $this->fixture();

        $added = link_competency_course::execute($competencyid, $courseid);
        $this->assertSame($courseid, (int) $added['courseid']);
        $this->assertSame(0, (int) $added['hascompletion']);
        $this->assertStringContainsString('/course/view.php', $added['courseurl']);
        $count = $DB->count_records('competency_coursecomp', ['competencyid' => $competencyid, 'courseid' => $courseid]);
        $this->assertSame(1, $count);

        $outcome = \core_competency\course_competency::OUTCOME_COMPLETE;
        $this->assertTrue(set_course_link_outcome::execute($competencyid, $courseid, $outcome)['success']);
        $links = get_competency_links::execute($competencyid, '', 0, 25);
        $this->assertSame($outcome, (int) $links['items'][0]['ruleoutcome']);

        $this->assertTrue(unlink_competency_course::execute($competencyid, $courseid)['success']);
        $count = $DB->count_records('competency_coursecomp', ['competencyid' => $competencyid, 'courseid' => $courseid]);
        $this->assertSame(0, $count);
    }

    /**
     * Unlinking a course cascades to its activity links.
     *
     * @return void
     */
    public function test_unlink_course_cascades_modules(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid] = $this->fixture();
        $assign = $this->getDataGenerator()->create_module('assign', ['course' => $courseid]);

        link_competency_course::execute($competencyid, $courseid);
        link_competency_module::execute($competencyid, (int) $assign->cmid);
        $count = $DB->count_records('competency_modulecomp', ['competencyid' => $competencyid, 'cmid' => (int) $assign->cmid]);
        $this->assertSame(1, $count);

        unlink_competency_course::execute($competencyid, $courseid);
        $count = $DB->count_records('competency_modulecomp', ['competencyid' => $competencyid, 'cmid' => (int) $assign->cmid]);
        $this->assertSame(0, $count);
    }

    /**
     * Linking a course that is already linked logs nothing: core adds no link, so there is no
     * decision to record, while the row for the existing link still comes back.
     *
     * @return void
     */
    public function test_relinking_a_course_logs_no_second_event(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid] = $this->fixture();
        $sink = $this->redirectEvents();

        link_competency_course::execute($competencyid, $courseid);
        $again = link_competency_course::execute($competencyid, $courseid);

        $added = array_values(array_filter(
            $sink->get_events(),
            static fn($event): bool => $event instanceof \local_dimensions\event\course_link_added
        ));
        $sink->close();
        // The control is the first call's event: the second adds none.
        $this->assertCount(1, $added);
        $linkid = (int) $DB->get_field('competency_coursecomp', 'id', ['competencyid' => $competencyid, 'courseid' => $courseid]);
        $this->assertSame($linkid, (int) $added[0]->objectid);
        $this->assertSame($courseid, (int) $again['courseid']);
    }

    /**
     * A user without coursecompetencymanage cannot link a course.
     *
     * @return void
     */
    public function test_link_requires_capability(): void {
        $this->resetAfterTest();
        [$competencyid, $courseid] = $this->fixture();
        // Enrolled as a student: can access the course context (passes validate_context) but
        // lacks moodle/competency:coursecompetencymanage, so core's require_capability fails.
        $user = $this->getDataGenerator()->create_user();
        $this->getDataGenerator()->enrol_user($user->id, $courseid, 'student');
        $this->setUser($user);

        $this->expectException(\required_capability_exception::class);
        link_competency_course::execute($competencyid, $courseid);
    }
}
