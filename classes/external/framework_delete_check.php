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
 * Web service: tell whether core would delete a competency structure.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\competency;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;

/**
 * Web service: the question the hub asks when Delete is pressed on a structure, before its confirmation.
 *
 * Core's api::delete_framework() answers false when a competency of the structure is in use. The answer is asked for
 * one structure on the press: working it out for each row of a list costs statements for every one, and is old by the
 * time somebody presses. The number of competencies the confirmation names is answered with it, for the same reason.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class framework_delete_check extends external_api {
    /**
     * Define the parameters for the framework_delete_check external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'frameworkid' => new external_value(PARAM_INT, 'Competency framework id'),
        ]);
    }

    /**
     * Check whether the structure and all its competencies can be deleted, as api::delete_framework() decides it.
     *
     * @param int $frameworkid Competency framework id.
     * @return array Keys: candelete (bool), competencycount (int, those of every level).
     * @throws \moodle_exception framework_gone when somebody deleted the framework.
     * @throws \required_capability_exception When the caller cannot manage the framework's competencies.
     */
    public static function execute(int $frameworkid): array {
        $params = self::validate_parameters(self::execute_parameters(), ['frameworkid' => $frameworkid]);
        api::require_enabled();

        $framework = helper::require_framework($params['frameworkid']);
        $context = $framework->get_context();
        self::validate_context($context);
        require_capability('moodle/competency:competencymanage', $context);

        $ids = competency::get_ids_by_frameworkid((int) $framework->get('id'));
        return ['candelete' => competency::can_all_be_deleted($ids), 'competencycount' => count($ids)];
    }

    /**
     * Define the return structure for the framework_delete_check external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'candelete' => new external_value(PARAM_BOOL, 'Whether core would delete the structure and its competencies'),
            'competencycount' => new external_value(PARAM_INT, 'How many competencies the structure has now, at every level'),
        ]);
    }
}
