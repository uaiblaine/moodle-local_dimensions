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
 * List the courses linked to a competency, with rule outcome and per-course manage flag.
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
use local_dimensions\local\usage_access;
use moodle_url;

/**
 * Web service: paginated list of courses linked to a competency.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class get_competency_links extends external_api {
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
            'query' => new external_value(PARAM_RAW_TRIMMED, 'Filter by course name or ID number', VALUE_DEFAULT, ''),
            'limitfrom' => new external_value(PARAM_INT, 'Offset for pagination', VALUE_DEFAULT, 0),
            'limitnum' => new external_value(PARAM_INT, 'Page size', VALUE_DEFAULT, 25),
            'excludecourseids' => new external_value(
                PARAM_SEQUENCE,
                'Comma-separated course ids already shown; the page omits them so the client can fetch the next unshown ones',
                VALUE_DEFAULT,
                ''
            ),
            'onlycourseid' => new external_value(
                PARAM_INT,
                'The one course to read, to know what is stored of it; null for every course',
                VALUE_DEFAULT,
                null,
                NULL_ALLOWED
            ),
        ]);
    }

    /**
     * List the courses linked to the competency.
     *
     * @param int $competencyid The competency id.
     * @param string $query Filter by course full name, short name and ID number, as the picker's; the number is not returned.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size.
     * @param string $excludecourseids Comma-separated course ids already shown, omitted from the page.
     * @param int|null $onlycourseid The one course to read, listed and counted as in the whole list; null for every course.
     * @return array Keys: items (list of course rows), total (int), canlink (bool).
     * @throws \moodle_exception noguest for the guest.
     */
    public static function execute(
        int $competencyid,
        string $query = '',
        int $limitfrom = 0,
        int $limitnum = 25,
        string $excludecourseids = '',
        ?int $onlycourseid = null
    ): array {
        global $DB;

        $params = self::validate_parameters(self::execute_parameters(), [
            'competencyid' => $competencyid,
            'query' => $query,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
            'excludecourseids' => $excludecourseids,
            'onlycourseid' => $onlycourseid,
        ]);
        helper::require_no_guest();
        $competencyid = $params['competencyid'];
        $query = $params['query'];
        $limitfrom = max(0, $params['limitfrom']);
        $limitnum = $params['limitnum'] > 0 ? min($params['limitnum'], self::MAX_LIMIT) : 25;
        $excludeids = array_filter(array_map('intval', explode(',', $params['excludecourseids'])));

        // Checked in the competency's framework context, not the system one, so a competencyview
        // grant in the framework's category is enough.
        $competency = new competency($competencyid);
        $frameworkcontext = $competency->get_context();
        self::validate_context($frameworkcontext);
        \core_competency\api::require_enabled();
        require_capability('moodle/competency:competencyview', $frameworkcontext);
        $canlink = (bool) $competency->get_framework()->get('visible');

        $where = 'cc.competencyid = :competencyid';
        $sqlparams = ['competencyid' => $competencyid];
        if ($params['onlycourseid'] !== null) {
            $where .= ' AND cc.courseid = :onlycourseid';
            $sqlparams['onlycourseid'] = $params['onlycourseid'];
        }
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

        // Scope the count and list to the courses the viewer may manage.
        $coursefilter = helper::manageable_course_constraint('cc.courseid', 'mgc');
        if ($coursefilter === null) {
            return ['items' => [], 'total' => 0, 'canlink' => $canlink];
        }
        $where .= $coursefilter[0];
        $sqlparams += $coursefilter[1];

        // Total is the full count of links; the client compares it against the number shown to
        // know whether more remain. The exclusion below narrows only the page, never this count.
        $countsql = "SELECT COUNT(1)
                       FROM {competency_coursecomp} cc
                       JOIN {course} c ON c.id = cc.courseid
                      WHERE $where";
        $total = (int) $DB->count_records_sql($countsql, $sqlparams);

        // Drop the courses the client already shows, so a page returns only unshown links. This is
        // what keeps Load more from duplicating a picker-added row that sorts into a later page.
        $recordwhere = $where;
        $recordparams = $sqlparams;
        if ($excludeids) {
            [$exsql, $exparams] = $DB->get_in_or_equal($excludeids, SQL_PARAMS_NAMED, 'ex', false);
            $recordwhere .= " AND c.id $exsql";
            $recordparams += $exparams;
        }

        // The id breaks fullname ties so the page order is stable across loads; correctness against
        // skips and duplicates comes from the exclusion above, not from the ordering.
        // Whole courses with their contexts: neither the names nor modinfo reads one of them again.
        $contextfields = \core\context_helper::get_preload_record_columns_sql('ctx');
        $recordsql = "SELECT cc.id AS linkid, cc.ruleoutcome, c.*, $contextfields
                        FROM {competency_coursecomp} cc
                        JOIN {course} c ON c.id = cc.courseid
                        JOIN {context} ctx ON ctx.instanceid = c.id AND ctx.contextlevel = :ctxlevel
                       WHERE $recordwhere
                    ORDER BY c.fullname ASC, c.id ASC";
        $records = $DB->get_records_sql($recordsql, $recordparams + ['ctxlevel' => CONTEXT_COURSE], $limitfrom, $limitnum);
        array_walk($records, \core\context_helper::preload_from_record(...));

        // Read for the page's courses together: linked-activity counts and whether
        // course completion criteria exist (drives the completion-rule badge).
        $modulecounts = self::count_modules($competencyid, $records);
        $criteriacounts = [];
        if (!empty($records)) {
            $courseids = array_map(static fn($r): int => (int) $r->id, $records);
            [$insql, $inparams] = $DB->get_in_or_equal($courseids, SQL_PARAMS_NAMED, 'cr');
            $criteriacounts = $DB->get_records_sql_menu(
                "SELECT ccrit.course, COUNT(1)
                   FROM {course_completion_criteria} ccrit
                  WHERE ccrit.course $insql
               GROUP BY ccrit.course",
                $inparams
            );
        }

        $items = [];
        foreach ($records as $record) {
            $courseid = (int) $record->id;
            $coursecontext = context_course::instance($courseid);
            $hascompletion = !empty($record->enablecompletion) && !empty($criteriacounts[$courseid]);
            // Plain spelling: the window of the links draws the names as text.
            $item = [
                'courseid' => $courseid,
                'fullname' => plaintext::format($record->fullname, $coursecontext),
                'shortname' => plaintext::format($record->shortname, $coursecontext),
                'visible' => (int) $record->visible,
                'ruleoutcome' => (int) $record->ruleoutcome,
                'modulecount' => (int) ($modulecounts[$courseid] ?? 0),
                'hascompletion' => (int) $hascompletion,
                'canmanage' => (int) has_capability('moodle/competency:coursecompetencymanage', $coursecontext),
                'courseurl' => (new moodle_url('/course/view.php', ['id' => $courseid]))->out(false),
            ];
            if (has_capability('moodle/course:update', $coursecontext)) {
                $item['completionurl'] = (new moodle_url('/course/completion.php', ['id' => $courseid]))->out(false);
            }
            $items[] = $item;
        }

        return ['items' => $items, 'total' => $total, 'canlink' => $canlink];
    }

    /**
     * How many activities the list behind each course's number holds: the linked ones that the course shows the viewer
     * ({@see get_competency_module_links}). A count of the links would tell how many are hidden there.
     *
     * Only modinfo knows what a course shows, and it opens one course at a time: it is asked about a course that has a
     * linked activity, and not for a viewer from whom nothing is hidden.
     *
     * @param int $competencyid The competency.
     * @param array $courses The page's courses, whole records.
     * @return array Course id => number; a course without a linked activity is absent.
     */
    private static function count_modules(int $competencyid, array $courses): array {
        global $DB;

        if (!$courses) {
            return [];
        }
        $courses = array_column($courses, null, 'id');
        [$insql, $inparams] = $DB->get_in_or_equal(array_keys($courses), SQL_PARAMS_NAMED, 'cm');
        $links = $DB->get_records_sql_menu(
            "SELECT cm.id, cm.course
               FROM {competency_modulecomp} mc
               JOIN {course_modules} cm ON cm.id = mc.cmid
               JOIN {modules} m ON m.id = cm.module
              WHERE cm.course $insql AND mc.competencyid = :competencyid AND cm.deletioninprogress = 0
                AND m.visible = 1",
            ['competencyid' => $competencyid] + $inparams
        );
        if (usage_access::of('activities') === usage_access::ALL) {
            return array_count_values($links);
        }
        // One course is finished before the next: core keeps few modinfo objects.
        $counts = [];
        foreach (array_unique($links) as $courseid) {
            $modinfo = get_fast_modinfo($courses[$courseid]);
            $counts[$courseid] = count(array_filter(
                array_keys($links, $courseid),
                static fn(int $cmid): bool => (bool) ($modinfo->cms[$cmid] ?? null)?->uservisible
            ));
        }
        return $counts;
    }

    /**
     * Define the return structure.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'items' => new external_multiple_structure(new external_single_structure([
                'courseid' => new external_value(PARAM_INT, 'Course id'),
                'fullname' => new external_value(PARAM_RAW, 'Course full name'),
                'shortname' => new external_value(PARAM_RAW, 'Course short name'),
                'visible' => new external_value(PARAM_INT, 'Course visibility'),
                'ruleoutcome' => new external_value(PARAM_INT, 'Course competency rule outcome'),
                'modulecount' => new external_value(PARAM_INT, 'Number of linked activities that the course shows the user'),
                'hascompletion' => new external_value(PARAM_INT, 'Whether the course has completion criteria configured'),
                'canmanage' => new external_value(PARAM_INT, 'Whether the user can manage links in this course'),
                'courseurl' => new external_value(PARAM_URL, 'URL of the course page'),
                'completionurl' => new external_value(
                    PARAM_URL,
                    'URL of the course completion settings (only when the user may edit them)',
                    VALUE_OPTIONAL
                ),
            ])),
            'total' => new external_value(PARAM_INT, 'Total linked courses'),
            'canlink' => new external_value(PARAM_BOOL, 'Whether new course links are allowed (framework visible)'),
        ]);
    }
}
