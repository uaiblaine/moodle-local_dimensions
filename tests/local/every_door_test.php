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

namespace local_dimensions\local;

use PHPUnit\Framework\Attributes\CoversNothing;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Every page, web service, form, hub tab, task and script, found in the tree, has its gate stated here and present in its code.
 *
 * A new file fails until it is given its gate, or the reason it has none. This reads the code only: what each gate
 * refuses is the business of the tests of its page or class.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class every_door_test extends \basic_testcase {
    /** @var string[] The directories whose PHP files are doors, at any depth, beside those of the plugin's root. */
    private const array DIRECTORIES = ['cli', 'classes/external', 'classes/form', 'classes/output/dynamictabs', 'classes/task'];

    /** @var string The hub's admin page, whose capabilities settings.php names. */
    private const string HUB = "admin_externalpage_setup('local_dimensions_central')";

    /** @var string Managing templates in the template's own context. */
    private const string TEMPLATES = "require_capability('moodle/competency:templatemanage', \$context)";

    /** @var string Reading templates in the template's own context. */
    private const string TEMPLATES_READ = "require_capability('moodle/competency:templateview', \$template->get_context())";

    /** @var string Managing structures in the structure's own context. */
    private const string STRUCTURES = "require_capability('moodle/competency:competencymanage', \$context)";

    /** @var string Managing roles, in the system context. */
    private const string ROLES = "require_capability('moodle/role:manage', \$system)";

    /** @var string Refusing a guest, before anything is looked for. */
    private const string NO_GUEST = 'helper::require_no_guest()';

    /** @var string The learner pages' capability. */
    private const string LEARNER = "require_capability('local/dimensions:view', ";

    /** @var array Each page, form, tab, task and script: what it must hold, in this order, or none with the reason. */
    private const array DOORS = [
        // The category entry asks for its own login and category; the site entry is the admin page.
        'central.php' => ['require_login(null, false)', 'isguestuser()', 'helper::require_central_category($entrycontext)',
            self::HUB,
            '$tab->require_access()'],
        'customfield.php' => ["admin_externalpage_setup('local_dimensions_customfield')"],
        'customfield_template.php' => ["admin_externalpage_setup('local_dimensions_customfield_template')"],
        'hubv2.php' => [self::HUB, 'redirect('],
        // The one callback that answers a request of its own serves the pictures.
        'lib.php' => ['require_login()', 'picture_manager::can_view($filearea, (int) $itemid)', 'send_stored_file('],
        'settings.php' => ['if ($hassiteconfig)', "'local_dimensions_customfield'"],
        // The class asks for the capability and the session key.
        'unaccent.php' => ['require_login()', 'unaccent_admin::create()'],
        'version.php' => [], // Not an entry script.
        'view-competency.php' => ['require_login()', self::LEARNER, 'plan_access::read_plan($planid)',
            'plan_access::require_owner_readable($plan)', 'plan_access::competency_scope($plan, $competencyid)',
            'new view_competency_page('],
        'view-plan.php' => ['require_login()', self::LEARNER, 'plan_access::read_plan($planid)', 'new view_plan_summary_page('],
        'cli/core_parity.php' => ["define('CLI_SCRIPT', true)"],
        'classes/form/competency_dynamic_form.php' => [
            "require_capability('moodle/competency:competencymanage', \$this->get_context_for_dynamic_submission())",
            'api::update_competency($record)',
        ],
        'classes/form/framework_dynamic_form.php' => [self::STRUCTURES, 'api::create_framework($record)'],
        'classes/form/import_framework_dynamic_form.php' => [self::STRUCTURES, '$importer->import()'],
        'classes/form/import_templates_dynamic_form.php' => [self::TEMPLATES], // Writes nothing: the apply service does.
        'classes/form/template_dynamic_form.php' => [self::TEMPLATES, 'api::update_template($record)'],
        // Core's tab service asks is_available(), and central.php require_access(), which asks it too.
        'classes/output/dynamictabs/plans.php' => ['isguestuser()', "template::can_read_context(\$resolved['context'])"],
        'classes/output/dynamictabs/structure.php' => ['isguestuser()',
            "competency_framework::can_read_context(\$resolved['context'])"],
        // A task asks again, as its queuer, what the page asked.
        'classes/task/process_enrol_method.php' => ['enrol_methods::can_configure($course, (int) $this->get_userid())',
            'enrol_methods::can_apply_to_course(', '$plugin->add_instance(', '$plugin->delete_instance('],
        'classes/task/sync_cohort_roles.php' => ["has_capability('moodle/role:manage'", 'api::sync_all_cohort_roles()'],
        'classes/task/sync_template_cohort.php' => ['self::refusal(', 'api::create_plans_from_template_cohort('],
    ];

    /** @var array Each web service: what it must hold after self::validate_context(), in this order. */
    private const array SERVICES = [
        // The plugin asks.
        'add_cohort_role' => [self::ROLES, self::TEMPLATES_READ, 'api::create_cohort_role_assignment('],
        'add_template_cohort' => [self::TEMPLATES, 'api::create_template_cohort('],
        'add_template_user_plan' => [self::TEMPLATES, 'api::create_plan_from_template('],
        'apply_import_templates' => [self::TEMPLATES, '$importer->apply('],
        'browse_competencies' => [self::NO_GUEST, 'competency_framework::can_read_context($context)'],
        'browse_structure' => [self::NO_GUEST, 'competency_framework::can_read_context($framework->get_context())'],
        'competency_delete_check' => [self::STRUCTURES],
        'competency_usage' => [self::NO_GUEST, 'competency_framework::can_read_context($context)', 'usage_access::of(',
            'helper::manageable_course_constraint('],
        'duplicate_template' => [self::TEMPLATES, 'api::duplicate_template('],
        'export_framework' => ["require_capability('moodle/competency:competencymanage', \$framework->get_context())"],
        'export_templates' => [self::NO_GUEST, "require_capability('moodle/competency:templateview', \$tpl->get_context())",
            '$tpl->can_manage()'],
        'framework_delete_check' => [self::STRUCTURES, 'competency::can_all_be_deleted('],
        'get_competency_courses' => [self::LEARNER, 'plan_access::read_plan($planid)',
            'plan_access::require_competency_in_scope($plan, $competencyid)', 'plan_access::require_owner_readable($plan)'],
        'get_competency_links' => [self::NO_GUEST, "require_capability('moodle/competency:competencyview', \$frameworkcontext)",
            'helper::manageable_course_constraint('],
        'get_competency_module_links' => [self::NO_GUEST,
            "require_capability('moodle/competency:coursecompetencyview', \$coursecontext)"],
        'get_competency_panel_sections' => [self::NO_GUEST, 'competency_framework::can_read_context($context)'],
        'get_competency_rule_data' => [self::LEARNER, "api::read_plan(\$params['planid'])",
            'user_competency::can_read_user($userid)', 'plan_access::require_competency_in_scope('],
        'get_course_progress' => [self::LEARNER, 'plan_access::tracker_courses('],
        'get_courses_completion_status' => [self::LEARNER, 'plan_access::tracker_courses('],
        'get_enrol_queue_status' => [self::TEMPLATES, 'enrol_methods::cohort_linked(', 'enrol_methods::allowed_map('],
        'get_fontawesome_icons' => [self::LEARNER],
        'get_framework_insights' => [self::NO_GUEST, 'unlisted_categories::filter_by_context([$framework])',
            'competency_framework::can_read_context($context)'],
        'get_plan_journey' => ['isguestuser()', self::LEARNER, 'plan_journey::page('], // Which reads through plan_access.
        'get_structure_node' => [self::NO_GUEST, 'competency_framework::can_read_context($framework->get_context())'],
        'get_template' => [self::NO_GUEST, 'template_list::require_place($place)', 'template_list::whole()->holds($template)',
            'template_detail::export('],
        'get_structure_nodes' => [self::NO_GUEST, 'competency_framework::can_read_context($context)',
            'self::records((int) $framework->get('],
        'list_enrol_competencies' => [self::TEMPLATES],
        'list_enrol_courses' => [self::TEMPLATES, 'enrol_methods::cohort_linked(', 'enrol_methods::allowed_map('],
        'list_templates' => [self::NO_GUEST, 'template_list::require_place($place)', '$list->page('],
        'list_template_cohort_roles' => [self::ROLES, self::TEMPLATES_READ],
        'list_template_cohorts' => [self::NO_GUEST, "require_capability('moodle/competency:templateview', \$context)"],
        'list_template_participants' => [self::NO_GUEST, "require_capability('moodle/competency:templateview', \$context)"],
        'list_template_structures' => [self::NO_GUEST, 'template_order::held(', 'template_structures::items('],
        'preview_import_templates' => [self::TEMPLATES],
        'queue_enrol_action' => [self::TEMPLATES, 'enrol_methods::allowed_map(', 'process_enrol_method::queue('],
        'remove_cohort_role' => [self::ROLES, self::TEMPLATES_READ, 'api::delete_cohort_role_assignment('],
        'remove_template_cohort' => [self::TEMPLATES, 'api::delete_template_cohort('],
        'search_assignable_users' => [self::TEMPLATES, 'api::filter_users_with_capability_on_user_context_sql('],
        // The search keeps the categories the caller may read.
        'search_categories' => [self::NO_GUEST, 'helper::central_category_search('],
        'search_cohort_role_users' => [self::NO_GUEST, self::ROLES, self::TEMPLATES_READ, 'user_search::page('],
        'search_competencies' => [self::NO_GUEST, 'template_order::held(', 'unlisted_categories::filter_by_context(',
            'competency_framework::can_read_context('],
        'search_linkable_courses' => [self::NO_GUEST, "require_capability('moodle/competency:competencyview', \$frameworkcontext)",
            'helper::manageable_course_constraint('],
        'search_templates' => [self::NO_GUEST, 'template_list::require_place($place)', '$list->search('],
        'search_structure' => [self::NO_GUEST, 'competency_framework::can_read_context($framework->get_context())'],
        'set_competencies_appearance' => ['isguestuser()', self::STRUCTURES, 'self::require_members($frameworkid, $ids)',
            'self::require_writable(', '$writer->save('],
        'set_enrol_instance_status' => [self::TEMPLATES, 'require_capability($cap, $coursecontext)', 'enrol_methods::may_enter(',
            '$plugin->update_status('],
        'sync_template_cohort' => [self::TEMPLATES, 'enrol_methods::cohort_linked(', 'sync_task::queue('],
        'template_delete_check' => [self::TEMPLATES, 'helper::count_plans_by_template('],
        // Core asks: the function named here refuses the caller in the object's own context.
        'delete_template_user_plan' => ['api::delete_plan('],
        'get_user_competency_summary_in_plan' => [self::LEARNER, 'external::data_for_user_competency_summary_in_plan('],
        'link_competency_course' => ['api::add_competency_to_course('],
        'link_competency_module' => ['api::add_competency_to_course_module('],
        'list_frameworks' => [self::NO_GUEST, 'unlisted_categories::is_discoverable(',
            'competency_framework::can_read_context($context)', 'new framework_list('],
        'list_related_competencies' => [self::NO_GUEST, 'api::list_related_competencies('],
        'set_course_link_outcome' => ['api::set_course_competency_ruleoutcome('],
        'set_framework_visibility' => ['api::update_framework('],
        // The class asks for templatemanage where the template lives, and decides once it holds the template's lock.
        'add_template_competencies' => [self::NO_GUEST, 'template_order::held($params[\'templateid\'])', 'template_order::add('],
        'place_template_competency' => [self::NO_GUEST, 'template_order::held($params[\'templateid\'])', 'template_order::place('],
        'remove_template_competencies' => [self::NO_GUEST, 'template_order::held($params[\'templateid\'])',
            'template_order::remove('],
        'set_template_visibility' => [self::NO_GUEST, 'template_list::whole()->holds($template)', 'api::update_template('],
        'set_module_link_outcome' => ['api::set_course_module_competency_ruleoutcome('],
        'unlink_competency_course' => ['api::remove_competency_from_course('],
        'unlink_competency_module' => ['api::remove_competency_from_course_module('],
        'unlink_template_user_plan' => ['api::unlink_plan_from_template('],
    ];

    /**
     * Every door with its gate, the services' first check written out.
     *
     * @return array Path relative to the plugin root => the code it must hold, in order.
     */
    private static function doors(): array {
        $doors = self::DOORS;
        foreach (self::SERVICES as $service => $checks) {
            $first = $checks[0] === self::NO_GUEST ? [array_shift($checks)] : [];
            $doors["classes/external/{$service}.php"] = array_merge($first, ['self::validate_context('], $checks);
        }
        return $doors;
    }

    /**
     * Every door with a gate.
     *
     * @return array Data sets of [path relative to the plugin root].
     */
    public static function door_provider(): array {
        $cases = [];
        foreach (array_keys(array_filter(self::doors())) as $relative) {
            $cases[$relative] = [$relative];
        }
        return $cases;
    }

    /**
     * The maps above are the tree's, and the services declared are the services listed.
     *
     * @return void
     */
    public function test_every_door_is_listed(): void {
        $found = [];
        $files = glob(self::root() . '/*.php');
        foreach (self::DIRECTORIES as $directory) {
            $tree = new \RecursiveDirectoryIterator(self::root() . '/' . $directory, \FilesystemIterator::SKIP_DOTS);
            foreach (new \RecursiveIteratorIterator($tree) as $file) {
                if ($file->getExtension() === 'php') {
                    $files[] = $file->getPathname();
                }
            }
        }
        foreach ($files as $file) {
            $found[] = substr($file, strlen(self::root()) + 1);
        }
        $this->assertEqualsCanonicalizing(array_keys(self::doors()), $found);

        $functions = [];
        include(self::root() . '/db/services.php');
        $declared = array_map(fn(array $function): string => $function['classname'], array_values($functions));
        $this->assertEqualsCanonicalizing(
            array_map(fn(string $service): string => 'local_dimensions\external\\' . $service, array_keys(self::SERVICES)),
            $declared
        );
    }

    /**
     * Each door holds its gate, in code and in order and nowhere earlier, the effect it guards last where one is named.
     *
     * @param string $relative The door, relative to the plugin root.
     * @return void
     */
    #[DataProvider('door_provider')]
    public function test_every_door_holds_its_gate(string $relative): void {
        $code = self::code_of($relative);
        $offset = 0;
        foreach (self::doors()[$relative] as $check) {
            $found = strpos($code, $check, $offset);
            $this->assertNotFalse($found, "{$relative} does not hold {$check}, or not in its place.");
            $this->assertSame($found, strpos($code, $check), "{$relative} reaches {$check} before what it must hold first.");
            $offset = $found + strlen($check);
        }
    }

    /**
     * Each service of the hub refuses a guest by name, or asks for what core grants to none: a capability that writes, by its own
     * check or core's. The rest are the learner pages', about a plan the viewer may read, and the list of icons.
     *
     * @return void
     */
    public function test_every_service_of_the_hub_keeps_guests_out(): void {
        $keeps = [self::NO_GUEST, 'isguestuser()', self::TEMPLATES, self::STRUCTURES, self::ROLES,
            "require_capability('moodle/competency:competencymanage', \$framework->get_context())"];
        $corewrites = ['delete_template_user_plan', 'link_competency_course', 'link_competency_module', 'set_course_link_outcome',
            'set_framework_visibility', 'set_module_link_outcome', 'unlink_competency_course', 'unlink_competency_module',
            'unlink_template_user_plan'];
        $learner = ['get_competency_courses', 'get_competency_rule_data', 'get_course_progress', 'get_courses_completion_status',
            'get_fontawesome_icons', 'get_user_competency_summary_in_plan'];
        $left = array_filter(self::SERVICES, fn(array $checks): bool => !array_intersect($keeps, $checks));
        $this->assertEqualsCanonicalizing(array_merge($corewrites, $learner), array_keys($left));
    }

    /**
     * A file's PHP with its comments taken out, so a check named in a comment counts for nothing.
     *
     * @param string $relative The file, relative to the plugin root.
     * @return string The code.
     */
    private static function code_of(string $relative): string {
        $code = '';
        foreach (token_get_all(file_get_contents(self::root() . '/' . $relative)) as $token) {
            if (is_array($token) && in_array($token[0], [T_COMMENT, T_DOC_COMMENT], true)) {
                continue;
            }
            $code .= is_array($token) ? $token[1] : $token;
        }
        return $code;
    }

    /**
     * The plugin's root directory.
     *
     * @return string Its absolute path.
     */
    private static function root(): string {
        return dirname(__DIR__, 2);
    }
}
