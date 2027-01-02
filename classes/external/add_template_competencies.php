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
 * Web service: add competencies to a learning plan template.
 *
 * One that may not be added does not stop the others; each has its own answer.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class add_template_competencies extends external_api {
    /**
     * Define the parameters for the add_template_competencies external function.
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
            'afterid' => new external_value(
                PARAM_INT,
                'The competency they go after, 0 for the start; null when that is not known',
                VALUE_DEFAULT,
                null,
                NULL_ALLOWED
            ),
            'beforeid' => new external_value(
                PARAM_INT,
                'The competency they go before, asked for when the other is not there; null when that is not known',
                VALUE_DEFAULT,
                null,
                NULL_ALLOWED
            ),
        ]);
    }

    /**
     * Add competencies to the template, at the end or between two of its own.
     *
     * @param int $templateid Learning plan template id.
     * @param int[] $competencyids The competencies.
     * @param int|null $afterid The one they go after, 0 for the start, null when that is not known.
     * @param int|null $beforeid The one they go before, null when that is not known.
     * @return array Keys: results and order, as {@see template_order::add()} has them.
     * @throws \invalid_parameter_exception For no competency, or more than {@see template_order::MOST}.
     * @throws \moodle_exception noguest for the guest; template_gone, alike for a template that is not there and one the caller may
     *     not be told of; locktimeout while somebody else changes the same template.
     * @throws \required_capability_exception When the caller reads the template and does not manage it.
     */
    public static function execute(int $templateid, array $competencyids, ?int $afterid = null, ?int $beforeid = null): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'competencyids' => $competencyids,
            'afterid' => $afterid,
            'beforeid' => $beforeid,
        ]);
        helper::require_no_guest();
        // The system's context, never the template's: a refusal of that one would be another answer.
        self::validate_context(\context_system::instance());
        api::require_enabled();
        $template = template_order::held($params['templateid']);
        return template_order::add($template, $params['competencyids'], $params['afterid'], $params['beforeid']);
    }

    /**
     * Define the return structure for the add_template_competencies external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'results' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Competency id'),
                'status' => new external_value(
                    PARAM_ALPHA,
                    'added; already, when the template has it; hidden, when its framework is; gone, when it is not there or the '
                        . 'caller may not read its framework'
                ),
            ]), 'In the order asked for, each once'),
            'order' => new external_multiple_structure(
                new external_value(PARAM_INT, 'Competency id'),
                'The template\'s competencies, in their order, as they are now'
            ),
        ]);
    }
}
