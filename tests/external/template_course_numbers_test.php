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

use core_competency\competency;
use core_competency\competency_rule_all;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\local\template_detail;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\CoversMethod;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The number of courses beside each competency of a template: whom it is told to, and that it is the length of the list the usage
 * service answers the same viewer.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(get_template::class)]
#[CoversClass(competency_usage::class)]
#[CoversClass(template_detail::class)]
#[CoversMethod(\local_dimensions\helper::class, 'count_manageable_courses_by_competency')]
final class template_course_numbers_test extends \advanced_testcase {
    use plan_template_places;

    /** @var int The template. */
    private int $templateid;

    /** @var int[] Competency ids by their names: of three courses, of one, of none, and of none and completed by its rule. */
    private array $ids = [];

    /** @var \stdClass[] The courses by their names. */
    private array $courses = [];

    /**
     * A template whose competencies are linked to three courses, one of them hidden, to one of those, and to none.
     *
     * @return void
     */
    private function plant(): void {
        $this->templateid = $this->template('Painter', $this->site);
        foreach (['Open' => 1, 'Other' => 1, 'Hidden' => 0] as $name => $visible) {
            $this->courses[$name] = $this->getDataGenerator()->create_course(['fullname' => $name, 'visible' => $visible]);
        }
        $rule = ['ruletype' => competency_rule_all::class, 'ruleoutcome' => competency::OUTCOME_COMPLETE];
        $linked = ['Three' => ['Open', 'Other', 'Hidden'], 'One' => ['Other'], 'None' => [], 'By its rule' => []];
        foreach ($linked as $name => $links) {
            $this->ids[$name] = $this->competency($name, [$this->templateid], 0, $name === 'By its rule' ? $rule : []);
            foreach ($links as $course) {
                $this->competencies()->create_course_competency([
                    'courseid' => $this->courses[$course]->id, 'competencyid' => $this->ids[$name],
                ]);
            }
        }
    }

    /**
     * What the template tells the current user of courses, once each number was found to be the usage service's own, by its summary
     * and by the rows it lists.
     *
     * @param string $who The user, for the message of a failure.
     * @return array The word, and the numbers by the competencies' names.
     */
    private function told(string $who): array {
        $told = $this->answer('get_template', ['templateid' => $this->templateid]);
        $numbers = array_column($told['competencies'], 'coursecount', 'shortname');
        $this->assertSame(array_keys($this->ids), array_keys($numbers));
        foreach ($this->ids as $name => $id) {
            $usage = $this->answer('competency_usage', ['competencyid' => $id, 'kind' => 'courses', 'limitnum' => 100]);
            $this->assertSame($usage['summary']['courses']['access'], $told['courseaccess'], "{$who}, {$name}");
            $this->assertSame($usage['summary']['courses']['total'], $numbers[$name] ?? 0, "{$who}, {$name}");
            $this->assertCount($numbers[$name] ?? 0, $usage['courses'], "{$who}, {$name}");
        }
        return [$told['courseaccess'], $numbers];
    }

    /**
     * Who is told of every course, of some, and of none: each reads the number of the list they are given, and who is told of none
     * reads no number, whatever the competency has.
     *
     * @return void
     */
    public function test_the_number_is_the_lists_for_each_reader(): void {
        $this->plant();
        $numbers = fn(?int $three, ?int $one, ?int $none): array => array_combine(
            array_keys($this->ids),
            [$three, $one, $none, $none]
        );
        $this->assertSame(['all', $numbers(3, 1, 0)], $this->told('the administrator'));

        $view = ['competency:templateview', $this->site];
        $this->become([
            $view, ['competency:coursecompetencymanage', $this->site],
            ['course:view', $this->site], ['course:viewhiddencourses', $this->site],
        ]);
        $this->assertSame(['all', $numbers(3, 1, 0)], $this->told('who manages every course'));

        $teacher = $this->become([$view]);
        $this->getDataGenerator()->enrol_user($teacher->id, $this->courses['Open']->id, 'editingteacher');
        $this->setUser($teacher);
        $this->assertSame(['some', $numbers(1, 0, 0)], $this->told('who manages one'));

        $this->become([$view]);
        $this->assertSame(['none', $numbers(null, null, null)], $this->told('a reader'));
        $this->become([['competency:templatemanage', $this->site]]);
        $this->assertSame(['none', $numbers(null, null, null)], $this->told('the manager of the template'));
    }

    /**
     * A teacher whose enrolment is suspended keeps the role, and core lets them in as a guest: they are told of no course. Active
     * again, they are.
     *
     * @return void
     */
    public function test_a_lapsed_teacher_is_told_of_no_course(): void {
        global $DB;
        $this->plant();
        $course = $this->courses['Open'];
        $DB->set_field('enrol', 'status', ENROL_INSTANCE_ENABLED, ['enrol' => 'guest', 'courseid' => $course->id]);
        $teacher = $this->become([['competency:templateview', $this->site]]);
        $enrol = function (int $status) use ($teacher, $course): void {
            $this->getDataGenerator()->enrol_user($teacher->id, $course->id, 'editingteacher', 'manual', 0, 0, $status);
            $this->setUser($teacher);
        };
        $enrol(ENROL_USER_SUSPENDED);
        $this->assertTrue(has_capability('moodle/competency:coursecompetencymanage', \context_course::instance($course->id)));
        $this->assertTrue(can_access_course($course, null, '', true), 'Precondition');
        [$access, $numbers] = $this->told('suspended');
        $this->assertSame(['none', null], [$access, $numbers['Three']]);

        $enrol(ENROL_USER_ACTIVE);
        [$access, $numbers] = $this->told('active');
        $this->assertSame(['some', 1], [$access, $numbers['Three']], 'Control');
    }

    /**
     * A hidden course is counted for who may see it, and the list says that it is hidden.
     *
     * @return void
     */
    public function test_a_hidden_course_is_said_to_be(): void {
        $this->plant();
        $usage = $this->answer('competency_usage', ['competencyid' => $this->ids['Three'], 'kind' => 'courses']);
        $this->assertSame(
            ['Hidden' => true, 'Open' => false, 'Other' => false],
            array_column($usage['courses'], 'hidden', 'name')
        );
    }

    /**
     * Of a template that is not there nothing is told of courses either.
     *
     * @return void
     */
    public function test_a_template_that_is_not_here_tells_no_word(): void {
        $this->plant();
        $this->become([]);
        $this->assertSame(['found' => false], $this->answer('get_template', ['templateid' => $this->templateid]));
    }
}
