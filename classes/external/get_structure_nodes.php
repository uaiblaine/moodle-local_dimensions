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
 * Fetch several competencies of one framework by their ids.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use context_system;
use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_value;
use local_dimensions\helper;

/**
 * Web service: for each competency asked, what {@see get_structure_node} answers for it, in a number of statements that does
 * not grow with how many are asked.
 *
 * A competency that is gone, one of another framework, and every one of a framework that is not there or that the caller may
 * not read have the one answer: not found.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class get_structure_nodes extends external_api {
    /** @var int The most competencies one call may ask for: more is refused, and not cut (NODES_MAX in repository.ts). */
    public const int MAX_COMPETENCIES = 120;

    /**
     * Define the parameters for the get_structure_nodes external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'frameworkid' => new external_value(PARAM_INT, 'The framework the competencies are looked for in'),
            'competencyids' => new external_multiple_structure(
                new external_value(PARAM_INT, 'Competency id'),
                'The competencies, at most ' . self::MAX_COMPETENCIES
            ),
        ]);
    }

    /**
     * Return a row for each id asked, in the order asked.
     *
     * @param int $frameworkid The framework.
     * @param array $competencyids The competencies, ints.
     * @return array List of rows, as {@see helper::structure_node_rows()} makes them.
     * @throws \invalid_parameter_exception When more than MAX_COMPETENCIES are asked for.
     * @throws \moodle_exception noguest for the guest; competenciesarenotenabled when competencies are off.
     */
    public static function execute(int $frameworkid, array $competencyids): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'frameworkid' => $frameworkid,
            'competencyids' => $competencyids,
        ]);
        $ids = $params['competencyids'];
        if (count($ids) > self::MAX_COMPETENCIES) {
            throw new \invalid_parameter_exception('At most ' . self::MAX_COMPETENCIES . ' competencies may be asked for at once.');
        }

        // The context is the framework's own. The site's stands in for one that is not there, so that whoever is refused below
        // is refused alike for both.
        $framework = competency_framework::get_record(['id' => $params['frameworkid']]);
        $context = $framework ? $framework->get_context() : context_system::instance();
        self::validate_context($context);
        if (isguestuser()) {
            throw new \moodle_exception('noguest');
        }
        api::require_enabled();
        if (!$framework || !competency_framework::can_read_context($context)) {
            return helper::structure_node_rows($ids, []);
        }

        return helper::structure_node_rows($ids, self::records((int) $framework->get('id'), $ids), $framework);
    }

    /**
     * Read those of some competencies that are the framework's, in one statement.
     *
     * @param int $frameworkid The framework.
     * @param int[] $ids The competencies.
     * @return competency[] The ones there are.
     */
    private static function records(int $frameworkid, array $ids): array {
        global $DB;

        if (!$ids) {
            return [];
        }
        [$insql, $params] = $DB->get_in_or_equal(array_unique($ids), SQL_PARAMS_NAMED, 'id');
        return competency::get_records_select(
            "id $insql AND competencyframeworkid = :frameworkid",
            $params + ['frameworkid' => $frameworkid]
        );
    }

    /**
     * Define the return structure for the get_structure_nodes external function.
     *
     * @return external_multiple_structure
     */
    public static function execute_returns(): external_multiple_structure {
        return new external_multiple_structure(
            get_structure_node::execute_returns(),
            'A row for each id asked, in the order asked'
        );
    }
}
