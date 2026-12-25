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
 * Tests for which courses and activities the competency usage web service names to whom.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core\context\course as context_course;
use core_competency\competency;
use core_external\external_api;
use local_dimensions\helper;

/**
 * Who is told which courses and activities use a competency: those of the courses they manage, by the rule of the
 * number the list opens from.
 *
 * The covers tags stay in this docblock because the plugin still supports Moodle 4.5, whose moodle-cs cannot see the
 * CoversClass attribute and reports every method as uncovered.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \local_dimensions\external\competency_usage
 * @covers     \local_dimensions\external\get_competency_links
 * @covers     \local_dimensions\helper::structure_nodes
 */
final class competency_usage_rights_test extends \advanced_testcase {
    protected function setUp(): void {
        parent::setUp();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
    }

    /**
     * A competency of a new framework in the site.
     *
     * @return competency
     */
    private function create_competency(): competency {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        return $ccg->create_competency(['competencyframeworkid' => $ccg->create_framework()->get('id')]);
    }

    /**
     * A course linked to a competency.
     *
     * @param competency $competency The competency.
     * @param string $name The course's full name.
     * @return \stdClass The course.
     */
    private function link_course(competency $competency, string $name): \stdClass {
        $course = $this->getDataGenerator()->create_course(['fullname' => $name]);
        $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_course_competency(['courseid' => $course->id, 'competencyid' => $competency->get('id')]);
        return $course;
    }

    /**
     * An activity linked to a competency.
     *
     * @param competency $competency The competency.
     * @param \stdClass $course Its course, linked already.
     * @param string $name The activity's name.
     * @param array $record Further fields of the activity.
     * @param string $type The module type.
     * @return int The course module id.
     */
    private function link_activity(
        competency $competency,
        \stdClass $course,
        string $name,
        array $record = [],
        string $type = 'page'
    ): int {
        $record = ['course' => $course->id, 'name' => $name] + $record;
        $cmid = (int) $this->getDataGenerator()->create_module($type, $record)->cmid;
        $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_course_module_competency(['cmid' => $cmid, 'competencyid' => $competency->get('id')]);
        return $cmid;
    }

    /**
     * What the web service names to the current user.
     *
     * @param competency $competency The competency.
     * @return array Two sorted lists: the names of the courses, and those of the activities.
     */
    private function named(competency $competency): array {
        $_POST['sesskey'] = sesskey();
        $response = external_api::call_external_function(
            'local_dimensions_competency_usage',
            ['competencyid' => (int) $competency->get('id')]
        );
        $this->assertFalse($response['error'], json_encode($response));
        $courses = array_column($response['data']['courses'], 'name');
        $activities = array_column($response['data']['activities'], 'name');
        sort($courses);
        sort($activities);
        return [$courses, $activities];
    }

    /**
     * The two numbers the tree's row shows the current user.
     *
     * @param competency $competency The competency.
     * @return array The number of courses, and that of activities.
     */
    private function counted(competency $competency): array {
        $framework = $competency->get_framework();
        $node = helper::structure_nodes([$competency], $framework, $framework->get_context())[0];
        return [$node['coursecount'], $node['activitycount']];
    }

    /**
     * A user with nothing but core's default role is told no name, though core's own list answers them; a teacher is told
     * those of the course they teach alone, and each reads the number of rows that the list has.
     *
     * Change that must make it fail: take the courses from core's list again.
     *
     * @return void
     */
    public function test_a_reader_is_told_no_course_and_no_activity(): void {
        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Secret course');
        $this->link_activity($competency, $course, 'Secret page');
        $other = $this->link_course($competency, 'Other course');
        $this->link_activity($competency, $other, 'Other page');

        $this->setUser($this->getDataGenerator()->create_user());
        // The convenient fact: core's list is open to every user.
        $this->assertTrue(has_capability('moodle/competency:coursecompetencyview', context_course::instance($course->id)));
        $this->assertCount(2, \core_competency\api::list_courses_using_competency($competency->get('id')));
        $this->assertSame([[], []], $this->named($competency));
        $this->assertSame([0, 0], $this->counted($competency));

        // The controls: who teaches one of the courses, and the administrator.
        $this->setUser($this->getDataGenerator()->create_and_enrol($course, 'editingteacher'));
        $this->assertSame([['Secret course'], ['Secret page']], $this->named($competency));
        $this->assertSame([1, 1], $this->counted($competency));
        $this->setAdminUser();
        $this->assertSame([['Other course', 'Secret course'], ['Other page', 'Secret page']], $this->named($competency));
        $this->assertSame([2, 2], $this->counted($competency));
    }

    /**
     * A teacher whose enrolment is suspended keeps the role and the guest's door, and is told no name.
     *
     * @return void
     */
    public function test_a_lapsed_teacher_is_told_no_name(): void {
        global $DB;

        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Secret course');
        $this->link_activity($competency, $course, 'Secret page');
        $DB->set_field('enrol', 'status', ENROL_INSTANCE_ENABLED, ['enrol' => 'guest', 'courseid' => $course->id]);
        $teacher = $this->getDataGenerator()->create_user();
        $enrol = fn(int $status) => $this->getDataGenerator()
            ->enrol_user($teacher->id, $course->id, 'editingteacher', 'manual', 0, 0, $status);
        $enrol(ENROL_USER_SUSPENDED);

        $this->setUser($teacher);
        $this->assertTrue(has_capability('moodle/competency:coursecompetencymanage', context_course::instance($course->id)));
        $this->assertTrue(can_access_course($course, null, '', true));
        $this->assertSame([[], []], $this->named($competency));

        // The control: active again.
        $enrol(ENROL_USER_ACTIVE);
        $this->setUser($teacher);
        $this->assertSame([['Secret course'], ['Secret page']], $this->named($competency));
    }

    /**
     * An activity its course hides from who manages its competencies is not named, and the number beside the course is
     * the length of the list that opens under it.
     *
     * Changes that must make it fail: name an activity whatever its course shows; count the links again.
     *
     * @return void
     */
    public function test_an_activity_the_course_hides_is_not_named(): void {
        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Course');
        $this->link_activity($competency, $course, 'Hidden page', ['visible' => 0]);
        $this->link_activity($competency, $course, 'Open page');
        $beside = function () use ($competency, $course): array {
            $competencyid = (int) $competency->get('id');
            $items = get_competency_links::execute($competencyid)['items'];
            $linked = get_competency_module_links::execute($competencyid, (int) $course->id)['linked'];
            return [array_column($items, 'modulecount'), array_column($linked, 'name')];
        };

        // The control: the administrator is told of the two.
        $this->assertSame([['Course'], ['Hidden page', 'Open page']], $this->named($competency));
        $this->assertSame([[2], ['Hidden page', 'Open page']], $beside());

        $roleid = $this->getDataGenerator()->create_role();
        $coursecontext = context_course::instance($course->id);
        assign_capability('moodle/course:viewhiddenactivities', CAP_PROHIBIT, $roleid, $coursecontext->id);
        $teacher = $this->getDataGenerator()->create_and_enrol($course, 'editingteacher');
        role_assign($roleid, $teacher->id, $coursecontext->id);
        $this->setUser($teacher);
        $this->assertSame([['Course'], ['Open page']], $this->named($competency));
        $this->assertSame([[1], ['Open page']], $beside());
    }

    /**
     * An activity that is being deleted, or of a type the site turned off, is on no list and in no number; one of the
     * second kind made the whole list fail.
     *
     * Changes that must make it fail: count either in the tree's number; name what modinfo does not show.
     *
     * @return void
     */
    public function test_an_activity_nobody_can_open_is_left_out(): void {
        global $DB;

        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Course');
        $this->link_activity($competency, $course, 'Open page');
        $leaving = $this->link_activity($competency, $course, 'Leaving page');
        $this->link_activity($competency, $course, 'A folder', [], 'folder');
        $beside = fn(): int => get_competency_links::execute((int) $competency->get('id'))['items'][0]['modulecount'];
        $this->assertSame([['Course'], ['A folder', 'Leaving page', 'Open page']], $this->named($competency));
        $this->assertSame([1, 3, 3], [...$this->counted($competency), $beside()]);

        $DB->set_field('modules', 'visible', 0, ['name' => 'folder']);
        $DB->set_field('course_modules', 'deletioninprogress', 1, ['id' => $leaving]);
        \core_plugin_manager::reset_caches();
        rebuild_course_cache((int) $course->id, true);
        $this->assertSame([['Course'], ['Open page']], $this->named($competency));
        $this->assertSame([1, 1, 1], [...$this->counted($competency), $beside()]);
    }

    /**
     * An empty list says that it speaks of the courses the reader manages, in the usage window and in "Courses &
     * activities": "No courses linked" would be untrue for who is told of none.
     *
     * @return void
     */
    public function test_an_empty_list_speaks_of_the_readers_courses(): void {
        global $OUTPUT;

        $html = $OUTPUT->render_from_template('local_dimensions/central/competency_usage_modal', [
            'showcourses' => true,
            'showactivities' => true,
        ]);
        $courses = 'No linked courses among those you manage.';
        $this->assertStringContainsString($courses, $html);
        $this->assertStringContainsString('No linked activities in the courses you manage.', $html);
        $links = file_get_contents(dirname(__DIR__, 2) . '/templates/central/competency_links.mustache');
        $this->assertStringContainsString('{{#str}}central_links_nocourses, local_dimensions{{/str}}', $links);
        $this->assertSame($courses, get_string('central_links_nocourses', 'local_dimensions'));
    }
}
