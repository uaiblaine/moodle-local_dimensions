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
 * Search the people who can be given a role over a learning plan template's cohorts (assign-role picker).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core\context\system as context_system;
use core_competency\template;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\user_search;

/**
 * Web service: paginated search of the accounts {@see add_cohort_role} accepts as the holder of a role.
 *
 * Having a plan of the template says nothing of who may hold a role over its cohorts, so nobody is left out for it, which
 * {@see search_assignable_users} does. The gates are those of add_cohort_role: whoever may not assign is told no names.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class search_cohort_role_users extends external_api {
    /**
     * Define the input parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
            'query' => new external_value(PARAM_RAW_TRIMMED, 'Search text', VALUE_DEFAULT, ''),
            'limitfrom' => new external_value(PARAM_INT, 'Offset for pagination', VALUE_DEFAULT, 0),
            'limitnum' => new external_value(PARAM_INT, 'Page size', VALUE_DEFAULT, 25),
        ]);
    }

    /**
     * Search the active users, whether or not they have a plan created from the template.
     *
     * @param int $templateid The template id.
     * @param string $query Search text.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size.
     * @return array Keys: items (list of {id, fullname, identity}), total (int, one above the last row of the
     *     page when more users match, not how many do).
     * @throws \moodle_exception noguest for the guest; invalidtemplate when there is no such template.
     */
    public static function execute(int $templateid, string $query = '', int $limitfrom = 0, int $limitnum = 25): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'query' => $query,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
        ]);
        helper::require_no_guest();

        $system = context_system::instance();
        self::validate_context($system);
        \core_competency\api::require_enabled();
        require_capability('moodle/role:manage', $system);

        $template = template::get_record(['id' => $params['templateid']]);
        if (!$template) {
            throw new \moodle_exception('invalidtemplate', 'local_dimensions');
        }
        require_capability('moodle/competency:templateview', $template->get_context());

        // The people are the site's, and so is the context their identity fields are asked in.
        return user_search::page($system, $params['query'], $params['limitfrom'], $params['limitnum']);
    }

    /**
     * Define the return structure.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return user_search::returns();
    }
}
