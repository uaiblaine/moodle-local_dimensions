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
 * Hook callbacks for local_dimensions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

use core\hook\output\before_footer_html_generation;

/**
 * Hook callbacks for local_dimensions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class hook_callbacks {
    /**
     * Add the course floating return button before the footer, labelled for its destination.
     *
     * The button returns the learner to the plan overview or to the competency tracker,
     * whichever the stored context for this course holds (`helper::return_destination_kind()`
     * picks the label). It is rendered when:
     * 1. The feature is enabled in settings
     * 2. The user is logged in and not a guest
     * 3. The page belongs to a course or an activity
     * 4. The page is course content (not an administrative/report page)
     * 5. There is a stored return context for the current course (came from a plan view)
     * return_button.js then keeps it hidden inside iframes (H5P, etc.).
     *
     * Nothing runs while the site is being installed or upgraded: core dispatches this hook from
     * the web installer's own pages, before the config table exists, so a get_config() there
     * throws and takes the installer down; during an upgrade the custom field tables may not yet
     * match the code that would provision them.
     *
     * @param before_footer_html_generation $hook
     */
    public static function before_footer_html_generation(before_footer_html_generation $hook): void {
        global $CFG, $PAGE;

        if (during_initial_install() || !empty($CFG->upgraderunning)) {
            return;
        }

        // Provision missing custom fields (admins only, throttled per session; see helper::ensure_all_fields()).
        if (get_config('core_competency', 'enabled')) {
            helper::ensure_all_fields();
        }

        // Check if feature is enabled.
        if (!get_config('local_dimensions', 'enablereturnbutton')) {
            return;
        }

        // Don't show for guests or not logged in.
        if (!isloggedin() || isguestuser()) {
            return;
        }

        // Check if we're on a valid course/activity page.
        $currentcourseid = self::get_current_course_id();
        if ($currentcourseid === null) {
            return;
        }

        // Only on course-content layouts, where the content is consumed. The allowlist fails
        // closed, keeping the button off 'secure' (locked-down quiz attempt windows, where it
        // would be a navigation escape), 'mypublic' (a user profile inside a course), popups,
        // print views and 'base' (scripts that never set a layout).
        if (!in_array($PAGE->pagelayout, ['course', 'incourse'], true)) {
            return;
        }

        // A cluster of administrative core pages also ships layout 'incourse'
        // (participants, tool_lp course pages, gradebook setup, quiz editing...)
        // so those are filtered by pagetype on top of the layout allowlist.
        if (self::is_admin_pagetype($PAGE->pagetype)) {
            return;
        }

        // Look up return context for this specific course.
        $context = helper::get_return_context_for_course($currentcourseid);
        if (empty($context) || empty($context['url'])) {
            return;
        }

        // Get configured button color.
        $buttoncolor = get_config('local_dimensions', 'returnbuttoncolor') ?: '#0f6cbf';

        /* Name the destination the context actually holds. Literal string keys
           only: the string checker cannot verify a constructed identifier. */
        $label = match (helper::return_destination_kind($context['url'])) {
            'competency' => get_string('returntocompetency', 'local_dimensions'),
            default => get_string('returntoplan', 'local_dimensions'),
        };

        // Render the return button; it ships hidden and return_button.js reveals it.
        $renderer = $hook->renderer;
        $html = $renderer->render_from_template('local_dimensions/return_button', [
            'returnurl' => $context['url'],
            'label' => $label,
            'buttoncolor' => $buttoncolor,
        ]);
        $hook->add_html($html);

        // Initialise FAB visibility logic via AMD (main window only).
        $PAGE->requires->js_call_amd('local_dimensions/return_button', 'init');
    }

    /**
     * Whether the page type belongs to an administrative page shipped with a course-content layout.
     *
     * These core pages use pagelayout 'incourse' even though they are management
     * surfaces, so the layout allowlist alone cannot exclude them. Exact entries
     * are needed where core forges a course-view pagetype (user/index.php sets
     * 'course-view-participants'). The course enrolment page (enrol-index) is
     * deliberately not listed: a learner arriving from a plan benefits from the
     * return button while self-enrolling.
     *
     * @param string $pagetype The page type as reported by the page.
     * @return bool True when the FAB must stay hidden on this page type.
     */
    private static function is_admin_pagetype(string $pagetype): bool {
        $exact = [
            'backup-view',
            'badges-edit',
            'course-switchrole',
            'course-view-participants',
            'files-coursefilesedit',
            'files-index',
            'mod-quiz-edit',
            'mod-quiz-editgrading',
            'notes-index',
            'report-competency-index',
            'report-view',
        ];
        if (in_array($pagetype, $exact, true)) {
            return true;
        }

        $prefixes = ['admin-', 'grade-', 'contentbank-', 'mod-lti-coursetool'];
        foreach ($prefixes as $prefix) {
            if (str_starts_with($pagetype, $prefix)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Get the current course ID from the page context.
     *
     * @return int|null The course ID or null if not on a course/activity page.
     */
    private static function get_current_course_id(): ?int {
        global $PAGE, $COURSE;

        // First, check if we have a course set.
        if (!empty($COURSE->id) && $COURSE->id != SITEID) {
            return (int) $COURSE->id;
        }

        // Check page context.
        $context = $PAGE->context;
        if ($context instanceof \core\context\course) {
            return (int) $context->instanceid;
        }
        if ($context instanceof \core\context\module) {
            // Get the course from the module context.
            $coursecontext = $context->get_course_context(false);
            if ($coursecontext) {
                return (int) $coursecontext->instanceid;
            }
        }

        return null;
    }
}
