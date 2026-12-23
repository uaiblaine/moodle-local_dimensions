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

namespace local_dimensions;

use local_dimensions\customfield\lp_handler;
use PHPUnit\Framework\Attributes\CoversMethod;

/**
 * Tests for the plugin-side data copy behind full template duplication.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversMethod(\local_dimensions\helper::class, 'copy_template_plugin_data')]
final class helper_duplicate_test extends \advanced_testcase {
    /**
     * Resolve an lp-area field id by shortname.
     *
     * Both-areas fields (colors, tags, filters) reuse the same shortname in the
     * competency area, so a bare shortname lookup on customfield_field matches
     * two rows — scope by category component/area instead.
     *
     * @param string $shortname Custom-field shortname.
     * @return int Field id.
     */
    private function lp_field_id(string $shortname): int {
        global $DB;
        $sql = "SELECT f.id
                  FROM {customfield_field} f
                  JOIN {customfield_category} c ON c.id = f.categoryid
                 WHERE c.component = :component AND c.area = :area AND f.shortname = :shortname";
        return (int) $DB->get_field_sql($sql, [
            'component' => 'local_dimensions',
            'area' => helper::AREA_LP,
            'shortname' => $shortname,
        ], MUST_EXIST);
    }

    /**
     * Custom field rows, embedded files and built-in images are all copied.
     *
     * @return void
     */
    public function test_copies_customfields_embedded_files_and_builtin_images(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enablecustomscss', 1, 'local_dimensions');
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $sourceid = (int) $lpg->create_template(['shortname' => 'Source'])->get('id');
        $targetid = (int) $lpg->create_template(['shortname' => 'Copy'])->get('id');

        // Seed one select, one text and the SCSS textarea field on the source.
        $formdata = (object) [
            'id' => $sourceid,
            'customfield_' . constants::CFIELD_DISPLAYMODE => 2,
            'customfield_' . constants::CFIELD_CUSTOMBGCOLOR => '#112233',
            'customfield_' . constants::CFIELD_CUSTOMSCSS . '_editor' => [
                'text' => '.hero { color: red; }',
                'format' => FORMAT_PLAIN,
            ],
        ];
        lp_handler::create()->instance_form_save($formdata, true);

        $fs = get_file_storage();
        $syscontextid = \core\context\system::instance()->id;

        // A built-in card image, keyed by the template id.
        $fs->create_file_from_string([
            'contextid' => $syscontextid,
            'component' => picture_manager::COMPONENT,
            'filearea' => picture_manager::FILEAREA_TEMPLATE_CARD,
            'itemid' => $sourceid,
            'filepath' => '/',
            'filename' => 'card.png',
        ], 'card-bytes');

        // A file embedded in the SCSS textarea data row, keyed by the data row id, not the template id.
        $scssfieldid = $this->lp_field_id(constants::CFIELD_CUSTOMSCSS);
        $sourcedata = $DB->get_record(
            'customfield_data',
            ['fieldid' => $scssfieldid, 'instanceid' => $sourceid],
            '*',
            MUST_EXIST
        );
        $fs->create_file_from_string([
            'contextid' => $syscontextid,
            'component' => 'customfield_textarea',
            'filearea' => 'value',
            'itemid' => (int) $sourcedata->id,
            'filepath' => '/',
            'filename' => 'embedded.png',
        ], 'embedded-bytes');

        helper::copy_template_plugin_data($sourceid, $targetid);

        // Select value copied (1-based option index in intvalue).
        $copiedmode = $DB->get_record(
            'customfield_data',
            ['fieldid' => $this->lp_field_id(constants::CFIELD_DISPLAYMODE), 'instanceid' => $targetid],
            '*',
            MUST_EXIST
        );
        $this->assertSame(2, (int) $copiedmode->intvalue);

        // Text value copied to both the datafield and the mirror column.
        $copiedcolor = $DB->get_record(
            'customfield_data',
            ['fieldid' => $this->lp_field_id(constants::CFIELD_CUSTOMBGCOLOR), 'instanceid' => $targetid],
            '*',
            MUST_EXIST
        );
        $this->assertSame('#112233', $copiedcolor->charvalue);
        $this->assertSame('#112233', $copiedcolor->value);

        // Embedded file re-keyed to the new data row id; source untouched.
        $copieddata = $DB->get_record(
            'customfield_data',
            ['fieldid' => $scssfieldid, 'instanceid' => $targetid],
            '*',
            MUST_EXIST
        );
        $this->assertNotEquals((int) $sourcedata->id, (int) $copieddata->id);
        $this->assertSame('.hero { color: red; }', $copieddata->value);
        $copiedfile = $fs->get_file(
            $syscontextid,
            'customfield_textarea',
            'value',
            (int) $copieddata->id,
            '/',
            'embedded.png'
        );
        $this->assertNotEmpty($copiedfile);
        $this->assertSame('embedded-bytes', $copiedfile->get_content());
        $this->assertNotEmpty(
            $fs->get_file($syscontextid, 'customfield_textarea', 'value', (int) $sourcedata->id, '/', 'embedded.png')
        );

        // Built-in card image copied to the new template id.
        $copiedcard = $fs->get_file(
            $syscontextid,
            picture_manager::COMPONENT,
            picture_manager::FILEAREA_TEMPLATE_CARD,
            $targetid,
            '/',
            'card.png'
        );
        $this->assertNotEmpty($copiedcard);
        $this->assertSame('card-bytes', $copiedcard->get_content());
    }

    /**
     * Re-running the copy replaces rows/files instead of colliding or duplicating.
     *
     * @return void
     */
    public function test_copy_is_idempotent(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $sourceid = (int) $lpg->create_template(['shortname' => 'Source'])->get('id');
        $targetid = (int) $lpg->create_template(['shortname' => 'Copy'])->get('id');

        $formdata = (object) [
            'id' => $sourceid,
            'customfield_' . constants::CFIELD_DISPLAYMODE => 2,
        ];
        lp_handler::create()->instance_form_save($formdata, true);

        helper::copy_template_plugin_data($sourceid, $targetid);
        helper::copy_template_plugin_data($sourceid, $targetid);

        $rows = $DB->get_records(
            'customfield_data',
            ['fieldid' => $this->lp_field_id(constants::CFIELD_DISPLAYMODE), 'instanceid' => $targetid]
        );
        $this->assertCount(1, $rows);
        $this->assertSame(2, (int) reset($rows)->intvalue);
    }

    /**
     * Replacing a target row the target already had deletes the files embedded in that row.
     *
     * They are keyed by the replaced row's id, which nothing references once the row is gone.
     *
     * @return void
     */
    public function test_replacing_a_target_row_deletes_its_embedded_files(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enablecustomscss', 1, 'local_dimensions');
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $sourceid = (int) $lpg->create_template(['shortname' => 'Source'])->get('id');
        $targetid = (int) $lpg->create_template(['shortname' => 'Copy'])->get('id');

        // Both templates hold their own SCSS, each row with a file embedded in it.
        $fs = get_file_storage();
        $syscontextid = \core\context\system::instance()->id;
        $scssfieldid = $this->lp_field_id(constants::CFIELD_CUSTOMSCSS);
        $datarows = [];
        foreach ([$sourceid => 'source.png', $targetid => 'stale.png'] as $templateid => $filename) {
            $formdata = (object) [
                'id' => $templateid,
                'customfield_' . constants::CFIELD_CUSTOMSCSS . '_editor' => [
                    'text' => ".t{$templateid} { color: red; }",
                    'format' => FORMAT_PLAIN,
                ],
            ];
            lp_handler::create()->instance_form_save($formdata, false);
            $datarows[$templateid] = (int) $DB->get_field(
                'customfield_data',
                'id',
                ['fieldid' => $scssfieldid, 'instanceid' => $templateid],
                MUST_EXIST
            );
            $fs->create_file_from_string([
                'contextid' => $syscontextid,
                'component' => 'customfield_textarea',
                'filearea' => 'value',
                'itemid' => $datarows[$templateid],
                'filepath' => '/',
                'filename' => $filename,
            ], $filename);
        }

        helper::copy_template_plugin_data($sourceid, $targetid);

        $newrowid = (int) $DB->get_field(
            'customfield_data',
            'id',
            ['fieldid' => $scssfieldid, 'instanceid' => $targetid],
            MUST_EXIST
        );
        $this->assertNotSame($datarows[$targetid], $newrowid);
        $this->assertSame(
            [],
            $fs->get_area_files($syscontextid, 'customfield_textarea', 'value', $datarows[$targetid], 'id', false),
            'The replaced row kept its embedded files'
        );
        // Control: the source row's file reached the new row, and the source kept its own.
        $this->assertNotEmpty($fs->get_file($syscontextid, 'customfield_textarea', 'value', $newrowid, '/', 'source.png'));
        $this->assertNotEmpty(
            $fs->get_file($syscontextid, 'customfield_textarea', 'value', $datarows[$sourceid], '/', 'source.png')
        );
    }

    /**
     * A source with no plugin data leaves the target untouched (no rows, no files).
     *
     * @return void
     */
    public function test_source_without_data_is_a_noop(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $sourceid = (int) $lpg->create_template(['shortname' => 'Bare'])->get('id');
        $targetid = (int) $lpg->create_template(['shortname' => 'Copy'])->get('id');

        helper::copy_template_plugin_data($sourceid, $targetid);

        $this->assertSame(0, $DB->count_records('customfield_data', ['instanceid' => $targetid]));
    }

    /**
     * A copy starts without the ID number the CSV import knows its original by, so an update of the original
     * still finds one template; an ID number the copy already has is left alone.
     *
     * @return void
     */
    public function test_the_id_number_is_not_copied(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $save = static function (int $id, array $values): void {
            lp_handler::create()->instance_form_save(
                (object) (['id' => $id] + helper::template_customfields_to_formdata($values)),
                true
            );
        };
        $sourceid = (int) $lpg->create_template(['shortname' => 'Source'])->get('id');
        $save($sourceid, ['template_idnumber' => 'TPL-1', 'cf_bgcolor' => '#112233']);
        $copyid = (int) $lpg->create_template(['shortname' => 'Copy'])->get('id');
        $namedid = (int) $lpg->create_template(['shortname' => 'Named copy'])->get('id');
        $save($namedid, ['template_idnumber' => 'TPL-2']);

        helper::copy_template_plugin_data($sourceid, $copyid);
        helper::copy_template_plugin_data($sourceid, $namedid);

        $of = static fn(int $id): array => template_metadata_cache::get_template_metadata($id);
        $this->assertSame('TPL-1', $of($sourceid)['idnumber']);
        $this->assertSame('', (string) $of($copyid)['idnumber']);
        $this->assertSame('TPL-2', $of($namedid)['idnumber']);
        foreach ([$copyid, $namedid] as $id) {
            $this->assertSame('#112233', $of($id)['bgcolor'], 'Control: the other fields are copied');
        }
        $this->assertSame(1, $DB->count_records('customfield_data', [
            'fieldid' => $this->lp_field_id(constants::CFIELD_TEMPLATE_IDNUMBER),
            'charvalue' => 'TPL-1',
        ]));
    }
}
