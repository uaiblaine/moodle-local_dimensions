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
 * External services definition.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$functions = [
    'local_dimensions_get_course_progress' => [
        'classname' => 'local_dimensions\external\get_course_progress',
        'methodname' => 'execute',
        'classpath' => 'local/dimensions/classes/external/get_course_progress.php',
        'description' => 'Calculate the progress of course sections.',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],

    'local_dimensions_get_courses_completion_status' => [
        'classname' => 'local_dimensions\external\get_courses_completion_status',
        'methodname' => 'execute',
        'classpath' => 'local/dimensions/classes/external/get_courses_completion_status.php',
        'description' => 'Lightweight batch lookup of completion + lock status for many courses.',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],

    'local_dimensions_get_fontawesome_icons' => [
        'classname' => 'local_dimensions\external\get_fontawesome_icons',
        'methodname' => 'execute',
        'classpath' => 'local/dimensions/classes/external/get_fontawesome_icons.php',
        'description' => 'Get FontAwesome icons matching a search query for the icon picker.',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_competency_courses' => [
        'classname' => 'local_dimensions\external\get_competency_courses',
        'methodname' => 'execute',
        'classpath' => 'local/dimensions/classes/external/get_competency_courses.php',
        'description' => 'Get courses linked to a competency with enrollment filter applied.',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_user_competency_summary_in_plan' => [
        'classname' => 'local_dimensions\external\get_user_competency_summary_in_plan',
        'methodname' => 'execute',
        'classpath' => 'local/dimensions/classes/external/get_user_competency_summary_in_plan.php',
        'description' => 'Get user competency summary in plan (wrapper to avoid context issues with theme string loading).',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_plan_journey' => [
        'classname' => 'local_dimensions\external\get_plan_journey',
        'methodname' => 'execute',
        'description' => 'One page of a plan\'s evidence over time, newest first, for the plan overview\'s Journey view.',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_competency_rule_data' => [
        'classname' => 'local_dimensions\external\get_competency_rule_data',
        'methodname' => 'execute',
        'classpath' => 'local/dimensions/classes/external/get_competency_rule_data.php',
        'description' => 'Get competency rule data (children, points, required status) for the Rules tab.',
        'type' => 'read',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub: a search over every readable framework, or over those a template is offered competencies from.
    'local_dimensions_search_competencies' => [
        'classname' => 'local_dimensions\external\search_competencies',
        'methodname' => 'execute',
        'description' => 'Search competencies across readable frameworks, or across those a template is offered.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub: where a competency is used, for the workspace's panel and a competency's card.
    'local_dimensions_competency_usage' => [
        'classname' => 'local_dimensions\external\competency_usage',
        'methodname' => 'execute',
        'description' => 'List the courses, activities and learning plan templates using a competency.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub — how many plans a template's deletion reaches, asked when Delete is pressed.
    'local_dimensions_template_delete_check' => [
        'classname' => 'local_dimensions\external\template_delete_check',
        'methodname' => 'execute',
        'description' => 'Count the learning plans the deletion of a template reaches, asked when Delete is pressed.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub — whether core would delete a structure, asked when Delete is pressed.
    'local_dimensions_framework_delete_check' => [
        'classname' => 'local_dimensions\external\framework_delete_check',
        'methodname' => 'execute',
        'description' => 'Tell whether core would delete a competency structure, asked when Delete is pressed.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencymanage',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub v2 — what deleting a competency would destroy, and whether core would refuse it.
    'local_dimensions_competency_delete_check' => [
        'classname' => 'local_dimensions\external\competency_delete_check',
        'methodname' => 'execute',
        'description' => 'Tell what deleting a competency and its descendants involves and whether core would refuse it.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencymanage',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub map view — usage, rules, relations and the structure's findings of one framework.
    'local_dimensions_get_framework_insights' => [
        'classname' => 'local_dimensions\external\get_framework_insights',
        'methodname' => 'execute',
        'description' => 'Tell how a framework\'s competencies are used, ruled and related, and what its structure gets wrong.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub Structure tab — in-tree search with ancestor path.
    'local_dimensions_search_structure' => [
        'classname' => 'local_dimensions\external\search_structure',
        'methodname' => 'execute',
        'description' => 'Search competencies within a framework for the Structure tab, returning each hit ancestor path.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],

    'local_dimensions_list_frameworks' => [
        'classname' => 'local_dimensions\external\list_frameworks',
        'methodname' => 'execute',
        'description' => 'List or search the competency frameworks the hub shows in one context, a page at a time.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],

    'local_dimensions_browse_competencies' => [
        'classname' => 'local_dimensions\external\browse_competencies',
        'methodname' => 'execute',
        'description' => 'Browse a framework\'s competencies as a lazy tree, or search within it.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_browse_structure' => [
        'classname' => 'local_dimensions\external\browse_structure',
        'methodname' => 'execute',
        'description' => 'Browse a framework\'s competencies as a paginated lazy tree for the Structure tab.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_structure_node' => [
        'classname' => 'local_dimensions\external\get_structure_node',
        'methodname' => 'execute',
        'description' => 'Fetch a single competency\'s fresh Structure-tab node for an in-place refresh.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_structure_nodes' => [
        'classname' => 'local_dimensions\external\get_structure_nodes',
        'methodname' => 'execute',
        'description' => 'Fetch several competencies of one framework by id, each as get_structure_node answers for it.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_list_related_competencies' => [
        'classname' => 'local_dimensions\external\list_related_competencies',
        'methodname' => 'execute',
        'description' => 'List a competency\'s related competencies (same framework) with ancestor path.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    // Competency hub workspace: the sections other plugins add to the panel (hook competency_panel_sections).
    'local_dimensions_get_competency_panel_sections' => [
        'classname' => 'local_dimensions\external\get_competency_panel_sections',
        'methodname' => 'execute',
        'description' => 'List the sections other plugins add to the Competency hub panel for one competency.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub Plans tab — template cohort management + background plan sync.
    'local_dimensions_list_template_cohorts' => [
        'classname' => 'local_dimensions\external\list_template_cohorts',
        'methodname' => 'execute',
        'description' => 'List the cohorts attached to a learning plan template.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templateview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_add_template_cohort' => [
        'classname' => 'local_dimensions\external\add_template_cohort',
        'methodname' => 'execute',
        'description' => 'Attach a cohort to a template and queue background plan generation.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    'local_dimensions_sync_template_cohort' => [
        'classname' => 'local_dimensions\external\sync_template_cohort',
        'methodname' => 'execute',
        'description' => 'Queue background plan generation for a template cohort.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    'local_dimensions_remove_template_cohort' => [
        'classname' => 'local_dimensions\external\remove_template_cohort',
        'methodname' => 'execute',
        'description' => 'Detach a cohort from a template (keeps existing plans).',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],

    // Competency hub Plans tab — full duplication (core copy + plugin data).
    'local_dimensions_duplicate_template' => [
        'classname' => 'local_dimensions\external\duplicate_template',
        'methodname' => 'execute',
        'description' => 'Duplicate a template including custom fields, embedded files and card images.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],

    // Competency hub Plans tab — the workspace: the templates of the whole site or of a context, a search, one template.
    'local_dimensions_list_templates' => [
        'classname' => 'local_dimensions\external\list_templates',
        'methodname' => 'execute',
        'description' => 'List or search the learning plan templates of the whole site or of one context, a page at a time.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templateview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_search_templates' => [
        'classname' => 'local_dimensions\external\search_templates',
        'methodname' => 'execute',
        'description' => 'Find learning plan templates, and the competencies they hold, by a text.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templateview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_get_template' => [
        'classname' => 'local_dimensions\external\get_template',
        'methodname' => 'execute',
        'description' => 'Read one learning plan template with its numbers and its competencies.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templateview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_list_template_structures' => [
        'classname' => 'local_dimensions\external\list_template_structures',
        'methodname' => 'execute',
        'description' => 'List the competency frameworks a learning plan template is offered competencies from.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_set_template_visibility' => [
        'classname' => 'local_dimensions\external\set_template_visibility',
        'methodname' => 'execute',
        'description' => 'Hide a learning plan template or show it.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    'local_dimensions_place_template_competency' => [
        'classname' => 'local_dimensions\external\place_template_competency',
        'methodname' => 'execute',
        'description' => 'Put a competency of a learning plan template between two others of it.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    'local_dimensions_remove_template_competencies' => [
        'classname' => 'local_dimensions\external\remove_template_competencies',
        'methodname' => 'execute',
        'description' => 'Remove competencies from a learning plan template, telling where each was.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    'local_dimensions_add_template_competencies' => [
        'classname' => 'local_dimensions\external\add_template_competencies',
        'methodname' => 'execute',
        'description' => 'Add competencies to a learning plan template, each with its own answer.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],

    // Competency hub Plans tab — individual-user participants grid.
    'local_dimensions_list_template_participants' => [
        'classname' => 'local_dimensions\external\list_template_participants',
        'methodname' => 'execute',
        'description' => 'List a template\'s participants (plans) with cohort/individual filters.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templateview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_search_assignable_users' => [
        'classname' => 'local_dimensions\external\search_assignable_users',
        'methodname' => 'execute',
        'description' => 'Search users without a plan created from the template (assign picker).',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_add_template_user_plan' => [
        'classname' => 'local_dimensions\external\add_template_user_plan',
        'methodname' => 'execute',
        'description' => 'Assign a template to an individual user (creates a plan).',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    /* The two plan services below are gated by plan::can_manage(), which also admits planmanageown on the
       caller's own plan and the draft pair on a draft. 'capabilities' names only planmanage, as core's own
       core_competency_delete_plan does: the list is informational, and the web service token pages report
       every capability in it that a user lacks, so listing the alternatives would flag users who hold one. */
    'local_dimensions_unlink_template_user_plan' => [
        'classname' => 'local_dimensions\external\unlink_template_user_plan',
        'methodname' => 'execute',
        'description' => 'Unlink a user\'s plan from its template (becomes individual).',
        'type' => 'write',
        'capabilities' => 'moodle/competency:planmanage',
        'ajax' => true,
    ],
    'local_dimensions_delete_template_user_plan' => [
        'classname' => 'local_dimensions\external\delete_template_user_plan',
        'methodname' => 'execute',
        'description' => 'Delete a user\'s plan created from a template.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:planmanage',
        'ajax' => true,
    ],

    // Competency hub Structure tab — competency course/activity links.
    'local_dimensions_get_competency_links' => [
        'classname' => 'local_dimensions\external\get_competency_links',
        'methodname' => 'execute',
        'description' => 'List the courses linked to a competency with rule outcome.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_search_linkable_courses' => [
        'classname' => 'local_dimensions\external\search_linkable_courses',
        'methodname' => 'execute',
        'description' => 'Search courses the user may link to a competency.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_link_competency_course' => [
        'classname' => 'local_dimensions\external\link_competency_course',
        'methodname' => 'execute',
        'description' => 'Link a competency to a course.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:coursecompetencymanage',
        'ajax' => true,
    ],
    'local_dimensions_unlink_competency_course' => [
        'classname' => 'local_dimensions\external\unlink_competency_course',
        'methodname' => 'execute',
        'description' => 'Unlink a competency from a course.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:coursecompetencymanage',
        'ajax' => true,
    ],
    'local_dimensions_set_course_link_outcome' => [
        'classname' => 'local_dimensions\external\set_course_link_outcome',
        'methodname' => 'execute',
        'description' => 'Set the rule outcome of a course-competency link.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:coursecompetencymanage',
        'ajax' => true,
    ],
    'local_dimensions_get_competency_module_links' => [
        'classname' => 'local_dimensions\external\get_competency_module_links',
        'methodname' => 'execute',
        'description' => 'List a course\'s activities for a competency (linked and available).',
        'type' => 'read',
        'capabilities' => 'moodle/competency:coursecompetencyview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_link_competency_module' => [
        'classname' => 'local_dimensions\external\link_competency_module',
        'methodname' => 'execute',
        'description' => 'Link a competency to a course module.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:coursecompetencymanage',
        'ajax' => true,
    ],
    'local_dimensions_unlink_competency_module' => [
        'classname' => 'local_dimensions\external\unlink_competency_module',
        'methodname' => 'execute',
        'description' => 'Unlink a competency from a course module.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:coursecompetencymanage',
        'ajax' => true,
    ],
    'local_dimensions_set_module_link_outcome' => [
        'classname' => 'local_dimensions\external\set_module_link_outcome',
        'methodname' => 'execute',
        'description' => 'Set the rule outcome of a module-competency link.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:coursecompetencymanage',
        'ajax' => true,
    ],

    // Competency hub: what is done to a structure.
    'local_dimensions_set_framework_visibility' => [
        'classname' => 'local_dimensions\external\set_framework_visibility',
        'methodname' => 'execute',
        'description' => 'Toggle a competency framework\'s visibility.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:competencymanage',
        'ajax' => true,
    ],
    'local_dimensions_set_competencies_appearance' => [
        'classname' => 'local_dimensions\external\set_competencies_appearance',
        'methodname' => 'execute',
        'description' => 'Set or clear the appearance custom fields of several competencies of one framework at once.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:competencymanage',
        'ajax' => true,
    ],
    'local_dimensions_export_framework' => [
        'classname' => 'local_dimensions\external\export_framework',
        'methodname' => 'execute',
        'description' => 'Export a competency framework and its custom fields as CSV.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:competencymanage',
        'ajax' => true,
        'readonlysession' => true,
    ],

    // Competency hub Plans tab — CSV transfer.
    'local_dimensions_export_templates' => [
        'classname' => 'local_dimensions\external\export_templates',
        'methodname' => 'execute',
        'description' => 'Export learning plan templates, their competency links and custom fields as CSV.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templateview',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_preview_import_templates' => [
        'classname' => 'local_dimensions\external\preview_import_templates',
        'methodname' => 'execute',
        'description' => 'Project an uploaded learning plan template CSV against this site without writing anything.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_apply_import_templates' => [
        'classname' => 'local_dimensions\external\apply_import_templates',
        'methodname' => 'execute',
        'description' => 'Write the selected rows of a previewed learning plan template CSV import.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],

    // Competency hub Plans tab — cohort role assignments.
    'local_dimensions_list_template_cohort_roles' => [
        'classname' => 'local_dimensions\external\list_template_cohort_roles',
        'methodname' => 'execute',
        'description' => 'List cohort role assignments over a learning plan\'s cohorts, with sync status.',
        'type' => 'read',
        'capabilities' => 'moodle/role:manage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_search_cohort_role_users' => [
        'classname' => 'local_dimensions\external\search_cohort_role_users',
        'methodname' => 'execute',
        'description' => 'Search users who can be given a role over a learning plan\'s cohorts (assign-role picker).',
        'type' => 'read',
        'capabilities' => 'moodle/role:manage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_add_cohort_role' => [
        'classname' => 'local_dimensions\external\add_cohort_role',
        'methodname' => 'execute',
        'description' => 'Assign a user-context role to a user over a learning plan cohort.',
        'type' => 'write',
        'capabilities' => 'moodle/role:manage',
        'ajax' => true,
    ],
    'local_dimensions_remove_cohort_role' => [
        'classname' => 'local_dimensions\external\remove_cohort_role',
        'methodname' => 'execute',
        'description' => 'Remove a cohort role assignment.',
        'type' => 'write',
        'capabilities' => 'moodle/role:manage',
        'ajax' => true,
    ],

    // Competency hub Plans tab — bulk enrolment methods (participants modal, 4th tab).
    'local_dimensions_list_enrol_competencies' => [
        'classname' => 'local_dimensions\external\list_enrol_competencies',
        'methodname' => 'execute',
        'description' => 'List a template\'s competencies with configurable-course counts for the enrolment tab.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_list_enrol_courses' => [
        'classname' => 'local_dimensions\external\list_enrol_courses',
        'methodname' => 'execute',
        'description' => 'List a competency\'s configurable courses with per-method enrolment status.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_queue_enrol_action' => [
        'classname' => 'local_dimensions\external\queue_enrol_action',
        'methodname' => 'execute',
        'description' => 'Queue background apply/remove of an enrolment method over selected courses.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],
    'local_dimensions_get_enrol_queue_status' => [
        'classname' => 'local_dimensions\external\get_enrol_queue_status',
        'methodname' => 'execute',
        'description' => 'Poll pending enrolment-method tasks and fresh per-course status.',
        'type' => 'read',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
        'readonlysession' => true,
    ],
    'local_dimensions_set_enrol_instance_status' => [
        'classname' => 'local_dimensions\external\set_enrol_instance_status',
        'methodname' => 'execute',
        'description' => 'Enable or disable a course enrol instance for a method + cohort combination.',
        'type' => 'write',
        'capabilities' => 'moodle/competency:templatemanage',
        'ajax' => true,
    ],

    // Context bar: course category picker.
    'local_dimensions_search_categories' => [
        'classname' => 'local_dimensions\external\search_categories',
        'methodname' => 'execute',
        'description' => 'Search the course categories the viewer may pick in the Competency hub, with per-category counts.',
        'type' => 'read',
        'capabilities' => '',
        'ajax' => true,
        'readonlysession' => true,
    ],
];
