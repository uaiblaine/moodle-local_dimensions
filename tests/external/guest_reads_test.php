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
 * The Competency hub answers no guest, whatever a site lets its guests read.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use context_coursecat;
use context_system;
use core_external\external_api;
use local_dimensions\helper;
use local_dimensions\output\dynamictabs\plans;
use local_dimensions\output\dynamictabs\structure;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * A site may give its guests the right to view competencies or templates, and core's own pages and services then answer them. The
 * hub does not: its page, its two tabs and every service that reads for it refuse a guest who holds every one of those rights.
 * What writes asks for a capability core never grants to a guest.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(helper::class)]
#[CoversClass(browse_competencies::class)]
#[CoversClass(browse_structure::class)]
#[CoversClass(competency_usage::class)]
#[CoversClass(export_templates::class)]
#[CoversClass(get_competency_links::class)]
#[CoversClass(get_competency_module_links::class)]
#[CoversClass(get_competency_panel_sections::class)]
#[CoversClass(get_framework_insights::class)]
#[CoversClass(get_structure_node::class)]
#[CoversClass(get_structure_nodes::class)]
#[CoversClass(get_template::class)]
#[CoversClass(list_frameworks::class)]
#[CoversClass(list_related_competencies::class)]
#[CoversClass(list_template_cohorts::class)]
#[CoversClass(list_template_participants::class)]
#[CoversClass(list_templates::class)]
#[CoversClass(search_categories::class)]
#[CoversClass(search_competencies::class)]
#[CoversClass(search_linkable_courses::class)]
#[CoversClass(search_structure::class)]
#[CoversClass(search_templates::class)]
#[CoversClass(structure::class)]
#[CoversClass(plans::class)]
final class guest_reads_test extends \advanced_testcase {
    /** @var string[] What a site may let its guests read of competencies. */
    private const array RIGHTS = [
        'moodle/competency:competencyview', 'moodle/competency:templateview', 'moodle/competency:coursecompetencyview',
    ];

    /**
     * resetAfterTest() does not restore superglobals: drop what the calls plant in them.
     *
     * @return void
     */
    protected function tearDown(): void {
        unset($_POST['sesskey'], $_GET['pagecontextid']);
        parent::tearDown();
    }

    /**
     * A structure, a template and a course of one category, all of which guests and users alike may read.
     *
     * @return array The ids the services ask for, by the names of their parameters, and the category's id.
     */
    private function fixture(): array {
        global $CFG;

        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        foreach (self::RIGHTS as $right) {
            foreach ([$CFG->guestroleid, $CFG->defaultuserroleid] as $roleid) {
                assign_capability($right, CAP_ALLOW, (int) $roleid, context_system::instance()->id, true);
            }
        }
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');
        $categoryid = (int) $generator->create_category()->id;
        $contextid = (int) context_coursecat::instance($categoryid)->id;
        $frameworkid = (int) $ccg->create_framework(['contextid' => $contextid])->get('id');
        $competencyid = (int) $ccg->create_competency(['competencyframeworkid' => $frameworkid, 'shortname' => 'Alpha'])->get('id');
        $courseid = (int) $generator->create_course(['category' => $categoryid])->id;
        $ccg->create_course_competency(['courseid' => $courseid, 'competencyid' => $competencyid]);
        return [
            'categoryid' => $categoryid, 'contextid' => $contextid, 'frameworkid' => $frameworkid, 'competencyid' => $competencyid,
            'courseid' => $courseid, 'templateid' => (int) $ccg->create_template(['contextid' => $contextid])->get('id'),
        ];
    }

    /**
     * Ask a service as a page does.
     *
     * @param string $service The service.
     * @param array $args Its arguments.
     * @return string The code of its refusal, '' when it answered.
     */
    private function refusal(string $service, array $args): string {
        global $OUTPUT, $PAGE;

        // Each request has a page of its own, which a tab draws the header of.
        $PAGE = new \moodle_page();
        $OUTPUT = new \bootstrap_renderer();
        $_POST['sesskey'] = sesskey();
        $answer = external_api::call_external_function($service, $args);
        return $answer['error'] ? $answer['exception']->errorcode : '';
    }

    /**
     * Every service that reads for the hub with no more than a right to view.
     *
     * @return array Data sets of [service, what it is asked with: a parameter => its value, or a name of the fixture's].
     */
    public static function reading_service_provider(): array {
        $services = [
            'browse_competencies' => ['frameworkid' => 'frameworkid'],
            'browse_structure' => ['frameworkid' => 'frameworkid'],
            'competency_usage' => ['competencyid' => 'competencyid'],
            'export_templates' => ['templateids' => 'templateid', 'contextid' => 'contextid'],
            'get_competency_links' => ['competencyid' => 'competencyid'],
            'get_competency_module_links' => ['competencyid' => 'competencyid', 'courseid' => 'courseid'],
            'get_competency_panel_sections' => ['competencyid' => 'competencyid'],
            'get_framework_insights' => ['frameworkid' => 'frameworkid'],
            'get_structure_node' => ['competencyid' => 'competencyid'],
            'get_structure_nodes' => ['frameworkid' => 'frameworkid', 'competencyids' => ['competencyid']],
            'get_template' => ['templateid' => 'templateid'],
            'list_frameworks' => ['contextid' => 'contextid'],
            'list_related_competencies' => ['competencyid' => 'competencyid'],
            'list_template_cohorts' => ['templateid' => 'templateid'],
            'list_template_participants' => ['templateid' => 'templateid'],
            'list_templates' => ['contextid' => 'contextid'],
            'search_categories' => ['query' => 'a'],
            'search_competencies' => ['query' => 'Alpha'],
            'search_linkable_courses' => ['competencyid' => 'competencyid'],
            'search_structure' => ['frameworkid' => 'frameworkid', 'query' => 'Alpha'],
            'search_templates' => ['contextid' => 'contextid', 'query' => 'Alpha'],
        ];
        return array_combine(array_keys($services), array_map(null, array_keys($services), array_values($services)));
    }

    /**
     * A guest who may read all of it is refused as a guest, and a user with the same rights is answered.
     *
     * @param string $service The service, without the plugin's name.
     * @param array $asked Its arguments, as the provider has them.
     * @return void
     */
    #[DataProvider('reading_service_provider')]
    public function test_a_guest_with_every_right_to_view_is_refused(string $service, array $asked): void {
        $f = $this->fixture();
        $args = array_map(fn($value) => is_array($value) ? [$f[$value[0]]] : ($f[$value] ?? $value), $asked);
        $user = $this->getDataGenerator()->create_and_enrol((object) ['id' => $f['courseid']]);

        $this->setUser($user);
        $this->assertSame('', $this->refusal("local_dimensions_{$service}", $args), 'Control: a user is answered.');

        $this->setGuestUser();
        foreach (self::RIGHTS as $right) {
            $this->assertTrue(has_capability($right, \context_course::instance($f['courseid'])), "Precondition: {$right}");
        }
        $this->assertSame('noguest', $this->refusal("local_dimensions_{$service}", $args));
        // What is not there is no other answer: the guest is refused before anything is looked for.
        $elsewhere = fn($value) => is_int($value) ? $value + 100000 : $value;
        $missing = array_map(fn($value) => is_array($value) ? array_map($elsewhere, $value) : $elsewhere($value), $args);
        $this->assertSame('noguest', $this->refusal("local_dimensions_{$service}", $missing));
    }

    /**
     * Core's door of the page's tabs serves neither to a guest who may read what is in them.
     *
     * @return void
     */
    public function test_neither_tab_is_drawn_for_a_guest(): void {
        $f = $this->fixture();
        $user = $this->getDataGenerator()->create_user();
        $category = json_encode(['contexttype' => 'coursecat', 'categoryid' => $f['categoryid'], 'locked' => 1]);
        $whole = json_encode(['wholesite' => 1]);
        foreach ([[structure::class, $category], [plans::class, $category], [plans::class, $whole]] as [$tab, $data]) {
            $this->setUser($user);
            $this->assertSame('', $this->refusal('core_dynamic_tabs_get_content', ['tab' => $tab, 'jsondata' => $data]), $tab);
            $this->setGuestUser();
            $refused = $this->refusal('core_dynamic_tabs_get_content', ['tab' => $tab, 'jsondata' => $data]);
            $this->assertSame('nopermissiontoaccesspage', $refused, $tab);
        }
    }

    /**
     * The page refuses a guest as core's own pages of plans do, before it looks for anything the address names.
     *
     * @return void
     */
    public function test_the_page_refuses_a_guest_by_every_address(): void {
        global $CFG, $DB;

        $f = $this->fixture();
        $context = \context::instance_by_id($f['contextid']);
        $missing = (int) $DB->get_field_sql('SELECT MAX(id) FROM {context}') + 100;

        // Control: who may not read the category is refused for that, further on, so the page is reached by who is no guest.
        foreach (self::RIGHTS as $right) {
            assign_capability($right, CAP_PROHIBIT, (int) $CFG->defaultuserroleid, $context->id, true);
        }
        $this->setUser($this->getDataGenerator()->create_user());
        $this->assertSame('nopermissions', $this->page($f['contextid']));

        $this->setGuestUser();
        $this->assertTrue(helper::can_read_competency_context($context), 'Precondition');
        $this->assertSame(
            ['requireloginerror', 'requireloginerror', 'requireloginerror'],
            [$this->page($f['contextid']), $this->page($missing), $this->page(0)]
        );
    }

    /**
     * Open the hub's page.
     *
     * @param int $pagecontextid The context its address names, 0 for none.
     * @return string The code of its refusal.
     */
    private function page(int $pagecontextid): string {
        global $CFG, $DB, $OUTPUT, $PAGE, $SITE, $USER;

        $PAGE = new \moodle_page();
        $_GET['pagecontextid'] = $pagecontextid;
        $cwd = getcwd();
        chdir(__DIR__ . '/../..');
        try {
            require(__DIR__ . '/../../central.php');
        } catch (\moodle_exception $e) {
            return $e->errorcode;
        } finally {
            chdir($cwd);
        }
        $this->fail('Expected a refusal');
    }

    /**
     * What the other services and forms of the hub ask for is never a guest's, whatever a role says.
     *
     * @return void
     */
    public function test_core_grants_no_guest_what_the_hub_writes_with(): void {
        global $CFG;

        $this->fixture();
        $system = context_system::instance();
        $writes = [
            'moodle/competency:competencymanage', 'moodle/competency:coursecompetencymanage', 'moodle/competency:planmanage',
            'moodle/competency:planmanagedraft', 'moodle/competency:planmanageown', 'moodle/competency:planmanageowndraft',
            'moodle/competency:templatemanage', 'moodle/role:manage',
        ];
        $user = $this->getDataGenerator()->create_user();
        foreach ($writes as $right) {
            assign_capability($right, CAP_ALLOW, (int) $CFG->guestroleid, $system->id, true);
            assign_capability($right, CAP_ALLOW, (int) $CFG->defaultuserroleid, $system->id, true);
        }
        foreach ($writes as $right) {
            $this->assertTrue(has_capability($right, $system, $user), "Control: {$right}");
            $this->assertFalse(has_capability($right, $system, guest_user()), $right);
        }
    }
}
