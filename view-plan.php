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
 * View Plan Page (Full Plan Overview Mode).
 *
 * Shows all competencies of a learning plan in an accordion timeline.
 * For the per-competency course tracker, see view-competency.php.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

require_once('../../config.php');

use local_dimensions\output\view_plan_summary_page;

// Parameters received via URL. The competency to open is only a request: the renderable hands it to
// the page module when it is one of the plan's listed competencies and the viewer gets detail, and
// ignores it otherwise.
$planid = required_param('id', PARAM_INT);
$competencyid = optional_param('competencyid', 0, PARAM_INT);

// Security and Login Checks.
require_login();
$context = context_system::instance();
require_capability('local/dimensions:view', $context);

// Moodle Page Configuration. The address is the plan's alone: the competency is a view of it, and the
// return context stored below must lead back to the plan, not reopen one competency.
$PAGE->set_url(new moodle_url('/local/dimensions/view-plan.php', ['id' => $planid]));
$PAGE->set_context($context);
$PAGE->add_body_class('local-dimensions-viewplan');
\local_dimensions\local\bootstrap::mark_page();

// Get the plan using competency API. Only a missing plan reads as invalid; a permission refusal
// (a learner's own draft plan) or disabled competencies surface as core's own error.
$plan = \local_dimensions\local\plan_access::read_plan($planid);

// Get plan name for title.
$pagetitle = format_string($plan->get('name'));

$PAGE->set_title($pagetitle);
$PAGE->set_heading('');

// Store this page as the return URL for the plan's courses (one cache entry per template;
// a plan without a template is queried directly).
// Own-plan only: a manager/teacher reviewing someone else's plan must not get
// their session's return buttons repointed at that plan on every template course.
if (
    get_config('local_dimensions', 'enablereturnbutton')
    && (int) $plan->get('userid') === (int) $USER->id
) {
    $validcourseids = \local_dimensions\template_course_cache::get_courses_for_plan($plan);
    \local_dimensions\helper::set_return_context($PAGE->url, $validcourseids);
}

// Prepare accordion display settings from admin config + the per-plan cascade.
$templateid = (int) $plan->get('templateid');

$accordionsettings = [
    'showdescription' => (bool) get_config('local_dimensions', 'showdescription'),
    'showtaxonomycard' => (bool) get_config('local_dimensions', 'showtaxonomycard'),
    'showpath' => (bool) get_config('local_dimensions', 'showpath'),
    'showrelated' => \local_dimensions\helper::resolve_showrelated_for_template($templateid),
    'showrelatedlink' => \local_dimensions\helper::resolve_showrelatedlink_for_template($templateid),
    'viewcompetencyurl' => (new \moodle_url('/local/dimensions/view-competency.php'))->out(false),
    'showevidence' => (bool) get_config('local_dimensions', 'showevidence'),
    /* Template layer only (no competency layer): the accordion renders every competency in
       the plan on one page, so a per-competency override has no single value to resolve to. */
    'showlockeddate' => \local_dimensions\helper::get_template_showlockeddate($templateid),
    'lockedcardmode' => \local_dimensions\helper::get_template_lockedcardmode($templateid),
    'enableevidencesubmitbutton' => \local_dimensions\local\plan_access::can_submit_evidence($plan),
];

// Log the plan view as admin/tool/lp/plan.php does. Each competency's view is logged by accordion.js.
\local_dimensions\local\view_events::plan_viewed($plan);

// Start HTML Output.
echo $OUTPUT->header();

// Render full plan overview using Mustache template.
$page = new view_plan_summary_page($plan, $competencyid);
$templatedata = $page->export_for_template($OUTPUT);
echo $OUTPUT->render_from_template('local_dimensions/view_plan_summary', $templatedata);

// The checked competency to open on load, 0 for none (view_plan_summary_page::open_competency_id()).
$accordionsettings['opencompetencyid'] = (int) $templatedata['opencompetencyid'];

// Core's review actions, shown only once this arms them.
if (!empty($templatedata['actions']['hasreviewaction'])) {
    $PAGE->requires->js_call_amd('local_dimensions/plan_actions', 'init');
}

// Initialise the collapsible description for the hero (accordion description
// tabs are wired up by accordion.js after AJAX load).
$PAGE->requires->js_call_amd('local_dimensions/collapsible_description', 'init');

// Wire the hero's open/slim handle. The stored state is already rendered.
$PAGE->requires->js_call_amd('local_dimensions/hero_collapse', 'init');

// Inject compiled custom CSS via AMD (no inline template JS).
if (!empty($templatedata['hascustomcss'])) {
    $PAGE->requires->js_call_amd(
        'local_dimensions/customcss_injector',
        'init',
        ['local-dimensions-customcss-source-summary']
    );
}

// Strings for accordion.js.
$PAGE->requires->string_for_js('rating_label', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_label', 'local_dimensions');
$PAGE->requires->string_for_js('yes', 'local_dimensions');
$PAGE->requires->string_for_js('no', 'local_dimensions');

// Tab strings.
$PAGE->requires->string_for_js('assessment_status', 'local_dimensions');
$PAGE->requires->string_for_js('description_label', 'local_dimensions');
$PAGE->requires->string_for_js('taxonomy_whatis', 'local_dimensions');

// Competency path and related strings.
$PAGE->requires->string_for_js('competency_path', 'local_dimensions');
$PAGE->requires->string_for_js('related_dimensions', 'local_dimensions');

// Evidence strings.
$PAGE->requires->string_for_js('evidence_hasfiles', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_type_manual', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_type_activity', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_type_coursegrade', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_type_prior', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_type_other', 'local_dimensions');
$PAGE->requires->string_for_js('no_evidence', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_slider_prev', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_slider_next', 'local_dimensions');

// Rules tab strings.
$PAGE->requires->string_for_js('rules_tab', 'local_dimensions');
$PAGE->requires->string_for_js('rules_progress', 'local_dimensions');
$PAGE->requires->string_for_js('rules_total_competencies', 'local_dimensions');
$PAGE->requires->string_for_js('rules_required_tag', 'local_dimensions');
$PAGE->requires->string_for_js('rules_assessment_prefix', 'local_dimensions');
$PAGE->requires->string_for_js('rules_pts', 'local_dimensions');
$PAGE->requires->string_for_js('evidence_submit', 'local_dimensions');
$PAGE->requires->string_for_js('rules_todo', 'local_dimensions');
$PAGE->requires->string_for_js('rules_info_title', 'local_dimensions');
$PAGE->requires->string_for_js('rules_missing_mandatory_notice', 'local_dimensions');
$PAGE->requires->string_for_js('rules_filter_label', 'local_dimensions');
$PAGE->requires->string_for_js('rules_filter_all', 'local_dimensions');
$PAGE->requires->string_for_js('rules_filter_required', 'local_dimensions');
$PAGE->requires->string_for_js('rules_sr_alert', 'local_dimensions');

$PAGE->requires->js_call_amd('local_dimensions/accordion', 'init', [$accordionsettings]);

echo $OUTPUT->footer();
