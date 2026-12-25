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
 * Built-in picture/image manager for local_dimensions.
 *
 * Provides image upload, storage and retrieval functionality without
 * requiring the external customfield_picture plugin.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

use core\context\system as context_system;
use local_dimensions\local\colour_fields;
use moodle_url;
use MoodleQuickForm;
use stdClass;

/**
 * Manages background images for competencies and templates.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class picture_manager {
    /** @var string Component name for file storage. */
    const string COMPONENT = 'local_dimensions';

    /** @var string File area for competency background images. */
    const string FILEAREA_COMPETENCY = 'competency_bgimage';

    /** @var string File area for template background images. */
    const string FILEAREA_TEMPLATE = 'template_bgimage';

    /** @var string File area for competency card images. */
    const string FILEAREA_COMPETENCY_CARD = 'competency_cardimage';

    /** @var string File area for template card images. */
    const string FILEAREA_TEMPLATE_CARD = 'template_cardimage';

    /** @var string Form element name for competency background images. */
    const string FORM_ELEMENT_COMPETENCY = 'local_dimensions_bgimage_competency';

    /** @var string Form element name for template background images. */
    const string FORM_ELEMENT_TEMPLATE = 'local_dimensions_bgimage_template';

    /** @var string Form element name for competency card images. */
    const string FORM_ELEMENT_COMPETENCY_CARD = 'local_dimensions_cardimage_competency';

    /** @var string Form element name for template card images. */
    const string FORM_ELEMENT_TEMPLATE_CARD = 'local_dimensions_cardimage_template';

    /**
     * Check if the built-in image handler is active.
     *
     * @return bool True if built-in mode is active.
     */
    public static function is_builtin_mode(): bool {
        $mode = get_config('local_dimensions', 'imagehandler');
        // Default to built-in if not set.
        if (empty($mode)) {
            return true;
        }
        return $mode === 'builtin';
    }

    /**
     * Check if the external customfield_picture plugin is installed.
     *
     * @return bool True if the plugin is available.
     */
    public static function is_external_plugin_available(): bool {
        $pluginman = \core_plugin_manager::instance();
        $plugininfo = $pluginman->get_plugin_info('customfield_picture');
        return !empty($plugininfo);
    }

    /**
     * Get the filemanager options for image uploads.
     *
     * @return array File manager options.
     */
    public static function get_filemanager_options(): array {
        return [
            'maxbytes' => 10485760, // 10MB.
            'maxfiles' => 1,
            'subdirs' => 0,
            'accepted_types' => 'web_image',
        ];
    }

    /**
     * Get the form element name for a given area and image type.
     *
     * @param string $area 'competency' or 'lp'.
     * @param string $type 'bgimage' or 'cardimage'.
     * @return string The form element name.
     */
    public static function get_form_element_name(string $area, string $type = 'bgimage'): string {
        if ($type === 'cardimage') {
            return $area === 'competency' ? self::FORM_ELEMENT_COMPETENCY_CARD : self::FORM_ELEMENT_TEMPLATE_CARD;
        }
        return $area === 'competency' ? self::FORM_ELEMENT_COMPETENCY : self::FORM_ELEMENT_TEMPLATE;
    }

    /**
     * Get the file area for a given area type and image type.
     *
     * @param string $area 'competency' or 'lp'.
     * @param string $type 'bgimage' or 'cardimage'.
     * @return string The file area name.
     */
    public static function get_filearea(string $area, string $type = 'bgimage'): string {
        if ($type === 'cardimage') {
            return $area === 'competency' ? self::FILEAREA_COMPETENCY_CARD : self::FILEAREA_TEMPLATE_CARD;
        }
        return $area === 'competency' ? self::FILEAREA_COMPETENCY : self::FILEAREA_TEMPLATE;
    }

    /**
     * Add a filemanager element to the form for image upload.
     *
     * @param MoodleQuickForm $mform The form object.
     * @param string $area 'competency' or 'lp'.
     * @param string $type 'bgimage' or 'cardimage'.
     */
    public static function add_filemanager_to_form(MoodleQuickForm $mform, string $area, string $type = 'bgimage'): void {
        $elementname = self::get_form_element_name($area, $type);
        $langkey = $type === 'cardimage' ? 'customcard' : 'custombgimage';
        $mform->addElement(
            'filemanager',
            $elementname,
            get_string($langkey, 'local_dimensions'),
            null,
            self::get_filemanager_options()
        );
        $mform->addHelpButton($elementname, $langkey, 'local_dimensions');
    }

    /**
     * Add all built-in filemanager elements (background + card image) to the form, under the colours.
     *
     * @param MoodleQuickForm $mform The form object.
     * @param string $area 'competency' or 'lp'.
     */
    public static function add_all_filemanagers_to_form(MoodleQuickForm $mform, string $area): void {
        $names = [];
        foreach (['bgimage', 'cardimage'] as $type) {
            self::add_filemanager_to_form($mform, $area, $type);
            $names[] = self::get_form_element_name($area, $type);
        }
        colour_fields::end_section_with($mform, $names);
    }

    /**
     * Prepare the draft area for editing (loads existing file into the form).
     *
     * @param string $area 'competency' or 'lp'.
     * @param int $instanceid The competency or template ID.
     * @param stdClass $data The form data object to populate.
     * @param string $type 'bgimage' or 'cardimage'.
     */
    public static function prepare_draft_area(string $area, int $instanceid, stdClass $data, string $type = 'bgimage'): void {
        $elementname = self::get_form_element_name($area, $type);
        $filearea = self::get_filearea($area, $type);
        $context = context_system::instance();

        $draftid = file_get_submitted_draft_itemid($elementname);
        file_prepare_draft_area(
            $draftid,
            $context->id,
            self::COMPONENT,
            $filearea,
            $instanceid,
            self::get_filemanager_options()
        );

        $data->$elementname = $draftid;
    }

    /**
     * Prepare all draft areas (background + card image) for editing.
     *
     * @param string $area 'competency' or 'lp'.
     * @param int $instanceid The competency or template ID.
     * @param stdClass $data The form data object to populate.
     */
    public static function prepare_all_draft_areas(string $area, int $instanceid, stdClass $data): void {
        self::prepare_draft_area($area, $instanceid, $data, 'bgimage');
        self::prepare_draft_area($area, $instanceid, $data, 'cardimage');
    }

    /**
     * Save the uploaded file from the form to permanent storage.
     *
     * @param stdClass $data The submitted form data.
     * @param string $area 'competency' or 'lp'.
     * @param int $instanceid The competency or template ID.
     * @param string $type 'bgimage' or 'cardimage'.
     */
    public static function save_from_form(stdClass $data, string $area, int $instanceid, string $type = 'bgimage'): void {
        $elementname = self::get_form_element_name($area, $type);
        $filearea = self::get_filearea($area, $type);
        $context = context_system::instance();

        if (isset($data->$elementname)) {
            file_save_draft_area_files(
                $data->$elementname,
                $context->id,
                self::COMPONENT,
                $filearea,
                $instanceid,
                self::get_filemanager_options()
            );
        }
    }

    /**
     * Delete the built-in background and card images of one competency or template.
     *
     * The images sit in the plugin's own file areas, keyed by the instance id, apart from the
     * custom field data handler::delete_instance() removes, so without this they outlive the
     * competency or template they belong to. Called from {@see observer::competency_deleted()}
     * and {@see observer::template_deleted()}.
     *
     * @param string $area 'competency' or 'lp'.
     * @param int $instanceid The competency or template ID.
     * @return void
     */
    public static function delete_instance_files(string $area, int $instanceid): void {
        $fs = get_file_storage();
        $contextid = context_system::instance()->id;
        foreach (['bgimage', 'cardimage'] as $type) {
            $fs->delete_area_files($contextid, self::COMPONENT, self::get_filearea($area, $type), $instanceid);
        }
    }

    /**
     * Save all uploaded files (background + card image) from the form.
     *
     * @param stdClass $data The submitted form data.
     * @param string $area 'competency' or 'lp'.
     * @param int $instanceid The competency or template ID.
     */
    public static function save_all_from_form(stdClass $data, string $area, int $instanceid): void {
        self::save_from_form($data, $area, $instanceid, 'bgimage');
        self::save_from_form($data, $area, $instanceid, 'cardimage');

        if ($area === 'lp') {
            template_metadata_cache::invalidate_template($instanceid);
        }
        if ($area === 'competency') {
            competency_metadata_cache::invalidate_competency($instanceid);
        }
    }

    /**
     * Whether the current user may see the pictures of a competency or a template.
     *
     * Mirrors what the objects themselves allow. A competency's pictures follow its framework:
     * readable with competencyview or competencymanage in the framework's context, which is an
     * authenticated-user default at every category. A template's pictures are shown to learners
     * on their plans, who hold no template capability at all, so a VISIBLE template's pictures
     * go to any logged-in user, as core serves course images; a hidden template's only to those
     * who may read it in its context or who hold a plan based on it. Login itself is required by
     * the caller, local_dimensions_pluginfile().
     *
     * @param string $filearea One of the FILEAREA_* constants.
     * @param int $itemid The competency or template id the file area is keyed by.
     * @return bool
     */
    public static function can_view(string $filearea, int $itemid): bool {
        global $USER;
        if ($itemid <= 0) {
            return false;
        }
        if (in_array($filearea, [self::FILEAREA_COMPETENCY, self::FILEAREA_COMPETENCY_CARD], true)) {
            $competency = \core_competency\competency::get_record(['id' => $itemid]);
            return $competency && \core_competency\competency_framework::can_read_context($competency->get_context());
        }
        if (in_array($filearea, [self::FILEAREA_TEMPLATE, self::FILEAREA_TEMPLATE_CARD], true)) {
            $template = \core_competency\template::get_record(['id' => $itemid]);
            if (!$template) {
                return false;
            }
            if ($template->get('visible')) {
                return true;
            }
            if (\core_competency\template::can_read_context($template->get_context())) {
                return true;
            }
            return \core_competency\plan::record_exists_select(
                'templateid = :templateid AND userid = :userid',
                ['templateid' => $itemid, 'userid' => (int) $USER->id]
            );
        }
        return false;
    }

    /**
     * Get the URL of a stored image.
     *
     * @param string $area 'competency' or 'lp'.
     * @param int $instanceid The competency or template ID.
     * @param string $type 'bgimage' or 'cardimage'.
     * @return string|null The image URL or null if not found.
     */
    public static function get_image_url(string $area, int $instanceid, string $type = 'bgimage'): ?string {
        return self::get_image_urls($area, [$instanceid], $type)[$instanceid] ?? null;
    }

    /**
     * Get the URLs of the stored images of several competencies or templates, in one statement.
     *
     * @param string $area 'competency' or 'lp'.
     * @param array $instanceids The competency or template IDs.
     * @param string $type 'bgimage' or 'cardimage'.
     * @return array Instance id => image URL, only for the instances with an image.
     */
    public static function get_image_urls(string $area, array $instanceids, string $type = 'bgimage'): array {
        return self::area_image_urls(
            context_system::instance()->id,
            self::COMPONENT,
            self::get_filearea($area, $type),
            $instanceids
        );
    }

    /**
     * Get the URLs of the images customfield_picture stores for several instances.
     *
     * Its files are keyed by the data row and sit in that row's context, so there is one statement per
     * distinct context: a framework's or a category's, never one per instance.
     *
     * @param array $records Instance id => customfield_data row of the picture field, with dataid and contextid.
     * @return array Instance id => image URL, only for the instances with an image.
     */
    public static function get_external_image_urls(array $records): array {
        $bycontext = [];
        foreach ($records as $instanceid => $record) {
            if (!empty($record->dataid) && !empty($record->contextid)) {
                $bycontext[(int) $record->contextid][(int) $record->dataid] = $instanceid;
            }
        }
        $urls = [];
        foreach ($bycontext as $contextid => $instances) {
            $found = self::area_image_urls($contextid, 'customfield_picture', 'file', array_keys($instances));
            foreach ($found as $dataid => $url) {
                $urls[$instances[$dataid]] = $url;
            }
        }
        return $urls;
    }

    /**
     * The URL of the first file of each item of a file area, in one statement.
     *
     * @param int $contextid The files' context.
     * @param string $component The files' component.
     * @param string $filearea The file area.
     * @param array $itemids The item ids to look for.
     * @return array Item id => file URL, only for the items with a file.
     */
    private static function area_image_urls(int $contextid, string $component, string $filearea, array $itemids): array {
        if (!$itemids) {
            return [];
        }
        $urls = [];
        foreach (get_file_storage()->get_area_files($contextid, $component, $filearea, $itemids, '', false) as $file) {
            $urls[(int) $file->get_itemid()] ??= moodle_url::make_pluginfile_url(
                $file->get_contextid(),
                $file->get_component(),
                $file->get_filearea(),
                $file->get_itemid(),
                $file->get_filepath(),
                $file->get_filename()
            )->out();
        }
        return $urls;
    }
}
