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
 * Search courses the user may link to a competency (add-course picker).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core\context\course as context_course;
use core_competency\competency;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\plaintext;
use moodle_url;

/**
 * Web service: paginated search of courses linkable to a competency.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class search_linkable_courses extends external_api {
    /** @var int Hard cap on the page size. */
    const int MAX_LIMIT = 100;

    /**
     * Define the input parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'competencyid' => new external_value(PARAM_INT, 'The competency id'),
            'query' => new external_value(PARAM_RAW_TRIMMED, 'Search text', VALUE_DEFAULT, ''),
            'limitfrom' => new external_value(PARAM_INT, 'Offset for pagination', VALUE_DEFAULT, 0),
            'limitnum' => new external_value(PARAM_INT, 'Page size', VALUE_DEFAULT, 25),
            'excludecourseids' => new external_value(
                PARAM_SEQUENCE,
                'Comma-separated course ids already shown; the page omits them so the client can fetch the next unshown ones',
                VALUE_DEFAULT,
                ''
            ),
        ]);
    }

    /**
     * Search manageable courses, excluding already-linked ones, hidden courses and the site course.
     *
     * Matches the query against the course full name, short name and ID number. Whoever links courses from the list shortens it, so
     * an offset would jump over as many: the next page is what is not on screen, from its beginning.
     *
     * @param int $competencyid The competency id.
     * @param string $query Search text.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size.
     * @param string $excludecourseids Comma-separated course ids already shown, omitted from the page.
     * @return array Keys: items (list of {id, fullname, shortname, courseurl}), total (int).
     * @throws \moodle_exception noguest for the guest.
     */
    public static function execute(
        int $competencyid,
        string $query = '',
        int $limitfrom = 0,
        int $limitnum = 25,
        string $excludecourseids = ''
    ): array {
        global $DB;

        $params = self::validate_parameters(self::execute_parameters(), [
            'competencyid' => $competencyid,
            'query' => $query,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
            'excludecourseids' => $excludecourseids,
        ]);
        helper::require_no_guest();
        $competencyid = $params['competencyid'];
        $query = $params['query'];
        $limitfrom = max(0, $params['limitfrom']);
        $limitnum = $params['limitnum'] > 0 ? min($params['limitnum'], self::MAX_LIMIT) : 25;
        $excludeids = array_filter(array_map('intval', explode(',', $params['excludecourseids'])));

        // Checked in the framework's context, not the site's, so a manager granted competencyview
        // only in a course category passes without relying on the authenticated user role's
        // site-level default.
        $frameworkcontext = (new competency($competencyid))->get_context();
        self::validate_context($frameworkcontext);
        \core_competency\api::require_enabled();
        require_capability('moodle/competency:competencyview', $frameworkcontext);

        $scope = helper::manageable_course_constraint('c.id', 'mc');
        if ($scope === null) {
            return ['items' => [], 'total' => 0];
        }

        // Build WHERE: visible, not the site course, not already linked, restricted to the manageable courses.
        $where = 'c.id <> :siteid AND c.visible = 1';
        $sqlparams = ['siteid' => SITEID, 'competencyid' => $competencyid];
        $where .= ' AND NOT EXISTS (
                        SELECT 1 FROM {competency_coursecomp} cc WHERE cc.competencyid = :competencyid AND cc.courseid = c.id)';

        $where .= $scope[0];
        $sqlparams += $scope[1];
        if ($query !== '') {
            $like = helper::sql_like_ai('c.fullname', ':q1')
                . ' OR ' . helper::sql_like_ai('c.shortname', ':q2')
                . ' OR ' . helper::sql_like_ai('c.idnumber', ':q3');
            $likevalue = '%' . $DB->sql_like_escape($query) . '%';
            $where .= " AND ($like)";
            $sqlparams['q1'] = $likevalue;
            $sqlparams['q2'] = $likevalue;
            $sqlparams['q3'] = $likevalue;
        }

        // How many can still be linked; what is on screen narrows the page and never this count.
        $total = (int) $DB->count_records_sql("SELECT COUNT(1) FROM {course} c WHERE $where", $sqlparams);

        if ($excludeids) {
            [$exsql, $exparams] = $DB->get_in_or_equal($excludeids, SQL_PARAMS_NAMED, 'ex', false);
            $where .= " AND c.id $exsql";
            $sqlparams += $exparams;
        }
        $records = $DB->get_records_sql(
            "SELECT c.id, c.fullname, c.shortname FROM {course} c WHERE $where ORDER BY c.fullname ASC, c.id ASC",
            $sqlparams,
            $limitfrom,
            $limitnum
        );

        self::preload_contexts(array_keys($records));

        $items = [];
        foreach ($records as $record) {
            // Plain spelling: the window of the links draws the names as text.
            $coursecontext = context_course::instance((int) $record->id);
            $items[] = [
                'id' => (int) $record->id,
                'fullname' => plaintext::format($record->fullname, $coursecontext),
                'shortname' => plaintext::format($record->shortname, $coursecontext),
                'courseurl' => (new moodle_url('/course/view.php', ['id' => (int) $record->id]))->out(false),
            ];
        }

        return ['items' => $items, 'total' => $total];
    }

    /**
     * Read the contexts of a page's courses together. They are no part of the page's own statement: there they would be looked up
     * for every match, before the sort leaves a page of them.
     *
     * @param array $courseids The courses.
     * @return void
     */
    private static function preload_contexts(array $courseids): void {
        global $DB;

        if (!$courseids) {
            return;
        }
        [$insql, $params] = $DB->get_in_or_equal($courseids, SQL_PARAMS_NAMED, 'ctx');
        $fields = \core\context_helper::get_preload_record_columns_sql('ctx');
        $contexts = $DB->get_records_sql(
            "SELECT $fields FROM {context} ctx WHERE ctx.contextlevel = :level AND ctx.instanceid $insql",
            ['level' => CONTEXT_COURSE] + $params
        );
        array_walk($contexts, \core\context_helper::preload_from_record(...));
    }

    /**
     * Define the return structure.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'items' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Course id'),
                'fullname' => new external_value(PARAM_RAW, 'Course full name'),
                'shortname' => new external_value(PARAM_RAW, 'Course short name'),
                'courseurl' => new external_value(PARAM_URL, 'URL of the course page'),
            ])),
            'total' => new external_value(PARAM_INT, 'Total matches'),
        ]);
    }
}
