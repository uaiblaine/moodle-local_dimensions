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
 * Modal (dynamic) form to import a competency framework CSV into a chosen context.
 *
 * Runs inside the workspace's window (js/esm/src/hubv2/FormWindow.tsx). The filepicker posts only a draft item id, so
 * the file is read from the user's draft area, parsed and imported in the request into the requested context, which may be a
 * course category (tool_lpimportcsv imports into the system context only).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\form;

use local_dimensions\helper;
use local_dimensions\local\framework_csv_importer;
use local_dimensions\local\framework_csv_serializer;

/**
 * Import a competency framework CSV in a modal.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class import_framework_dynamic_form extends \core_form\dynamic_form {
    /** @var array|null The parsed file, as the validation read it. */
    private ?array $parsed = null;

    /**
     * The context the framework will be imported into (system or a course category).
     *
     * @return \context
     * @throws \moodle_exception category_gone when the category asked for was deleted.
     */
    #[\Override]
    protected function get_context_for_dynamic_submission(): \context {
        return helper::require_form_context($this->optional_param('contextid', 0, PARAM_INT));
    }

    /**
     * Only framework managers, and only in system or course-category context, may import.
     *
     * @return void
     */
    #[\Override]
    protected function check_access_for_dynamic_submission(): void {
        $context = $this->get_context_for_dynamic_submission();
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
        return helper::hub_page_url($this->get_context_for_dynamic_submission());
    }

    /**
     * Form fields: the CSV file, encoding/delimiter, the update-existing toggle.
     *
     * @return void
     */
    #[\Override]
    public function definition() {
        global $CFG;
        require_once($CFG->libdir . '/csvlib.class.php');

        $mform = $this->_form;

        $mform->addElement('hidden', 'contextid');
        $mform->setType('contextid', PARAM_INT);
        $mform->setDefault('contextid', $this->get_context_for_dynamic_submission()->id);

        $mform->addElement(
            'filepicker',
            'importfile',
            get_string('central_frameworks_import_file', 'local_dimensions'),
            null,
            ['accepted_types' => ['.csv', '.txt']]
        );
        $mform->addRule('importfile', null, 'required', null, 'client');

        $mform->addElement(
            'select',
            'delimiter',
            get_string('central_frameworks_import_delimiter', 'local_dimensions'),
            \csv_import_reader::get_delimiter_list()
        );
        $mform->setType('delimiter', PARAM_ALPHA);
        // Default to the separator the viewer's language uses in spreadsheets (';' in pt_br etc.).
        $mform->setDefault('delimiter', get_string('listsep', 'langconfig') === ';' ? 'semicolon' : 'comma');

        $mform->addElement(
            'select',
            'encoding',
            get_string('central_frameworks_import_encoding', 'local_dimensions'),
            \core_text::get_encodings()
        );
        $mform->setType('encoding', PARAM_RAW);
        $mform->setDefault('encoding', 'UTF-8');

        // The box and what it costs: one block in the workspace's window.
        $mform->addElement('html', '<div class="local-dimensions-import-update">');
        $mform->addElement(
            'advcheckbox',
            'updateexisting',
            get_string('central_frameworks_import_updateexisting', 'local_dimensions')
        );
        $mform->setType('updateexisting', PARAM_BOOL);
        $mform->addHelpButton('updateexisting', 'central_frameworks_import_updateexisting', 'local_dimensions');
        $mform->addElement(
            'static',
            'updatenote',
            '',
            get_string('central_frameworks_import_updatenote', 'local_dimensions')
        );
        $mform->hideIf('updatenote', 'updateexisting', 'notchecked');
        $mform->addElement('html', '</div>');
    }

    /**
     * Seed the context on first render.
     *
     * @return void
     */
    #[\Override]
    public function set_data_for_dynamic_submission(): void {
        $this->set_data((object) ['contextid' => $this->get_context_for_dynamic_submission()->id]);
    }

    /**
     * Import the uploaded CSV into the target context.
     *
     * For a new structure the session is let go first: a large file takes minutes, and every other request of the person would wait
     * for it. Whatever reads or writes the session comes before.
     *
     * An update keeps it, and their requests wait. Core's writes read a whole record and put every column back
     * (persistent::update()): a competency moved while its update is not committed yet waits for the row, and then gives it back
     * the values it had. What another person does meanwhile is core's own limit, as between any two people.
     *
     * @return array{frameworkid: int, competencycount: int}
     */
    #[\Override]
    public function process_dynamic_submission() {
        $data = $this->get_data();
        $importer = new framework_csv_importer(
            $this->parse_upload((array) $data),
            $this->get_context_for_dynamic_submission(),
            !empty($data->updateexisting)
        );
        if (empty($data->updateexisting)) {
            \core\session\manager::write_close();
        }
        return $importer->import();
    }

    /**
     * Refuse on the file what can be known of it before the import writes anything.
     *
     * @param array $data Submitted data.
     * @param array $files Submitted files.
     * @return array
     */
    #[\Override]
    public function validation($data, $files) {
        $errors = parent::validation($data, $files);

        $parsed = $this->parse_upload($data);
        if ($parsed === null || $parsed['error'] !== '') {
            $errors['importfile'] = get_string('central_frameworks_import_invalidfile', 'local_dimensions');
        } else if (empty($parsed['framework'])) {
            $errors['importfile'] = get_string('central_frameworks_import_noframeworkrow', 'local_dimensions');
        } else if (($problems = framework_csv_importer::row_problems($parsed)) !== '') {
            // Escaped here: the form prints an error as HTML.
            $errors['importfile'] = get_string('central_frameworks_import_rows', 'local_dimensions', s($problems));
        } else {
            $context = $this->get_context_for_dynamic_submission();
            $update = !empty($data['updateexisting']);
            $problem = framework_csv_importer::idnumber_problem((string) $parsed['framework']->idnumber, $context, $update)
                ?? (new framework_csv_importer($parsed, $context, $update))->scale_problem();
            if ($problem) {
                // What the string names is the file's and other people's text.
                $named = is_array($problem['a']) ? array_map(s(...), $problem['a']) : s($problem['a']);
                $errors['importfile'] = get_string($problem['key'], 'local_dimensions', $named);
            }
        }
        return $errors;
    }

    /**
     * The uploaded file, parsed once for the check and for the import.
     *
     * @param array $data The submitted values.
     * @return array|null What framework_csv_serializer::parse() says of it, null for no file or an empty one.
     */
    private function parse_upload(array $data): ?array {
        if ($this->parsed === null) {
            $text = $this->read_uploaded_csv((int) ($data['importfile'] ?? 0));
            if (trim($text) !== '') {
                $this->parsed = framework_csv_serializer::parse($text, $data['encoding'] ?? 'UTF-8', $data['delimiter'] ?? 'comma');
            }
        }
        return $this->parsed;
    }

    /**
     * Read the raw content of the CSV uploaded to the user's draft area.
     *
     * @param int $draftid The filepicker draft item id.
     * @return string The file content, or '' when none.
     */
    private function read_uploaded_csv(int $draftid): string {
        global $USER;
        if ($draftid <= 0) {
            return '';
        }
        $usercontext = \context_user::instance($USER->id);
        $fs = get_file_storage();
        $files = $fs->get_area_files($usercontext->id, 'user', 'draft', $draftid, 'sortorder, id', false);
        $file = reset($files);
        return $file ? $file->get_content() : '';
    }
}
