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
 * View Competency Page (Competency Tracker Mode).
 *
 * Shows the courses linked to a competency for a given learning plan.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

require_once('../../config.php');

use local_dimensions\output\view_competency_page;
use local_dimensions\calculator;
use local_dimensions\constants;

// Parameters received via URL.
$planid = required_param('id', PARAM_INT);
$competencyid = required_param('competencyid', PARAM_INT);

/* Set by the related-competency pill, which opens a new tab. Deliberately kept
   out of $PAGE->set_url below: it must not leak into the URL this page caches
   for the course FAB, or the way back from a course would find no button. */
$related = optional_param('related', 0, PARAM_BOOL);

// Security and Login Checks.
require_login();
$context = context_system::instance();
require_capability('local/dimensions:view', $context);

// Moodle Page Configuration.
$PAGE->set_url(new moodle_url('/local/dimensions/view-competency.php', [
    'id' => $planid,
    'competencyid' => $competencyid,
]));
$PAGE->set_context($context);
$PAGE->add_body_class('local-dimensions-viewcompetency');
\local_dimensions\local\bootstrap::mark_page();

// Authorization gate: read_plan() is the access check. Only a missing plan reads as invalid; a
// permission refusal or disabled competencies surface as core's own error (see plan_access).
$plan = \local_dimensions\local\plan_access::read_plan($planid);
$templateid = (int) $plan->get('templateid');

/* The page describes the plan owner, who is not the viewer when staff review a learner's plan: which
   courses the enrolment filter keeps and the cards' progress are the owner's, as on the plan accordion.
   So it asks what its card services ask before describing the owner: read_plan() accepts planviewdraft
   alone on a draft plan, which grants nothing about the learner (plan_access::require_owner_readable()).
   What the viewer does from here stays theirs: the single-course redirect, the return button and the
   view log below all use $USER. */
$ownerid = \local_dimensions\local\plan_access::require_owner_readable($plan);

/* Reading the plan says nothing about the competency id: only one the plan reaches may be shown, which
   takes in the related-competency and rule-child links the accordion renders outside the plan (see
   plan_access::competency_scope()). Any other id gets the not-found state a missing one gets, with
   nothing about the competency read, so a visitor cannot tell the two apart. */
$scope = \local_dimensions\local\plan_access::competency_scope($plan, $competencyid);

// Outside the plan the plan layer of the cascade does not apply (competency -> global only).
$competencyinplan = $scope === \local_dimensions\local\plan_access::SCOPE_PLAN;
$effectivetemplateid = $competencyinplan ? $templateid : 0;

$competency = $scope === null ? false : $DB->get_record('competency', ['id' => $competencyid]);
$pagetitle = $competency ? format_string($competency->shortname) : get_string('pluginname', 'local_dimensions');

$PAGE->set_title($pagetitle);
$PAGE->set_heading('');

// Fetch courses linked to the competency.
$courses = [];
if ($competency) {
    $sql = "SELECT DISTINCT c.id, c.fullname, c.startdate
              FROM {competency_coursecomp} cc
              JOIN {course} c ON c.id = cc.courseid
             WHERE cc.competencyid = :competencyid AND c.visible = 1
          ORDER BY c.startdate ASC";

    $courses = $DB->get_records_sql($sql, ['competencyid' => $competencyid]);

    // Never tell the viewer about a course core would not let them browse (hidden category, ...).
    $courses = \local_dimensions\helper::filter_readable_linked_courses($courses);

    // Apply enrollment filter; cascade competency -> template -> global.
    $enrollmentfilter = \local_dimensions\helper::resolve_enrollmentfilter_for_view(
        $competencyid,
        $effectivetemplateid
    );
    if ($enrollmentfilter !== constants::ENROLLMENTFILTER_ALL) {
        $courses = calculator::filter_courses_by_enrollment($courses, $ownerid, $enrollmentfilter);
    }

    // Resolve the singlecourseredirect cascade (competency -> template -> global).
    // The noredirect=1 flag is baked into every tracker URL this page stores for the
    // FAB, so a FAB click always renders the tracker instead of redirecting: the redirect
    // conditions (course count, enrolment state, the cascade value) can start
    // holding after the URL was cached, and without the flag a stale FAB would
    // bounce straight back to the course the user clicked it from.
    $singlecourseredirect = \local_dimensions\helper::resolve_singlecourseredirect_for_view(
        $competencyid,
        $effectivetemplateid
    );
    $willredirect = (
        $singlecourseredirect
        && !optional_param('noredirect', 0, PARAM_BOOL)
        && count($courses) === 1
        && calculator::user_can_access_course(reset($courses), $USER->id)
    );

    // Own-plan only: see the matching guard in view-plan.php.
    if (
        get_config('local_dimensions', 'enablereturnbutton')
        && $ownerid === (int) $USER->id
    ) {
        if ($willredirect) {
            /* Leave the destination course a button that points where this learner
               is actually routed: the plan overview or this tracker. See
               helper::redirect_return_url(). */
            \local_dimensions\helper::set_return_context_for_course(
                (int) reset($courses)->id,
                \local_dimensions\helper::redirect_return_url($planid, $competencyid, $templateid)
            );
        } else {
            \local_dimensions\helper::set_return_context(
                new moodle_url($PAGE->url, ['noredirect' => 1]),
                array_keys($courses)
            );
        }
    }

    if ($willredirect) {
        $singlecourse = reset($courses);
        redirect(new moodle_url('/course/view.php', ['id' => $singlecourse->id]));
    }
}

/* Log the competency view as admin/tool/lp/user_competency_in_plan.php does. Only here, past the
   single-course redirect: a learner bounced straight to the course never saw this page. */
\local_dimensions\local\view_events::competency_viewed_in_plan($plan, $competencyid, $competencyinplan);

// Start HTML Output.
echo $OUTPUT->header();

// Render page content using Mustache template.
$page = new view_competency_page($competency, $courses, $ownerid, (int) $USER->id);
$templatedata = $page->export_for_template($OUTPUT);
echo $OUTPUT->render_from_template('local_dimensions/view_competency', $templatedata);

/* The tracker renders its own return button: the footer FAB needs a course in
   context and a course-content layout, and this page has neither (see
   helper::tracker_return_context()). Outside the competency guard on purpose,
   because the empty state is where a learner has the fewest ways out. */

/* The display-mode gate is about the tracker being a destination the plan
   routes learners to. With no competency there is no tracker to be a
   destination, so the gate does not apply here: pass 0, which
   plan_overview_is_routed() already treats as no template-based reason to
   suppress the button. */
$gatetemplateid = $competency ? $templateid : 0;
$returnbutton = \local_dimensions\helper::tracker_return_context($planid, $gatetemplateid, $related);
if ($returnbutton !== null) {
    echo $OUTPUT->render_from_template('local_dimensions/return_button', $returnbutton);
    $PAGE->requires->js_call_amd('local_dimensions/return_button', 'init');
}

// Initialise the collapsible description for the hero.
$PAGE->requires->js_call_amd('local_dimensions/collapsible_description', 'init');

// Wire the hero's open/slim handle. The stored state is already rendered.
$PAGE->requires->js_call_amd('local_dimensions/hero_collapse', 'init');

// Inject compiled custom CSS via AMD (no inline template JS).
if (!empty($templatedata['hascustomcss'])) {
    $PAGE->requires->js_call_amd(
        'local_dimensions/customcss_injector',
        'init',
        ['local-dimensions-customcss-source-viewcompetency']
    );
}

// Course cards: progress loading, filters and locked-card rendering.
if ($competency) {
    // Prepare locked card settings for JavaScript. Both cascade competency -> template
    // -> global; the resolvers already apply the same "blocked"/true defaults the
    // global settings use, so no local fallback is needed here.
    $lockedcardmode = \local_dimensions\helper::resolve_lockedcardmode_for_view(
        $competencyid,
        $effectivetemplateid
    );
    $showlockeddate = \local_dimensions\helper::resolve_showlockeddate_for_view(
        $competencyid,
        $effectivetemplateid
    );
    $cardicon = get_config('local_dimensions', 'cardicon');
    $learnmorebuttoncolor = get_config('local_dimensions', 'learnmorebuttoncolor');
    if (empty($learnmorebuttoncolor)) {
        $learnmorebuttoncolor = '#0f6cbf';
    }

    $uisettings = [
        'lockedcardmode' => $lockedcardmode,
        'showlockeddate' => $showlockeddate,
        'cardicon' => $cardicon ? (string) $cardicon : '',
        'learnmorebuttoncolor' => $learnmorebuttoncolor,
        'animatelockedborder' => (bool) get_config('local_dimensions', 'animatelockedborder'),
        /* With the plan and its competency, the card services describe the plan owner and answer only for
           the courses linked to this competency (plan_access::tracker_courses()). */
        'planid' => $planid,
        'competencyid' => $competencyid,
    ];

    /* Every string a card asks for comes with the page: core keeps a string it failed to fetch as failed for the life of
       the page, and Retry could never succeed. */
    $PAGE->requires->strings_for_js([
        'aria_completion_percentage', 'available_at', 'continue_to', 'course_completed', 'item_not_completed',
        'learn_more', 'locked', 'no_completion_tracking', 'view_section',
    ], 'local_dimensions');
    $PAGE->requires->js_call_amd('local_dimensions/competency_view', 'init', [$uisettings]);
}

echo $OUTPUT->footer();
