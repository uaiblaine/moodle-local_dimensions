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
 * Shared queries and policy for the participants modal's Enrolment methods tab.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use local_dimensions\helper;
use local_dimensions\task\process_enrol_method;

/**
 * Shared queries and policy for the participants modal's Enrolment methods tab.
 *
 * Concentrates what the tab's five enrol web services need: which courses the template links
 * (per competency), which of them the current user may configure, which roles the tab
 * offers, and the configured state of both methods against one cohort.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class enrol_methods {
    /**
     * Whether the cohort is attached to the template.
     *
     * @param int $templateid Template id.
     * @param int $cohortid Cohort id.
     * @return bool
     */
    public static function cohort_linked(int $templateid, int $cohortid): bool {
        return (bool) \core_competency\template_cohort::get_relation($templateid, $cohortid)->get('id');
    }

    /**
     * Roles the tab offers: gradebook roles that are also assignable through enrolments.
     *
     * @param \context $context Context the role names are localised for (the template's).
     * @return array Map of roleid => localised role name.
     */
    public static function eligible_roles(\context $context): array {
        global $CFG;

        if (empty($CFG->gradebookroles)) {
            return [];
        }
        $assignable = get_default_enrol_roles($context);
        $roles = [];
        foreach (explode(',', $CFG->gradebookroles) as $roleid) {
            $roleid = (int) $roleid;
            if (isset($assignable[$roleid])) {
                $roles[$roleid] = $assignable[$roleid];
            }
        }
        return $roles;
    }

    /**
     * Default role for the tab: the student archetype when eligible, else the first option.
     *
     * @param array $eligible Map of roleid => name from eligible_roles().
     * @return int Role id, or 0 when no role is eligible.
     */
    public static function default_roleid(array $eligible): int {
        foreach (get_archetype_roles('student') as $role) {
            if (isset($eligible[(int) $role->id])) {
                return (int) $role->id;
            }
        }
        $ids = array_keys($eligible);
        return $ids ? (int) reset($ids) : 0;
    }

    /**
     * Linked course ids of the template, grouped by competency (by competency id, then course id).
     *
     * @param int $templateid Template id.
     * @return array Map of competencyid => list of course ids.
     */
    public static function competency_course_ids(int $templateid): array {
        global $DB;

        $rows = $DB->get_records_sql(
            "SELECT cc.id, tc.competencyid, cc.courseid
               FROM {" . \core_competency\template_competency::TABLE . "} tc
               JOIN {" . \core_competency\course_competency::TABLE . "} cc ON cc.competencyid = tc.competencyid
              WHERE tc.templateid = :templateid
           ORDER BY cc.competencyid ASC, cc.courseid ASC",
            ['templateid' => $templateid]
        );
        $map = [];
        foreach ($rows as $row) {
            $map[(int) $row->competencyid][] = (int) $row->courseid;
        }
        return $map;
    }

    /**
     * Course records (with category name) for a set of course ids.
     *
     * @param array $courseids Course ids.
     * @return array Map of courseid => record {id, shortname, fullname, visible, category, categoryname}.
     */
    public static function course_records(array $courseids): array {
        global $DB;

        if (!$courseids) {
            return [];
        }
        [$insql, $params] = $DB->get_in_or_equal(array_unique($courseids), SQL_PARAMS_NAMED);
        return $DB->get_records_sql(
            "SELECT c.id, c.shortname, c.fullname, c.visible, c.category, cat.name AS categoryname
               FROM {course} c
          LEFT JOIN {course_categories} cat ON cat.id = c.category
              WHERE c.id $insql",
            $params
        );
    }

    /**
     * Courses (of the given set) the current user may configure enrolment methods on.
     *
     * @param array $courseids Course ids.
     * @return array Map of courseid => true (test membership with isset).
     */
    public static function allowed_map(array $courseids): array {
        global $DB, $USER;

        $allowed = [];
        foreach ($DB->get_records_list('course', 'id', array_unique($courseids), '', 'id, visible') as $course) {
            if (self::can_configure($course, (int) $USER->id)) {
                $allowed[(int) $course->id] = true;
            }
        }
        return $allowed;
    }

    /**
     * Whether a user may configure enrolment methods in a course: the capabilities and a way into it.
     *
     * The capabilities alone do not answer it, because core keeps a role when the enrolment that gave
     * it is suspended or ends. {@see self::may_enter()} is the door core's own enrolment pages stand behind.
     *
     * @param \stdClass $course Course record with id and visible.
     * @param int $userid User whose rights decide.
     * @return bool
     */
    public static function can_configure(\stdClass $course, int $userid): bool {
        $context = \context_course::instance($course->id, IGNORE_MISSING);
        return $context
            && has_all_capabilities(process_enrol_method::REQUIRED_CAPS, $context, $userid)
            && self::may_enter($course, $userid);
    }

    /**
     * Whether a user may enter a course as staff: it is visible to them, and they are actively enrolled or
     * may view it without an enrolment.
     *
     * Not can_access_course(): that also admits whoever a guest method without a password lets in.
     * {@see helper::manageable_course_constraint()} asks the same of a whole list in SQL: keep them in step.
     *
     * @param \stdClass $course Course record with id and visible.
     * @param int $userid User.
     * @return bool
     */
    public static function may_enter(\stdClass $course, int $userid): bool {
        $context = \context_course::instance($course->id);
        if (!$course->visible && !has_capability('moodle/course:viewhiddencourses', $context, $userid)) {
            return false;
        }
        return is_viewing($context, $userid) || is_enrolled($context, $userid, '', true);
    }

    /**
     * Whether a user may write an instance with this role and cohort into one course.
     *
     * Mirrors what core's own enrol forms validate per course: the role must be in
     * get_assignable_roles() of the course context and the cohort visible from it (the
     * check of cohort_can_view_cohort(), redone here with an explicit user because the
     * core function reads the current $USER and the adhoc task must not depend on who the
     * session happens to be).
     *
     * @param int $courseid Course id.
     * @param int $roleid Role the instance assigns.
     * @param int $cohortid Cohort the instance is tied to.
     * @param int $userid User whose rights decide.
     * @return bool
     */
    public static function can_apply_to_course(int $courseid, int $roleid, int $cohortid, int $userid): bool {
        global $DB;

        $context = \context_course::instance($courseid, IGNORE_MISSING);
        if (!$context) {
            return false;
        }
        if (!isset(get_assignable_roles($context, ROLENAME_BOTH, false, $userid)[$roleid])) {
            return false;
        }
        $cohort = $DB->get_record('cohort', ['id' => $cohortid], 'id, contextid, visible');
        if (!$cohort || !in_array((int) $cohort->contextid, $context->get_parent_context_ids(true))) {
            return false;
        }
        if ($cohort->visible) {
            return true;
        }
        return has_capability('moodle/cohort:view', \context::instance_by_id($cohort->contextid), $userid);
    }

    /**
     * Configured state of both methods for a set of courses against one cohort.
     *
     * The "since", "active", "roleid" and "haskey" values come from the earliest matching instance
     * (0/false when none); "active" is true when that instance is enabled, "haskey" when a self
     * enrolment asks for an enrolment key. The key itself is never returned.
     *
     * @param array $courseids Course ids.
     * @param int $cohortid Cohort id.
     * @return array Map of courseid => [method => object {configured (bool), since (int), active (bool), roleid (int),
     *               haskey (bool)}].
     */
    public static function status_map(array $courseids, int $cohortid): array {
        global $DB;

        $statuses = [];
        foreach ($courseids as $courseid) {
            foreach ([process_enrol_method::METHOD_COHORT, process_enrol_method::METHOD_SELF] as $method) {
                $statuses[(int) $courseid][$method] = (object) [
                    'configured' => false, 'since' => 0, 'active' => false, 'roleid' => 0, 'haskey' => false,
                ];
            }
        }
        if (!$statuses) {
            return $statuses;
        }
        [$insql, $params] = $DB->get_in_or_equal(array_keys($statuses), SQL_PARAMS_NAMED);
        $params['cohortid1'] = $cohortid;
        $params['cohortid2'] = $cohortid;
        $select = "courseid $insql AND ((enrol = 'cohort' AND customint1 = :cohortid1)"
            . " OR (enrol = 'self' AND customint5 = :cohortid2))";
        $rows = $DB->get_records_select(
            'enrol',
            $select,
            $params,
            'id ASC',
            'id, courseid, enrol, status, roleid, timecreated, password'
        );
        foreach ($rows as $row) {
            $entry = $statuses[(int) $row->courseid][(string) $row->enrol];
            if (!$entry->configured) {
                // First (earliest) matching instance wins for the detail fields.
                $entry->active = ((int) $row->status === ENROL_INSTANCE_ENABLED);
                $entry->roleid = (int) $row->roleid;
                $entry->since = (int) $row->timecreated;
                $entry->haskey = (string) $row->enrol === process_enrol_method::METHOD_SELF
                    && (string) $row->password !== '';
            }
            $entry->configured = true;
        }
        return $statuses;
    }

    /**
     * The details the pane shows of each course's configured methods, ready for a web service answer.
     *
     * @param array $statuses Status map from {@see self::status_map()}.
     * @return array Map of courseid => [method => array {configuredsince, active, rolename, haskey}], the text
     *               ones empty and the flags false when the method is not configured. Role names are plain.
     */
    public static function status_details(array $statuses): array {
        $roleids = [];
        foreach ($statuses as $methods) {
            foreach ($methods as $state) {
                if ($state->roleid) {
                    $roleids[$state->roleid] = true;
                }
            }
        }
        $rolenames = $roleids ? helper::plain_role_names(array_keys($roleids)) : [];
        $dateformat = get_string('strftimedaydatetime', 'langconfig');
        $details = [];
        foreach ($statuses as $courseid => $methods) {
            foreach ($methods as $method => $state) {
                $details[$courseid][$method] = [
                    'configuredsince' => ($state->configured && $state->since) ? userdate($state->since, $dateformat) : '',
                    'active' => $state->configured && $state->active,
                    'rolename' => $state->configured ? ($rolenames[$state->roleid] ?? '') : '',
                    'haskey' => $state->configured && $state->haskey,
                ];
            }
        }
        return $details;
    }
}
