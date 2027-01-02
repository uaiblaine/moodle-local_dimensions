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
 * Duplicate a learning plan template including the plugin's custom data.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use core_competency\api;
use core_competency\template;
use core_competency\template_competency;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;

/**
 * Web service: duplicate a template, then copy the plugin data core misses.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class duplicate_template extends external_api {
    /**
     * Parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id to duplicate'),
        ]);
    }

    /**
     * Duplicate the template and complete the copy with plugin-side data, whole or not at all.
     *
     * Core makes its copy in several writes and no transaction, and stops half way at a competency of a structure that was
     * hidden meanwhile; one transaction takes back what was written by then. Core also refuses to store a due date that is
     * past, so such a template is copied without it.
     *
     * Core's duplicate copies only the template row and its competency links
     * (the created event carries no source id, so this wrapper is the only
     * place that knows both templates). Cohort links are deliberately not
     * copied — see helper::copy_template_plugin_data().
     *
     * @param int $templateid Template id.
     * @return array Keys: id (int) of the duplicated template, duedatecleared (bool), whether the source's date was left out.
     */
    public static function execute(int $templateid): array {
        global $DB;

        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
        ]);
        $template = template::get_record(['id' => $params['templateid']], MUST_EXIST);
        $context = $template->get_context();
        self::validate_context($context);
        api::require_enabled();
        require_capability('moodle/competency:templatemanage', $context);

        $transaction = $DB->start_delegated_transaction();
        try {
            // Read again here: the date decides which copy is made.
            $source = new template($params['templateid']);
            $duedate = (int) $source->get('duedate');
            $cleared = $duedate > 0 && $duedate <= \core\di::get(\core\clock::class)->time();
            $duplicate = $cleared ? self::copy_without_date($source) : api::duplicate_template($params['templateid']);
            $newid = (int) $duplicate->get('id');
            $counts = helper::copy_template_plugin_data($params['templateid'], $newid);
            $transaction->allow_commit();
        } catch (\Throwable $e) {
            // Ends the transaction and throws the same exception again.
            $transaction->rollback($e);
        }

        // Core fired competency_template_created for the copy; this records the
        // plugin-side completion (source template + copied payload).
        \local_dimensions\event\template_duplicated::create([
            'context' => $context,
            'objectid' => $newid,
            'other' => [
                'sourceid' => (int) $params['templateid'],
                'copiedfields' => (int) $counts['fields'],
                'copiedfiles' => (int) $counts['files'],
            ],
        ])->trigger();

        return ['id' => $newid, 'duedatecleared' => $cleared];
    }

    /**
     * Copy a template as api::duplicate_template() does, its due date left out.
     *
     * Core's own function takes no date. This one has its name for the copy and its order of the competencies, through the same
     * functions of its API, which ask for the same right and refuse the same competencies.
     *
     * @param template $source The template.
     * @return template The copy.
     */
    private static function copy_without_date(template $source): template {
        $copy = api::create_template((object) [
            'shortname' => get_string('duplicateditemname', 'core_competency', $source->get('shortname')),
            'description' => $source->get('description'),
            'descriptionformat' => $source->get('descriptionformat'),
            'duedate' => 0,
            'visible' => $source->get('visible'),
            'contextid' => $source->get('contextid'),
        ]);
        foreach (template_competency::list_competencies($source->get('id')) as $competency) {
            api::add_competency_to_template($copy->get('id'), $competency->get('id'));
        }
        return $copy;
    }

    /**
     * Returns.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'id' => new external_value(PARAM_INT, 'Id of the duplicated template'),
            'duedatecleared' => new external_value(PARAM_BOOL, 'Whether the due date was left out, since it is past'),
        ]);
    }
}
