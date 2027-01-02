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
use core_competency\template;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\template_list;

/**
 * Web service: the learning plan templates of the whole site or of one context, a page at a time.
 *
 * Which ones, and what is told of the hidden ones, is {@see template_list}'s rule. The site holds many contexts the caller reads
 * nothing in: over the whole of it nobody is refused, and whoever reads no template anywhere is answered with none.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class list_templates extends external_api {
    /** @var int The page size. */
    const int PAGE_SIZE = 100;

    /** @var int Hard cap on the page size. */
    const int MAX_LIMIT = 200;

    /**
     * Define the parameters for the list_templates external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'contextid' => new external_value(
                PARAM_INT,
                'The context listed: the system, or a course category; 0 for the whole site',
                VALUE_DEFAULT,
                0
            ),
            'children' => new external_value(PARAM_BOOL, 'Whether to list what is below the context too', VALUE_DEFAULT, false),
            'query' => new external_value(PARAM_RAW_TRIMMED, 'A part of the name or of the ID number', VALUE_DEFAULT, ''),
            'competencyids' => new external_value(
                PARAM_SEQUENCE,
                'Only the templates that hold all of these competencies; the first ' . template_list::FILTERS_MAX . ' are read',
                VALUE_DEFAULT,
                ''
            ),
            'showhidden' => new external_value(
                PARAM_BOOL,
                'Whether to list the hidden templates too, those the caller manages',
                VALUE_DEFAULT,
                false
            ),
            'sort' => new external_value(
                PARAM_ALPHA,
                'name: by context, then by name; due: by due date over all the contexts',
                VALUE_DEFAULT,
                'name'
            ),
            'currentid' => new external_value(PARAM_INT, 'The template that is open, listed though hidden', VALUE_DEFAULT, 0),
            'limitfrom' => new external_value(PARAM_INT, 'Offset for pagination', VALUE_DEFAULT, 0),
            'limitnum' => new external_value(PARAM_INT, 'Page size', VALUE_DEFAULT, self::PAGE_SIZE),
        ]);
    }

    /**
     * List or search the templates the caller reads.
     *
     * @param int $contextid The context, 0 for the whole site.
     * @param bool $children Whether to list what is below it.
     * @param string $query The text searched for.
     * @param string $competencyids The competencies a template has to hold, separated by commas.
     * @param bool $showhidden Whether to list the hidden ones the caller manages.
     * @param string $sort One of {@see template_list::SORTS}.
     * @param int $currentid The template that is open.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size.
     * @return array What {@see template_list::page()} answers, and cancreate (bool).
     * @throws \moodle_exception invalidcontext, alike for a context that is not there, one that is neither the system nor a course
     *     category, and a category withheld from the caller; noguest for the guest.
     * @throws \required_capability_exception When the caller may read no template in the context.
     * @throws \invalid_parameter_exception For an order that is none.
     */
    public static function execute(
        int $contextid = 0,
        bool $children = false,
        string $query = '',
        string $competencyids = '',
        bool $showhidden = false,
        string $sort = 'name',
        int $currentid = 0,
        int $limitfrom = 0,
        int $limitnum = self::PAGE_SIZE
    ): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'contextid' => $contextid,
            'children' => $children,
            'query' => $query,
            'competencyids' => $competencyids,
            'showhidden' => $showhidden,
            'sort' => $sort,
            'currentid' => $currentid,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
        ]);
        helper::require_no_guest();
        if (!in_array($params['sort'], template_list::SORTS, true)) {
            throw new \invalid_parameter_exception('Unknown order');
        }

        $place = $params['contextid'] === 0
            ? null
            : helper::central_entry_context($params['contextid']) ?? throw new \moodle_exception('invalidcontext');
        self::validate_context($place ?? \context_system::instance());
        api::require_enabled();
        if ($place) {
            template_list::require_place($place);
            $list = template_list::within($place, $params['children']);
            $cancreate = template::can_manage_context($place);
        } else {
            $list = template_list::whole();
            // Asked of the roles and not of the list: a category with no template yet is where the first one is made.
            $cancreate = helper::holds_anywhere('moodle/competency:templatemanage');
        }

        return $list->page(
            $params['query'],
            explode(',', $params['competencyids']),
            $params['showhidden'],
            $params['sort'],
            max(0, $params['currentid']),
            max(0, $params['limitfrom']),
            $params['limitnum'] > 0 ? min($params['limitnum'], self::MAX_LIMIT) : self::PAGE_SIZE
        ) + ['cancreate' => $cancreate];
    }

    /**
     * Define the return structure for the list_templates external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'items' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Template id'),
                'shortname' => new external_value(PARAM_TEXT, 'Template name'),
                'idnumber' => new external_value(PARAM_RAW, 'Template ID number, which its custom field holds'),
                'contextid' => new external_value(PARAM_INT, 'The context it lives in'),
                'visible' => new external_value(PARAM_BOOL, 'Whether it is visible'),
                'canmanage' => new external_value(PARAM_BOOL, 'Whether the caller manages it, in the context it lives in'),
                'competencycount' => new external_value(PARAM_INT, 'Number of competencies it holds'),
                'activeplans' => new external_value(PARAM_INT, 'Number of active plans made from it'),
                'duedate' => new external_value(PARAM_INT, 'Due date, 0 for none'),
                'duedatetext' => new external_value(PARAM_TEXT, 'Due date in the caller\'s language and time zone, empty for none'),
                'past' => new external_value(PARAM_BOOL, 'Whether the due date is past, by the server\'s clock'),
                'bgcolor' => new external_value(PARAM_TEXT, 'Its colour, as #rrggbb or #rgb, empty for none'),
            ])),
            'groups' => new external_multiple_structure(new external_single_structure([
                'contextid' => new external_value(PARAM_INT, 'Context id'),
                'kind' => new external_value(PARAM_ALPHA, 'system or coursecat'),
                'categoryid' => new external_value(PARAM_INT, 'Course category id, 0 for the system'),
                'name' => new external_value(PARAM_TEXT, 'The category\'s own name, empty for the system'),
                'path' => new external_value(PARAM_TEXT, 'The category\'s nested name, empty for the system'),
                'count' => new external_value(PARAM_INT, 'Number of its templates that match, on every page'),
            ]), 'The contexts of the templates of this page, in the order of the site\'s tree'),
            'filters' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Competency id'),
                'shortname' => new external_value(PARAM_TEXT, 'Competency name'),
            ]), 'The competencies the list is filtered by: those asked for that the caller may read'),
            'total' => new external_value(PARAM_INT, 'Number of templates that match, on every page'),
            'hidden' => new external_value(PARAM_INT, 'Number of hidden templates the caller manages here, whatever is asked for'),
            'hiddenmatching' => new external_value(PARAM_INT, 'Number of those that match, listed or not'),
            'cancreate' => new external_value(PARAM_BOOL, 'Whether the caller may make a template here'),
        ]);
    }
}
