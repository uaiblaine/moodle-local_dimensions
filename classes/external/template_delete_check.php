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
 * Web service: how many learning plans the deletion of a template reaches.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\plan;
use core_competency\template;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;

/**
 * Web service: the question the hub asks when Delete is pressed on a learning plan template, before its confirmation.
 *
 * Core's api::delete_template() unlinks or deletes every plan the template has at that moment. The number is asked for
 * on the press, as the one the page was drawn with is old by then, and core's own service only says whether there is any.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_delete_check extends external_api {
    /**
     * Define the parameters for the template_delete_check external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
        ]);
    }

    /**
     * Count the plans of a template, for whoever may manage it.
     *
     * Core's deletion asks more than this does, plan by plan: the right to manage each learner's plan (plan::can_manage(),
     * moodle/competency:planmanage over the learner, or planmanagedraft for a draft), whichever is done with the plans,
     * and, to keep them, that none is completed. The second is answered here; the first is not,
     * and core refuses it when it deletes.
     *
     * @param int $templateid Learning plan template id.
     * @return array Keys: plancount (int, the plans of every status), completedcount (int, those core does not unlink).
     * @throws \required_capability_exception When the caller cannot manage the template.
     */
    public static function execute(int $templateid): array {
        $params = self::validate_parameters(self::execute_parameters(), ['templateid' => $templateid]);
        api::require_enabled();

        $template = template::get_record(['id' => $params['templateid']], MUST_EXIST);
        $context = $template->get_context();
        self::validate_context($context);
        require_capability('moodle/competency:templatemanage', $context);

        $id = (int) $template->get('id');
        return [
            'plancount' => helper::count_plans_by_template([$id])[$id] ?? 0,
            'completedcount' => plan::count_records(['templateid' => $id, 'status' => plan::STATUS_COMPLETE]),
        ];
    }

    /**
     * Define the return structure for the template_delete_check external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'plancount' => new external_value(PARAM_INT, 'How many learning plans the template has now, whatever their status'),
            'completedcount' => new external_value(PARAM_INT, 'How many of them are completed, which core does not unlink'),
        ]);
    }
}
