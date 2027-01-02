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
 * Web service: put one competency of a learning plan template in another place of its order.
 *
 * It takes the two neighbours the caller saw, so that what somebody else changed meanwhile does not shift the place.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class place_template_competency extends external_api {
    /**
     * Define the parameters for the place_template_competency external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
            'competencyid' => new external_value(PARAM_INT, 'Competency id'),
            'afterid' => new external_value(
                PARAM_INT,
                'The competency it goes after, 0 for the start; null when that is not known',
                VALUE_DEFAULT,
                null,
                NULL_ALLOWED
            ),
            'beforeid' => new external_value(
                PARAM_INT,
                'The competency it goes before, asked for when the other is not there; null when that is not known',
                VALUE_DEFAULT,
                null,
                NULL_ALLOWED
            ),
            'expected' => new external_value(
                PARAM_SEQUENCE,
                'The whole order this is made over, as ids, for the undo of a move: over another nothing is written; empty for any',
                VALUE_DEFAULT,
                ''
            ),
        ]);
    }

    /**
     * Place a competency of the template.
     *
     * @param int $templateid Learning plan template id.
     * @param int $competencyid The competency.
     * @param int|null $afterid The one it goes after, 0 for the start, null when that is not known.
     * @param int|null $beforeid The one it goes before, null when that is not known.
     * @param string $expected The whole order this is made over, as ids; empty for any.
     * @return array Keys: status and order, as {@see template_order::place()} has them.
     * @throws \moodle_exception noguest for the guest; template_gone, alike for a template that is not there and one the caller may
     *     not be told of; locktimeout while somebody else changes the same template.
     * @throws \required_capability_exception When the caller reads the template and does not manage it.
     */
    public static function execute(
        int $templateid,
        int $competencyid,
        ?int $afterid = null,
        ?int $beforeid = null,
        string $expected = ''
    ): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'competencyid' => $competencyid,
            'afterid' => $afterid,
            'beforeid' => $beforeid,
            'expected' => $expected,
        ]);
        helper::require_no_guest();
        // The system's context, never the template's: a refusal of that one would be another answer.
        self::validate_context(\context_system::instance());
        api::require_enabled();
        $template = template_order::held($params['templateid']);
        return template_order::place(
            $template,
            $params['competencyid'],
            $params['afterid'],
            $params['beforeid'],
            $params['expected'] === '' ? [] : array_map('intval', explode(',', $params['expected']))
        );
    }

    /**
     * Define the return structure for the place_template_competency external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'status' => new external_value(
                PARAM_ALPHA,
                'placed; same, when it was there already; gone, when the template has it not; changed, when neither neighbour is '
                    . 'there or the order is not the expected one. With the last two nothing is written'
            ),
            'order' => new external_multiple_structure(
                new external_value(PARAM_INT, 'Competency id'),
                'The template\'s competencies, in their order, as they are now'
            ),
        ]);
    }
}
