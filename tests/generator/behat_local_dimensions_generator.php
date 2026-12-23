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
 * Behat data generator for local_dimensions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Lets a feature create frameworks and learning plan templates inside a course category.
 *
 * Usage: the following "local_dimensions > frameworks" exist, with columns shortname, idnumber
 * and category (the course category's idnumber), plus an optional scale (the scale's name);
 * "local_dimensions > templates" requires shortname and category; "local_dimensions > template plans"
 * creates a learner's plan of a template, with columns template (its shortname) and user, active unless
 * the optional status says complete.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class behat_local_dimensions_generator extends behat_generator_base {
    /**
     * The entities this generator creates.
     *
     * @return array
     */
    protected function get_creatable_entities(): array {
        return [
            'frameworks' => [
                'singular' => 'framework',
                'datagenerator' => 'framework',
                'required' => ['shortname', 'idnumber', 'category'],
                'switchids' => ['category' => 'categoryid', 'scale' => 'scaleid'],
            ],
            'templates' => [
                'singular' => 'template',
                'datagenerator' => 'template',
                'required' => ['shortname', 'category'],
                'switchids' => ['category' => 'categoryid'],
            ],
            'template plans' => [
                'singular' => 'template plan',
                'datagenerator' => 'template_plan',
                'required' => ['template', 'user'],
                'switchids' => ['template' => 'templateid', 'user' => 'userid', 'status' => 'status'],
            ],
        ];
    }

    /**
     * The value of a plan's status, from its name.
     *
     * @param string $name active or complete.
     * @return int
     */
    protected function get_status_id(string $name): int {
        return match ($name) {
            'active' => \core_competency\plan::STATUS_ACTIVE,
            'complete' => \core_competency\plan::STATUS_COMPLETE,
        };
    }

    /**
     * The id of a learning plan template, from its shortname.
     *
     * @param string $shortname The template's shortname.
     * @return int
     */
    protected function get_template_id(string $shortname): int {
        global $DB;
        return (int) $DB->get_field('competency_template', 'id', ['shortname' => $shortname], MUST_EXIST);
    }
}
