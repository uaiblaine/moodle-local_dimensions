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
 * Modal (dynamic) form to create or edit a competency framework — for the Competency hub.
 *
 * Basic fields, scale and per-level taxonomies, as on tool_lp's framework edit page: once the
 * framework has user competencies the scale choice is frozen (form constant), while its
 * proficiency configuration stays editable.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\form;

use core_competency\api;
use core_competency\competency_framework;
use local_dimensions\helper;

defined('MOODLE_INTERNAL') || die();

// FILE_EXTERNAL (used by the description editor options) lives in repository/lib.php, not loaded on the AJAX path.
global $CFG;
require_once($CFG->dirroot . '/repository/lib.php');

/**
 * Create/edit a competency framework in a modal.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class framework_dynamic_form extends \core_form\dynamic_form {
    /**
     * Get the framework id from the request.
     *
     * @return int Framework id (0 when creating).
     */
    private function get_frameworkid(): int {
        return $this->optional_param('id', 0, PARAM_INT);
    }

    /**
     * Load the framework being edited, or null on create.
     *
     * @return competency_framework|null
     * @throws \moodle_exception framework_gone when the one asked for was deleted: null would turn its edit into the
     *     making of another, at the site.
     */
    private function get_framework(): ?competency_framework {
        $id = $this->get_frameworkid();
        return $id ? helper::require_framework($id) : null;
    }

    /**
     * Whether the scale choice is frozen: once a framework has user competencies core refuses a
     * scale change (competency_framework::validate_scaleid()); the proficiency configuration
     * stays editable.
     *
     * @param competency_framework|null $framework The framework, or null on create.
     * @return bool
     */
    private function scale_frozen(?competency_framework $framework): bool {
        return $framework !== null && $framework->has_user_competencies();
    }

    /**
     * Number of taxonomy levels to show (matches the core form: at least the framework depth, min 4).
     *
     * @param competency_framework|null $framework The framework being edited, or null.
     * @return int
     */
    private function taxonomy_levels(?competency_framework $framework): int {
        return max($framework ? $framework->get_depth() : 4, 4);
    }

    /**
     * Submission context: the framework's own context on edit, else the requested context on create.
     *
     * Core asks for it first, to draw the form and to save it.
     *
     * @return \context
     * @throws \moodle_exception category_gone when the category asked for was deleted.
     */
    #[\Override]
    protected function get_context_for_dynamic_submission(): \context {
        $framework = $this->get_framework();
        if ($framework) {
            return $framework->get_context();
        }
        return helper::require_form_context($this->optional_param('contextid', 0, PARAM_INT));
    }

    /**
     * Only framework managers may submit.
     *
     * @return void
     */
    #[\Override]
    protected function check_access_for_dynamic_submission(): void {
        $context = $this->get_context_for_dynamic_submission();
        // Core keeps frameworks in the system or a course-category context only.
        if ($context->contextlevel !== CONTEXT_SYSTEM && $context->contextlevel !== CONTEXT_COURSECAT) {
            throw new \moodle_exception('invalidcontext', 'error');
        }
        require_capability('moodle/competency:competencymanage', $context);
    }

    /**
     * Page URL used while the form is rendered or submitted via AJAX.
     *
     * @return \moodle_url
     */
    #[\Override]
    protected function get_page_url_for_dynamic_submission(): \moodle_url {
        return \local_dimensions\helper::hub_page_url($this->get_context_for_dynamic_submission());
    }

    /**
     * Form fields: basic info, scale (+ proficiency config when editable), visibility, taxonomies.
     *
     * @return void
     */
    #[\Override]
    public function definition() {
        $mform = $this->_form;
        $framework = $this->get_framework();

        $mform->addElement('hidden', 'id');
        $mform->setType('id', PARAM_INT);
        $mform->addElement('hidden', 'contextid');
        $mform->setType('contextid', PARAM_INT);
        $mform->setDefault('contextid', $this->get_context_for_dynamic_submission()->id);

        $mform->addElement('text', 'shortname', get_string('shortname', 'tool_lp'), ['maxlength' => 100]);
        $mform->setType('shortname', PARAM_TEXT);
        $mform->addRule('shortname', null, 'required', null, 'client');
        $mform->addRule('shortname', get_string('maximumchars', '', 100), 'maxlength', 100, 'client');

        $mform->addElement('text', 'idnumber', get_string('idnumber', 'tool_lp'), ['maxlength' => 100]);
        $mform->setType('idnumber', PARAM_RAW);
        $mform->addRule('idnumber', null, 'required', null, 'client');
        $mform->addRule('idnumber', get_string('maximumchars', '', 100), 'maxlength', 100, 'client');

        // The editor options are explained in competency_dynamic_form::definition().
        $mform->addElement(
            'editor',
            'description',
            get_string('description', 'tool_lp'),
            ['rows' => 4],
            ['maxfiles' => 1, 'return_types' => FILE_EXTERNAL, 'enable_filemanagement' => false]
        );
        $mform->setType('description', PARAM_CLEANHTML);

        // The select and its button: one line in the workspace's window.
        $mform->addElement('html', '<div class="local-dimensions-scale-row">');
        $scaleel = $mform->addElement(
            'select',
            'scaleid',
            get_string('central_frameworks_scale', 'local_dimensions'),
            get_scales_menu()
        );
        $mform->setType('scaleid', PARAM_INT);
        if ($this->scale_frozen($framework)) {
            /* The scale is in use: freeze the choice, keep the proficiency config editable. Core's
               form sets readonly only, which a select ignores; disabled locks it, and although a
               disabled field is not posted, the constant supplies scaleid to get_data() and the
               scale-config JS still reads the select's value. No required rule: it would check
               the posted values, where a disabled field never appears. */
            $scaleel->updateAttributes(['readonly' => 'readonly', 'disabled' => 'disabled']);
            $mform->setConstant('scaleid', (int) $framework->get('scaleid'));
        } else {
            $mform->addRule('scaleid', null, 'required', null, 'client');
        }

        $mform->addElement('hidden', 'scaleconfiguration', '', ['id' => 'id_scaleconfiguration']);
        $mform->setType('scaleconfiguration', PARAM_RAW);

        // Of the configuration the form holds: what was sent, in a form drawn again after a refusal.
        $stored = $framework ? (string) $framework->get('scaleconfiguration') : '';
        $configuration = $this->optional_param('scaleconfiguration', $stored, PARAM_RAW);
        $storedscale = $framework ? (int) $framework->get('scaleid') : 0;
        // Ratings given since the form was opened pin the scale: what was sent with another one is no configuration of it.
        $scaleid = $this->scale_frozen($framework) ? $storedscale : $this->optional_param('scaleid', $storedscale, PARAM_INT);
        $configured = helper::scaleconfig_is_complete($configuration) && helper::scaleconfig_is_of($configuration, $scaleid);
        $summary = $configured ? get_string('central_frameworks_scaleconfigured', 'local_dimensions') : '';
        $configbutton = '<button type="button" class="btn btn-outline-secondary" '
            . 'data-action="configure-scale">'
            . helper::scale_button_label() . '</button>'
            . ' <span class="text-muted small local-dimensions-scale-summary" data-region="scaleconfig-summary">'
            . $summary . '</span>';
        $mform->addElement('static', 'scaleconfig', '', $configbutton);
        $mform->addElement('html', '</div>');

        $mform->addElement('selectyesno', 'visible', get_string('visible', 'tool_lp'));
        $mform->setDefault('visible', 1);

        $taxonomies = competency_framework::get_taxonomies_list();
        $levels = $this->taxonomy_levels($framework);
        for ($i = 1; $i <= $levels; $i++) {
            $mform->addElement('select', "taxonomies[$i]", get_string('levela', 'tool_lp', $i), $taxonomies);
        }
    }

    /**
     * Load existing values when editing.
     *
     * @return void
     */
    #[\Override]
    public function set_data_for_dynamic_submission(): void {
        $framework = $this->get_framework();
        if (!$framework) {
            $this->set_data((object) ['id' => 0, 'contextid' => $this->get_context_for_dynamic_submission()->id]);
            return;
        }
        $data = (object) [
            'id' => (int) $framework->get('id'),
            'contextid' => (int) $framework->get('contextid'),
            'shortname' => $framework->get('shortname'),
            'idnumber' => $framework->get('idnumber'),
            'visible' => (int) $framework->get('visible'),
            'description' => [
                'text' => $framework->get('description'),
                'format' => $framework->get('descriptionformat'),
            ],
        ];
        $data->scaleid = (int) $framework->get('scaleid');
        $data->scaleconfiguration = helper::scaleconfig_as_core((string) $framework->get('scaleconfiguration'));

        /* The persistent's getter already returns the per-level array, indexed from level one. Do not
           cast it to a string: the warning that raises becomes an exception under developer
           debugging (e.g. Behat), and the modal fails to open. */
        $data->taxonomies = $framework->get('taxonomies');

        $this->set_data($data);
    }

    /**
     * Create or update the framework.
     *
     * @return array{frameworkid: int}
     */
    #[\Override]
    public function process_dynamic_submission() {
        $data = $this->get_data();
        $id = (int) $data->id;

        $record = new \stdClass();
        $record->shortname = $data->shortname;
        $record->idnumber = $data->idnumber;
        $record->description = $data->description['text'] ?? '';
        $record->descriptionformat = $data->description['format'] ?? FORMAT_HTML;
        $record->visible = (int) ($data->visible ?? 1);
        if (!empty($data->taxonomies) && is_array($data->taxonomies)) {
            $record->taxonomies = implode(',', $data->taxonomies);
        }
        // Scale choice + proficiency config always persist; on a frozen framework the form
        // constant already pinned scaleid to its current value (native parity).
        $record->scaleid = (int) $data->scaleid;
        $record->scaleconfiguration = $data->scaleconfiguration;

        if ($id === 0) {
            $record->contextid = $this->get_context_for_dynamic_submission()->id;
            $id = (int) api::create_framework($record)->get('id');
        } else {
            $record->id = $id;
            api::update_framework($record);
        }

        return ['frameworkid' => $id];
    }

    /**
     * Validate shortname and idnumber uniqueness and that the scale configuration is complete and of the scale.
     *
     * @param array $data Submitted data.
     * @param array $files Submitted files.
     * @return array
     */
    #[\Override]
    public function validation($data, $files) {
        global $DB;

        $errors = parent::validation($data, $files);

        $id = (int) ($data['id'] ?? 0);
        $contextid = $this->get_context_for_dynamic_submission()->id;
        $shortname = $data['shortname'] ?? '';
        if (!empty($shortname)) {
            $existing = competency_framework::get_record(['shortname' => $shortname, 'contextid' => $contextid]);
            if ($existing && (int) $existing->get('id') !== $id) {
                $errors['shortname'] = get_string('central_plans_import_reason_shortnametaken', 'local_dimensions');
            }
        }

        /* Site-wide, unlike the shortname: the same query as competency_framework::validate_idnumber(),
           which otherwise refuses the save with an exception instead of a field error. */
        $idnumber = $data['idnumber'] ?? '';
        if ($idnumber !== '') {
            $taken = $DB->record_exists_select(
                competency_framework::TABLE,
                'idnumber = :idnumber AND id <> :id',
                ['idnumber' => $idnumber, 'id' => $id]
            );
            if ($taken) {
                $errors['idnumber'] = get_string('idnumbertaken', 'error');
            }
        }

        // Of the scale that is saved, too: core refuses the marks of another one with an exception and no field.
        $configuration = (string) ($data['scaleconfiguration'] ?? '');
        $isofscale = helper::scaleconfig_is_of($configuration, (int) ($data['scaleid'] ?? 0));
        if (!$isofscale || !helper::scaleconfig_is_complete($configuration)) {
            $errors['scaleid'] = get_string('central_frameworks_scaleincomplete', 'local_dimensions');
        }

        return $errors;
    }
}
