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
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;
use local_dimensions\local\template_detail;
use local_dimensions\local\template_list;

/**
 * Web service: one learning plan template with its competencies, for the middle and the panel of the Learning plans tab.
 *
 * It names the category the template lives in, so it answers by {@see template_list}'s rule and not by core's alone.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class get_template extends external_api {
    /**
     * Define the parameters for the get_template external function.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'templateid' => new external_value(PARAM_INT, 'Learning plan template id'),
            'contextid' => new external_value(
                PARAM_INT,
                'The context the caller is in: the system, or a course category; 0 for the whole site',
                VALUE_DEFAULT,
                0
            ),
        ]);
    }

    /**
     * Tell a template the caller reads.
     *
     * The place only adds: a hidden category lists its templates to a reader who came in by its address, and they open from there.
     *
     * @param int $templateid Learning plan template id.
     * @param int $contextid The context the caller is in, 0 for the whole site.
     * @return array Key found (bool). False, and nothing else, alike for a template that is not there, one the caller may not read,
     *     one whose category may not be named to them and any for a place that is refused: telling them apart would tell that it
     *     exists. Else the keys of {@see template_detail::export()} too.
     * @throws \moodle_exception noguest for the guest.
     */
    public static function execute(int $templateid, int $contextid = 0): array {
        $params = self::validate_parameters(self::execute_parameters(), [
            'templateid' => $templateid,
            'contextid' => $contextid,
        ]);
        helper::require_no_guest();
        // The system's context, never the template's: a refusal of that one would be another answer.
        self::validate_context(\context_system::instance());
        api::require_enabled();

        $place = null;
        if ($params['contextid'] !== 0) {
            try {
                $place = helper::central_entry_context($params['contextid']) ?? throw new \moodle_exception('invalidcontext');
                template_list::require_place($place);
            } catch (\dml_read_exception $e) {
                throw $e;
            } catch (\moodle_exception) {
                // Each refusal of a place has a code of its own, which here would be another answer.
                return ['found' => false];
            }
        }
        $template = template::get_record(['id' => $params['templateid']]);
        $held = $template
            && (template_list::whole()->holds($template) || ($place && template_list::within($place, true)->holds($template)));
        if (!$held) {
            return ['found' => false];
        }
        return ['found' => true] + template_detail::export($template);
    }

    /**
     * Define the return structure for the get_template external function.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        $link = static fn(string $page): external_value => new external_value(PARAM_BOOL, "Whether the caller reaches {$page}");
        return new external_single_structure([
            'found' => new external_value(PARAM_BOOL, 'Whether the caller has such a template; when not, nothing else is told'),
            'template' => new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Template id'),
                'shortname' => new external_value(PARAM_TEXT, 'Template name'),
                'idnumber' => new external_value(PARAM_RAW, 'Template ID number, which its custom field holds'),
                'description' => new external_value(PARAM_RAW, 'Description, as HTML formatted in the template\'s own context'),
                'visible' => new external_value(PARAM_BOOL, 'Whether it is visible'),
                'duedate' => new external_value(PARAM_INT, 'Due date, 0 for none'),
                'duedatelong' => new external_value(PARAM_TEXT, 'Due date in the caller\'s language and time zone, empty for none'),
                'past' => new external_value(PARAM_BOOL, 'Whether the due date is past, by the server\'s clock'),
                'contextid' => new external_value(PARAM_INT, 'The context it lives in'),
                'kind' => new external_value(PARAM_ALPHA, 'system or coursecat'),
                'categoryid' => new external_value(PARAM_INT, 'Course category id, 0 for the system'),
                'contextname' => new external_value(PARAM_TEXT, 'The category\'s own name, empty for the system'),
                'contextpath' => new external_value(PARAM_TEXT, 'The category\'s nested name, empty for the system'),
                'canmanage' => new external_value(PARAM_BOOL, 'Whether the caller manages it'),
                'canread' => new external_value(PARAM_BOOL, 'Whether the caller holds the right its export asks for'),
                'bgcolor' => new external_value(PARAM_TEXT, 'Its colour, as #rrggbb or #rgb, empty for none'),
                'textcolor' => new external_value(PARAM_TEXT, 'The colour of a text on it, empty for none'),
                'tag1' => new external_value(PARAM_TEXT, 'Tag 1'),
                'tag2' => new external_value(PARAM_TEXT, 'Tag 2'),
                'type' => new external_value(PARAM_TEXT, 'What its competencies are called, empty for the usual word'),
                'displaymode' => new external_value(PARAM_TEXT, 'How its plans are shown to learners'),
                'behaviours' => new external_multiple_structure(new external_single_structure([
                    'label' => new external_value(PARAM_TEXT, 'The setting, as the template\'s form names it'),
                    'value' => new external_value(PARAM_TEXT, 'The choice, as the form names it'),
                    'isdefault' => new external_value(PARAM_BOOL, 'Whether it is the form\'s default'),
                ])),
            ], '', VALUE_OPTIONAL),
            'counts' => new external_single_structure([
                'active' => new external_value(PARAM_INT, 'Number of active plans made from it'),
                'complete' => new external_value(PARAM_INT, 'Number of completed ones'),
                'other' => new external_value(PARAM_INT, 'Number of those of any other status'),
                'cohorts' => new external_value(PARAM_INT, 'Number of cohorts linked to it'),
            ], '', VALUE_OPTIONAL),
            'courseaccess' => new external_value(
                PARAM_ALPHA,
                'What the caller may be told of courses, on any competency: none, some or all',
                VALUE_OPTIONAL
            ),
            'competencies' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'Competency id'),
                'shortname' => new external_value(PARAM_TEXT, 'Competency name'),
                'idnumber' => new external_value(PARAM_RAW, 'Competency ID number'),
                'frameworkid' => new external_value(PARAM_INT, 'Framework id'),
                'frameworkname' => new external_value(PARAM_TEXT, 'Framework name'),
                'path' => new external_value(PARAM_TEXT, 'The names above it in the framework, joined by " / "'),
                'taxonomy' => new external_value(PARAM_TEXT, 'What its level of the framework is called'),
                'bgcolor' => new external_value(PARAM_TEXT, 'Its colour, as #rrggbb or #rgb, empty for none'),
                'canedit' => new external_value(PARAM_BOOL, 'Whether the caller manages competencies where its framework lives'),
                'parentid' => new external_value(PARAM_INT, 'The competency right above it in the framework, 0 for none'),
                'structurehidden' => new external_value(
                    PARAM_BOOL,
                    'Whether its framework is hidden, which is not told of one the caller may not read or know of'
                ),
                'canputback' => new external_value(
                    PARAM_BOOL,
                    'Whether its framework is visible and one the caller reads, so that it can be added again once it is removed'
                ),
                'coursecount' => new external_value(
                    PARAM_INT,
                    'Number of courses it is linked to that the caller manages, as competency_usage lists them; null when '
                        . 'courseaccess is none',
                    VALUE_REQUIRED,
                    null,
                    NULL_ALLOWED
                ),
                'byrule' => new external_value(PARAM_BOOL, 'Whether a rule over those below it completes it'),
            ]), 'In the template\'s order', VALUE_OPTIONAL),
            'links' => new external_single_structure([
                'canassignroles' => $link('core\'s page of roles'),
                'cancohortpage' => $link('core\'s page of the cohorts of the template\'s context'),
                'canuserpage' => $link('core\'s page of users'),
                'canenrolpage' => $link('core\'s page of enrolment methods'),
            ], '', VALUE_OPTIONAL),
        ]);
    }
}
