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
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\template_list;

/**
 * Web service: hide a learning plan template or show it.
 *
 * Nothing else of it is taken from the request, so no plan made from it changes.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class set_template_visibility extends external_api {
    /**
     * Define the parameters for the set_template_visibility external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
            'visible' => new external_value(PARAM_BOOL, 'Whether it is to be visible'),
        ]);
    }

    /**
     * Set the template's visibility.
     *
     * A template {@see get_template} does not find over the whole site is gone here too, by the same rule and in one answer, or the
     * code of a refusal would tell which ids exist. Who manages a template is always told of its category, hidden or not, so no
     * place is asked for.
     *
     * @param int $templateid Learning plan template id.
     * @param bool $visible Whether it is to be visible.
     * @return array Keys: success (bool) and visible (bool, what was asked for).
     * @throws \moodle_exception template_gone, alike for a template that is not there and one the caller may not be told of;
     *     noguest for the guest.
     * @throws \required_capability_exception When the caller reads the template and does not manage it.
     */
    public static function execute(int $templateid, bool $visible): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'visible' => $visible,
        ]);
        helper::require_no_guest();
        // The system's context, never the template's: a refusal of that one would be another answer.
        self::validate_context(\context_system::instance());
        api::require_enabled();
        $template = template::get_record(['id' => $params['templateid']]);
        if (!$template || !template_list::whole()->holds($template)) {
            throw new \moodle_exception('template_gone', 'local_dimensions');
        }

        // A partial record: core reads the stored template first, asks for templatemanage in its context and keeps the rest.
        $success = api::update_template((object) ['id' => (int) $template->get('id'), 'visible' => (int) $params['visible']]);
        return ['success' => (bool) $success, 'visible' => $params['visible']];
    }

    /**
     * Define the return structure for the set_template_visibility external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'success' => new external_value(PARAM_BOOL, 'Whether the visibility was saved'),
            'visible' => new external_value(PARAM_BOOL, 'The visibility asked for'),
        ]);
    }
}
