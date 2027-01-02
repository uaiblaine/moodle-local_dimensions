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
use local_dimensions\local\template_order;

/**
 * Web service: take competencies out of a learning plan template.
 *
 * It answers where each was, which is what the service that adds takes to put it back.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class remove_template_competencies extends external_api {
    /**
     * Define the parameters for the remove_template_competencies external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
            'competencyids' => new external_multiple_structure(
                new external_value(PARAM_INT, 'Competency id'),
                'The competencies, 1 to ' . template_order::MOST
            ),
        ]);
    }

    /**
     * Remove competencies from the template.
     *
     * @param int $templateid Learning plan template id.
     * @param int[] $competencyids The competencies.
     * @return array Keys: removed and order, as {@see template_order::remove()} has them.
     * @throws \invalid_parameter_exception For no competency, or more than {@see template_order::MOST}.
     * @throws \moodle_exception noguest for the guest; template_gone, alike for a template that is not there and one the caller may
     *     not be told of; locktimeout while somebody else changes the same template.
     * @throws \required_capability_exception When the caller reads the template and does not manage it.
     */
    public static function execute(int $templateid, array $competencyids): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'competencyids' => $competencyids,
        ]);
        helper::require_no_guest();
        // The system's context, never the template's: a refusal of that one would be another answer.
        self::validate_context(\context_system::instance());
        api::require_enabled();
        $template = template_order::held($params['templateid']);
        return template_order::remove($template, $params['competencyids']);
    }

    /**
     * Define the return structure for the remove_template_competencies external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'removed' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Competency id'),
                'afterid' => new external_value(PARAM_INT, 'The one it came after, 0 when it was the first'),
                'beforeid' => new external_value(
                    PARAM_INT,
                    'The one it came before, null when it was the last',
                    VALUE_REQUIRED,
                    null,
                    NULL_ALLOWED
                ),
            ]), 'Those that were there, in the template\'s order, each between its neighbours of before the removal'),
            'order' => new external_multiple_structure(
                new external_value(PARAM_INT, 'Competency id'),
                'The template\'s competencies, in their order, as they are now'
            ),
        ]);
    }
}
