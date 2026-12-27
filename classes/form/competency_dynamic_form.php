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
 * Modal (dynamic) form to create or edit a competency — for the Competency hub.
 *
 * Runs with no page reload, inside the workspace's window (js/esm/src/hubv2/FormWindow.tsx) or, in the
 * Learning plans tab, inside core's dialogue (core_form/modalform); the plugin's
 * competency custom fields are rendered and saved by competency_handler. Rule
 * configuration is handled separately by the workspace's rule window (js/esm/src/hubv2/RuleWindow.tsx).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\form;

use core_competency\api;
use core_competency\competency;
use local_dimensions\constants;
use local_dimensions\customfield\competency_handler;
use local_dimensions\helper;
use local_dimensions\local\colour_fields;
use local_dimensions\local\plaintext;

defined('MOODLE_INTERNAL') || die();

// FILE_EXTERNAL (used by the description editor options) lives in repository/lib.php, not loaded on the AJAX path.
global $CFG;
require_once($CFG->dirroot . '/repository/lib.php');

/**
 * Create/edit competency in a modal.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class competency_dynamic_form extends \core_form\dynamic_form {
    /** @var array Offered parents that have a completion rule, id => plain name; filled by get_parent_options(). */
    private array $ruledparents = [];

    /**
     * Get the competency framework id from the request.
     *
     * @return int Framework id from the request.
     */
    private function get_frameworkid(): int {
        return $this->optional_param('competencyframeworkid', 0, PARAM_INT);
    }

    /**
     * Get the competency id from the request.
     *
     * @return int Competency id (0 when creating).
     */
    private function get_competencyid(): int {
        return $this->optional_param('id', 0, PARAM_INT);
    }

    /**
     * Parent competency options for the framework (root + competencies), excluding the
     * competency being edited and its descendants so it cannot be moved under its own child.
     *
     * @param int $frameworkid
     * @param int $excludeid Competency being edited (0 when creating).
     * @return array<int, string>
     */
    private function get_parent_options(int $frameworkid, int $excludeid): array {
        $options = [0 => get_string('competencyframeworkroot', 'tool_lp')];
        if ($frameworkid <= 0) {
            return $options;
        }
        $children = [];
        foreach (competency::get_records(['competencyframeworkid' => $frameworkid], 'sortorder, id') as $record) {
            $children[(int) $record->get('parentid')][] = $record;
        }
        // Depth first, so each competency is listed under its own parent, as the tree draws it.
        $pending = array_map(static fn(competency $root): array => [$root, 0], array_reverse($children[0] ?? []));
        while ($pending) {
            [$record, $depth] = array_pop($pending);
            $id = (int) $record->get('id');
            if ($id === $excludeid) {
                continue;
            }
            $options[$id] = str_repeat('— ', $depth) . format_string($record->get('shortname'));
            if ($record->get('ruletype')) {
                $this->ruledparents[$id] = plaintext::format($record->get('shortname'), $record->get_context());
            }
            foreach (array_reverse($children[$id] ?? []) as $child) {
                $pending[] = [$child, $depth + 1];
            }
        }
        return $options;
    }

    /**
     * The place where the form says which completion rules the chosen parent makes core reset.
     *
     * api::create_competency() resets the parent's rule, set_parent_competency() the old and the new parent's.
     *
     * @return string HTML
     */
    private function render_parent_rule_notice(): string {
        global $OUTPUT;

        $competency = $this->get_competencyid() ? competency::get_record(['id' => $this->get_competencyid()]) : false;
        return $OUTPUT->render_from_template('local_dimensions/central/parent_rule_notice', [
            'competencyid' => $this->get_competencyid(),
            'parentid' => $competency ? (int) $competency->get('parentid') : 0,
            'rulesjson' => json_encode((object) $this->ruledparents, JSON_THROW_ON_ERROR),
        ]);
    }

    /**
     * The submission happens in the framework's context; on edit, the competency's own framework's.
     *
     * The posted framework id alone is not trusted on edit: a manager of one category could name
     * their own framework beside another category's competency id.
     *
     * @return \context
     * @throws \moodle_exception framework_gone when the framework a competency is added to was deleted.
     * @throws \dml_missing_record_exception When the competency being edited does not exist.
     * @throws \invalid_parameter_exception When the posted framework is not the competency's own.
     */
    #[\Override]
    protected function get_context_for_dynamic_submission(): \context {
        $id = $this->get_competencyid();
        if ($id > 0) {
            $competency = competency::get_record(['id' => $id]);
            if (!$competency) {
                throw new \dml_missing_record_exception('competency');
            }
            if ((int) $competency->get('competencyframeworkid') !== $this->get_frameworkid()) {
                throw new \invalid_parameter_exception('The competency does not belong to the framework.');
            }
            return $competency->get_context();
        }
        return helper::require_framework($this->get_frameworkid())->get_context();
    }

    /**
     * Only competency managers may submit.
     */
    #[\Override]
    protected function check_access_for_dynamic_submission(): void {
        require_capability('moodle/competency:competencymanage', $this->get_context_for_dynamic_submission());
    }

    /**
     * Page URL used while the form is rendered or submitted via AJAX.
     *
     * @return \moodle_url
     */
    #[\Override]
    protected function get_page_url_for_dynamic_submission(): \moodle_url {
        return \local_dimensions\helper::hub_page_url(
            $this->get_context_for_dynamic_submission(),
            ['frameworkid' => $this->get_frameworkid()]
        );
    }

    /**
     * Form fields: basic info, evaluation scale, and the plugin custom fields.
     */
    #[\Override]
    public function definition() {
        $mform = $this->_form;

        $mform->addElement('hidden', 'id');
        $mform->setType('id', PARAM_INT);
        $mform->addElement('hidden', 'competencyframeworkid');
        $mform->setType('competencyframeworkid', PARAM_INT);
        $mform->setDefault('competencyframeworkid', $this->get_frameworkid());
        $mform->addElement(
            'select',
            'parentid',
            get_string('parentcompetency', 'tool_lp'),
            $this->get_parent_options($this->get_frameworkid(), $this->get_competencyid())
        );
        $mform->setType('parentid', PARAM_INT);
        $mform->addElement('html', $this->render_parent_rule_notice());
        // What the notice above was drawn from, for parent_change() to tell a choice of the person's from what changed since.
        $mform->addElement('hidden', 'drawnparentid');
        $mform->setType('drawnparentid', PARAM_INT);
        $mform->addElement('hidden', 'drawnrules');
        $mform->setType('drawnrules', PARAM_SEQUENCE);

        $mform->addElement('text', 'shortname', get_string('shortname'), ['maxlength' => 100]);
        $mform->setType('shortname', PARAM_TEXT);
        $mform->addRule('shortname', null, 'required', null, 'client');
        $mform->addRule('shortname', get_string('maximumchars', '', 100), 'maxlength', 100, 'client');

        $mform->addElement('text', 'idnumber', get_string('idnumber'), ['maxlength' => 100]);
        $mform->setType('idnumber', PARAM_RAW);
        $mform->addRule('idnumber', null, 'required', null, 'client');

        /* Filepicker options must exist, hence maxfiles=1: on Moodle 5.x tiny_media's embed dialogue
           throws without them. FILE_EXTERNAL keeps the upload repository out of the picker, so media
           and images are inserted by URL only: descriptions have no file area, and a draft file would
           be lost on save. */
        $mform->addElement(
            'editor',
            'description',
            get_string('description'),
            ['rows' => 4],
            ['maxfiles' => 1, 'return_types' => FILE_EXTERNAL, 'enable_filemanagement' => false]
        );
        $mform->setType('description', PARAM_CLEANHTML);

        // Fixed element ids: dynamic_form sets data-random-ids, which appends a random suffix
        // to every auto-generated id. tool_lp/scaleconfig binds to these exact selectors, so the
        // select and button must carry explicit ids or the dialogue trigger never binds.
        $scales = [null => get_string('inheritfromframework', 'tool_lp')] + \get_scales_menu();
        // The select and its button: one line in the workspace's window.
        $mform->addElement('html', '<div class="local-dimensions-scale-row">');
        $mform->addElement('select', 'scaleid', get_string('scale', 'tool_lp'), $scales, ['id' => 'id_scaleid_central']);
        $mform->setType('scaleid', PARAM_INT);
        $mform->addHelpButton('scaleid', 'scale', 'tool_lp');

        $mform->addElement('hidden', 'scaleconfiguration', '', ['id' => 'tool_lp_scaleconfiguration_central']);
        $mform->setType('scaleconfiguration', PARAM_RAW);
        $mform->addElement(
            'button',
            'scaleconfigbutton',
            helper::scale_button_label(),
            ['id' => 'id_scaleconfigbutton_central'],
            ['customclassoverride' => 'btn-outline-secondary ms-0']
        );
        $mform->addElement('html', '</div>');

        // Plugin custom fields (the core category headers label them; no extra plugin heading).
        // The hint names the framework's context for the create path, where no instance exists yet.
        competency_handler::create()->set_edit_context_hint($this->get_context_for_dynamic_submission());
        competency_handler::create()->instance_form_definition($mform, $this->get_competencyid());
        colour_fields::lay_out($mform);

        // Cascade explainer, a line with its help right above the cascading selects.
        $inherit = get_string('enrollmentfilter_inherit', 'local_dimensions');
        $cascadehelp = $mform->createElement(
            'static',
            'local_dimensions_cascadehelp',
            get_string('cascade_competency', 'local_dimensions'),
            get_string('cascade_competency_note', 'local_dimensions', $inherit)
        );
        $cascadetarget = 'customfield_' . constants::CFIELD_ENROLLMENTFILTER;
        if ($mform->elementExists($cascadetarget)) {
            $mform->insertElementBefore($cascadehelp, $cascadetarget);
        } else {
            $mform->addElement($cascadehelp);
        }
        $mform->addHelpButton('local_dimensions_cascadehelp', 'cascade_competency', 'local_dimensions', '', false, (object) [
            'inherit' => $inherit,
            'enrol' => get_string('enrollmentfilter', 'local_dimensions'),
            'all' => get_string('enrollmentfilter_all', 'local_dimensions'),
            'redirect' => get_string('singlecourseredirect', 'local_dimensions'),
            'lockedcard' => get_string('lockedcardmode', 'local_dimensions'),
            'showdate' => get_string('showlockeddate', 'local_dimensions'),
            'displaymode' => get_string('displaymode', 'local_dimensions'),
            'plan' => get_string('displaymode_plan', 'local_dimensions'),
        ]);
    }

    /**
     * Apply the handler's after-data field tweaks. The form's JavaScript is queued in render().
     */
    #[\Override]
    public function definition_after_data() {
        parent::definition_after_data();
        competency_handler::create()->set_edit_context_hint($this->get_context_for_dynamic_submission());
        competency_handler::create()->instance_form_definition_after_data($this->_form, $this->get_competencyid());

        // SCSS is plain text: pin its editor to FORMAT_PLAIN so it never opens as a rich editor.
        helper::force_customscss_plain($this->_form);
    }

    /**
     * Draw the form with its JavaScript (scale configuration, parent rule notice).
     *
     * core_form\external\dynamic_form starts collecting the window's JavaScript right before it calls this, and what was
     * queued earlier never reaches the window. definition() always runs earlier; definition_after_data() does when the
     * form was sent, so a form drawn again after a refusal would come without its scripts.
     * The scaleconfig selectors are the fixed ids set in definition().
     *
     * @return string HTML
     */
    #[\Override]
    public function render() {
        global $PAGE;

        // Refused: a button that saves nothing has core make the form anew, and nothing was checked then.
        if ($this->is_submitted() && !$this->no_submit_button_pressed()) {
            $this->redraw_parent();
        }

        $PAGE->requires->js_call_amd('tool_lp/scaleconfig', 'init', [
            '#id_scaleid_central',
            '#tool_lp_scaleconfiguration_central',
            '#id_scaleconfigbutton_central',
        ]);

        $PAGE->requires->js_call_amd('local_dimensions/central/rule_reset', 'initForm');

        return parent::render();
    }

    /**
     * Show the parent, and what the notice beside it is drawn from, as they are now.
     *
     * For a form drawn again after a refusal, the parent's or another field's: saved as it then is, it is what the person
     * chose. With the old parent the notice, which is drawn from the stored one, would speak of a move that the save does
     * not make.
     */
    private function redraw_parent(): void {
        $change = $this->parent_change($this->_form->exportValues());
        $stored = competency::get_record(['id' => $this->get_competencyid()]);
        $this->_form->setConstants([
            // One that is gone cannot be shown: the select shows where the competency is.
            'parentid' => $change['parentid'],
            'drawnparentid' => $stored ? (int) $stored->get('parentid') : $change['parentid'],
            'drawnrules' => implode(',', array_keys($this->ruledparents)),
        ]);
    }

    /**
     * Load existing values (and custom field data) when editing.
     *
     * @throws \moodle_exception When a new competency is asked for under a parent the form does not offer.
     */
    #[\Override]
    public function set_data_for_dynamic_submission(): void {
        $id = $this->get_competencyid();

        $data = (object) [
            'id' => $id,
            'competencyframeworkid' => $this->get_frameworkid(),
            'parentid' => $this->optional_param('parentid', 0, PARAM_INT),
            'drawnrules' => implode(',', array_keys($this->ruledparents)),
        ];

        if ($id > 0 && ($competency = competency::get_record(['id' => $id]))) {
            $data->shortname = $competency->get('shortname');
            $data->idnumber = $competency->get('idnumber');
            $data->description = [
                'text' => $competency->get('description'),
                'format' => $competency->get('descriptionformat'),
            ];
            $data->scaleid = $competency->get('scaleid');
            $data->scaleconfiguration = helper::scaleconfig_as_core((string) $competency->get('scaleconfiguration'));
            $data->parentid = (int) $competency->get('parentid');
            competency_handler::create()->instance_form_before_set_data_with_image($data);
        }
        // A parent deleted since the page was drawn, or of another framework: the select would show the top level instead. In a
        // form that is sent, validation() says so on the field.
        $asked = ['id' => $data->parentid, 'frameworkid' => $data->competencyframeworkid];
        if (
            !$id && $data->parentid !== 0 && !$this->is_submitted()
            && !competency::record_exists_select('id = :id AND competencyframeworkid = :frameworkid', $asked)
        ) {
            throw new \moodle_exception('competency_add_parent_gone', 'local_dimensions');
        }
        $data->drawnparentid = $data->parentid;

        $this->set_data($data);
    }

    /**
     * Submitted data: force the custom SCSS field to plain format.
     *
     * @return object|null
     */
    #[\Override]
    public function get_data() {
        $data = parent::get_data();
        if ($data) {
            helper::force_customscss_plain_data($data);
        }
        return $data;
    }

    /**
     * Where the submission moves the competency, and what changed about that since the form was drawn.
     *
     * The parent moves only when the person chose another than the one drawn: a form left open over another manager's
     * move would otherwise undo it, and core resets the rule of both parents each time. A choice made over such a move,
     * or one that erases a rule set since, is refused once, and the form drawn again with what is true now. So is a parent
     * chosen that the form no longer offers, whose id is never named: it may be one the person cannot see. The one the form
     * was drawn with, untouched, is no choice even when it is gone.
     *
     * Not atomic: what another manager does between the check and the save is not seen, as in core's own form.
     *
     * @param array $data The submitted values.
     * @return array{parentid: int, error: string} The parent to save with, and the refusal in words, HTML, '' for none.
     */
    private function parent_change(array $data): array {
        $chosen = (int) ($data['parentid'] ?? 0);
        $frameworkid = $this->get_frameworkid();
        $competency = $this->get_competencyid() ? competency::get_record(['id' => $this->get_competencyid()]) : false;
        $stored = $competency ? (int) $competency->get('parentid') : 0;
        // The select drops a value it no longer offers, as a parent deleted meanwhile: that is no choice of the top level.
        if (!isset($data['parentid'])) {
            $untouched = $competency && $this->optional_param('parentid', -1, PARAM_INT) === (int) ($data['drawnparentid'] ?? 0);
            $error = $untouched ? '' : get_string('competency_parent_gone', 'local_dimensions');
            return ['parentid' => $stored, 'error' => $error];
        }
        if ($competency) {
            // A caller that posts no drawn parent chose against the stored one.
            $drawn = (int) ($data['drawnparentid'] ?? $stored);
            if ($chosen === $drawn || $chosen === $stored) {
                return ['parentid' => $stored, 'error' => ''];
            }
            if ($drawn !== $stored) {
                $parent = $stored ? competency::get_record(['id' => $stored]) : false;
                $name = $parent
                    ? format_string($parent->get('shortname'), true, ['context' => $parent->get_context()])
                    : get_string('competencyframeworkroot', 'tool_lp');
                return ['parentid' => $chosen, 'error' => get_string('competency_parent_moved', 'local_dimensions', $name)];
            }
        }
        // The parents whose rule core is about to reset: the new one and, on a move, the old one.
        $known = array_map('intval', explode(',', (string) ($data['drawnrules'] ?? '')));
        foreach (array_filter([$chosen, $stored]) as $id) {
            $parent = isset($data['drawnrules']) && !in_array($id, $known, true)
                ? competency::get_record(['id' => $id, 'competencyframeworkid' => $frameworkid]) : false;
            if ($parent && $parent->get('ruletype')) {
                $name = format_string($parent->get('shortname'), true, ['context' => $parent->get_context()]);
                return ['parentid' => $chosen, 'error' => get_string('competency_parent_ruled', 'local_dimensions', $name)];
            }
        }
        return ['parentid' => $chosen, 'error' => ''];
    }

    /**
     * Create or update the competency and persist its custom fields.
     *
     * @return array{competencyid: int}
     */
    #[\Override]
    public function process_dynamic_submission() {
        $data = $this->get_data();
        $id = (int) ($data->id ?? 0);
        $submittedparent = $this->parent_change((array) $data)['parentid'];

        // Core's update_competency() ignores parentid, so a new parent for an edited competency
        // goes through set_parent_competency() below, only when it differs from the stored one.
        $originalparent = $submittedparent;
        if ($id > 0 && ($existing = competency::get_record(['id' => $id]))) {
            $originalparent = (int) $existing->get('parentid');
        }

        $record = new \stdClass();
        $record->shortname = $data->shortname;
        $record->idnumber = $data->idnumber;
        $record->description = $data->description['text'] ?? '';
        $record->descriptionformat = $data->description['format'] ?? FORMAT_HTML;
        $record->competencyframeworkid = (int) $data->competencyframeworkid;
        $record->parentid = $id > 0 ? $originalparent : $submittedparent;
        $record->scaleid = !empty($data->scaleid) ? (int) $data->scaleid : null;
        $record->scaleconfiguration = !empty($data->scaleid) ? ($data->scaleconfiguration ?? null) : null;

        if ($id > 0) {
            $record->id = $id;
            api::update_competency($record);
            $competencyid = $id;
            if ($submittedparent !== $originalparent) {
                api::set_parent_competency($competencyid, $submittedparent);
            }
        } else {
            $competencyid = (int) api::create_competency($record)->get('id');
        }

        $data->id = $competencyid;
        competency_handler::create()->instance_form_save_with_image($data, $id <= 0, $competencyid);

        \local_dimensions\competency_metadata_cache::invalidate_competency($competencyid);
        \local_dimensions\scss_manager::invalidate_cache($competencyid, 'competency');

        return ['competencyid' => $competencyid];
    }

    /**
     * What is wrong with a scale of the competency's own, which core's save would refuse with an exception and no field.
     *
     * The rules are competency::validate_scaleid()'s and validate_scaleconfiguration()'s. The structure's scale is always let back
     * in, as there. A scale the select no longer offers, as one deleted since it was drawn, is dropped from the values: that is no
     * choice of the structure's.
     *
     * @param array $data The submitted values.
     * @return string The refusal, '' for none.
     */
    private function scale_error(array $data): string {
        if (!isset($data['scaleid']) && $this->optional_param('scaleid', 0, PARAM_INT) > 0) {
            return get_string('competency_scale_gone', 'local_dimensions');
        }
        $scaleid = (int) ($data['scaleid'] ?? 0);
        $configuration = (string) ($data['scaleconfiguration'] ?? '');
        if ($scaleid <= 0) {
            return '';
        }
        $competency = $this->get_competencyid() ? competency::get_record(['id' => $this->get_competencyid()]) : false;
        if ($competency && (int) $competency->get('scaleid') !== $scaleid && $competency->has_user_competencies()) {
            return get_string('errorscalealreadyused', 'core_competency');
        }
        return helper::scaleconfig_is_complete($configuration) && helper::scaleconfig_is_of($configuration, $scaleid)
            ? '' : get_string('central_frameworks_scaleincomplete', 'local_dimensions');
    }

    /**
     * Validate id number uniqueness within the framework, the parent against what the form showed, the scale, the custom fields
     * and the custom SCSS.
     *
     * @param array $data
     * @param array $files
     * @return array
     */
    #[\Override]
    public function validation($data, $files) {
        $errors = parent::validation($data, $files);

        $existing = competency::get_record([
            'competencyframeworkid' => $data['competencyframeworkid'],
            'idnumber' => $data['idnumber'],
        ]);
        if ($existing && (int) $existing->get('id') !== (int) ($data['id'] ?? 0)) {
            $errors['idnumber'] = get_string('idnumbertaken', 'error');
        }

        $parenterror = $this->parent_change($data)['error'];
        if ($parenterror !== '') {
            $errors['parentid'] = $parenterror;
        }

        $scaleerror = $this->scale_error($data);
        if ($scaleerror !== '') {
            $errors['scaleid'] = $scaleerror;
        }

        // The fields' own rules (required, unique values, lengths), as core's forms apply them.
        $errors = array_merge($errors, helper::validate_present_customfields(competency_handler::create(), $data, $files));
        // Block saving invalid custom SCSS (as the template modal does).
        $errors = array_merge($errors, helper::validate_customscss($data));

        return $errors;
    }
}
