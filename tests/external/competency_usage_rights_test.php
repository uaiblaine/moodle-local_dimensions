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

use core\context\course as context_course;
use core\context\coursecat as context_coursecat;
use core\context\system as context_system;
use core_competency\competency;
use core_external\external_api;
use local_dimensions\helper;
use local_dimensions\local\unlisted_categories;
use local_dimensions\local\usage_access;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\CoversMethod;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Who is told which courses, activities and plan templates use a competency, and in which words.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\competency_usage::class)]
#[CoversClass(\local_dimensions\local\usage_access::class)]
#[CoversClass(\local_dimensions\external\get_competency_links::class)]
#[CoversClass(\local_dimensions\external\browse_structure::class)]
#[CoversClass(\local_dimensions\external\get_structure_node::class)]
#[CoversClass(\local_dimensions\external\get_structure_nodes::class)]
#[CoversMethod(\local_dimensions\helper::class, 'structure_nodes')]
#[CoversMethod(\local_dimensions\helper::class, 'manages_any_course')]
#[CoversMethod(\local_dimensions\helper::class, 'holds_anywhere')]
#[CoversMethod(\local_dimensions\helper::class, 'is_refused_somewhere')]
final class competency_usage_rights_test extends \advanced_testcase {
    /** @var string Web service under test. */
    private const WSNAME = 'local_dimensions_competency_usage';

    /** @var array The answer of a viewer with no access to any kind. */
    private const ALL_NONE = ['courses' => 'none', 'activities' => 'none', 'templates' => 'none'];

    /** @var array The id of a row, per kind. */
    private const IDS = ['courses' => 'id', 'activities' => 'cmid', 'templates' => 'id'];

    /**
     * Forget local_unlistedcourses' memos, which outlive a test's rollback.
     *
     * @return void
     */
    private function reset_unlisted_memos(): void {
        if (class_exists('\local_unlistedcourses\category_access')) {
            \local_unlistedcourses\category_discoverability::reset_caches();
            \local_unlistedcourses\category_access::reset_caches();
        }
    }

    #[\Override]
    protected function setUp(): void {
        parent::setUp();
        $this->reset_unlisted_memos();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
    }

    #[\Override]
    protected function tearDown(): void {
        $this->reset_unlisted_memos();
        parent::tearDown();
    }

    /**
     * Core's competency generator.
     *
     * @return \core_competency_generator
     */
    private function competencies(): \core_competency_generator {
        return $this->getDataGenerator()->get_plugin_generator('core_competency');
    }

    /**
     * A competency of a new framework in the site.
     *
     * @return competency
     */
    private function create_competency(): competency {
        $framework = $this->competencies()->create_framework();
        return $this->competencies()->create_competency(['competencyframeworkid' => $framework->get('id')]);
    }

    /**
     * A course linked to a competency.
     *
     * @param competency $competency The competency.
     * @param string $name The course's full name.
     * @param array $record Further fields of the course.
     * @return \stdClass The course.
     */
    private function link_course(competency $competency, string $name, array $record = []): \stdClass {
        $course = $this->getDataGenerator()->create_course(['fullname' => $name] + $record);
        $this->competencies()->create_course_competency([
            'courseid' => $course->id,
            'competencyid' => $competency->get('id'),
        ]);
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
        $this->competencies()->create_course_module_competency(['cmid' => $cmid, 'competencyid' => $competency->get('id')]);
        return $cmid;
    }

    /**
     * A plan template linked to a competency.
     *
     * @param competency $competency The competency.
     * @param string $name The template's name.
     * @param array $record Further fields of the template.
     * @return void
     */
    private function link_template(competency $competency, string $name, array $record = []): void {
        $template = $this->competencies()->create_template(['shortname' => $name] + $record);
        \core_competency\api::add_competency_to_template($template->get('id'), $competency->get('id'));
    }

    /**
     * A role with the given permissions at the site's level.
     *
     * @param array $permissions Capability => permission; a bare name is allowed.
     * @param string $archetype The archetype whose defaults the role starts with.
     * @return int The role id.
     */
    private function create_role(array $permissions, string $archetype = ''): int {
        $roleid = $this->getDataGenerator()->create_role($archetype === '' ? null : ['archetype' => $archetype]);
        foreach ($permissions as $capability => $permission) {
            if (is_int($capability)) {
                [$capability, $permission] = [$permission, CAP_ALLOW];
            }
            assign_capability($capability, $permission, $roleid, context_system::instance()->id, true);
        }
        return $roleid;
    }

    /**
     * A user holding permissions through a role of their own.
     *
     * @param array $permissions As create_role() takes them.
     * @param \context $context Where the role is assigned.
     * @return \stdClass The user.
     */
    private function create_holder(array $permissions, \context $context): \stdClass {
        $user = $this->getDataGenerator()->create_user();
        role_assign($this->create_role($permissions), $user->id, $context->id);
        return $user;
    }

    /**
     * Call the web service as the current user.
     *
     * @param competency $competency The competency.
     * @param array $args The other arguments.
     * @return array The raw response: error, and data or exception.
     */
    private function call(competency $competency, array $args = []): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function(self::WSNAME, ['competencyid' => (int) $competency->get('id')] + $args);
    }

    /**
     * What the web service tells the current user.
     *
     * @param competency $competency The competency.
     * @param array $args The other arguments.
     * @return array The cleaned response data.
     */
    private function usage(competency $competency, array $args = []): array {
        $response = $this->call($competency, $args);
        $this->assertFalse($response['error'], json_encode($response));
        return $response['data'];
    }

    /**
     * What a service with a lowered bound tells the current user, cleaned as the web service cleans it.
     *
     * @param competency_usage $service A subclass of the service.
     * @param competency $competency The competency.
     * @param array $args The other arguments, by name.
     * @return array
     */
    private function usage_of(competency_usage $service, competency $competency, array $args = []): array {
        return external_api::clean_returnvalue(
            competency_usage::execute_returns(),
            $service::execute(...['competencyid' => (int) $competency->get('id')] + $args)
        );
    }

    /**
     * The service, reading the activities of one course a request.
     *
     * @return competency_usage
     */
    private static function one_course_a_request(): competency_usage {
        return new class extends competency_usage {
            /** @var int Courses whose activities one request reads. */
            protected static int $maxactivitycourses = 1;
        };
    }

    /**
     * The access word of each kind an answer describes.
     *
     * @param array $usage The answer.
     * @return array
     */
    private static function words(array $usage): array {
        return array_map(static fn(array $entry): string => $entry['access'], $usage['summary']);
    }

    /**
     * A user with nothing but core's default role reads that they have no access, and no name.
     *
     * @return void
     */
    public function test_a_reader_gets_no_course_and_no_activity(): void {
        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Secret course');
        $this->link_activity($competency, $course, 'Secret page');
        $this->link_template($competency, 'Secret plan');

        $this->setUser($this->getDataGenerator()->create_user());
        // The convenient fact: core's own list is open to every user.
        $this->assertTrue(has_capability('moodle/competency:coursecompetencyview', context_course::instance($course->id)));
        $usage = $this->usage($competency);
        $this->assertStringNotContainsString('Secret', json_encode($usage));
        $this->assertSame([[], [], []], [$usage['courses'], $usage['activities'], $usage['templates']]);
        $this->assertSame(self::ALL_NONE, self::words($usage));

        // The control: who manages the course is told, in the same words the reader was denied.
        $this->setUser($this->getDataGenerator()->create_and_enrol($course, 'editingteacher'));
        $usage = $this->usage($competency);
        $this->assertSame(['Secret course'], array_column($usage['courses'], 'name'));
        $this->assertSame(['Secret page'], array_column($usage['activities'], 'name'));
        $this->assertSame(['courses' => 'some', 'activities' => 'some', 'templates' => 'none'], self::words($usage));
    }

    /**
     * A teacher whose enrolment is suspended keeps the role and the guest's door, and is told no name.
     *
     * @return void
     */
    public function test_a_lapsed_teacher_gets_no_name(): void {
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
        $coursecontext = context_course::instance($course->id);
        $this->assertTrue(has_capability('moodle/competency:coursecompetencymanage', $coursecontext));
        $this->assertTrue(can_access_course($course, null, '', true));
        $usage = $this->usage($competency);
        $this->assertStringNotContainsString('Secret', json_encode($usage));
        $this->assertSame(self::ALL_NONE, self::words($usage), 'Not "some" with a zero');

        // The control: active again.
        $enrol(ENROL_USER_ACTIVE);
        $this->setUser($teacher);
        $usage = $this->usage($competency);
        $this->assertSame(['Secret course'], array_column($usage['courses'], 'name'));
        $this->assertSame(['Secret page'], array_column($usage['activities'], 'name'));
    }

    /**
     * An activity its course hides from the viewer is neither named nor counted.
     *
     * @return void
     */
    public function test_an_activity_the_viewer_may_not_see_is_neither_named_nor_counted(): void {
        set_config('enableavailability', 1);
        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Course');
        $this->link_activity($competency, $course, 'Hidden page', ['visible' => 0]);
        $later = \core_availability\tree::get_root_json([
            \availability_date\condition::get_json(\availability_date\condition::DIRECTION_FROM, time() + WEEKSECS),
        ]);
        $this->link_activity($competency, $course, 'Later page', ['availability' => json_encode($later)]);
        $this->link_activity($competency, $course, 'Open page');

        // The control: the administrator is told of the three.
        $usage = $this->usage($competency);
        $this->assertSame(['Hidden page', 'Later page', 'Open page'], array_column($usage['activities'], 'name'));
        $this->assertSame(3, $usage['summary']['activities']['total']);

        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->create_role(['moodle/competency:coursecompetencymanage'], 'student');
        $this->getDataGenerator()->enrol_user($user->id, $course->id, $roleid);
        $this->setUser($user);
        $usage = $this->usage($competency);
        $this->assertSame(['Open page'], array_column($usage['activities'], 'name'));
        $this->assertSame(1, $usage['summary']['activities']['total']);
        $this->assertSame(1, $usage['summary']['activities']['matching']);
        $this->assertSame('some', $usage['summary']['activities']['access']);
    }

    /**
     * The tree tells no number of activities to whom some may be hidden from: beside their list it would tell how many are.
     *
     * Asked through the services that carry a node, since each declares what it returns.
     *
     * @return void
     */
    public function test_the_tree_tells_no_number_the_list_contradicts(): void {
        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Course');
        $this->link_activity($competency, $course, 'Hidden page', ['visible' => 0]);
        $this->link_activity($competency, $course, 'Open page');
        $nodes = function () use ($competency): array {
            $_POST['sesskey'] = sesskey();
            $one = external_api::call_external_function(
                'local_dimensions_get_structure_node',
                ['competencyid' => (int) $competency->get('id')]
            );
            $many = external_api::call_external_function(
                'local_dimensions_browse_structure',
                ['frameworkid' => (int) $competency->get('competencyframeworkid'), 'parentid' => 0]
            );
            $some = external_api::call_external_function('local_dimensions_get_structure_nodes', [
                'frameworkid' => (int) $competency->get('competencyframeworkid'),
                'competencyids' => [(int) $competency->get('id')],
            ]);
            $answers = [$one, $many, $some];
            $this->assertSame([false, false, false], array_column($answers, 'error'), json_encode($answers));
            return [$one['data']['node']['activitycount'], $many['data']['items'][0]['activitycount'],
                $some['data'][0]['node']['activitycount']];
        };

        $linker = $this->getDataGenerator()->create_user();
        $roleid = $this->create_role(['moodle/competency:coursecompetencymanage'], 'student');
        $this->getDataGenerator()->enrol_user($linker->id, $course->id, $roleid);
        $teacher = $this->getDataGenerator()->create_and_enrol($course, 'editingteacher');
        // The control, in the same loop: each reads their own number where the list is.
        foreach ([[$linker, 1], [$teacher, 2], [$this->getDataGenerator()->create_user(), 0]] as [$viewer, $listed]) {
            $this->setUser($viewer);
            $this->assertSame([null, null, null], $nodes());
            $this->assertSame($listed, $this->usage($competency, ['kind' => 'activities'])['summary']['activities']['total']);
        }

        // The other control: nothing is hidden from the administrator, who reads the number of the links.
        $this->setAdminUser();
        $this->assertSame([2, 2, 2], $nodes());
    }

    /**
     * The number of activities beside a course in the window of the links is the length of the list it opens there, whoever
     * reads it: a greater one tells how many activities are hidden.
     *
     * @return void
     */
    public function test_the_links_dialogue_counts_the_activities_its_list_names(): void {
        set_config('enableavailability', 1);
        $competency = $this->create_competency();
        $mixed = $this->link_course($competency, 'A mixed course');
        $this->link_activity($competency, $mixed, 'Hidden page', ['visible' => 0]);
        $later = \core_availability\tree::get_root_json([
            \availability_date\condition::get_json(\availability_date\condition::DIRECTION_FROM, time() + WEEKSECS),
        ]);
        $this->link_activity($competency, $mixed, 'Later page', ['availability' => json_encode($later)]);
        $this->link_activity($competency, $mixed, 'Open page');
        $hidden = $this->link_course($competency, 'B course that hides its page');
        $this->link_activity($competency, $hidden, 'Another hidden page', ['visible' => 0]);
        $bare = $this->link_course($competency, 'C course without activities');
        $courses = [(int) $mixed->id, (int) $hidden->id, (int) $bare->id];

        $roleid = $this->create_role(['moodle/competency:coursecompetencymanage'], 'student');
        $linker = $this->getDataGenerator()->create_user();
        $teacher = $this->getDataGenerator()->create_user();
        foreach ($courses as $courseid) {
            $this->getDataGenerator()->enrol_user($linker->id, $courseid, $roleid);
            $this->getDataGenerator()->enrol_user($teacher->id, $courseid, 'editingteacher');
        }
        $numbers = function () use ($competency, $courses): array {
            $_POST['sesskey'] = sesskey();
            $id = (int) $competency->get('id');
            $links = external_api::call_external_function('local_dimensions_get_competency_links', ['competencyid' => $id]);
            $this->assertFalse($links['error'], json_encode($links));
            $told = array_column($links['data']['items'], 'modulecount', 'courseid');
            $listed = array_map(
                static fn(int $courseid): int => count(get_competency_module_links::execute($id, $courseid)['linked']),
                array_combine($courses, $courses)
            );
            $this->assertSame($listed, $told);
            return array_values($told);
        };

        $this->setUser($linker);
        $this->assertSame([1, 0, 0], $numbers());
        // The controls: who is shown every activity is told of every one.
        $this->setUser($teacher);
        $this->assertSame([3, 1, 0], $numbers());
        $this->setAdminUser();
        $this->assertSame([3, 1, 0], $numbers());
        // Nor is the administrator told more than the role they switched to is shown.
        role_switch($roleid, context_course::instance($mixed->id));
        $this->forget();
        $this->assertSame([1, 1, 0], $numbers());
    }

    /**
     * A course-scoped "Log in as" borrows an account for one course: the competencies are outside it, so nothing of the
     * account's other courses is told, by name or by number.
     *
     * @return void
     */
    public function test_a_login_as_for_one_course_is_told_of_no_other(): void {
        $competency = $this->create_competency();
        $lent = $this->link_course($competency, 'Lent course');
        $other = $this->link_course($competency, 'Secret course');
        $this->link_activity($competency, $other, 'Secret page');
        $teacher = $this->getDataGenerator()->create_and_enrol($lent, 'editingteacher');
        $this->getDataGenerator()->enrol_user($teacher->id, $other->id, 'editingteacher');
        $id = (int) $competency->get('id');
        $ask = function () use ($competency, $id): array {
            $_POST['sesskey'] = sesskey();
            return array_map(static fn(array $call): array => external_api::call_external_function(...$call), [
                'usage' => [self::WSNAME, ['competencyid' => $id]],
                'links' => ['local_dimensions_get_competency_links', ['competencyid' => $id]],
                'tree' => ['local_dimensions_browse_structure',
                    ['frameworkid' => (int) $competency->get('competencyframeworkid')]],
                'node' => ['local_dimensions_get_structure_node', ['competencyid' => $id]],
                'nodes' => ['local_dimensions_get_structure_nodes',
                    ['frameworkid' => (int) $competency->get('competencyframeworkid'), 'competencyids' => [$id]]],
            ]);
        };

        \core\session\manager::loginas($teacher->id, context_course::instance($lent->id));
        $this->assertSame([(int) $teacher->id, true], [(int) $GLOBALS['USER']->id, \core\session\manager::is_loggedinas()]);
        // The convenient fact: the account does manage the other course, which the constraint reads.
        $this->assertTrue(helper::manages_any_course());
        $answers = $ask();
        foreach (['usage', 'links'] as $refused) {
            $this->assertTrue($answers[$refused]['error'], $refused);
            $this->assertSame('nopermissions', $answers[$refused]['exception']->errorcode, $refused);
        }
        $this->assertSame(['items' => [], 'total' => 0], $answers['tree']['data']);
        $this->assertSame(['found' => false, 'pathids' => []], $answers['node']['data']);
        $this->assertSame([['found' => false, 'pathids' => []]], $answers['nodes']['data']);
        $this->assertStringNotContainsString('Secret', json_encode($answers));

        // The control: lent for the whole site, the account reads what is its own.
        \core\session\manager::set_user(get_admin());
        \core\session\manager::loginas($teacher->id, context_system::instance());
        $answers = $ask();
        $this->assertSame([false, false, false, false, false], array_column($answers, 'error'));
        $this->assertSame(['Lent course', 'Secret course'], array_column($answers['usage']['data']['courses'], 'name'));
        $this->assertSame([0, 1], array_column($answers['links']['data']['items'], 'modulecount'));
        $this->assertSame(2, $answers['tree']['data']['items'][0]['coursecount']);
        $this->assertSame(2, $answers['node']['data']['node']['coursecount']);
        $this->assertSame(2, $answers['nodes']['data'][0]['node']['coursecount']);
    }

    /**
     * An activity being deleted and one of a disabled type are left out of the list and of every number of the same links.
     *
     * Nor do they cost anything: a course with nothing else is not opened.
     *
     * @return void
     */
    public function test_an_activity_being_deleted_or_of_a_disabled_type_is_left_out(): void {
        global $DB;

        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Course');
        $this->link_activity($competency, $course, 'Open page');
        $going = $this->link_course($competency, 'Course of the going');
        $leaving = $this->link_activity($competency, $going, 'Page being deleted');
        $off = $this->link_course($competency, 'Course of the disabled');
        $this->link_activity($competency, $off, 'Address', [], 'url');
        $framework = $competency->get_framework();
        $count = static fn(): int => helper::structure_nodes(
            [$competency],
            $framework,
            $framework->get_context()
        )[0]['activitycount'];
        // The two other numbers of the same links, for the administrator: the insights' and the window of the links'.
        $others = static function () use ($competency): array {
            $id = (int) $competency->get('id');
            $insights = get_framework_insights::execute((int) $competency->get('competencyframeworkid'));
            return [
                array_column($insights['usage'], 'modules', 'competencyid')[$id],
                array_sum(array_column(get_competency_links::execute($id)['items'], 'modulecount')),
            ];
        };
        $reads = function () use ($DB, $competency): int {
            $this->forget();
            $before = $DB->perf_get_reads();
            competency_usage::execute((int) $competency->get('id'), 'activities');
            return $DB->perf_get_reads() - $before;
        };

        // The control: the three are listed while nothing is wrong with them.
        $this->assertCount(3, $this->usage($competency)['activities']);
        $this->assertSame(3, $count());
        $this->assertSame([3, 3], $others());
        $reads();
        $three = $reads();

        $DB->set_field('course_modules', 'deletioninprogress', 1, ['id' => $leaving]);
        rebuild_course_cache((int) $going->id, true);
        $usage = $this->usage($competency);
        $this->assertSame(['Address', 'Open page'], array_column($usage['activities'], 'name'));
        $this->assertSame([2, 2], [$usage['summary']['activities']['total'], $count()], 'Being deleted');
        $this->assertSame([2, 2], $others(), 'Being deleted');
        $reads();
        $this->assertSame($three - 1, $reads(), 'The course of an activity being deleted is not opened');

        \core\plugininfo\mod::enable_plugin('url', 0);
        $usage = $this->usage($competency);
        $this->assertSame(['Open page'], array_column($usage['activities'], 'name'));
        $this->assertSame([1, 1], [$usage['summary']['activities']['total'], $count()], 'Of a disabled type');
        $this->assertSame([1, 1], $others(), 'Of a disabled type');
        $reads();
        $this->assertSame($three - 2, $reads(), 'The course of an activity of a disabled type is not opened');
    }

    /**
     * A hidden course is left out for whoever may not see hidden courses, enrolled and with the capability or not.
     *
     * @return void
     */
    public function test_a_hidden_course_is_neither_named_nor_counted(): void {
        $competency = $this->create_competency();
        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->create_role(['moodle/course:viewhiddencourses' => CAP_PROHIBIT], 'editingteacher');
        foreach (['Open course' => 1, 'Hidden course' => 0] as $name => $visible) {
            $course = $this->link_course($competency, $name, ['visible' => $visible]);
            $this->link_activity($competency, $course, "Page of the $name");
            $this->getDataGenerator()->enrol_user($user->id, $course->id, $roleid);
        }
        $this->setUser($user);
        $this->assertTrue(has_capability('moodle/competency:coursecompetencymanage', context_course::instance($course->id)));

        $usage = $this->usage($competency);
        // The control, in the same answer: the open course.
        $this->assertSame(['Open course'], array_column($usage['courses'], 'name'));
        $this->assertSame(['Page of the Open course'], array_column($usage['activities'], 'name'));
        $this->assertSame(1, $usage['summary']['courses']['total']);
        $this->assertSame(1, $usage['summary']['activities']['total']);
        $this->assertSame(1, $usage['summary']['activities']['coursestotal']);

        // Nor does a text to find tell of it.
        $summary = $this->usage($competency, ['query' => 'course'])['summary'];
        $this->assertSame([1, 1], [$summary['courses']['total'], $summary['courses']['matching']]);
        $this->assertSame([1, 1], [$summary['activities']['total'], $summary['activities']['matching']]);
    }

    /**
     * A course of an unlisted category is named to whoever manages it: that plugin rules listings, not courses.
     *
     * @return void
     */
    public function test_a_course_of_an_unlisted_category_is_named_to_who_manages_it(): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        $category = $this->getDataGenerator()->create_category();
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $category->id,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
        $competency = $this->create_competency();
        $this->link_course($competency, 'Unlisted course', ['category' => $category->id]);

        $manager = ['moodle/competency:coursecompetencymanage', 'moodle/course:view'];
        $this->setUser($this->create_holder($manager, context_system::instance()));
        $this->reset_unlisted_memos();
        $this->assertFalse(unlisted_categories::is_discoverable((int) $category->id), 'The category is withheld from them');
        $this->assertSame(['Unlisted course'], array_column($this->usage($competency)['courses'], 'name'));
    }

    /**
     * The access word describes the viewer, so it is the same on a competency nothing uses and on one whose uses are
     * withheld; and "none" is read off the courses the viewer manages, not off the capability.
     *
     * @return void
     */
    public function test_the_access_word_never_depends_on_the_rows(): void {
        $generator = $this->getDataGenerator();
        $used = $this->create_competency();
        $unused = $this->create_competency();
        $course = $this->link_course($used, 'Course');
        $this->link_activity($used, $course, 'Hidden page', ['visible' => 0]);
        $this->link_template($used, 'Hidden plan', ['visible' => 0]);
        $lapsed = $generator->create_user();
        $generator->enrol_user($lapsed->id, $course->id, 'editingteacher', 'manual', 0, 0, ENROL_USER_SUSPENDED);
        $some = ['courses' => 'some', 'activities' => 'some', 'templates' => 'none'];
        $manager = ['moodle/competency:coursecompetencymanage', 'moodle/course:view'];
        $emptycategory = context_coursecat::instance($generator->create_category()->id);
        $viewers = [
            'reader' => [$generator->create_user(), self::ALL_NONE],
            'lapsed teacher' => [$lapsed, self::ALL_NONE],
            'teacher' => [$generator->create_and_enrol($course, 'editingteacher'), $some],
            'teacher elsewhere' => [$generator->create_and_enrol($generator->create_course(), 'editingteacher'), $some],
            'manager of an empty category' => [$this->create_holder($manager, $emptycategory), self::ALL_NONE],
            'template reader' => [
                $this->create_holder(['moodle/competency:templateview'], context_system::instance()),
                ['templates' => 'some'] + self::ALL_NONE,
            ],
            'template manager of a category' => [
                $this->create_holder(['moodle/competency:templatemanage'], $emptycategory),
                ['templates' => 'some'] + self::ALL_NONE,
            ],
            'administrator' => [get_admin(), ['courses' => 'all', 'activities' => 'all', 'templates' => 'all']],
        ];
        foreach ($viewers as $label => [$viewer, $words]) {
            $this->setUser($viewer);
            $this->assertEquals($words, self::words($this->usage($used)), "$label: on the competency that is used");
            $this->assertEquals($words, self::words($this->usage($unused)), "$label: on the one that is not");
        }
    }

    /**
     * "All" is said only where nothing can be left out: a kind each, one capability short, and with one refusal below.
     *
     * @return void
     */
    public function test_all_is_only_said_of_a_complete_answer(): void {
        $competency = $this->create_competency();
        $system = context_system::instance();
        $course = $this->link_course($competency, 'Course');
        $this->link_activity($competency, $course, 'Hidden page', ['visible' => 0]);
        $courses = ['moodle/competency:coursecompetencymanage', 'moodle/course:view', 'moodle/course:viewhiddencourses'];
        $templates = ['moodle/competency:templatemanage', 'moodle/category:viewhiddencategories'];
        $word = function (string $kind, array $permissions) use ($competency, $system, $course): string {
            $user = $this->create_holder($permissions, $system);
            // Enrolled, so that a role without moodle/course:view still manages a course.
            $this->getDataGenerator()->enrol_user($user->id, $course->id, 'student');
            $this->setUser($user);
            return $this->usage($competency, ['kind' => $kind])['summary'][$kind]['access'];
        };

        $this->assertSame('all', $word('courses', $courses));
        foreach ([1, 2] as $missing) {
            $this->assertSame('some', $word('courses', array_diff_key($courses, [$missing => true])), $courses[$missing]);
        }
        // The same viewer is not told of the hidden activity, so theirs is not the whole answer.
        $this->assertSame('some', $word('activities', $courses));
        $this->assertSame([], $this->usage($competency)['activities']);

        $this->assertSame('all', $word('templates', $templates));
        $this->assertSame('some', $word('templates', [$templates[0]]), $templates[1]);
        $this->assertSame('some', $word('templates', ['moodle/competency:templateview', $templates[1]]), $templates[0]);

        // One refusal, in one category, for a role nobody here holds yet: a site's role no longer proves the whole answer.
        $category = context_coursecat::instance($this->getDataGenerator()->create_category()->id);
        $refused = $this->create_role([]);
        assign_capability('moodle/course:view', CAP_PREVENT, $refused, $category->id);
        $this->assertSame('some', $word('courses', $courses));
        $this->assertSame('all', $word('templates', $templates), 'A refusal of the courses is not one of the templates');
        assign_capability('moodle/competency:templatemanage', CAP_PREVENT, $refused, $category->id);
        $this->assertSame('some', $word('templates', $templates));

        // The control: nothing refuses the administrator.
        $this->setAdminUser();
        $usage = $this->usage($competency);
        $this->assertSame(['courses' => 'all', 'activities' => 'all', 'templates' => 'all'], self::words($usage));
        $this->assertCount(1, $usage['activities']);

        // Until they switch to a role in a course, which core then asks there.
        global $DB;
        role_switch((int) $DB->get_field('role', 'id', ['shortname' => 'student']), context_course::instance($course->id));
        $this->forget();
        $usage = $this->usage($competency);
        $this->assertSame(['courses' => 'all', 'activities' => 'some', 'templates' => 'all'], self::words($usage));
        $this->assertCount(0, $usage['activities']);
        $framework = $competency->get_framework();
        $this->assertNull(helper::structure_nodes([$competency], $framework, $framework->get_context())[0]['activitycount']);
    }

    /**
     * A site's template manager who may not discover an unlisted category is not told its template, nor that this is all.
     *
     * @return void
     */
    public function test_all_is_not_said_over_a_withheld_template(): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        $category = $this->getDataGenerator()->create_category();
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $category->id,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
        $competency = $this->create_competency();
        $this->link_template($competency, 'Site plan');
        $this->link_template($competency, 'Unlisted plan', ['contextid' => context_coursecat::instance($category->id)->id]);

        $cases = [
            [['moodle/competency:templatemanage'], 'some', ['Site plan']],
            // The control.
            [['moodle/competency:templatemanage', 'moodle/category:viewhiddencategories'], 'all', ['Site plan', 'Unlisted plan']],
        ];
        foreach ($cases as [$permissions, $word, $names]) {
            $this->setUser($this->create_holder($permissions, context_system::instance()));
            $this->reset_unlisted_memos();
            $usage = $this->usage($competency, ['kind' => 'templates']);
            $this->assertSame($word, $usage['summary']['templates']['access']);
            $this->assertSame($names, array_column($usage['templates'], 'name'));
        }
    }

    /**
     * Viewers from the one who is told everything to the one who is told nothing, over the same uses.
     *
     * @return array [competency, viewer label => user].
     */
    private function viewers_fixture(): array {
        $generator = $this->getDataGenerator();
        $category = $generator->create_category();
        $categorycontext = context_coursecat::instance($category->id);
        $competency = $this->create_competency();
        foreach (['A' => $category->id, 'B' => $category->id, 'C' => 0, 'D' => 0, 'E' => 0] as $letter => $categoryid) {
            $record = $categoryid ? ['category' => $categoryid] : [];
            $courses[$letter] = $this->link_course($competency, "Course $letter", $record + ['visible' => (int) ($letter !== 'E')]);
            $this->link_activity($competency, $courses[$letter], "Page $letter");
            $this->link_activity($competency, $courses[$letter], "Hidden page $letter", ['visible' => 0]);
        }
        $this->link_template($competency, 'Plan A', ['contextid' => $categorycontext->id]);
        $this->link_template($competency, 'Plan B', ['contextid' => $categorycontext->id, 'visible' => 0]);
        $this->link_template($competency, 'Plan C');
        $this->link_template($competency, 'Plan D', ['visible' => 0]);
        $managerrole = $this->create_role([], 'manager');
        $viewers = ['administrator' => get_admin(), 'reader' => $generator->create_user()];
        foreach (['site manager' => context_system::instance(), 'category manager' => $categorycontext] as $label => $context) {
            $viewers[$label] = $generator->create_user();
            role_assign($managerrole, $viewers[$label]->id, $context->id);
        }
        $viewers['teacher'] = $generator->create_and_enrol($courses['C'], 'editingteacher');
        // A role that manages the links and sees no hidden activity: its number is smaller than the links'.
        $viewers['linker'] = $generator->create_and_enrol($courses['A'], 'student');
        $linker = $this->create_role(['moodle/competency:coursecompetencymanage']);
        role_assign($linker, $viewers['linker']->id, context_course::instance($courses['A']->id)->id);
        return [$competency, $viewers];
    }

    /**
     * The page's word and the service's are one.
     *
     * @return void
     */
    public function test_the_page_and_the_service_say_the_same_word(): void {
        [$competency, $viewers] = $this->viewers_fixture();
        $seen = [];
        foreach ($viewers as $label => $viewer) {
            $this->setUser($viewer);
            $words = usage_access::all();
            $this->assertSame($words, self::words($this->usage($competency)), $label);
            $seen = array_merge($seen, array_values($words));
        }
        $this->assertEqualsCanonicalizing(['all', 'some', 'none'], array_values(array_unique($seen)), 'Every word was compared');
    }

    /**
     * The number is the length of its list, for every viewer and kind, whole and by pages, and the tree's says the same,
     * or nothing: it tells the number of activities to nobody but the administrator.
     *
     * @return void
     */
    public function test_the_number_is_the_length_of_its_list(): void {
        [$competency, $viewers] = $this->viewers_fixture();
        $expected = [
            'administrator' => [5, 10, 4],
            'site manager' => [5, 10, 4],
            'category manager' => [2, 4, 2],
            'teacher' => [1, 2, 0],
            'linker' => [1, 1, 0],
            'reader' => [0, 0, 0],
        ];
        $framework = $competency->get_framework();
        foreach ($viewers as $label => $viewer) {
            $this->setUser($viewer);
            $usage = $this->usage($competency);
            foreach (array_keys(self::IDS) as $index => $kind) {
                $entry = $usage['summary'][$kind];
                $this->assertSame($expected[$label][$index], $entry['total'], "$label: $kind");
                $this->assertSame([$entry['total'], $entry['total']], [count($usage[$kind]), $entry['matching']], "$label: $kind");

                $paged = [];
                for ($from = 0; $from < 12; $from += 2) {
                    $page = $this->usage($competency, ['kind' => $kind, 'limitfrom' => $from, 'limitnum' => 2]);
                    $this->assertSame([$kind], array_keys($page['summary']), "$label: only what was asked");
                    $this->assertSame($entry, $page['summary'][$kind], "$label: $kind from $from");
                    $this->assertLessThanOrEqual(2, count($page[$kind]));
                    $paged = array_merge($paged, $page[$kind]);
                }
                $this->assertSame($usage[$kind], $paged, "$label: $kind by pages");
            }
            $node = helper::structure_nodes([$competency], $framework, $framework->get_context())[0];
            $this->assertSame($usage['summary']['courses']['total'], $node['coursecount'], "$label: the tree's courses");
            $this->assertSame($usage['summary']['templates']['total'], $node['templatecount'], "$label: the tree's templates");
            $activities = $label === 'administrator' ? $usage['summary']['activities']['total'] : null;
            $this->assertSame($activities, $node['activitycount'], "$label: the tree's activities");
        }
    }

    /**
     * A kind the service does not know is refused.
     *
     * @return void
     */
    public function test_an_unknown_kind_is_refused(): void {
        $competency = $this->create_competency();
        $this->link_course($competency, 'Course');
        foreach (['plans', 'Courses', 'all'] as $kind) {
            $response = $this->call($competency, ['kind' => $kind]);
            $this->assertTrue($response['error'], $kind);
            $this->assertSame('invalidparameter', $response['exception']->errorcode, $kind);
        }
        // The control.
        $usage = $this->usage($competency, ['kind' => 'courses']);
        $this->assertCount(1, $usage['courses']);
        $this->assertSame(['courses'], array_keys($usage['summary']));
    }

    /**
     * What the client sends is bounded: offsets, pages, the cursor and the text to find.
     *
     * @return void
     */
    public function test_bounds(): void {
        $competency = $this->create_competency();
        foreach (['a' => '100% done', 'b' => 'Under_score', 'c' => 'Plain'] as $shortname => $name) {
            $this->link_activity($competency, $this->link_course($competency, $name, ['shortname' => $shortname]), 'Page');
        }
        $found = fn(array $args, string $kind = 'courses'): array =>
            array_column($this->usage($competency, ['kind' => $kind] + $args)[$kind], 'name');
        $all = ['100% done', 'Plain', 'Under_score'];

        // Below zero is zero; past the end is nothing, and says so.
        $this->assertSame($all, $found(['limitfrom' => -1]));
        $this->assertCount(3, $found(['limitfrom' => -1], 'activities'));
        $this->assertSame([], $found(['limitfrom' => 3]));
        $usage = $this->usage_of(self::one_course_a_request(), $competency, ['kind' => 'activities', 'coursefrom' => -1]);
        $this->assertCount(1, $usage['activities']);
        $this->assertSame(1, $usage['summary']['activities']['coursesread']);
        $usage = $this->usage($competency, ['kind' => 'activities', 'coursefrom' => 3]);
        $this->assertSame([], $usage['activities']);
        $entry = $usage['summary']['activities'];
        $this->assertSame([0, 3, 3], [$entry['total'], $entry['coursesread'], $entry['coursestotal']]);

        // The wildcards of LIKE are text.
        foreach (['courses', 'activities'] as $kind) {
            $this->assertCount(1, $found(['query' => '%'], $kind), $kind);
            $this->assertCount(1, $found(['query' => '_'], $kind), $kind);
            $this->assertCount(0, $found(['query' => '%n%'], $kind), $kind);
        }

        // The text is cut to 100 characters, on both sides of the search.
        $long = str_repeat('x', 100);
        $this->link_activity($competency, $this->link_course($competency, $long), 'Page');
        foreach (['courses', 'activities'] as $kind) {
            $this->assertCount(1, $found(['query' => str_repeat('x', 300)], $kind), $kind);
            $this->assertCount(0, $found(['query' => str_repeat('x', 99) . 'y'], $kind), "$kind: the control");
        }
    }

    /**
     * A page holds 100 rows at most, and an answer asked whole stops at its bound and shows it was cut.
     *
     * @return void
     */
    public function test_the_rows_of_an_answer_are_bounded(): void {
        global $DB;

        $competency = $this->create_competency();
        $rows = [];
        for ($i = 0; $i < 101; $i++) {
            $rows[] = (object) [
                'shortname' => sprintf('Plan %03d', $i),
                'contextid' => context_system::instance()->id,
                'timecreated' => 1,
                'timemodified' => 1,
                'usermodified' => 2,
            ];
        }
        $DB->insert_records('competency_template', $rows);
        $links = [];
        foreach ($DB->get_fieldset_select('competency_template', 'id', '1 = 1') as $templateid) {
            $links[] = (object) ['templateid' => $templateid, 'competencyid' => $competency->get('id'), 'timecreated' => 1,
                'timemodified' => 1, 'usermodified' => 2, 'sortorder' => 0];
        }
        $DB->insert_records('competency_templatecomp', $links);
        $usage = $this->usage($competency, ['kind' => 'templates', 'limitnum' => 1000]);
        $this->assertCount(100, $usage['templates']);
        $this->assertSame(101, $usage['summary']['templates']['total']);

        foreach (['A', 'B', 'C'] as $letter) {
            $this->link_activity($competency, $this->link_course($competency, "Course $letter"), "Page $letter");
        }
        $service = new class extends competency_usage {
            /** @var int Rows of each kind in an answer asked whole. */
            protected static int $maxwhole = 2;
        };
        foreach ([0, -1] as $limitnum) {
            $usage = $this->usage_of($service, $competency, ['limitnum' => $limitnum]);
            foreach (['courses' => 3, 'activities' => 3, 'templates' => 101] as $kind => $total) {
                $this->assertCount(2, $usage[$kind], "$kind, asked $limitnum");
                $entry = $usage['summary'][$kind];
                $this->assertSame([$total, $total], [$entry['total'], $entry['matching']], "$kind, asked $limitnum");
            }
        }
    }

    /**
     * How far the activities were read is counted in the viewer's courses, so it is the same whether an activity is
     * hidden from them or does not exist.
     *
     * @return void
     */
    public function test_how_far_it_read_tells_nothing_withheld(): void {
        $withheld = $this->create_competency();
        $absent = $this->create_competency();
        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->create_role(['moodle/competency:coursecompetencymanage'], 'student');
        foreach (['Course A', 'Course B'] as $name) {
            $course = $this->link_course($withheld, $name);
            $this->competencies()->create_course_competency([
                'courseid' => $course->id,
                'competencyid' => $absent->get('id'),
            ]);
            $this->getDataGenerator()->enrol_user($user->id, $course->id, $roleid);
        }
        $this->link_activity($withheld, $course, 'Hidden page', ['visible' => 0]);
        $service = self::one_course_a_request();
        // The control: there is something to withhold.
        $this->assertCount(1, $this->usage($withheld)['activities']);

        $this->setUser($user);
        foreach ([[], ['coursefrom' => 1], ['coursefrom' => 2], ['query' => 'page'], ['query' => 'B']] as $args) {
            $told = $this->usage_of($service, $withheld, ['kind' => 'activities'] + $args);
            $this->assertSame([], $told['activities']);
            $this->assertSame($told, $this->usage_of($service, $absent, ['kind' => 'activities'] + $args), json_encode($args));
            $entry = $told['summary']['activities'];
            $this->assertSame([min(2, ($args['coursefrom'] ?? 0) + 1), 2], [$entry['coursesread'], $entry['coursestotal']]);
        }
    }

    /**
     * Follow the course cursor from the first course to the last.
     *
     * @param competency $competency The competency.
     * @param array $args The other arguments.
     * @return array The activities' names of each request.
     */
    private function read_on(competency $competency, array $args = []): array {
        $service = self::one_course_a_request();
        $requests = [];
        $from = 0;
        do {
            $usage = $this->usage_of($service, $competency, ['kind' => 'activities', 'coursefrom' => $from] + $args);
            $requests[] = array_column($usage['activities'], 'name');
            $entry = $usage['summary']['activities'];
            $this->assertGreaterThan($from, $entry['coursesread'], 'The cursor goes on');
            $from = $entry['coursesread'];
        } while ($from < $entry['coursestotal']);
        return $requests;
    }

    /**
     * One request reads a bounded number of courses and the cursor reaches the rest, the last one's activity included.
     *
     * @return void
     */
    public function test_the_activity_of_the_last_course_is_reached(): void {
        $competency = $this->create_competency();
        foreach (['Course A', 'Course B', 'Course C', 'Course D'] as $name) {
            $course = $this->link_course($competency, $name, ['shortname' => "Short $name"]);
            if ($name !== 'Course B') {
                $this->link_activity($competency, $course, "Page of $name");
            }
        }
        $this->link_activity($competency, $course, 'Treasure');

        $this->assertSame(
            [['Page of Course A'], [], ['Page of Course C'], ['Page of Course D', 'Treasure']],
            $this->read_on($competency),
            'Every activity, once'
        );
        $this->assertSame([[], [], [], ['Treasure']], $this->read_on($competency, ['query' => 'treasure']), 'By its own name');
        foreach (['course d', 'short course d'] as $query) {
            $this->assertSame(
                [['Page of Course D', 'Treasure'], [], [], []],
                $this->read_on($competency, ['query' => $query]),
                'The courses the text finds come first'
            );
        }
    }

    /**
     * Activities and templates are found without their accents, by any of the names a row shows.
     *
     * @return void
     */
    public function test_the_search_finds_what_a_row_shows(): void {
        $competency = $this->create_competency();
        $course = $this->link_course($competency, 'Física', ['shortname' => 'FIS-1']);
        $this->link_activity($competency, $course, 'Avaliação');
        $this->link_activity($competency, $this->link_course($competency, 'Química', ['shortname' => 'QUI-1']), 'Leitura');
        $this->link_template($competency, 'Formação');
        $this->link_template($competency, 'Outro?');

        $found = fn(string $kind, string $query): array =>
            array_column($this->usage($competency, ['kind' => $kind, 'query' => $query])[$kind], 'name');
        foreach (['avaliacao', 'AVALIAÇÃO', 'fisica', 'fis-1'] as $query) {
            $this->assertSame(['Avaliação'], $found('activities', $query), $query);
        }
        $this->assertSame(['Formação'], $found('templates', 'formacao'));
        // A text with no letter in ASCII finds what holds it and nothing else.
        $this->assertSame([], $found('activities', "\u{1F600}"));
        $this->assertSame([], $found('templates', "\u{1F600}"));
        // Courses are searched in the database: by both names, without regard to case.
        $this->assertSame(['Física'], $found('courses', 'fÍsica'));
        $this->assertSame(['Química'], $found('courses', 'qui-1'));

        // The number stays the viewer's whole; what the text finds is a number of its own.
        foreach (['courses' => 'fis-1', 'activities' => 'fis-1', 'templates' => 'outro'] as $kind => $query) {
            $entry = $this->usage($competency, ['kind' => $kind, 'query' => $query])['summary'][$kind];
            $this->assertSame([2, 1], [$entry['total'], $entry['matching']], $kind);
        }
    }

    /**
     * Rows of one name keep one order over the pages, both ways round.
     *
     * @return void
     */
    public function test_equal_names_keep_their_place_over_the_pages(): void {
        $competency = $this->create_competency();
        $courses = [];
        foreach (['Same', 'Same', 'Another', 'Same', 'Same'] as $name) {
            $courses[] = $this->link_course($competency, $name);
            $this->link_template($competency, $name);
        }
        // The last course's activity is the oldest, so the order they are read in is not the order of their ids.
        foreach (array_reverse($courses) as $course) {
            $this->link_activity($competency, $course, $course->fullname);
        }
        foreach (self::IDS as $kind => $id) {
            $rows = $this->usage($competency, ['kind' => $kind])[$kind];
            $this->assertSame(['Another', 'Same', 'Same', 'Same', 'Same'], array_column($rows, 'name'));
            $ids = array_column($rows, $id);
            $ties = array_slice($ids, 1);
            sort($ties);
            $this->assertSame($ties, array_slice($ids, 1), "$kind: ties by id");
            foreach ([false, true] as $descending) {
                $paged = [];
                for ($from = 0; $from < 5; $from += 2) {
                    $page = $this->usage($competency, [
                        'kind' => $kind,
                        'descending' => $descending,
                        'limitfrom' => $from,
                        'limitnum' => 2,
                    ]);
                    $paged = array_merge($paged, array_column($page[$kind], $id));
                }
                $this->assertSame($descending ? array_reverse($ids) : $ids, $paged, $kind);
            }
        }
    }

    /**
     * A multilingual course name is shown in the reader's language and searched as it is stored.
     *
     * @return void
     */
    public function test_a_multilingual_course_is_searched_by_its_stored_name(): void {
        $this->filter_names();
        $competency = $this->create_competency();
        $this->link_course($competency, '<span lang="en" class="multilang">Biology</span>'
            . '<span lang="pt_br" class="multilang">Biologia</span>');
        foreach (['Biology', 'Biologia'] as $query) {
            $rows = $this->usage($competency, ['kind' => 'courses', 'query' => $query])['courses'];
            $this->assertSame(['Biology'], array_column($rows, 'name'), $query);
        }
    }

    /**
     * Link many courses, with one activity each, and as many templates of the site to a competency, in a few statements.
     *
     * @param int $number How many of each.
     * @return competency The competency.
     */
    private function create_used_competency(int $number): competency {
        global $DB;

        $competency = $this->create_competency();
        $link = ['competencyid' => $competency->get('id'), 'timecreated' => 1, 'timemodified' => 1, 'usermodified' => 2];
        $insert = static function (string $table, array $rows) use ($DB): array {
            $last = (int) $DB->get_field_sql("SELECT COALESCE(MAX(id), 0) FROM {{$table}}");
            $DB->insert_records($table, $rows);
            return array_map('intval', $DB->get_fieldset_select($table, 'id', 'id > ? ORDER BY id', [$last]));
        };
        $numbers = range(1, $number);
        $category = \core_course_category::get_default()->id;
        $courses = $insert('course', array_map(static fn(int $i): array => ['fullname' => "Course $i", 'category' => $category,
            'shortname' => "$number-$i", 'summary' => '', 'format' => 'topics', 'cacherev' => 1], $numbers));
        $sections = $insert('course_sections', array_map(static fn(int $id): array => ['course' => $id, 'section' => 0,
            'summary' => '', 'summaryformat' => FORMAT_HTML, 'sequence' => ''], $courses));
        $pages = $insert('page', array_map(static fn(int $id): array => ['course' => $id, 'name' => 'Page', 'intro' => '',
            'content' => ''], $courses));
        $type = $DB->get_field('modules', 'id', ['name' => 'page']);
        $cms = $insert('course_modules', array_map(static fn(int $id, int $page, int $section): array => ['course' => $id,
            'module' => $type, 'instance' => $page, 'section' => $section], $courses, $pages, $sections));
        $DB->execute("UPDATE {course_sections}
                         SET sequence = (SELECT MAX(cm.id) FROM {course_modules} cm WHERE cm.section = {course_sections}.id)
                       WHERE id >= ?", [$sections[0]]);
        \core\context_helper::create_instances(CONTEXT_COURSE);
        \core\context_helper::create_instances(CONTEXT_MODULE);
        $templates = $insert('competency_template', array_map(static fn(int $i): array => ['shortname' => "Plan $i",
            'contextid' => SYSCONTEXTID] + array_diff_key($link, ['competencyid' => 1]), $numbers));
        $insert('competency_coursecomp', array_map(static fn(int $id): array => ['courseid' => $id, 'ruleoutcome' => 1,
            'sortorder' => 0] + $link, $courses));
        $insert('competency_modulecomp', array_map(static fn(int $id): array => ['cmid' => $id, 'ruleoutcome' => 1,
            'sortorder' => 0] + $link, $cms));
        $insert('competency_templatecomp', array_map(static fn(int $id): array => ['templateid' => $id, 'sortorder' => 0]
            + $link, $templates));
        if ($DB->get_dbfamily() === 'postgres') {
            // The rows are in no statistics before a commit, and the planner would read the tables over and over.
            $DB->execute('ANALYZE');
        }
        // Core's shared cache of each course is warm, as on a site in use.
        foreach ($courses as $id) {
            get_fast_modinfo($id);
        }
        return $competency;
    }

    /**
     * The statements of an answer do not grow with the rows, but for what core reads for a course whose activities are
     * asked about and, with filters on names, for each name that is shown.
     *
     * @return void
     */
    public function test_the_statements_do_not_grow_with_the_rows(): void {
        global $DB;

        $one = $this->create_used_competency(1);
        $many = $this->create_used_competency(200);
        $manager = $this->getDataGenerator()->create_user();
        role_assign($this->create_role([], 'manager'), $manager->id, context_system::instance()->id);
        $this->setUser($manager);
        $renamed = 0;
        $reads = function (competency $competency, array $args) use ($DB, &$renamed): int {
            competency_usage::execute((int) $competency->get('id'), ...$args);
            // Core keeps a formatted name for the life of the process: new names are formatted again.
            $renamed++;
            $DB->execute('UPDATE {course} SET fullname = ' . $DB->sql_concat("'Course $renamed '", 'id'));
            $this->forget();
            $before = $DB->perf_get_reads();
            competency_usage::execute((int) $competency->get('id'), ...$args);
            return $DB->perf_get_reads() - $before;
        };
        // For 200 rows in place of one: added without filters, and with them. A course read for its activities costs its
        // contexts, then the filters of its activities, two; a context whose name is shown costs its filters.
        $cases = [
            'courses, 5' => [['courses', '', false, 0, 5], 0, 4],
            'courses, 100' => [['courses', '', false, 0, 100], 0, 99],
            'courses found, 5' => [['courses', 'course', false, 0, 5], 0, 4],
            'activities, 5' => [['activities', '', false, 0, 5], 199, 3 * 199 + 4],
            'activities, 100' => [['activities', '', false, 0, 100], 199, 3 * 199 + 99],
            'activities found, 5' => [['activities', 'course', false, 0, 5], 199, 4 * 199],
            'templates, 100' => [['templates', '', false, 0, 100], 0, 0],
        ];
        $added = fn(array $args): int => $reads($many, $args) - $reads($one, $args);
        $without = array_map(fn(array $case): int => $added($case[0]), $cases);
        $this->assertSame(array_map(static fn(array $case): int => $case[1], $cases), $without, 'Without filters on names');
        // A text to find costs one statement more for the courses, and none for the activities.
        $this->assertSame(1, $reads($one, $cases['courses found, 5'][0]) - $reads($one, $cases['courses, 5'][0]));
        $this->assertSame(0, $reads($one, $cases['activities found, 5'][0]) - $reads($one, $cases['activities, 5'][0]));

        $this->filter_names();
        $with = array_map(fn(array $case): int => $added($case[0]), $cases);
        $this->assertSame(array_map(static fn(array $case): int => $case[2], $cases), $with, 'With filters on names');
    }

    /**
     * The numbers of the window of the links cost one statement for each course of its page that has a linked activity, core's
     * for the contexts of its activities, and none for the others nor for the administrator.
     *
     * @return void
     */
    public function test_the_links_dialogue_opens_only_the_courses_it_has_to(): void {
        global $DB;

        $one = $this->create_used_competency(1);
        $page = $this->create_used_competency(25);
        $bare = $this->create_used_competency(24);
        $DB->delete_records('competency_modulecomp', ['competencyid' => $bare->get('id')]);
        $reads = function (competency $competency) use ($DB): int {
            get_competency_links::execute((int) $competency->get('id'));
            $this->forget();
            $before = $DB->perf_get_reads();
            $this->assertNotEmpty(get_competency_links::execute((int) $competency->get('id'))['items']);
            return $DB->perf_get_reads() - $before;
        };

        $this->assertSame([0, 0], [$reads($page) - $reads($one), $reads($bare) - $reads($one)], 'The administrator');
        $manager = $this->getDataGenerator()->create_user();
        role_assign($this->create_role([], 'manager'), $manager->id, context_system::instance()->id);
        $this->setUser($manager);
        $this->assertSame([24, -1], [$reads($page) - $reads($one), $reads($bare) - $reads($one)], 'A manager');
    }

    /**
     * Forget what this process holds of courses, contexts and filters, as a new request does.
     *
     * @return void
     */
    private function forget(): void {
        global $FILTERLIB_PRIVATE;
        get_fast_modinfo(0, 0, true);
        \core\context_helper::reset_caches();
        $FILTERLIB_PRIVATE = null;
        \core_filters\filter_manager::reset_caches();
        context_system::instance();
    }

    /**
     * Turn the filters of names on, with the multilingual one.
     *
     * @return void
     */
    private function filter_names(): void {
        filter_set_global_state('multilang', TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        $this->forget();
    }
}
