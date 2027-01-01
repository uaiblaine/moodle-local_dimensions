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
 * List where a competency is used: courses, activities and learning plan templates.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use core_competency\template_competency;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\plaintext;
use local_dimensions\local\unlisted_categories;
use moodle_url;

/**
 * Web service: read-only usage lists for one competency, backing the clickable
 * counters on the Structure tab detail pane (linked courses / activities / plans).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class competency_usage extends external_api {
    /**
     * Define the parameters for the competency_usage external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'competencyid' => new external_value(PARAM_INT, 'Competency id'),
        ]);
    }

    /**
     * Collect the courses, activities and learning plan templates using the competency.
     *
     * Courses and activities follow the rule of the numbers that open these lists ({@see helper::structure_nodes()}):
     * the courses whose competencies the caller manages and may still enter as staff, and the linked activities that
     * those courses show them. The template list mirrors what the hub Plans tab shows.
     *
     * @param int $competencyid Competency id.
     * @return array Keys: courses, activities, templates (lists of display rows).
     * @throws \moodle_exception noguest for the guest.
     */
    public static function execute(int $competencyid): array {
        $params = self::validate_parameters(self::execute_parameters(), ['competencyid' => $competencyid]);
        helper::require_no_guest();
        $competencyid = $params['competencyid'];

        // Checked in the framework's own context, not the system one, so a competencyview grant in
        // the framework's category is enough.
        $competency = competency::get_record(['id' => $competencyid], MUST_EXIST);
        $framework = competency_framework::get_record(
            ['id' => $competency->get('competencyframeworkid')],
            MUST_EXIST
        );
        $context = $framework->get_context();
        self::validate_context($context);
        api::require_enabled();
        if (!competency_framework::can_read_context($context)) {
            throw new \required_capability_exception($context, 'moodle/competency:competencyview', 'nopermissions', '');
        }

        [$courses, $activities] = self::managed_uses($competencyid);

        // Learning plan templates bundling the competency. Not api::list_templates_using_competency(),
        // which requires template read access in the system context and throws otherwise, so a
        // category-scoped manager would get no list at all; each template is checked in its own context.
        // helper::count_templates_by_competency() counts by the same rule: keep them in step.
        $templates = [];
        $candidates = unlisted_categories::filter_by_context(template_competency::list_templates($competencyid, false));
        foreach ($candidates as $template) {
            if (!$template->can_read()) {
                continue;
            }
            // Hidden templates only for those who may manage them, as on the Plans tab and in core's
            // list_templates_using_competency(): templateview alone does not reveal a hidden one.
            if (!$template->get('visible') && !$template->can_manage()) {
                continue;
            }
            $templates[] = [
                'id' => (int) $template->get('id'),
                'name' => plaintext::format($template->get('shortname'), $template->get_context()),
                'visible' => (bool) $template->get('visible'),
            ];
        }

        return ['courses' => $courses, 'activities' => $activities, 'templates' => $templates];
    }

    /**
     * The courses using the competency that the current user manages, and the activities that those show them.
     *
     * Not core's list_courses_using_competency(): it answers for every holder of coursecompetencyview, which is every
     * user. No course context is validated: that would enrol the caller, or admit them as a guest.
     *
     * @param int $competencyid Competency id.
     * @return array [courses, activities], lists of display rows.
     */
    private static function managed_uses(int $competencyid): array {
        global $DB;

        $scope = helper::manageable_course_constraint('cc.courseid', 'mgc');
        if ($scope === null) {
            return [[], []];
        }
        $contextfields = \context_helper::get_preload_record_columns_sql('ctx');
        $records = $DB->get_records_sql(
            "SELECT c.*, $contextfields
               FROM {competency_coursecomp} cc
               JOIN {course} c ON c.id = cc.courseid
               JOIN {context} ctx ON ctx.instanceid = c.id AND ctx.contextlevel = :ctxlevel
              WHERE cc.competencyid = :competencyid $scope[0]
           ORDER BY c.fullname, c.id",
            ['competencyid' => $competencyid, 'ctxlevel' => CONTEXT_COURSE] + $scope[1]
        );
        // Read for the courses below only: core asks for the course's link before it adds an activity's.
        $cmids = [];
        $links = $DB->get_records_sql_menu(
            "SELECT mc.cmid, cm.course
               FROM {competency_modulecomp} mc
               JOIN {course_modules} cm ON cm.id = mc.cmid
              WHERE mc.competencyid = :competencyid
           ORDER BY mc.cmid",
            ['competencyid' => $competencyid]
        );
        foreach ($links as $cmid => $courseid) {
            $cmids[(int) $courseid][] = (int) $cmid;
        }

        // Names go out in the plain spelling ({@see plaintext}): the usage modal prints them through double stashes.
        $courses = [];
        $activities = [];
        foreach ($records as $course) {
            \context_helper::preload_from_record($course);
            $coursecontext = \core\context\course::instance($course->id);
            $coursename = plaintext::format($course->fullname, $coursecontext);
            $courseshortname = plaintext::format($course->shortname, $coursecontext);
            $courses[] = [
                'id' => (int) $course->id,
                'name' => $coursename,
                'shortname' => $courseshortname,
                'url' => (new moodle_url('/course/view.php', ['id' => $course->id]))->out(false),
            ];
            if (!isset($cmids[(int) $course->id])) {
                continue;
            }

            // Activities linked within this course, labelled with their course. Modinfo, rebuilt, has none of a type that is
            // turned off, and shows nobody one that is being deleted.
            $modinfo = get_fast_modinfo($course);
            foreach ($cmids[(int) $course->id] as $cmid) {
                $cm = $modinfo->cms[$cmid] ?? null;
                if (!$cm || !$cm->uservisible) {
                    continue;
                }
                $cmurl = $cm->url;
                $activities[] = [
                    'cmid' => $cmid,
                    'name' => plaintext::from_formatted($cm->get_formatted_name(['escape' => false])),
                    'coursename' => $coursename,
                    'courseshortname' => $courseshortname,
                    'url' => $cmurl ? $cmurl->out(false) : '',
                ];
            }
        }
        return [$courses, $activities];
    }

    /**
     * Define the return structure for the competency_usage external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'courses' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Course id'),
                'name' => new external_value(PARAM_TEXT, 'Course full name'),
                'shortname' => new external_value(PARAM_TEXT, 'Course short name'),
                'url' => new external_value(PARAM_URL, 'Course view URL'),
            ])),
            'activities' => new external_multiple_structure(new external_single_structure([
                'cmid' => new external_value(PARAM_INT, 'Course module id'),
                'name' => new external_value(PARAM_TEXT, 'Activity name'),
                'coursename' => new external_value(PARAM_TEXT, 'Course full name'),
                'courseshortname' => new external_value(PARAM_TEXT, 'Course short name'),
                'url' => new external_value(PARAM_URL, 'Activity view URL, empty when the module has no view page'),
            ])),
            'templates' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Template id'),
                'name' => new external_value(PARAM_TEXT, 'Template name'),
                'visible' => new external_value(PARAM_BOOL, 'Whether the template is enabled'),
            ])),
        ]);
    }
}
