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
 * The courses linked to the competencies of a learning plan or its template.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

/**
 * The courses linked to the competencies of a learning plan or its template.
 *
 * Read from the database on every call, one statement over core's indexes: core's own services link and
 * unlink a template's competencies and a competency's courses, with no event for half of it, so a stored
 * answer kept the "Return to plan" button off a newly linked course until it expired. The class keeps its
 * name because block_dimensions calls it.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_course_cache {
    /**
     * Get valid course IDs for a template.
     *
     * @param int $templateid The template ID.
     * @return array Ids of the courses linked to any competency in the template.
     */
    public static function get_courses_for_template(int $templateid): array {
        global $DB;

        $courses = $DB->get_fieldset_sql(
            "SELECT DISTINCT cc.courseid
               FROM {competency_templatecomp} tc
               JOIN {competency_coursecomp} cc ON cc.competencyid = tc.competencyid
              WHERE tc.templateid = :templateid",
            ['templateid' => $templateid]
        );

        return array_map('intval', $courses);
    }

    /**
     * Get valid course IDs for a plan: its template's, or its own when it has none.
     *
     * @param \core_competency\plan $plan The plan object.
     * @return array Ids of the courses linked to any competency in the plan or its template.
     */
    public static function get_courses_for_plan(\core_competency\plan $plan): array {
        global $DB;

        if (!empty($plan->get('templateid'))) {
            return self::get_courses_for_template((int) $plan->get('templateid'));
        }

        $courses = $DB->get_fieldset_sql(
            "SELECT DISTINCT cc.courseid
               FROM {competency_plancomp} pc
               JOIN {competency_coursecomp} cc ON cc.competencyid = pc.competencyid
              WHERE pc.planid = :planid",
            ['planid' => $plan->get('id')]
        );

        return array_map('intval', $courses);
    }
}
