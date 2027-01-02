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
 * List the structures a learning plan template is offered competencies from.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\template_order;
use local_dimensions\local\template_structures;

/**
 * Web service: the structures of the window that adds competencies to a template, for who manages it.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class list_template_structures extends external_api {
    /**
     * Define the parameters for the list_template_structures external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
        ]);
    }

    /**
     * List the structures competencies may be added from: visible, of the template's context or one above it, and ones the caller
     * reads and may be told of.
     *
     * @param int $templateid Learning plan template id.
     * @return array Key items, as {@see template_structures::items()} has them.
     * @throws \moodle_exception noguest for the guest; template_gone, alike for a template that is not there and one the caller may
     *     not be told of.
     * @throws \required_capability_exception When the caller reads the template and does not manage it.
     */
    public static function execute(int $templateid): array {
        $params = self::validate_parameters(self::execute_parameters(), ['templateid' => $templateid]);
        helper::require_no_guest();
        // The system's context, never the template's: a refusal of that one would be another answer.
        self::validate_context(\context_system::instance());
        api::require_enabled();
        $template = template_order::held($params['templateid']);
        return ['items' => template_structures::items($template)];
    }

    /**
     * Define the return structure for the list_template_structures external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'items' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Framework id'),
                'name' => new external_value(PARAM_TEXT, 'Framework name'),
                'place' => new external_value(PARAM_TEXT, 'The name of the course category it lives in, empty for the site'),
                'count' => new external_value(PARAM_INT, 'Number of competencies it has'),
            ]), 'In the order of their names'),
        ]);
    }
}
