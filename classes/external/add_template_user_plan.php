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
 * Assign a learning plan template to an individual user (idempotent).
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
use local_dimensions\task\sync_template_cohort as sync_task;

/**
 * Web service: create a plan from the template for one user, unless one already exists.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class add_template_user_plan extends external_api {
    /** @var int Seconds the request waits for a cohort sync of the same template. */
    private const LOCK_TIMEOUT = 10;

    /**
     * Parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
            'userid' => new external_value(PARAM_INT, 'User id'),
        ]);
    }

    /**
     * Create the plan unless the user already has a linked plan for this template.
     *
     * @param int $templateid Template id.
     * @param int $userid User id.
     * @return array Keys: success (bool), created (bool).
     * @throws \moodle_exception 'central_plans_busy' while a cohort sync of the template is still creating plans.
     */
    public static function execute(int $templateid, int $userid): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'userid' => $userid,
        ]);
        $template = template::get_record(['id' => $params['templateid']]);
        if (!$template) {
            return ['success' => false, 'created' => false];
        }
        $context = $template->get_context();
        self::validate_context($context);
        api::require_enabled();
        require_capability('moodle/competency:templatemanage', $context);

        // A cohort sync of the template may be about to create this person's plan too.
        $lock = sync_task::lock_plans((int) $template->get('id'), self::LOCK_TIMEOUT);
        try {
            // Core answers "already has one" (false) only after checking planmanage over that user, so
            // asking it first never tells a template manager who holds a plan.
            $plan = api::create_plan_from_template($template->get('id'), $params['userid']);
        } finally {
            $lock->release();
        }
        return ['success' => true, 'created' => $plan !== false];
    }

    /**
     * Returns.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'success' => new external_value(PARAM_BOOL, 'Whether the request succeeded'),
            'created' => new external_value(PARAM_BOOL, 'Whether a new plan was created'),
        ]);
    }
}
