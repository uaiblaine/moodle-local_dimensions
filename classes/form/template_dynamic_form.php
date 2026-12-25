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
 * Modal (dynamic) form to create or edit a learning plan template — for the Competency hub.
 *
 * Runs inside a modal (core_form/modalform) with no page reload. Custom (lp)
 * fields are rendered and saved by lp_handler.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\form;

use core_competency\api;
use core_competency\template;
use local_dimensions\constants;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;

defined('MOODLE_INTERNAL') || die();

// FILE_EXTERNAL (used by the description editor options) lives in repository/lib.php, not loaded on the AJAX path.
global $CFG;
require_once($CFG->dirroot . '/repository/lib.php');

/**
 * Create/edit a learning plan template in a modal.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_dynamic_form extends \core_form\dynamic_form {
    /**
     * Get the template id from the request.
     *
     * @return int Template id (0 when creating).
     */
    private function get_templateid(): int {
        return $this->optional_param('id', 0, PARAM_INT);
    }

    /**
     * Get the context id from the request.
     *
     * @return int Context id from the request (used on the create flow).
     */
    private function get_contextid(): int {
        return $this->optional_param('contextid', 0, PARAM_INT);
    }

    /**
     * Submission context: the template's own context when editing, else the requested context.
     *
     * @return \context
     */
    protected function get_context_for_dynamic_submission(): \context {
        $id = $this->get_templateid();
        if ($id > 0 && ($template = template::get_record(['id' => $id]))) {
            return $template->get_context();
        }
        $contextid = $this->get_contextid();
        if ($contextid > 0) {
            try {
                return \context::instance_by_id($contextid);
            } catch (\moodle_exception $e) {
                return \context_system::instance();
            }
        }
        return \context_system::instance();
    }

    /**
     * Only template managers may submit.
     */
    protected function check_access_for_dynamic_submission(): void {
        $context = $this->get_context_for_dynamic_submission();
        // Core keeps templates in the system or a course-category context only.
        if ($context->contextlevel !== CONTEXT_SYSTEM && $context->contextlevel !== CONTEXT_COURSECAT) {
            throw new \moodle_exception('invalidcontext', 'error');
        }
        require_capability('moodle/competency:templatemanage', $context);
    }

    /**
     * Page URL used while the form is rendered or submitted via AJAX.
     *
     * @return \moodle_url
     */
    protected function get_page_url_for_dynamic_submission(): \moodle_url {
        return \local_dimensions\helper::hub_page_url($this->get_context_for_dynamic_submission());
    }

    /**
     * Form fields: basic info, publication, and the plugin (lp) custom fields.
     */
    public function definition() {
        $mform = $this->_form;
        $context = $this->get_context_for_dynamic_submission();

        $mform->addElement('hidden', 'id');
        $mform->setType('id', PARAM_INT);
        $mform->addElement('hidden', 'contextid');
        $mform->setType('contextid', PARAM_INT);
        $mform->setDefault('contextid', $context->id);

        $mform->addElement('text', 'shortname', get_string('shortname', 'tool_lp'), ['maxlength' => 100]);
        $mform->setType('shortname', PARAM_TEXT);
        $mform->addRule('shortname', null, 'required', null, 'client');
        $mform->addRule('shortname', get_string('maximumchars', '', 100), 'maxlength', 100, 'client');

        // The editor options are explained in competency_dynamic_form::definition().
        $mform->addElement(
            'editor',
            'description',
            get_string('description', 'tool_lp'),
            ['rows' => 4],
            ['maxfiles' => 1, 'return_types' => FILE_EXTERNAL, 'enable_filemanagement' => false]
        );
        $mform->setType('description', PARAM_CLEANHTML);

        $mform->addElement('selectyesno', 'visible', get_string('visible', 'tool_lp'));
        $mform->setDefault('visible', 1);
        $mform->addHelpButton('visible', 'visible', 'tool_lp');

        $mform->addElement('date_time_selector', 'duedate', get_string('duedate', 'tool_lp'), ['optional' => true]);
        $mform->addHelpButton('duedate', 'duedate', 'tool_lp');

        // Plugin custom fields. '' suppresses the handler's own heading: in the modal the core
        // category headers already label the fields. The hint names the context for the create
        // path, where no template exists yet.
        lp_handler::create()->set_edit_context_hint($this->get_context_for_dynamic_submission());
        lp_handler::create()->instance_form_definition($mform, $this->get_templateid(), '');

        // Cascade explainer, a line with its help right above the cascading selects.
        $inherit = get_string('enrollmentfilter_inherit', 'local_dimensions');
        $cascadehelp = $mform->createElement(
            'static',
            'local_dimensions_cascadehelp',
            get_string('cascade', 'local_dimensions'),
            get_string('cascade_note', 'local_dimensions', $inherit)
        );
        $cascadetarget = 'customfield_' . constants::CFIELD_ENROLLMENTFILTER;
        if ($mform->elementExists($cascadetarget)) {
            $mform->insertElementBefore($cascadehelp, $cascadetarget);
        } else {
            $mform->addElement($cascadehelp);
        }
        $mform->addHelpButton('local_dimensions_cascadehelp', 'cascade', 'local_dimensions', '', false, (object) [
            'inherit' => $inherit,
            'enrol' => get_string('enrollmentfilter', 'local_dimensions'),
            'enrolled' => get_string('enrollmentfilter_enrolled', 'local_dimensions'),
            'redirect' => get_string('singlecourseredirect', 'local_dimensions'),
            'lockedcard' => get_string('lockedcardmode', 'local_dimensions'),
            'showdate' => get_string('showlockeddate', 'local_dimensions'),
            'displaymode' => get_string('displaymode', 'local_dimensions'),
            'tracker' => get_string('displaymode_competencies', 'local_dimensions'),
        ]);

        // Show each cascade setting only for the display mode it affects. The displaymode select
        // submits the 1-based option index, which equals the DISPLAYMODE_* constant by construction.
        $displaymode = 'customfield_' . constants::CFIELD_DISPLAYMODE;
        // The single-course redirect acts on the competency tracker only, so plan mode hides it. The
        // locked-card settings stay in both modes: view-plan.php passes them to the plan overview too.
        $mform->hideIf(
            'customfield_' . constants::CFIELD_SINGLECOURSEREDIRECT,
            $displaymode,
            'eq',
            (string) constants::DISPLAYMODE_PLAN
        );
        // The related-competency settings only affect the plan overview accordion.
        $mform->hideIf(
            'customfield_' . constants::CFIELD_SHOWRELATED,
            $displaymode,
            'eq',
            (string) constants::DISPLAYMODE_COMPETENCIES
        );
        $mform->hideIf(
            'customfield_' . constants::CFIELD_SHOWRELATEDLINK,
            $displaymode,
            'eq',
            (string) constants::DISPLAYMODE_COMPETENCIES
        );
        // Showrelatedlink is moot when related competencies are hidden.
        $mform->hideIf(
            'customfield_' . constants::CFIELD_SHOWRELATEDLINK,
            'customfield_' . constants::CFIELD_SHOWRELATED,
            'eq',
            (string) (array_search(constants::SHOWRELATED_NO, array_keys(constants::showrelated_options()), true) + 1)
        );
    }

    /**
     * Apply the lp handler's after-data field tweaks.
     *
     * Runs on both render and submit, so the tweaks apply when the modal first opens. The form's JavaScript is queued
     * in render().
     */
    public function definition_after_data() {
        parent::definition_after_data();
        lp_handler::create()->set_edit_context_hint($this->get_context_for_dynamic_submission());
        lp_handler::create()->instance_form_definition_after_data($this->_form, $this->get_templateid());

        // SCSS is plain text: pin its editor to FORMAT_PLAIN so it never opens as a rich editor.
        helper::force_customscss_plain($this->_form);
    }

    /**
     * Draw the form with its JavaScript (colour swatch, contrast panel): {@see competency_dynamic_form::render()} for why
     * it is queued here.
     *
     * @return string HTML
     */
    public function render() {
        global $PAGE;

        // Live swatch next to the bg/text colour custom fields.
        $PAGE->requires->js_call_amd('local_dimensions/central/colour_swatch', 'init', [
            constants::CFIELD_CUSTOMBGCOLOR,
            constants::CFIELD_CUSTOMTEXTCOLOR,
        ]);

        // Real-time WCAG contrast panel beside the same two colour inputs.
        $PAGE->requires->js_call_amd('local_dimensions/central/contrast', 'init', [
            constants::CFIELD_CUSTOMBGCOLOR,
            constants::CFIELD_CUSTOMTEXTCOLOR,
        ]);

        return parent::render();
    }

    /**
     * Load existing values (and custom field data) when editing.
     */
    public function set_data_for_dynamic_submission(): void {
        $id = $this->get_templateid();

        $data = (object) [
            'id' => $id,
            'contextid' => $this->get_context_for_dynamic_submission()->id,
        ];

        if ($id > 0 && ($template = template::get_record(['id' => $id]))) {
            $data->shortname = $template->get('shortname');
            $data->visible = $template->get('visible');
            $data->duedate = (int) $template->get('duedate');
            $data->description = [
                'text' => $template->get('description'),
                'format' => $template->get('descriptionformat'),
            ];
            lp_handler::create()->instance_form_before_set_data_with_image($data);
        }

        $this->set_data($data);
    }

    /**
     * Submitted data: force the custom SCSS field to plain format.
     *
     * @return object|null
     */
    public function get_data() {
        $data = parent::get_data();
        if ($data) {
            helper::force_customscss_plain_data($data);
        }
        return $data;
    }

    /**
     * Create or update the template and persist its custom fields.
     *
     * @return array{templateid: int}
     */
    public function process_dynamic_submission() {
        $data = $this->get_data();
        $id = (int) ($data->id ?? 0);

        $record = new \stdClass();
        $record->shortname = $data->shortname;
        $record->description = $data->description['text'] ?? '';
        $record->descriptionformat = $data->description['format'] ?? FORMAT_HTML;
        $record->visible = (int) ($data->visible ?? 1);
        $record->duedate = (int) ($data->duedate ?? 0);

        if ($id > 0) {
            $record->id = $id;
            api::update_template($record);
            $templateid = $id;
        } else {
            // The context access was checked in, never the posted one; an edit keeps its own.
            $record->contextid = $this->get_context_for_dynamic_submission()->id;
            $templateid = (int) api::create_template($record)->get('id');
        }

        $data->id = $templateid;
        lp_handler::create()->instance_form_save_with_image($data, $id <= 0, $templateid);

        \local_dimensions\template_metadata_cache::invalidate_template($templateid);
        \local_dimensions\scss_manager::invalidate_cache($templateid, 'lp');

        return ['templateid' => $templateid];
    }

    /**
     * Validate shortname uniqueness within the context, the custom fields and the custom SCSS.
     *
     * @param array $data
     * @param array $files
     * @return array
     */
    public function validation($data, $files) {
        $errors = parent::validation($data, $files);

        $shortname = $data['shortname'] ?? '';
        if (!empty($shortname)) {
            $existing = template::get_record([
                'shortname' => $shortname,
                'contextid' => $this->get_context_for_dynamic_submission()->id,
            ]);
            if ($existing && (int) $existing->get('id') !== (int) ($data['id'] ?? 0)) {
                $errors['shortname'] = get_string('central_plans_import_reason_shortnametaken', 'local_dimensions');
            }
        }

        // The fields' own rules (required, unique values, lengths), as core's forms apply them.
        $errors = array_merge($errors, helper::validate_present_customfields(lp_handler::create(), $data, $files));
        // Block saving invalid custom SCSS (as the competency modal does).
        $errors = array_merge($errors, helper::validate_customscss($data));

        return $errors;
    }
}
