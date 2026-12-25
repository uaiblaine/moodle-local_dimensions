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
 * Tests for what the competency usage web service reveals and how it spells names.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use context_coursecat;
use core_competency\api;
use core_external\external_api;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\CoversMethod;

/**
 * Hidden templates stay with those who manage them, and names go out plain for double stashes.
 */
#[CoversClass(\local_dimensions\external\competency_usage::class)]
#[CoversMethod(\local_dimensions\helper::class, 'structure_nodes')]
final class competency_usage_visibility_test extends \advanced_testcase {
    /** @var string Web service under test. */
    private const WSNAME = 'local_dimensions_competency_usage';

    /** @var string Name holding a bare ampersand and a less-than followed by a space. */
    private const NAME = 'R&D < Ops';

    /**
     * Call the web service as the current user and return its cleaned data.
     *
     * @param int $competencyid Competency id.
     * @return array The cleaned response data.
     */
    private function call_usage(int $competencyid): array {
        $_POST['sesskey'] = sesskey();
        $response = external_api::call_external_function(self::WSNAME, ['competencyid' => $competencyid]);
        $this->assertFalse($response['error'], json_encode($response));
        return $response['data'];
    }

    /**
     * A user holding the given capabilities in a course category only.
     *
     * @param \context $context Category context the role is assigned in.
     * @param array $capnames Competency capability names (without the moodle/competency: prefix).
     * @return \stdClass The user.
     */
    private function create_category_user(\context $context, array $capnames): \stdClass {
        $generator = $this->getDataGenerator();
        $user = $generator->create_user();
        $roleid = $generator->create_role();
        foreach ($capnames as $capname) {
            assign_capability('moodle/competency:' . $capname, CAP_ALLOW, $roleid, $context->id);
        }
        role_assign($roleid, (int) $user->id, $context->id);
        return $user;
    }

    /**
     * A hidden template is listed for a user managing it in its own context, never for a viewer.
     *
     * Everything lives in one course category, so the manager's templatemanage exists only in the
     * template's own context: a check made at the site would refuse them as well.
     *
     * @return void
     */
    public function test_hidden_templates_need_templatemanage_in_their_own_context(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');

        $category = $generator->create_category();
        $categorycontext = context_coursecat::instance((int) $category->id);
        $framework = $ccg->create_framework(['contextid' => $categorycontext->id]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $open = $ccg->create_template(['shortname' => 'Open plan', 'contextid' => $categorycontext->id]);
        $hidden = $ccg->create_template([
            'shortname' => 'Hidden plan',
            'contextid' => $categorycontext->id,
            'visible' => 0,
        ]);
        api::add_competency_to_template($open->get('id'), $competencyid);
        api::add_competency_to_template($hidden->get('id'), $competencyid);

        $viewer = $this->create_category_user($categorycontext, ['competencyview', 'templateview']);
        $manager = $this->create_category_user(
            $categorycontext,
            ['competencyview', 'templateview', 'templatemanage']
        );

        // The control: the visible template reaches the viewer, so the list itself was built.
        $this->setUser($viewer);
        $templates = $this->call_usage($competencyid)['templates'];
        $this->assertSame(['Open plan'], array_column($templates, 'name'));
        // The number on the tree's row says as much as the list it opens.
        $count = fn(): int => helper::structure_nodes([$competency], $framework, $categorycontext)[0]['templatecount'];
        $this->assertSame(1, $count());

        $this->setUser($manager);
        $templates = $this->call_usage($competencyid)['templates'];
        $visibility = array_combine(array_column($templates, 'name'), array_column($templates, 'visible'));
        ksort($visibility);
        $this->assertSame(['Hidden plan' => false, 'Open plan' => true], $visibility);
        $this->assertSame(2, $count());

        // Reading competencies is not reading plans.
        $this->setUser($this->create_category_user($categorycontext, ['competencyview']));
        $this->assertSame([], $this->call_usage($competencyid)['templates']);
        $this->assertSame(0, $count());
    }

    /**
     * Course, activity and template names go out plain and are escaped once by the modal.
     *
     * @return void
     */
    public function test_names_are_plain_and_the_modal_escapes_them_once(): void {
        global $OUTPUT;

        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');

        $framework = $ccg->create_framework();
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $course = $generator->create_course(['fullname' => self::NAME, 'shortname' => self::NAME . ' 101']);
        $page = $generator->create_module('page', ['course' => $course->id, 'name' => self::NAME . ' page']);
        api::add_competency_to_course((int) $course->id, $competencyid);
        api::add_competency_to_course_module((int) $page->cmid, $competencyid);
        $template = $ccg->create_template(['shortname' => self::NAME . ' plan']);
        api::add_competency_to_template($template->get('id'), $competencyid);

        $usage = $this->call_usage($competencyid);
        $this->assertSame(self::NAME, $usage['courses'][0]['name']);
        $this->assertSame(self::NAME . ' 101', $usage['courses'][0]['shortname']);
        $this->assertSame(self::NAME . ' page', $usage['activities'][0]['name']);
        $this->assertSame(self::NAME, $usage['activities'][0]['coursename']);
        $this->assertSame(self::NAME . ' 101', $usage['activities'][0]['courseshortname']);
        $this->assertSame(self::NAME . ' plan', $usage['templates'][0]['name']);

        // The context structure.js hands the template, with every section shown at once.
        $html = $OUTPUT->render_from_template('local_dimensions/central/competency_usage_modal', [
            'showcourses' => true,
            'hascourses' => true,
            'courses' => $usage['courses'],
            'showactivities' => true,
            'hasactivities' => true,
            'activities' => $usage['activities'],
            'showtemplates' => true,
            'hastemplates' => true,
            'templates' => $usage['templates'],
        ]);
        $this->assertStringContainsString('R&amp;D &lt; Ops page', $html);
        $this->assertStringContainsString('R&amp;D &lt; Ops plan', $html);
        $this->assertStringContainsString('R&amp;D &lt; Ops 101', $html);
        $this->assertStringNotContainsString('&amp;amp;', $html);
        $this->assertStringNotContainsString('&amp;lt;', $html);
    }

    /**
     * The modal of one kind says that the viewer has no access in place of saying that nothing uses the competency, and
     * says what a list left out under it.
     *
     * @return void
     */
    public function test_the_modal_says_no_access_and_what_was_cut(): void {
        global $OUTPUT;

        $empty = [
            'courses' => ['central_links_nocourses', 'hubv2_usage_noaccess_courses'],
            'activities' => ['central_usage_noactivities', 'hubv2_usage_noaccess_courses'],
            'templates' => ['central_usage_noplans', 'hubv2_usage_noaccess_templates'],
        ];
        foreach ($empty as $kind => [$nothing, $noaccess]) {
            $render = fn(array $context): string => $OUTPUT->render_from_template(
                'local_dimensions/central/competency_usage_modal',
                ["show$kind" => true, "has$kind" => false, $kind => []] + $context
            );
            $nothing = s(get_string($nothing, 'local_dimensions'));
            $noaccess = s(get_string($noaccess, 'local_dimensions'));
            $html = $render(['noaccess' => true, 'cut' => []]);
            $this->assertStringContainsString($noaccess, $html, $kind);
            $this->assertStringNotContainsString($nothing, $html, $kind);
            // The control.
            $html = $render(['noaccess' => false, 'cut' => []]);
            $this->assertStringNotContainsString($noaccess, $html, $kind);
            $this->assertStringContainsString($nothing, $html, $kind);
        }

        $html = $OUTPUT->render_from_template('local_dimensions/central/competency_usage_modal', [
            'showcourses' => true,
            'hascourses' => true,
            'courses' => [['id' => 3, 'name' => 'Course', 'shortname' => 'C', 'url' => '']],
            'cut' => ['Showing 1 of 2', 'Read 1 & more'],
        ]);
        $this->assertStringContainsString('>Showing 1 of 2</p>', $html);
        $this->assertStringContainsString('>Read 1 &amp; more</p>', $html);
    }

    /**
     * With formatstringstriptags off the names are the same plain text: an activity name holding a tag and names
     * stored as core's forms store them in that state ("R&amp;D") pass the PARAM_TEXT fields, decoded once.
     *
     * Off, format_string() returns HTML even with escaping off, and one tag in a PARAM_TEXT field fails the whole
     * response.
     *
     * @return void
     */
    public function test_names_are_plain_with_tags_kept(): void {
        global $DB;

        $this->resetAfterTest();
        set_config('formatstringstriptags', 0);
        \core\di::reset_container();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');

        $framework = $ccg->create_framework();
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $course = $generator->create_course(['fullname' => 'R&amp;D', 'shortname' => 'R&amp;D 101']);
        $page = $generator->create_module('page', ['course' => $course->id, 'name' => 'Aula 1']);
        $DB->set_field('page', 'name', '<b>Aula</b> 1', ['id' => $page->id]);
        rebuild_course_cache((int) $course->id, true);
        api::add_competency_to_course((int) $course->id, $competencyid);
        api::add_competency_to_course_module((int) $page->cmid, $competencyid);
        $template = $ccg->create_template(['shortname' => 'R&amp;D plan']);
        api::add_competency_to_template($template->get('id'), $competencyid);

        $usage = $this->call_usage($competencyid);
        $this->assertSame('R&D', $usage['courses'][0]['name']);
        $this->assertSame('R&D 101', $usage['courses'][0]['shortname']);
        $this->assertSame('Aula 1', $usage['activities'][0]['name']);
        $this->assertSame('R&D', $usage['activities'][0]['coursename']);
        $this->assertSame('R&D plan', $usage['templates'][0]['name']);
    }
}
