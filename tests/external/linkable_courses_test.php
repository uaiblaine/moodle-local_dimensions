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

use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the search_linkable_courses external function.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\search_linkable_courses::class)]
final class linkable_courses_test extends \advanced_testcase {
    /**
     * As admin, the picker returns matching courses and excludes already-linked ones.
     *
     * @return void
     */
    public function test_search_excludes_linked(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $linked = $this->getDataGenerator()->create_course(['fullname' => 'Alpha linked']);
        $free = $this->getDataGenerator()->create_course(['fullname' => 'Alpha free']);

        link_competency_course::execute($competencyid, (int) $linked->id);

        $result = search_linkable_courses::execute($competencyid, 'Alpha', 0, 25);
        $ids = array_map(static fn($item): int => (int) $item['id'], $result['items']);
        $this->assertContains((int) $free->id, $ids);
        $this->assertNotContains((int) $linked->id, $ids);
    }

    /**
     * Hidden courses never appear in the picker, even for admins.
     *
     * @return void
     */
    public function test_search_excludes_hidden_courses(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $visible = $this->getDataGenerator()->create_course(['fullname' => 'Beta visible', 'visible' => 1]);
        $hidden = $this->getDataGenerator()->create_course(['fullname' => 'Beta hidden', 'visible' => 0]);

        $result = search_linkable_courses::execute($competencyid, 'Beta', 0, 25);
        $ids = array_map(static fn($item): int => (int) $item['id'], $result['items']);
        $this->assertContains((int) $visible->id, $ids);
        $this->assertNotContains((int) $hidden->id, $ids);
    }

    /**
     * The picker matches the course short name and ID number, not only the full name.
     *
     * @return void
     */
    public function test_search_matches_shortname_and_idnumber(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $course = $this->getDataGenerator()->create_course([
            'fullname' => 'Applied mathematics',
            'shortname' => 'MAT101',
            'idnumber' => 'EXT-77',
        ]);

        $byshortname = search_linkable_courses::execute($competencyid, 'MAT101', 0, 25);
        $ids = array_map(static fn($item): int => (int) $item['id'], $byshortname['items']);
        $this->assertContains((int) $course->id, $ids);

        $byidnumber = search_linkable_courses::execute($competencyid, 'EXT-77', 0, 25);
        $ids = array_map(static fn($item): int => (int) $item['id'], $byidnumber['items']);
        $this->assertContains((int) $course->id, $ids);
    }

    /**
     * Each course comes with its address, in the plain spelling that the page reads as an address of its own.
     *
     * @return void
     */
    public function test_a_course_comes_with_its_address(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework();
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $course = $this->getDataGenerator()->create_course(['fullname' => 'Addressed']);

        $result = external_api::clean_returnvalue(
            search_linkable_courses::execute_returns(),
            search_linkable_courses::execute((int) $competency->get('id'), 'Addressed')
        );
        $this->assertSame(
            [(new \moodle_url('/course/view.php', ['id' => $course->id]))->out(false)],
            array_column($result['items'], 'courseurl')
        );
    }

    /**
     * Whoever links courses from the list and reads on is shown every course once: the page leaves out what is on screen, the
     * linked ones included, and the number of matches is not narrowed by it.
     *
     * @return void
     */
    public function test_a_page_leaves_out_what_is_on_screen(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $id = (int) $ccg->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        $all = array_map(static fn(int $i): int => (int) $dg->create_course(['fullname' => "Page course $i"])->id, range(1, 7));
        $page = static fn(array $shown): array => \core_external\external_api::clean_returnvalue(
            search_linkable_courses::execute_returns(),
            search_linkable_courses::execute($id, 'Page course', 0, 3, implode(',', $shown))
        );

        $first = $page([]);
        $this->assertSame(array_slice($all, 0, 3), array_column($first['items'], 'id'));
        $this->assertSame(7, $first['total']);
        link_competency_course::execute($id, $all[0]);
        link_competency_course::execute($id, $all[1]);
        // An offset of three, which is what the picker would send, jumps over the two after the page.
        $jumped = search_linkable_courses::execute($id, 'Page course', 3, 3)['items'];
        $this->assertSame([$all[5], $all[6]], array_column($jumped, 'id'));

        $second = $page(array_slice($all, 0, 3));
        $this->assertSame(array_slice($all, 3, 3), array_column($second['items'], 'id'));
        $this->assertSame(5, $second['total'], 'What can still be linked, whatever is on screen');
        $third = $page(array_slice($all, 0, 6));
        $this->assertSame([$all[6]], array_column($third['items'], 'id'));
        $this->assertSame([], $page($all)['items']);
        // A garbled list leaves out its real ids alone.
        $garbled = search_linkable_courses::execute($id, 'Page course', 0, 3, "$all[2],,0,$all[3]");
        $this->assertSame([$all[4], $all[5], $all[6]], array_column($garbled['items'], 'id'));
    }

    /**
     * The contexts of a page of courses are read in one statement, however many rows it has.
     *
     * @return void
     */
    public function test_the_contexts_of_a_page_are_read_together(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $id = (int) $ccg->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        for ($i = 0; $i < 25; $i++) {
            $dg->create_course(['fullname' => "Page course $i"]);
        }
        $manager = $dg->create_user();
        $role = (int) $DB->get_field('role', 'id', ['shortname' => 'manager'], MUST_EXIST);
        role_assign($role, $manager->id, \core\context\system::instance()->id);
        $reads = function (int $rows) use ($DB, $id): int {
            search_linkable_courses::execute($id, 'Page course', 0, $rows);
            \core\context_helper::reset_caches();
            \core\context\system::instance();
            $before = $DB->perf_get_reads();
            $this->assertCount($rows, search_linkable_courses::execute($id, 'Page course', 0, $rows)['items']);
            return $DB->perf_get_reads() - $before;
        };

        foreach (['The administrator' => get_admin(), 'A manager' => $manager] as $who => $viewer) {
            $this->setUser($viewer);
            $this->assertSame($reads(1), $reads(25), $who);
        }
    }

    /**
     * The three course lists of the hub (the picker, a competency's links, the tree's counts) reach the courses
     * core says the viewer manages, whatever role gives it and whatever takes it back, and what they bind does
     * not grow with the site's courses.
     *
     * @return void
     */
    public function test_a_managers_courses_are_a_rule_and_not_a_list(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework();
        $linked = (int) $ccg->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        $empty = (int) $ccg->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        $area = $dg->create_category();
        $denied = $dg->create_category(['parent' => $area->id]);
        $course = static function (string $name, int $category) use ($dg, $ccg, $linked): int {
            $id = (int) $dg->create_course(['fullname' => "Scope $name", 'category' => $category])->id;
            $ccg->create_course_competency(['courseid' => $id, 'competencyid' => $linked]);
            $page = $dg->create_module('page', ['course' => $id]);
            $ccg->create_course_module_competency(['cmid' => $page->cmid, 'competencyid' => $linked]);
            return $id;
        };
        $inarea = $course('area', (int) $area->id);
        $indenied = $course('denied', (int) $denied->id);
        $elsewhere = $course('elsewhere', (int) $dg->create_category()->id);
        $taken = $course('taken', (int) $area->id);

        $capability = 'moodle/competency:coursecompetencymanage';
        $manage = $dg->create_role();
        assign_capability($capability, CAP_ALLOW, $manage, \core\context\system::instance()->id);
        assign_capability('moodle/course:view', CAP_ALLOW, $manage, \core\context\system::instance()->id);
        assign_capability($capability, CAP_PREVENT, $manage, \core\context\coursecat::instance($denied->id)->id);
        $refuse = $dg->create_role();
        assign_capability($capability, CAP_PROHIBIT, $refuse, \core\context\system::instance()->id);
        $contexts = [
            'site' => \core\context\system::instance(),
            'category' => \core\context\coursecat::instance($area->id),
            'course' => \core\context\course::instance($elsewhere),
        ];
        $viewers = ['none' => [$dg->create_user(), []]];
        foreach (['site' => [$inarea, $elsewhere], 'category' => [$inarea], 'course' => [$elsewhere]] as $level => $ids) {
            $viewers[$level] = [$dg->create_user(), $ids];
            role_assign($manage, $viewers[$level][0]->id, $contexts[$level]->id);
            role_assign($refuse, $viewers[$level][0]->id, \core\context\course::instance($taken)->id);
        }
        accesslib_clear_all_caches_for_unit_testing();

        $all = [$inarea, $indenied, $elsewhere, $taken];
        $bound = [];
        foreach ($viewers as $level => [$viewer, $expected]) {
            $this->setUser($viewer);
            $held = get_user_capability_course($capability);
            $this->assertEqualsCanonicalizing(
                $expected,
                array_values(array_intersect($all, array_column($held ?: [], 'id'))),
                "$level: what core answers"
            );
            $this->assert_scope($expected, $empty, $linked, $level);
            $bound[$level] = count(\local_dimensions\helper::manageable_course_constraint('c.id', 'x')[1] ?? []);
        }
        $this->setAdminUser();
        $this->assert_scope($all, $empty, $linked, 'admin');

        for ($i = 0; $i < 6; $i++) {
            $dg->create_course(['category' => $area->id]);
        }
        foreach (['site', 'category'] as $level) {
            $this->setUser($viewers[$level][0]);
            $constraint = \local_dimensions\helper::manageable_course_constraint('c.id', 'x');
            $this->assertSame($bound[$level], count($constraint[1]), "$level: bound values");
        }
    }

    /**
     * Assert what the three lists show the current user.
     *
     * @param array $expected The course ids the user manages, among the linked ones.
     * @param int $empty A competency no course is linked to, for the picker.
     * @param int $linked The competency every course is linked to, with one activity each.
     * @param string $who The viewer, for the messages.
     * @return void
     */
    private function assert_scope(array $expected, int $empty, int $linked, string $who): void {
        $picker = search_linkable_courses::execute($empty, 'Scope');
        $this->assertEqualsCanonicalizing($expected, array_column($picker['items'], 'id'), "$who: picker");
        $this->assertSame(count($expected), $picker['total'], "$who: picker total");
        $links = get_competency_links::execute($linked);
        $this->assertEqualsCanonicalizing($expected, array_column($links['items'], 'courseid'), "$who: links");
        $this->assertSame(count($expected), $links['total'], "$who: links total");
        $competency = new \core_competency\competency($linked);
        $framework = $competency->get_framework();
        $node = \local_dimensions\helper::structure_nodes([$competency], $framework, $framework->get_context())[0];
        $this->assertSame(count($expected), $node['coursecount'], "$who: tree");
        // The tree tells the number of activities to the administrator alone; the others read it off their own list.
        $listed = competency_usage::execute($linked, 'activities')['summary']['activities']['total'];
        $this->assertSame(count($expected), $listed, "$who: activities");
        $this->assertSame(is_siteadmin() ? count($expected) : null, $node['activitycount'], "$who: tree, activities");
    }

    /**
     * A course counts as managed only for somebody who can still enter it as staff, by the one rule of the
     * enrolment tab: a lapsed teacher keeps the role, and a hidden course needs its own capability.
     *
     * @return void
     */
    public function test_a_course_is_managed_only_by_who_may_enter_it(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework();
        $linked = (int) $ccg->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        $empty = (int) $ccg->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        $course = $dg->create_course(['fullname' => 'Scope course']);
        $ccg->create_course_competency(['courseid' => $course->id, 'competencyid' => $linked]);
        $page = $dg->create_module('page', ['course' => $course->id]);
        $ccg->create_course_module_competency(['cmid' => $page->cmid, 'competencyid' => $linked]);
        // Convenient facts only: a guest method without a password lets a lapsed teacher into the course.
        $guest = enrol_get_plugin('guest');
        $guest->update_status(array_values(array_filter(
            enrol_get_instances($course->id, false),
            static fn($instance): bool => $instance->enrol === 'guest'
        ))[0], ENROL_INSTANCE_ENABLED);

        $now = time();
        $teachers = [
            'active' => [[0, 0, ENROL_USER_ACTIVE], true],
            'suspended' => [[0, 0, ENROL_USER_SUSPENDED], false],
            'over' => [[$now - 200, $now - 100, ENROL_USER_ACTIVE], false],
            'not started' => [[$now + 1000, 0, ENROL_USER_ACTIVE], false],
        ];
        foreach ($teachers as $label => [[$start, $end, $status], $manages]) {
            $teacher = $dg->create_user();
            $dg->enrol_user($teacher->id, $course->id, 'editingteacher', 'manual', $start, $end, $status);
            $this->setUser($teacher);
            $coursecontext = \core\context\course::instance($course->id);
            $this->assertTrue(has_capability('moodle/competency:coursecompetencymanage', $coursecontext), "$label: the role stays");
            $this->assertTrue(can_access_course($course, null, '', true), "$label: the guest door");
            $this->assertSame($manages, \local_dimensions\local\enrol_methods::may_enter($course, (int) $teacher->id), $label);
            $this->assert_scope($manages ? [(int) $course->id] : [], $empty, $linked, $label);
        }

        // Hidden, the picker offers it to nobody; the other two lists keep it for whoever sees hidden courses.
        $teacher = $dg->create_and_enrol($course, 'editingteacher');
        $blind = $dg->create_and_enrol($course, 'editingteacher');
        $blindrole = $dg->create_role();
        assign_capability('moodle/course:viewhiddencourses', CAP_PROHIBIT, $blindrole, \core\context\system::instance()->id);
        role_assign($blindrole, $blind->id, \core\context\system::instance()->id);
        course_change_visibility($course->id, false);
        $course = get_course($course->id);
        foreach (['sees hidden' => [$teacher, 1], 'does not' => [$blind, 0]] as $label => [$viewer, $count]) {
            $this->setUser($viewer);
            $this->assertSame(
                (bool) $count,
                \local_dimensions\local\enrol_methods::may_enter($course, (int) $viewer->id),
                $label
            );
            $this->assertSame($count, get_competency_links::execute($linked)['total'], $label);
        }
    }
}
