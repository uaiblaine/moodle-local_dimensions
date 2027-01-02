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
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\template_list;

/**
 * Web service: what a text finds in the Learning plans tab, the first templates and the first competencies of the templates listed.
 *
 * Both by {@see template_list}'s rule, in the same place as the list, so that what is found is what can be listed.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class search_templates extends external_api {
    /** @var int The most hits of each kind. */
    const int HITS = 5;

    /**
     * Define the parameters for the search_templates external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'contextid' => new external_value(
                PARAM_INT,
                'The context searched: the system, or a course category; 0 for the whole site',
                VALUE_DEFAULT,
                0
            ),
            'children' => new external_value(PARAM_BOOL, 'Whether to search what is below the context too', VALUE_DEFAULT, false),
            'query' => new external_value(
                PARAM_RAW_TRIMMED,
                'A part of a name or of an ID number, ' . template_list::QUERY_LEAST . ' characters at the least',
                VALUE_DEFAULT,
                ''
            ),
            'showhidden' => new external_value(
                PARAM_BOOL,
                'Whether the hidden templates the caller manages count too',
                VALUE_DEFAULT,
                false
            ),
        ]);
    }

    /**
     * Find templates, and competencies of templates, that the caller reads.
     *
     * @param int $contextid The context, 0 for the whole site.
     * @param bool $children Whether to search what is below it.
     * @param string $query The text searched for.
     * @param bool $showhidden Whether the hidden templates the caller manages count.
     * @return array What {@see template_list::search()} answers.
     * @throws \moodle_exception invalidcontext, alike for a context that is not there, one that is neither the system nor a course
     *     category, and a category withheld from the caller; noguest for the guest.
     * @throws \required_capability_exception When the caller may read no template in the context.
     */
    public static function execute(
        int $contextid = 0,
        bool $children = false,
        string $query = '',
        bool $showhidden = false
    ): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'contextid' => $contextid,
            'children' => $children,
            'query' => $query,
            'showhidden' => $showhidden,
        ]);
        helper::require_no_guest();

        $place = $params['contextid'] === 0
            ? null
            : helper::central_entry_context($params['contextid']) ?? throw new \moodle_exception('invalidcontext');
        self::validate_context($place ?? \context_system::instance());
        api::require_enabled();
        if ($place) {
            template_list::require_place($place);
        }
        $list = $place ? template_list::within($place, $params['children']) : template_list::whole();
        return $list->search($params['query'], $params['showhidden'], self::HITS);
    }

    /**
     * Define the return structure for the search_templates external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'templates' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Template id'),
                'shortname' => new external_value(PARAM_TEXT, 'Template name'),
                'idnumber' => new external_value(PARAM_RAW, 'Template ID number, which its custom field holds'),
                'visible' => new external_value(PARAM_BOOL, 'Whether it is visible'),
                'bgcolor' => new external_value(PARAM_TEXT, 'Its colour, as #rrggbb or #rgb, empty for none'),
            ])),
            'moretemplates' => new external_value(PARAM_INT, 'Number of other templates that match'),
            'competencies' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Competency id'),
                'shortname' => new external_value(PARAM_TEXT, 'Competency name'),
                'idnumber' => new external_value(PARAM_RAW, 'Competency ID number'),
                'bgcolor' => new external_value(PARAM_TEXT, 'Its colour, as #rrggbb or #rgb, empty for none'),
                'templatecount' => new external_value(PARAM_INT, 'Number of the templates listed that hold it'),
            ])),
            'morecompetencies' => new external_value(PARAM_INT, 'Number of other competencies that match'),
            'hiddenmatching' => new external_value(PARAM_INT, 'Number of hidden templates the caller manages that match'),
        ]);
    }
}
