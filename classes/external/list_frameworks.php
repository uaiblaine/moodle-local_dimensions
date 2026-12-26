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

namespace local_dimensions\external;

use core_competency\api;
use core_competency\competency_framework;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\framework_list;
use local_dimensions\local\unlisted_categories;

/**
 * Web service: the structures the hub's picker lists in one context, a page at a time.
 *
 * Which ones, and what it tells of the hidden ones, is {@see framework_list}'s rule, the one the page opens a structure
 * by. Core's own list of frameworks counts the competencies of each in a statement of its own, tells readers of the
 * hidden ones, and knows nothing of the categories local_unlistedcourses withholds.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class list_frameworks extends external_api {
    /** @var int The page size. */
    const int PAGE_SIZE = 50;

    /** @var int Hard cap on the page size. */
    const int MAX_LIMIT = 100;

    /**
     * Define the parameters for the list_frameworks external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'contextid' => new external_value(PARAM_INT, 'The context listed: the system, or a course category'),
            'children' => new external_value(
                PARAM_BOOL,
                'Whether to list the categories below a course category too; the system never lists them',
                VALUE_DEFAULT,
                false
            ),
            'query' => new external_value(PARAM_RAW_TRIMMED, 'A part of the name or of the ID number', VALUE_DEFAULT, ''),
            'showhidden' => new external_value(
                PARAM_BOOL,
                'Whether to list the hidden frameworks too, those the caller manages',
                VALUE_DEFAULT,
                false
            ),
            'currentid' => new external_value(
                PARAM_INT,
                'The framework that is open: listed whatever it is, and first when nothing is searched for',
                VALUE_DEFAULT,
                0
            ),
            'limitfrom' => new external_value(PARAM_INT, 'Offset for pagination', VALUE_DEFAULT, 0),
            'limitnum' => new external_value(PARAM_INT, 'Page size', VALUE_DEFAULT, self::PAGE_SIZE),
        ]);
    }

    /**
     * List or search the frameworks of a context the caller reads competencies in.
     *
     * @param int $contextid The context.
     * @param bool $children Whether to list what is below a course category.
     * @param string $query The text searched for.
     * @param bool $showhidden Whether to list the hidden ones the caller manages.
     * @param int $currentid The framework that is open.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size.
     * @return array Keys: items, total, hidden, hiddenmatching ({@see framework_list::page()}).
     * @throws \moodle_exception invalidcontext, alike for a context that is not there, one no framework lives in and a
     *     category withheld from the caller; noguest for the guest.
     * @throws \required_capability_exception When the caller may read no competency there.
     */
    public static function execute(
        int $contextid,
        bool $children = false,
        string $query = '',
        bool $showhidden = false,
        int $currentid = 0,
        int $limitfrom = 0,
        int $limitnum = self::PAGE_SIZE
    ): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'contextid' => $contextid,
            'children' => $children,
            'query' => $query,
            'showhidden' => $showhidden,
            'currentid' => $currentid,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
        ]);

        $context = helper::central_entry_context($params['contextid']) ?? throw new \moodle_exception('invalidcontext');
        self::validate_context($context);
        if (isguestuser()) {
            throw new \moodle_exception('noguest');
        }
        api::require_enabled();
        if (
            (int) $context->contextlevel === CONTEXT_COURSECAT
            && !unlisted_categories::is_discoverable((int) $context->instanceid)
        ) {
            throw new \moodle_exception('invalidcontext');
        }
        if (!competency_framework::can_read_context($context)) {
            throw new \required_capability_exception($context, 'moodle/competency:competencyview', 'nopermissions', '');
        }

        return (new framework_list($context, $params['children']))->page(
            $params['query'],
            $params['showhidden'],
            max(0, $params['currentid']),
            max(0, $params['limitfrom']),
            $params['limitnum'] > 0 ? min($params['limitnum'], self::MAX_LIMIT) : self::PAGE_SIZE
        );
    }

    /**
     * Define the return structure for the list_frameworks external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'items' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Framework id'),
                'shortname' => new external_value(PARAM_TEXT, 'Framework name'),
                'idnumber' => new external_value(PARAM_RAW, 'Framework ID number'),
                'competencycount' => new external_value(PARAM_INT, 'Number of competencies it holds'),
                'visible' => new external_value(PARAM_BOOL, 'Whether it is visible'),
                'canmanage' => new external_value(PARAM_BOOL, 'Whether the caller manages it, in the context it lives in'),
            ])),
            'total' => new external_value(PARAM_INT, 'Number of frameworks that match, on every page'),
            'hidden' => new external_value(
                PARAM_INT,
                'Number of hidden frameworks the caller manages here, whatever is searched for'
            ),
            'hiddenmatching' => new external_value(PARAM_INT, 'Number of those that match, listed or not'),
        ]);
    }
}
