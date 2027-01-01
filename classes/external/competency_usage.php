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
use local_dimensions\local\usage_access;
use moodle_url;

/**
 * Web service: read-only usage lists for one competency, with their numbers, backing the workspace's panel and its usage
 * window, and the number of activities on a competency's card in the Learning plans tab.
 *
 * One rule for each kind, held for the number and for the list alike. A course counts for whoever manages its
 * competencies and may still enter it as staff ({@see helper::manageable_course_constraint()}), an activity when its
 * course counts and shows it to the viewer, a template by core's own rights and the site's rule of unlisted
 * categories. Core's lists answer for every user who holds coursecompetencyview, which is every user, and are not
 * asked. No course or module context is validated: that would enrol the caller, or admit them as a guest.
 *
 * What was left out is never said, neither as a number nor by a word: {@see usage_access} describes the viewer alone.
 *
 * Courses are searched and ordered in the database, by their stored names, since paging needs it. On a multilingual
 * site a stored name holds every language, so a search can find a course by a word it does not show; and on PostgreSQL
 * without the unaccent extension the search of courses minds the accents, which that of activities and templates
 * never does.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class competency_usage extends external_api {
    /** @var int The most rows a page holds. */
    public const int MAX_LIMIT = 100;

    /** @var int The most rows of each kind in an answer asked without a page. */
    public const int MAX_WHOLE = 1000;

    /** @var int The most characters of the text to find that are read. */
    public const int MAX_QUERY = 100;

    /** @var int The most courses whose activities one request reads; the next request goes on from there. */
    public const int MAX_ACTIVITY_COURSES = 200;

    /** @var int MAX_WHOLE, which a test lowers. */
    protected static int $maxwhole = self::MAX_WHOLE;

    /** @var int MAX_ACTIVITY_COURSES, which a test lowers. */
    protected static int $maxactivitycourses = self::MAX_ACTIVITY_COURSES;

    /**
     * Define the parameters for the competency_usage external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'competencyid' => new external_value(PARAM_INT, 'Competency id'),
            'kind' => new external_value(
                PARAM_ALPHA,
                'The kind of use to list: courses, activities or templates; empty for the three',
                VALUE_DEFAULT,
                ''
            ),
            'query' => new external_value(
                PARAM_RAW_TRIMMED,
                'A text to find in the names; its first ' . self::MAX_QUERY . ' characters are read',
                VALUE_DEFAULT,
                ''
            ),
            'descending' => new external_value(
                PARAM_BOOL,
                'Order the names from last to first; for activities, within the courses this request reads',
                VALUE_DEFAULT,
                false
            ),
            'limitfrom' => new external_value(PARAM_INT, 'How many rows to skip', VALUE_DEFAULT, 0),
            'limitnum' => new external_value(
                PARAM_INT,
                'Page size, at most ' . self::MAX_LIMIT . '; zero for the first ' . self::MAX_WHOLE . ' rows of each kind',
                VALUE_DEFAULT,
                0
            ),
            'coursefrom' => new external_value(
                PARAM_INT,
                'Activities only: how many of the courses were read already (coursesread of the answer before)',
                VALUE_DEFAULT,
                0
            ),
        ]);
    }

    /**
     * List the courses, activities and learning plan templates using the competency that the caller may be told about.
     *
     * @param int $competencyid Competency id.
     * @param string $kind One of usage_access::KINDS, or '' for the three.
     * @param string $query A text to find.
     * @param bool $descending Whether the names go from last to first.
     * @param int $limitfrom How many rows to skip.
     * @param int $limitnum Page size; zero or less for as many rows as an answer holds.
     * @param int $coursefrom Activities only: how many of the courses were read already.
     * @return array Keys: courses, activities, templates (lists of display rows) and summary (by kind).
     * @throws \moodle_exception noguest for the guest.
     */
    public static function execute(
        int $competencyid,
        string $kind = '',
        string $query = '',
        bool $descending = false,
        int $limitfrom = 0,
        int $limitnum = 0,
        int $coursefrom = 0
    ): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'competencyid' => $competencyid,
            'kind' => $kind,
            'query' => $query,
            'descending' => $descending,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
            'coursefrom' => $coursefrom,
        ]);
        helper::require_no_guest();
        $competencyid = $params['competencyid'];
        $kind = $params['kind'];
        if ($kind !== '' && !in_array($kind, usage_access::KINDS, true)) {
            throw new \invalid_parameter_exception('Unknown kind of use');
        }
        $query = \core_text::substr($params['query'], 0, self::MAX_QUERY);
        $descending = $params['descending'];
        $limitfrom = max(0, $params['limitfrom']);
        $limitnum = $params['limitnum'] > 0 ? min($params['limitnum'], self::MAX_LIMIT) : static::$maxwhole;
        $coursefrom = max(0, $params['coursefrom']);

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

        $answer = ['courses' => [], 'activities' => [], 'templates' => [], 'summary' => []];
        foreach ($kind === '' ? usage_access::KINDS : [$kind] as $each) {
            $access = usage_access::of($each);
            // Nothing is read for somebody who is told nothing.
            [$answer[$each], $entry] = $access === usage_access::NONE
                ? [[], ['total' => 0, 'matching' => 0] + ($each === 'activities' ? ['coursesread' => 0, 'coursestotal' => 0] : [])]
                : match ($each) {
                    'courses' => self::courses($competencyid, $query, $descending, $limitfrom, $limitnum),
                    'activities' => self::activities($competencyid, $query, $descending, $limitfrom, $limitnum, $coursefrom),
                    'templates' => self::templates($competencyid, $query, $descending, $limitfrom, $limitnum),
                };
            $answer['summary'][$each] = ['access' => $access] + $entry;
        }
        return $answer;
    }

    /**
     * The courses using the competency that the current user manages.
     *
     * @param int $competencyid Competency id.
     * @param string $query A text to find.
     * @param bool $descending Whether the names go from last to first.
     * @param int $limitfrom How many rows to skip.
     * @param int $limitnum The most rows to return.
     * @return array [rows, summary entry without its access word].
     */
    private static function courses(
        int $competencyid,
        string $query,
        bool $descending,
        int $limitfrom,
        int $limitnum
    ): array {
        global $DB;

        $scope = helper::manageable_course_constraint('cc.courseid', 'mgc');
        if ($scope === null) {
            return [[], ['total' => 0, 'matching' => 0]];
        }
        $total = $matching = self::count_courses($competencyid, $scope);
        $search = '';
        $params = ['competencyid' => $competencyid] + $scope[1];
        if ($query !== '') {
            [$condition, $searchparams] = self::course_search($query);
            $search = "AND $condition";
            $params += $searchparams;
            $matching = (int) $DB->count_records_sql(
                "SELECT COUNT(1)
                   FROM {competency_coursecomp} cc
                   JOIN {course} c ON c.id = cc.courseid
                  WHERE cc.competencyid = :competencyid $scope[0] $search",
                $params
            );
        }

        $direction = $descending ? 'DESC' : 'ASC';
        $contextfields = \context_helper::get_preload_record_columns_sql('ctx');
        $records = $DB->get_records_sql(
            "SELECT c.id, c.fullname, c.shortname, $contextfields
               FROM {competency_coursecomp} cc
               JOIN {course} c ON c.id = cc.courseid
               JOIN {context} ctx ON ctx.instanceid = c.id AND ctx.contextlevel = :ctxlevel
              WHERE cc.competencyid = :competencyid $scope[0] $search
           ORDER BY c.fullname $direction, c.id $direction",
            $params + ['ctxlevel' => CONTEXT_COURSE],
            $limitfrom,
            $limitnum
        );
        $rows = [];
        foreach ($records as $course) {
            \context_helper::preload_from_record($course);
            $coursecontext = \core\context\course::instance($course->id);
            // Names go out in the plain spelling ({@see plaintext}): the usage modal prints them through double stashes.
            $rows[] = [
                'id' => (int) $course->id,
                'name' => plaintext::format($course->fullname, $coursecontext),
                'shortname' => plaintext::format($course->shortname, $coursecontext),
                'url' => (new moodle_url('/course/view.php', ['id' => $course->id]))->out(false),
            ];
        }
        return [$rows, ['total' => $total, 'matching' => $matching]];
    }

    /**
     * The activities using the competency that their courses show the current user, in the next courses after the cursor.
     *
     * Only modinfo tells whether an activity is shown, and it opens one course at a time, so a request reads a bounded
     * number of courses. What was read is counted in courses the viewer is already told about, whether or not one holds
     * an activity: counted in those that do, it would tell that an activity is hidden there. For the same reason the
     * courses the text does not find come after the others and are not dropped: an activity's own name is not in the
     * database's reach here, and one is found by it.
     *
     * An activity's link needs its course's link in core, so starting from the courses loses none.
     *
     * @param int $competencyid Competency id.
     * @param string $query A text to find.
     * @param bool $descending Whether the names go from last to first, within the courses read.
     * @param int $limitfrom How many rows to skip.
     * @param int $limitnum The most rows to return.
     * @param int $coursefrom How many of the courses were read already.
     * @return array [rows, summary entry without its access word].
     */
    private static function activities(
        int $competencyid,
        string $query,
        bool $descending,
        int $limitfrom,
        int $limitnum,
        int $coursefrom
    ): array {
        global $DB;

        $scope = helper::manageable_course_constraint('cc.courseid', 'mga');
        $coursestotal = $scope === null ? 0 : self::count_courses($competencyid, $scope);
        if ($coursefrom >= $coursestotal) {
            return [[], ['total' => 0, 'matching' => 0, 'coursesread' => $coursestotal, 'coursestotal' => $coursestotal]];
        }

        $params = ['competencyid' => $competencyid, 'ctxlevel' => CONTEXT_COURSE] + $scope[1];
        $foundfirst = '';
        if ($query !== '') {
            [$condition, $searchparams] = self::course_search($query);
            $foundfirst = "CASE WHEN $condition THEN 0 ELSE 1 END,";
            $params += $searchparams;
        }
        // Whole records: with its cacherev, modinfo does not read the course again.
        $contextfields = \context_helper::get_preload_record_columns_sql('ctx');
        $courses = $DB->get_records_sql(
            "SELECT c.*, $contextfields
               FROM {competency_coursecomp} cc
               JOIN {course} c ON c.id = cc.courseid
               JOIN {context} ctx ON ctx.instanceid = c.id AND ctx.contextlevel = :ctxlevel
              WHERE cc.competencyid = :competencyid $scope[0]
           ORDER BY $foundfirst c.fullname, c.id",
            $params,
            $coursefrom,
            static::$maxactivitycourses
        );
        // Fewer courses than asked for is the end of them, whatever a link removed meanwhile left of the number.
        $coursesread = count($courses) < static::$maxactivitycourses
            ? $coursestotal
            : min($coursestotal, $coursefrom + count($courses));

        // An activity being deleted, or of a type that is turned off, is shown to nobody: its course is not opened for it.
        $cmids = [];
        if ($courses) {
            [$insql, $inparams] = $DB->get_in_or_equal(array_keys($courses), SQL_PARAMS_NAMED, 'course');
            $links = $DB->get_records_sql_menu(
                "SELECT mc.cmid, cm.course
                   FROM {competency_modulecomp} mc
                   JOIN {course_modules} cm ON cm.id = mc.cmid
                   JOIN {modules} m ON m.id = cm.module
                  WHERE mc.competencyid = :competencyid
                    AND cm.deletioninprogress = 0
                    AND m.visible = 1
                    AND cm.course $insql",
                ['competencyid' => $competencyid] + $inparams
            );
            foreach ($links as $cmid => $courseid) {
                $cmids[(int) $courseid][] = (int) $cmid;
            }
        }

        // One course is finished before the next: core keeps few modinfo objects, and few contexts.
        $rows = [];
        $contexts = [];
        foreach (array_intersect_key($courses, $cmids) as $courseid => $course) {
            \context_helper::preload_from_record($course);
            $contexts[$courseid] = \core\context\course::instance($courseid);
            $modinfo = get_fast_modinfo($course);
            foreach ($cmids[$courseid] as $cmid) {
                $cm = $modinfo->cms[$cmid] ?? null;
                if (!$cm || !$cm->uservisible) {
                    continue;
                }
                $cmurl = $cm->url;
                $rows[] = [
                    'cmid' => $cmid,
                    'name' => plaintext::from_formatted($cm->get_formatted_name(['escape' => false])),
                    'courseid' => $courseid,
                    'url' => $cmurl ? $cmurl->out(false) : '',
                ];
            }
        }
        $total = count($rows);

        // Formatted once for a course, and only where the text is compared with it or a row shows it.
        $names = [];
        $coursenames = static function (int $courseid) use (&$names, $courses, $contexts): array {
            $course = $courses[$courseid];
            $coursecontext = $contexts[$courseid];
            return $names[$courseid] ??= [
                'coursename' => plaintext::format($course->fullname, $coursecontext),
                'courseshortname' => plaintext::format($course->shortname, $coursecontext),
            ];
        };
        $rows = self::finding($rows, $query, static fn(array $row): array => [
            $row['name'],
            ...array_values($coursenames($row['courseid'])),
        ]);
        $matching = count($rows);
        $rows = array_map(static fn(array $row): array => [
            'cmid' => $row['cmid'],
            'name' => $row['name'],
            'coursename' => $coursenames($row['courseid'])['coursename'],
            'courseshortname' => $coursenames($row['courseid'])['courseshortname'],
            'url' => $row['url'],
        ], array_slice(self::sorted($rows, 'cmid', $descending), $limitfrom, $limitnum));

        return [$rows, [
            'total' => $total,
            'matching' => $matching,
            'coursesread' => $coursesread,
            'coursestotal' => $coursestotal,
        ]];
    }

    /**
     * The learning plan templates bundling the competency that the current user may be told about.
     *
     * Not api::list_templates_using_competency(), which requires template read access in the system context and throws
     * otherwise, so a category-scoped manager would get no list at all; each template is checked in its own context.
     * helper::count_templates_by_competency() counts by the same rule: keep them in step.
     *
     * @param int $competencyid Competency id.
     * @param string $query A text to find.
     * @param bool $descending Whether the names go from last to first.
     * @param int $limitfrom How many rows to skip.
     * @param int $limitnum The most rows to return.
     * @return array [rows, summary entry without its access word].
     */
    private static function templates(
        int $competencyid,
        string $query,
        bool $descending,
        int $limitfrom,
        int $limitnum
    ): array {
        $rows = [];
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
            $rows[] = [
                'id' => (int) $template->get('id'),
                'name' => plaintext::format($template->get('shortname'), $template->get_context()),
                'visible' => (bool) $template->get('visible'),
            ];
        }
        $total = count($rows);
        $rows = self::finding($rows, $query, static fn(array $row): array => [$row['name']]);
        return [
            array_slice(self::sorted($rows, 'id', $descending), $limitfrom, $limitnum),
            ['total' => $total, 'matching' => count($rows)],
        ];
    }

    /**
     * How many of the courses using the competency the current user manages, whatever a query finds.
     *
     * @param int $competencyid Competency id.
     * @param array $scope What helper::manageable_course_constraint() gave for cc.courseid.
     * @return int
     */
    private static function count_courses(int $competencyid, array $scope): int {
        global $DB;
        return (int) $DB->count_records_sql(
            "SELECT COUNT(1)
               FROM {competency_coursecomp} cc
               JOIN {course} c ON c.id = cc.courseid
              WHERE cc.competencyid = :competencyid $scope[0]",
            ['competencyid' => $competencyid] + $scope[1]
        );
    }

    /**
     * The condition on a course, under the alias c, for its full or short name to hold a text.
     *
     * @param string $query The text, not empty.
     * @return array [SQL condition in parentheses, params].
     */
    private static function course_search(string $query): array {
        global $DB;
        $like = '%' . $DB->sql_like_escape($query) . '%';
        return [
            '(' . helper::sql_like_ai('c.fullname', ':q1') . ' OR ' . helper::sql_like_ai('c.shortname', ':q2') . ')',
            ['q1' => $like, 'q2' => $like],
        ];
    }

    /**
     * Keep the rows with a name that holds a text, whatever the case and the accents of either.
     *
     * @param array $rows The rows.
     * @param string $query The text; empty keeps every row.
     * @param callable $names The names of a row that are searched; not called without a text.
     * @return array The rows kept, reindexed.
     */
    private static function finding(array $rows, string $query, callable $names): array {
        if ($query === '') {
            return $rows;
        }
        $fold = static fn(string $text): string => \core_text::strtolower(\core_text::specialtoascii($text));
        // A text with nothing to write in ASCII (an emoji) is compared as it is, or it would be found everywhere.
        if (trim($fold($query), '? ') === '' && trim($query, '? ') !== '') {
            $fold = \core_text::strtolower(...);
        }
        $needle = $fold($query);
        return array_values(array_filter($rows, static function (array $row) use ($fold, $names, $needle): bool {
            foreach ($names($row) as $name) {
                if (str_contains($fold($name), $needle)) {
                    return true;
                }
            }
            return false;
        }));
    }

    /**
     * Order rows by name as the reader's language does, equal names by id, so that pages neither repeat nor lose one.
     *
     * @param array $rows The rows, each with a name.
     * @param string $idkey The key of a row's id.
     * @param bool $descending Whether the names, and the ids of equal ones, go from last to first.
     * @return array The rows, reindexed.
     */
    private static function sorted(array $rows, string $idkey, bool $descending): array {
        // Core's sort says nothing of what it finds equal, so it only ranks the names.
        $names = array_unique(array_column($rows, 'name'));
        sort($names, SORT_STRING);
        \core_collator::asort($names);
        $rank = array_flip(array_values($names));
        usort($rows, static fn(array $a, array $b): int =>
            [$rank[$a['name']], $a[$idkey]] <=> [$rank[$b['name']], $b[$idkey]]);
        return $descending ? array_reverse($rows) : $rows;
    }

    /**
     * Define the return structure for the competency_usage external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        $entry = [
            'access' => new external_value(
                PARAM_ALPHA,
                'What the caller may be told of this kind, on any competency: none, some or all'
            ),
            'total' => new external_value(PARAM_INT, 'Rows the caller may see; for activities, in the courses this request read'),
            'matching' => new external_value(PARAM_INT, 'Those of them the query finds'),
        ];
        $summary = static fn(string $kind, array $further = []): external_single_structure =>
            new external_single_structure($entry + $further, "The $kind, when they were asked for", VALUE_OPTIONAL);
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
            'summary' => new external_single_structure([
                'courses' => $summary('courses'),
                'activities' => $summary('activities', [
                    'coursesread' => new external_value(
                        PARAM_INT,
                        'How many of the courses were read so far: the next coursefrom while below coursestotal'
                    ),
                    'coursestotal' => new external_value(PARAM_INT, 'The courses the caller is told about'),
                ]),
                'templates' => $summary('templates'),
            ]),
        ]);
    }
}
