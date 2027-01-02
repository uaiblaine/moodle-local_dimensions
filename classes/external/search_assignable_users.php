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
 * Search users who can still be assigned to a learning plan template (assign-user picker).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\template;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\local\user_search;

/**
 * Web service: paginated search of users without a plan for the template.
 *
 * Core refuses a second plan from the same template for a user (whether it was created
 * individually or by cohort sync), so users who already have one are excluded here and the
 * picker never suggests someone who cannot actually be added.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class search_assignable_users extends external_api {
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
     * Search active users without a plan created from the template.
     *
     * Matches the query against the user's full name and against the identity fields the caller
     * may see, which are then returned in identity for the suggestion label.
     *
     * @param int $templateid The template id.
     * @param string $query Search text.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size.
     * @return array Keys: items (list of {id, fullname, identity}), total (int, one above the last row of the
     *     page when more users match, not how many do).
     */
    public static function execute(int $templateid, string $query = '', int $limitfrom = 0, int $limitnum = 25): array {
        global $USER;

        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'query' => $query,
            'limitfrom' => $limitfrom,
            'limitnum' => $limitnum,
        ]);

        $template = template::get_record(['id' => $params['templateid']]);
        if (!$template) {
            return ['items' => [], 'total' => 0];
        }
        $context = $template->get_context();
        self::validate_context($context);
        api::require_enabled();
        require_capability('moodle/competency:templatemanage', $context);

        // Everyone who already has a plan created from this template is left out.
        $condition = 'NOT EXISTS (
                        SELECT 1 FROM {competency_plan} p WHERE p.templateid = :templateid AND p.userid = u.id)';

        // Only users the caller may create a plan for (planmanage in the user's context), as core's
        // tool_lp user search filters: templatemanage alone would expose the whole site directory,
        // identity fields included, to a manager scoped to one course category.
        [$capsql, $capparams] = api::filter_users_with_capability_on_user_context_sql(
            'moodle/competency:planmanage',
            $USER->id,
            SQL_PARAMS_NAMED,
            'pm'
        );

        return user_search::page(
            $context,
            $params['query'],
            $params['limitfrom'],
            $params['limitnum'],
            "$condition AND u.id $capsql",
            ['templateid' => (int) $template->get('id')] + $capparams
        );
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
