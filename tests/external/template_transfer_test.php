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
use core_competency\template_competency;
use core_external\external_api;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use local_dimensions\local\template_csv_importer;
use local_dimensions\local\template_import_verdict;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tests that a file of learning plan templates made by the plugin's export is previewed and imported whole.
 *
 * Each step is the web service the hub calls, and what is applied is read from the preview's own HTML, as
 * plans_transfer.js reads it.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(preview_import_templates::class)]
#[CoversClass(apply_import_templates::class)]
#[CoversClass(template_csv_importer::class)]
final class template_transfer_test extends \advanced_testcase {
    /** @var string[] Core's text formats: Moodle, HTML, plain text and Markdown. */
    private const array FORMATS = [FORMAT_MOODLE, FORMAT_HTML, FORMAT_PLAIN, FORMAT_MARKDOWN];

    /**
     * Drop the handler's cached field list, which would outlive the rollback of the rows it holds.
     *
     * @return void
     */
    protected function tearDown(): void {
        lp_handler::create()->reset_configuration_cache();
        parent::tearDown();
    }

    /**
     * A template of each text format comes back from its own export with its format, its text and its competency.
     *
     * Change that must make it fail: compare the format as a number with core's constants, which are strings.
     *
     * @return void
     */
    public function test_an_exported_file_is_imported_whole(): void {
        $csv = $this->exported();
        [$draftitemid, $rows, $counts] = $this->preview($csv);

        $this->assertSame(count(self::FORMATS), $counts['create'], 'Rows the preview creates');
        $this->assertSame(count(self::FORMATS), $counts['selectable']);
        $result = $this->apply($draftitemid, $rows);

        $this->assertSame(count(self::FORMATS), $result['counts']['created']);
        foreach (self::FORMATS as $format) {
            $template = template::get_record(['shortname' => 'Format ' . $format]);
            $this->assertNotFalse($template, 'Format ' . $format);
            $this->assertSame((int) $format, (int) $template->get('descriptionformat'));
            $this->assertSame('Text ' . $format, $template->get('description'));
            $this->assertSame(1, template_competency::count_competencies($template->get('id')));
        }

        // The same file again finds nothing to change, its format included.
        [, , $counts] = $this->preview($csv);
        $this->assertSame(count(self::FORMATS), $counts['insync']);
    }

    /**
     * Format cells core has no text format for.
     *
     * @return array Data sets of [cell].
     */
    public static function refused_provider(): array {
        return ['the retired wiki format' => ['3'], 'no format' => ['99'], 'a word' => ['html'], 'a number and a word' => ['1x']];
    }

    /**
     * A row whose format core does not accept is blocked with its reason, and applying it anyway writes nothing.
     *
     * @param string $cell The format cell.
     * @return void
     */
    #[DataProvider('refused_provider')]
    public function test_a_format_core_does_not_accept_is_refused(string $cell): void {
        global $DB;
        $csv = $this->exported();
        $count = 0;
        $changed = str_replace('"Text 1","1"', '"Text 1","' . $cell . '"', $csv, $count);
        $this->assertSame(1, $count, 'The row of the HTML format is in the file');

        [$draftitemid, $rows, $counts] = $this->preview($changed);
        $this->assertSame(1, $counts['blocked']);
        $refused = array_values(array_filter($rows, fn(array $row): bool => $row['verdict'] === 'blocked'));
        $this->assertCount(1, $refused);
        $this->assertStringContainsString(
            s(template_import_verdict::reason_label(template_import_verdict::REASON_INVALIDFORMAT)),
            $refused[0]['html']
        );

        $result = $this->apply($draftitemid, $refused);
        $this->assertSame(1, $result['counts']['skipped']);
        $this->assertSame(0, $DB->count_records('competency_template'));

        // Control: the row with the format it was exported with is written, by the same calls.
        [$draftitemid, $rows] = $this->preview($csv);
        $same = array_filter($rows, fn(array $row): bool => $row['itemkey'] === $refused[0]['itemkey']);
        $result = $this->apply($draftitemid, $same);
        $this->assertSame(1, $result['counts']['created']);
        $this->assertSame(1, $DB->count_records('competency_template'));
    }

    /**
     * Export a template of each format with a competency, then delete the templates.
     *
     * @return string The file the export service made.
     */
    private function exported(): string {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $generator->create_framework(['idnumber' => 'FW-1']);
        $competency = $generator->create_competency([
            'competencyframeworkid' => $framework->get('id'),
            'idnumber' => 'C1',
        ]);
        $ids = [];
        foreach (self::FORMATS as $format) {
            $template = $generator->create_template([
                'shortname' => 'Format ' . $format,
                'description' => 'Text ' . $format,
                'descriptionformat' => $format,
            ]);
            $ids[] = (int) $template->get('id');
            api::add_competency_to_template($template->get('id'), $competency->get('id'));
            lp_handler::create()->instance_form_save((object) (['id' => $template->get('id')]
                + helper::template_customfields_to_formdata(['template_idnumber' => 'TPL-' . $format])), true);
        }
        $export = export_templates::execute(implode(',', $ids), \context_system::instance()->id);
        $export = external_api::clean_returnvalue(export_templates::execute_returns(), $export);
        foreach ($ids as $id) {
            api::delete_template($id);
        }
        return $export['content'];
    }

    /**
     * Upload a file and preview it, reading each row as the hub's script does.
     *
     * @param string $csv The file.
     * @return array The draft item id, the rows (itemkey, verdict, fingerprint, links and html) and the counts.
     */
    private function preview(string $csv): array {
        global $USER;
        $draftitemid = file_get_unused_draft_itemid();
        get_file_storage()->create_file_from_string([
            'contextid' => \context_user::instance($USER->id)->id,
            'component' => 'user',
            'filearea' => 'draft',
            'itemid' => $draftitemid,
            'filepath' => '/',
            'filename' => 'templates.csv',
        ], $csv);
        $preview = external_api::clean_returnvalue(
            preview_import_templates::execute_returns(),
            preview_import_templates::execute($draftitemid, \context_system::instance()->id)
        );

        $rows = [];
        foreach (array_slice(explode('data-region="import-row"', $preview['html']), 1) as $html) {
            $row = ['html' => $html];
            foreach (['itemkey', 'verdict', 'fingerprint'] as $name) {
                $this->assertSame(1, preg_match('/data-' . $name . '="([^"]*)"/', $html, $match), $name);
                $row[$name] = $match[1];
            }
            preg_match_all('/data-region="import-link" data-itemkey="([^"]+)"/', $html, $links);
            $row['links'] = $links[1];
            $rows[] = $row;
        }
        return [$draftitemid, $rows, $preview['counts']];
    }

    /**
     * Apply rows of a preview.
     *
     * @param int $draftitemid The uploaded file.
     * @param array $rows Rows of preview().
     * @return array The service's answer.
     */
    private function apply(int $draftitemid, array $rows): array {
        $selections = array_map(
            fn(array $row): array => array_diff_key($row, ['html' => true]) + ['remedies' => [], 'remaps' => []],
            array_values($rows)
        );
        return external_api::clean_returnvalue(
            apply_import_templates::execute_returns(),
            apply_import_templates::execute(
                $draftitemid,
                \context_system::instance()->id,
                'comma',
                'UTF-8',
                false,
                $selections
            )
        );
    }
}
