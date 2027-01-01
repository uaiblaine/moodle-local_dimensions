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
 * List the cohorts attached to a learning plan template, with member and plan counts.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\template;
use core_competency\template_cohort;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\plaintext;

/**
 * Web service: cohorts attached to a template + counts.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class list_template_cohorts extends external_api {
    /**
     * Parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
        ]);
    }

    /**
     * List attached cohorts with member and plan counts.
     *
     * @param int $templateid Template id.
     * @return array Keys: cohorts (list of {cohortid, name, members, plans}).
     * @throws \moodle_exception noguest for the guest.
     */
    public static function execute(int $templateid): array {
        global $DB;

        $params = self::validate_parameters(self::execute_parameters(), ['templateid' => $templateid]);
        helper::require_no_guest();
        $template = template::get_record(['id' => $params['templateid']]);
        if (!$template) {
            return ['cohorts' => []];
        }
        $context = $template->get_context();
        self::validate_context($context);
        \core_competency\api::require_enabled();
        require_capability('moodle/competency:templateview', $context);

        $cohortids = array_map(
            static fn(template_cohort $relation): int => (int) $relation->get('cohortid'),
            template_cohort::get_relations_by_templateid($template->get('id'))
        );
        if (!$cohortids) {
            return ['cohorts' => []];
        }
        // Core puts one membership row per person and cohort, so the plans' join counts each plan once.
        [$insql, $inparams] = $DB->get_in_or_equal($cohortids, SQL_PARAMS_NAMED, 'cid');
        $names = $DB->get_records_select_menu('cohort', "id $insql", $inparams, '', 'id, name');
        $members = $DB->get_records_sql_menu(
            "SELECT cohortid, COUNT(1) FROM {cohort_members} WHERE cohortid $insql GROUP BY cohortid",
            $inparams
        );
        $plans = $DB->get_records_sql_menu(
            "SELECT cm.cohortid, COUNT(p.id)
               FROM {cohort_members} cm
               JOIN {competency_plan} p ON p.userid = cm.userid AND p.templateid = :tid
              WHERE cm.cohortid $insql
           GROUP BY cm.cohortid",
            $inparams + ['tid' => $template->get('id')]
        );

        $cohorts = [];
        foreach ($cohortids as $cohortid) {
            if (!isset($names[$cohortid])) {
                continue;
            }
            // Plain spelling: the participants modal and the enrolment tab write it through textContent.
            $cohorts[] = [
                'cohortid' => $cohortid,
                'name' => plaintext::format($names[$cohortid], $context),
                'members' => (int) ($members[$cohortid] ?? 0),
                'plans' => (int) ($plans[$cohortid] ?? 0),
            ];
        }
        return ['cohorts' => $cohorts];
    }

    /**
     * Returns.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'cohorts' => new external_multiple_structure(new external_single_structure([
                'cohortid' => new external_value(PARAM_INT, 'Cohort id'),
                'name' => new external_value(PARAM_TEXT, 'Cohort name'),
                'members' => new external_value(PARAM_INT, 'Number of cohort members'),
                'plans' => new external_value(PARAM_INT, 'Plans from this template for cohort members'),
            ])),
        ]);
    }
}
