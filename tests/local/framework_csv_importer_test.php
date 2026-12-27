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

namespace local_dimensions\local;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use local_dimensions\customfield\competency_handler;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the context-aware framework CSV importer.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\local\framework_csv_importer::class)]
final class framework_csv_importer_test extends \advanced_testcase {
    /**
     * Build a source framework with a two-level tree and one custom-field value, export it, then
     * delete it (framework idnumbers are globally unique) so the CSV can be re-imported cleanly.
     *
     * @return string The exported CSV.
     */
    private function source_csv(): string {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['shortname' => 'Skills', 'idnumber' => 'SKILL']);
        $fwid = (int) $framework->get('id');
        $root = $ccg->create_competency(['competencyframeworkid' => $fwid, 'shortname' => 'Comms', 'idnumber' => 'CM']);
        $child = $ccg->create_competency([
            'competencyframeworkid' => $fwid,
            'parentid' => (int) $root->get('id'),
            'shortname' => 'Writing',
            'idnumber' => 'CM-W',
        ]);
        $formdata = (object) (['id' => (int) $child->get('id')] + helper::customfields_to_formdata([
            'cf_tag1' => explode("\n", get_string('tag1_options', 'local_dimensions'))[0],
            'cf_textcolor' => '112233',
        ]));
        competency_handler::create()->instance_form_save($formdata, true);

        $csv = framework_csv_serializer::export_framework($fwid, false)['content'];
        api::delete_framework($fwid);
        return $csv;
    }

    /**
     * Import into a course-category context (which the core tool cannot do) and check the result.
     *
     * @return void
     */
    public function test_import_into_coursecat(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);

        $csv = $this->source_csv();
        $category = $this->getDataGenerator()->create_category();
        $catcontext = \context_coursecat::instance($category->id);

        $parsed = framework_csv_serializer::parse($csv);
        $result = (new framework_csv_importer($parsed, $catcontext, false))->import();

        $this->assertSame(2, $result['competencycount']);
        $framework = new competency_framework($result['frameworkid']);
        $this->assertSame((int) $catcontext->id, (int) $framework->get('contextid'));
        $this->assertSame('SKILL', $framework->get('idnumber'));
        $this->assertGreaterThan(0, (int) $framework->get('scaleid'));

        // Tree and idnumbers reconstructed.
        $competencies = competency::get_records(['competencyframeworkid' => $result['frameworkid']], 'path, sortorder');
        $byidnumber = [];
        foreach ($competencies as $competency) {
            $byidnumber[$competency->get('idnumber')] = $competency;
        }
        $this->assertArrayHasKey('CM', $byidnumber);
        $this->assertArrayHasKey('CM-W', $byidnumber);
        $this->assertSame((int) $byidnumber['CM']->get('id'), (int) $byidnumber['CM-W']->get('parentid'));

        // Custom fields round-tripped onto the new competency.
        $cf = helper::export_competency_customfields((int) $byidnumber['CM-W']->get('id'));
        $this->assertSame(explode("\n", get_string('tag1_options', 'local_dimensions'))[0], $cf['cf_tag1']);
        $this->assertSame('112233', $cf['cf_textcolor']);
    }

    /**
     * Re-importing with updateexisting matches the framework + competencies by idnumber, no duplicates.
     *
     * @return void
     */
    public function test_updateexisting_no_duplicates(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);

        $csv = $this->source_csv();
        $context = \context_system::instance();

        $first = (new framework_csv_importer(framework_csv_serializer::parse($csv), $context, false))->import();
        $second = (new framework_csv_importer(framework_csv_serializer::parse($csv), $context, true))->import();

        // Same framework updated in place; only one framework with this idnumber in the context.
        $this->assertSame($first['frameworkid'], $second['frameworkid']);
        $frameworks = competency_framework::get_records(['idnumber' => 'SKILL', 'contextid' => $context->id]);
        $this->assertCount(1, $frameworks);
        $this->assertCount(2, competency::get_records(['competencyframeworkid' => $first['frameworkid']]));
    }

    /**
     * A plain core-tool CSV (only the 14 columns, no cf_* extension) imports fine, leaving
     * the custom fields unset — proving the format is a backward-compatible superset.
     *
     * @return void
     */
    public function test_import_core_csv_without_customfields(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);

        // Build a core-format CSV (14 columns only). Quote every field so the embedded JSON and the
        // comma inside the scale values survive; the reader unquotes them.
        $encode = static function (array $row): string {
            return implode(',', array_map(static function ($cell): string {
                return '"' . str_replace('"', '""', (string) $cell) . '"';
            }, $row));
        };
        $csv = $encode(framework_csv_serializer::CORE_HEADERS) . "\n"
            . $encode([
                '', 'COREFW', 'Core FW', '', '1', 'Not good,Good',
                '[{"scaleid":"0"},{"id":2,"scaledefault":1,"proficient":1}]',
                '', '', '', '', '', '1', 'competency',
            ]) . "\n"
            . $encode(['', 'ROOTC', 'Root C', '', '1', '', '', '', '0', '', '', '', '', '']) . "\n";

        $parsed = framework_csv_serializer::parse($csv);
        $this->assertNotNull($parsed['framework']);
        $this->assertArrayHasKey('ROOTC', $parsed['competencies']);
        $this->assertSame([], $parsed['competencies']['ROOTC']->cf);

        $result = (new framework_csv_importer($parsed, \context_system::instance(), false))->import();
        $this->assertSame(1, $result['competencycount']);
        $competencies = competency::get_records(['competencyframeworkid' => $result['frameworkid']]);
        $competency = reset($competencies);
        $cf = helper::export_competency_customfields((int) $competency->get('id'));
        $this->assertSame('', $cf['cf_tag1']);
        $this->assertSame('', $cf['cf_textcolor']);
    }

    /**
     * Build a parsed CSV with a framework scale and one competency carrying its own scale.
     *
     * @param string $fwscale Framework scale values.
     * @param string $compscale Competency scale values ('' inherits the framework's).
     * @param string $compshortname Competency shortname ('' makes the importer refuse the file).
     * @return array The parsed CSV.
     */
    private function parsed_with_scales(string $fwscale, string $compscale, string $compshortname = 'Scale C'): array {
        $encode = static function (array $row): string {
            return implode(',', array_map(static function ($cell): string {
                return '"' . str_replace('"', '""', (string) $cell) . '"';
            }, $row));
        };
        $config = '[{"scaleid":"0"},{"id":2,"scaledefault":1,"proficient":1}]';
        $csv = $encode(framework_csv_serializer::CORE_HEADERS) . "\n"
            . $encode(['', 'SCFW', 'Scale FW', '', '1', $fwscale, $config, '', '', '', '', '', '1', 'competency']) . "\n"
            . $encode([
                '', 'SCC', $compshortname, '', '1', $compscale, $compscale === '' ? '' : $config, '', '0', '', '', '', '', '',
            ]) . "\n";
        return framework_csv_serializer::parse($csv);
    }

    /**
     * A user who manages competencies in one category only.
     *
     * @param \context $context The category context.
     * @return void
     */
    private function become_category_competency_manager(\context $context): void {
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $context->id, true);
        $user = $this->getDataGenerator()->create_user();
        role_assign($roleid, $user->id, $context->id);
        $this->setUser($user);
    }

    /**
     * Row counts that a refused import must leave unchanged.
     *
     * @return int[]
     */
    private function write_counts(): array {
        global $DB;
        return [
            $DB->count_records('competency_framework'),
            $DB->count_records('competency'),
            $DB->count_records('scale'),
        ];
    }

    /**
     * An imported scale item is stored as plain text, and an admin still creates the scale.
     *
     * @return void
     */
    public function test_a_new_global_scale_is_created_from_cleaned_items(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();

        $parsed = $this->parsed_with_scales('Low,<img src=x onerror=alert(1)>High', '');
        $result = (new framework_csv_importer($parsed, \context_system::instance(), false))->import();

        $scaleid = (int) competency_framework::get_record(['id' => $result['frameworkid']])->get('scaleid');
        $this->assertSame('Low,High', $DB->get_field('scale', 'scale', ['id' => $scaleid]));
        $this->assertSame('0', (string) $DB->get_field('scale', 'courseid', ['id' => $scaleid]));
    }

    /**
     * A category manager without site scale management cannot make the import create a site scale,
     * and nothing is written, not even the rows imported before the scale was needed.
     *
     * Run inside a transaction of the caller, where a refusal that came after the first write could not undo it alone:
     * the caller's transaction would no longer commit. PHPUnit opens one itself on PostgreSQL only.
     *
     * @return void
     */
    public function test_a_category_manager_cannot_create_a_global_scale(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $this->getDataGenerator()->create_scale(['scale' => 'Not yet,Competent']);
        $category = $this->getDataGenerator()->create_category();
        $context = \context_coursecat::instance($category->id);
        $this->become_category_competency_manager($context);

        // The framework reuses the existing scale; the competency then needs a new one.
        $parsed = $this->parsed_with_scales('Not yet,Competent', 'Brand,New');
        $before = $this->write_counts();
        $callers = $DB->start_delegated_transaction();
        try {
            (new framework_csv_importer($parsed, $context, false))->import();
            $this->fail('A new site scale must be refused.');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_frameworks_import_scalenotallowed', $e->errorcode);
            $this->assertStringContainsString('Brand,New', $e->getMessage());
        }
        $this->assertSame($before, $this->write_counts());
        $callers->allow_commit();
    }

    /**
     * A row without a short name is refused for that, before the import asks whether its scale may be created.
     *
     * @return void
     */
    public function test_a_nameless_row_is_refused_before_its_scale_is_asked(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $this->getDataGenerator()->create_scale(['scale' => 'Not yet,Competent']);
        $category = $this->getDataGenerator()->create_category();
        $context = \context_coursecat::instance($category->id);
        $this->become_category_competency_manager($context);

        $before = $this->write_counts();
        $codes = [];
        foreach (['', 'Named'] as $shortname) {
            $parsed = $this->parsed_with_scales('Not yet,Competent', 'Brand,New', $shortname);
            try {
                (new framework_csv_importer($parsed, $context, false))->import();
                $this->fail('Imported');
            } catch (\moodle_exception $e) {
                $codes[] = $e->errorcode;
            }
        }
        // Control: the named row is refused for its scale.
        $this->assertSame(['central_frameworks_import_rows', 'central_frameworks_import_scalenotallowed'], $codes);
        $this->assertSame($before, $this->write_counts());
    }

    /**
     * The same manager can import when a matching site scale already exists.
     *
     * @return void
     */
    public function test_a_category_manager_reuses_an_existing_global_scale(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $scale = $this->getDataGenerator()->create_scale(['scale' => 'Not yet,Competent']);
        $category = $this->getDataGenerator()->create_category();
        $context = \context_coursecat::instance($category->id);
        $this->become_category_competency_manager($context);

        $before = $this->write_counts();
        $result = (new framework_csv_importer($this->parsed_with_scales('Not yet,Competent', ''), $context, false))->import();

        $this->assertSame(1, $result['competencycount']);
        $framework = competency_framework::get_record(['id' => $result['frameworkid']]);
        $this->assertSame((int) $scale->id, (int) $framework->get('scaleid'));
        $this->assertSame($before[2], $this->write_counts()[2]);
    }

    /**
     * A framework row without scale values is refused rather than given an empty scale.
     *
     * @return void
     */
    public function test_an_empty_framework_scale_is_refused(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $before = $this->write_counts();
        try {
            (new framework_csv_importer($this->parsed_with_scales('', ''), \context_system::instance(), false))->import();
            $this->fail('An empty framework scale must be refused.');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_frameworks_import_emptyscale', $e->errorcode);
        }
        $this->assertSame($before, $this->write_counts());
    }

    /**
     * Import a one-competency CSV whose row names the given rule class.
     *
     * @param string $ruletype The class name in the ruletype column.
     * @param string $idnumber The framework idnumber (globally unique).
     * @return competency The imported competency.
     */
    private function import_rule_row(string $ruletype, string $idnumber): competency {
        $encode = static function (array $row): string {
            return implode(',', array_map(static function ($cell): string {
                return '"' . str_replace('"', '""', (string) $cell) . '"';
            }, $row));
        };
        $config = '[{"scaleid":"0"},{"id":2,"scaledefault":1,"proficient":1}]';
        $csv = $encode(framework_csv_serializer::CORE_HEADERS) . "\n"
            . $encode(['', $idnumber, 'Rule FW', '', '1', 'Not good,Good', $config, '', '', '', '', '', '1', 'competency']) . "\n"
            . $encode(['', $idnumber . '-C', 'Rule C', '', '1', '', '', $ruletype, '1', 'null', '', 'E1', '', '']) . "\n";
        $result = (new framework_csv_importer(
            framework_csv_serializer::parse($csv),
            \context_system::instance(),
            false
        ))->import();
        return competency::get_record(['competencyframeworkid' => $result['frameworkid'], 'idnumber' => $idnumber . '-C']);
    }

    /**
     * A ruletype that names a class which is not a competency rule is never called.
     *
     * @return void
     */
    public function test_a_ruletype_that_is_not_a_competency_rule_is_not_called(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        require_once(__DIR__ . '/../fixtures/csv_foreign_rule.php');
        csv_foreign_rule::$called = false;

        $competency = $this->import_rule_row(csv_foreign_rule::class, 'FOREIGN');

        $this->assertFalse(csv_foreign_rule::$called);
        $this->assertNull($competency->get('ruletype'));
    }

    /**
     * Control: a genuine rule class from the CSV is applied.
     *
     * @return void
     */
    public function test_a_competency_rule_ruletype_is_applied(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        $competency = $this->import_rule_row(\core_competency\competency_rule_all::class, 'GENUINE');

        $this->assertSame(\core_competency\competency_rule_all::class, $competency->get('ruletype'));
    }

    /**
     * A caller without the capability is refused before the importer provisions any custom field.
     *
     * @return void
     */
    public function test_a_caller_without_the_capability_provisions_nothing(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $parsed = $this->parsed_with_scales('Not good,Good', '');
        $sql = 'SELECT f.id
                  FROM {customfield_field} f
                  JOIN {customfield_category} c ON c.id = f.categoryid
                 WHERE c.component = :component AND c.area = :area';
        $params = ['component' => 'local_dimensions', 'area' => 'competency'];
        // Start from nothing provisioned so the arm has force whatever the site did before.
        foreach ($DB->get_fieldset_sql($sql, $params) as $fieldid) {
            $DB->delete_records('customfield_field', ['id' => $fieldid]);
        }
        $before = count($DB->get_fieldset_sql($sql, $params));

        $this->setUser($this->getDataGenerator()->create_user());
        try {
            (new framework_csv_importer($parsed, \context_system::instance(), false))->import();
            $this->fail('An import without the capability must be refused');
        } catch (\required_capability_exception $e) {
            $this->assertInstanceOf(\required_capability_exception::class, $e);
        }
        $this->assertCount($before, $DB->get_fieldset_sql($sql, $params));

        // Control: an administrator's import provisions the fields.
        $this->setAdminUser();
        (new framework_csv_importer($parsed, \context_system::instance(), false))->import();
        $this->assertGreaterThan($before, count($DB->get_fieldset_sql($sql, $params)));
    }

    /**
     * An update leaves a hidden structure hidden, and takes an emptied description and rule as they are; a new
     * structure is visible.
     *
     * @return void
     */
    public function test_an_update_keeps_hiding_and_takes_emptied_cells(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $context = \context_system::instance();
        $csv = $this->source_csv();
        $id = (new framework_csv_importer(framework_csv_serializer::parse($csv), $context, false))->import()['frameworkid'];
        $framework = new competency_framework($id);
        $this->assertTrue((bool) $framework->get('visible'), 'A new structure is visible');
        $framework->set('visible', 0);
        $framework->update();
        $root = competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM']);
        $root->set('description', 'Described');
        $root->set('ruletype', \core_competency\competency_rule_all::class);
        $root->set('ruleoutcome', competency::OUTCOME_EVIDENCE);
        $root->update();

        // Control: the file as exported now keeps both.
        $current = framework_csv_serializer::parse(framework_csv_serializer::export_framework($id, false)['content']);
        (new framework_csv_importer($current, $context, true))->import();
        $root = competency::get_record(['id' => $root->get('id')]);
        $this->assertSame('Described', $root->get('description'));
        $this->assertSame(\core_competency\competency_rule_all::class, $root->get('ruletype'));

        // The first file has no rule, and its description is emptied here.
        $emptied = framework_csv_serializer::parse($csv);
        $emptied['competencies']['CM']->description = '';
        (new framework_csv_importer($emptied, $context, true))->import();
        $root = competency::get_record(['id' => $root->get('id')]);
        $this->assertSame('', $root->get('description'));
        $this->assertNull($root->get('ruletype'));
        $this->assertSame(competency::OUTCOME_NONE, (int) $root->get('ruleoutcome'));
        $this->assertFalse((bool) (new competency_framework($id))->get('visible'), 'Still hidden');
    }

    /**
     * A structure and its competencies keep each of core's text formats through the export and the import, and a
     * format core does not accept is refused with nothing written, on either kind of row.
     *
     * @return void
     */
    public function test_text_formats_survive_and_others_are_refused(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $context = \context_system::instance();
        $id = (new framework_csv_importer(framework_csv_serializer::parse($this->source_csv()), $context, false))
            ->import()['frameworkid'];

        foreach ([FORMAT_MOODLE, FORMAT_HTML, FORMAT_PLAIN, FORMAT_MARKDOWN] as $format) {
            $framework = new competency_framework($id);
            $framework->set('descriptionformat', $format);
            $framework->update();
            $root = competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM']);
            $root->set('descriptionformat', $format);
            $root->update();
            $csv = framework_csv_serializer::export_framework($id, false)['content'];
            \core_competency\api::delete_framework($id);

            $id = (new framework_csv_importer(framework_csv_serializer::parse($csv), $context, false))->import()['frameworkid'];
            $this->assertSame((int) $format, (int) (new competency_framework($id))->get('descriptionformat'));
            $root = competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM']);
            $this->assertSame((int) $format, (int) $root->get('descriptionformat'));
        }

        // Updating in place, so that a write would show: the stored rows stay as they are.
        $csv = framework_csv_serializer::export_framework($id, false)['content'];
        $before = $this->write_counts();
        foreach (['3', '99', 'html', '1x'] as $cell) {
            foreach (['SKILL', 'CM'] as $idnumber) {
                $parsed = framework_csv_serializer::parse($this->with_format($csv, $idnumber, $cell));
                try {
                    (new framework_csv_importer($parsed, $context, true))->import();
                    $this->fail("The format '{$cell}' was imported on {$idnumber}.");
                } catch (\moodle_exception $e) {
                    $this->assertSame('central_frameworks_import_rows', $e->errorcode, $cell);
                    $this->assertStringContainsString(
                        get_string('central_frameworks_import_rows_format', 'local_dimensions', $idnumber),
                        $e->getMessage()
                    );
                }
                $this->assertSame($before, $this->write_counts());
                $this->assertSame((int) FORMAT_MARKDOWN, (int) (new competency_framework($id))->get('descriptionformat'));
                $root = competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM']);
                $this->assertSame((int) FORMAT_MARKDOWN, (int) $root->get('descriptionformat'));
            }
        }
    }

    /**
     * A structure's row with no ID number and a bad format is named by its row in the file, in the import and in the form.
     *
     * @return void
     */
    public function test_a_row_without_an_id_number_is_named_by_its_line(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $csv = $this->with_format($this->source_csv(), 'SKILL', 'html');
        $named = framework_csv_importer::row_problems(framework_csv_serializer::parse($csv));
        $this->assertSame(get_string('central_frameworks_import_rows_format', 'local_dimensions', 'SKILL'), $named, 'Control');

        // The structure's row moved to the end, so that its place in the file is not the first one; no name either.
        $lines = explode("\n", trim($csv));
        $row = str_getcsv($lines[1], ',', '"', '');
        $this->assertSame('SKILL', $row[1]);
        $row[1] = '';
        $row[2] = '';
        unset($lines[1]);
        $lines[] = implode(',', array_map(static fn(string $cell): string => '"' . str_replace('"', '""', $cell) . '"', $row));
        $parsed = framework_csv_serializer::parse(implode("\n", $lines) . "\n");
        $expected = get_string(
            'central_frameworks_import_rows_format',
            'local_dimensions',
            get_string('central_frameworks_import_rows_line', 'local_dimensions', count($lines))
        );
        $this->assertStringContainsString((string) count($lines), $expected);
        $this->assertSame($expected, framework_csv_importer::row_problems($parsed));
        try {
            (new framework_csv_importer($parsed, \context_system::instance(), false))->import();
            $this->fail('The row was imported.');
        } catch (\moodle_exception $e) {
            $this->assertStringContainsString($expected, $e->getMessage());
        }
    }

    /**
     * An empty format cell says nothing: what is created gets core's own default, HTML, and what is updated keeps the
     * format it has.
     *
     * @return void
     */
    public function test_an_empty_format_takes_the_default_or_keeps_the_stored_one(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $context = \context_system::instance();
        $csv = $this->with_format($this->with_format($this->source_csv(), 'SKILL', ''), 'CM', ' ');
        $formats = function (int $id): array {
            $root = competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM']);
            return [
                (int) (new competency_framework($id))->get('descriptionformat'),
                (int) $root->get('descriptionformat'),
                (string) $root->get('description'),
            ];
        };

        $parsed = framework_csv_serializer::parse($csv);
        $parsed['competencies']['CM']->description = 'Created';
        $id = (new framework_csv_importer($parsed, $context, false))->import()['frameworkid'];
        $this->assertSame([(int) FORMAT_HTML, (int) FORMAT_HTML, 'Created'], $formats($id));

        $framework = new competency_framework($id);
        $framework->set('descriptionformat', FORMAT_MARKDOWN);
        $framework->update();
        $root = competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM']);
        $root->set('descriptionformat', FORMAT_PLAIN);
        $root->update();
        $parsed = framework_csv_serializer::parse($csv);
        $parsed['competencies']['CM']->description = 'Updated';
        (new framework_csv_importer($parsed, $context, true))->import();
        $this->assertSame([(int) FORMAT_MARKDOWN, (int) FORMAT_PLAIN, 'Updated'], $formats($id));
    }

    /**
     * An exported file with the format cell of one row changed.
     *
     * @param string $csv The file.
     * @param string $idnumber The row's ID number.
     * @param string $cell The new cell.
     * @return string
     */
    private function with_format(string $csv, string $idnumber, string $cell): string {
        $changed = 0;
        $lines = [];
        foreach (explode("\n", trim($csv)) as $line) {
            $row = str_getcsv($line, ',', '"', '');
            if ($row[1] === $idnumber) {
                $row[4] = $cell;
                $changed++;
            }
            $quoted = array_map(static fn(string $value): string => '"' . str_replace('"', '""', $value) . '"', $row);
            $lines[] = implode(',', $quoted);
        }
        $this->assertSame(1, $changed, $idnumber);
        return implode("\n", $lines) . "\n";
    }

    /**
     * A file with a competency no chain of parents links to the structure is refused whole, by the import and by
     * the form, naming the rows; the same file with the parent corrected is imported.
     *
     * @return void
     */
    public function test_competencies_without_a_way_to_the_structure_are_refused(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $context = \context_system::instance();
        $good = framework_csv_serializer::parse($this->source_csv());
        $cases = [
            'a parent the file does not have' => ['CM-W' => 'GONE'],
            'a circle' => ['CM' => 'CM-W'],
        ];
        $before = $this->write_counts();
        foreach ($cases as $label => $parents) {
            $parsed = $good;
            $parsed['competencies'] = array_map(static fn($row) => clone $row, $good['competencies']);
            foreach ($parents as $idnumber => $parent) {
                $parsed['competencies'][$idnumber]->parentidnumber = $parent;
            }
            try {
                (new framework_csv_importer($parsed, $context, false))->import();
                $this->fail("Imported with $label");
            } catch (\moodle_exception $e) {
                $this->assertSame('central_frameworks_import_rows', $e->errorcode, $label);
                $this->assertStringContainsString('CM-W', $e->getMessage());
            }
            $this->assertSame($before, $this->write_counts(), $label);
        }
        $this->assertSame(2, (new framework_csv_importer($good, $context, false))->import()['competencycount'], 'Control');
        $this->assertSame('', framework_csv_importer::row_problems($good));
    }

    /**
     * What a page stored while the import was running is dropped once it is committed.
     *
     * @return void
     */
    public function test_the_caches_are_cleared_after_the_commit(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $context = \context_system::instance();
        $csv = $this->source_csv();
        $id = (new framework_csv_importer(framework_csv_serializer::parse($csv), $context, false))->import()['frameworkid'];
        $competencyid = (int) competency::get_record(['competencyframeworkid' => $id, 'idnumber' => 'CM-W'])->get('id');

        // Standing in for the page: it stores what it read before the commit, after each clearing inside the import.
        \core\event\manager::phpunit_replace_observers([[
            'eventname' => '*',
            'callback' => static function () use ($competencyid): void {
                \cache::make('local_dimensions', 'competency_metadata')->set($competencyid, ['tag1' => 'Stale']);
                \cache::make('local_dimensions', 'competency_scss')->set('css_' . $competencyid, 'stale');
            },
            'priority' => -1000,
        ]]);
        (new framework_csv_importer(framework_csv_serializer::parse($csv), $context, true))->import();

        $this->assertFalse(\cache::make('local_dimensions', 'competency_metadata')->get($competencyid));
        $this->assertFalse(\cache::make('local_dimensions', 'competency_scss')->get('css_' . $competencyid));
    }

    /**
     * A row the import would drop is refused with everything else, each kind named in one message: no short name
     * (and with it whatever is under it), no ID number, an ID number two rows have. An empty row is no row.
     *
     * @return void
     */
    public function test_rows_the_import_would_drop_are_refused(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $context = \context_system::instance();
        $config = '[{"scaleid":"0"},{"id":2,"scaledefault":1,"proficient":1}]';
        $csv = static function (array $rows) use ($config): string {
            $lines = [
                framework_csv_serializer::CORE_HEADERS,
                ['', 'DROP', 'Structure', '', '1', 'No,Yes', $config, '', '', '', '', '', '1', 'competency'],
            ];
            foreach ($rows as [$parent, $idnumber, $shortname]) {
                $lines[] = array_pad([$parent, $idnumber, $shortname], 14, '');
            }
            return implode("\n", array_map(static fn(array $row): string => implode(',', array_map(
                static fn($cell): string => '"' . str_replace('"', '""', $cell) . '"',
                $row
            )), $lines)) . "\n";
        };
        $good = [['', 'A', 'Parent'], ['A', 'A1', 'Child'], ['', 'B', 'Other'], ['', '', '']];
        $cases = [
            'no short name' => [[0, ['', 'A', '']], ['A']],
            'no ID number' => [[1, ['A', '', 'Child']], ['4', 'Child']],
            'neither' => [[1, ['A', '', '']], ['4']],
            'a repeated ID number' => [[2, ['', 'A1', 'Other']], ['A1']],
        ];
        $before = $this->write_counts();
        foreach ($cases as $label => [[$position, $row], $named]) {
            try {
                (new framework_csv_importer(
                    framework_csv_serializer::parse($csv(array_replace($good, [$position => $row]))),
                    $context,
                    false
                ))->import();
                $this->fail("Imported with $label");
            } catch (\moodle_exception $e) {
                $this->assertSame('central_frameworks_import_rows', $e->errorcode, $label);
                foreach ($named as $name) {
                    $this->assertMatchesRegularExpression('/\b' . $name . '\b/', $e->getMessage(), $label);
                }
            }
            $this->assertSame($before, $this->write_counts(), $label);
        }
        $result = (new framework_csv_importer(framework_csv_serializer::parse($csv($good)), $context, false))->import();
        $this->assertSame(3, $result['competencycount'], 'Control');
    }

    /**
     * The scale's id is stored as text on the structure and on a competency with a scale of its own: core's dialogue compares it
     * with a select's value, and opens without the marks over a number.
     *
     * Change that must make it fail: write the number.
     *
     * @return void
     */
    public function test_a_scale_is_stored_as_cores_dialogue_reads_it(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        $parsed = $this->parsed_with_scales('Not yet,Competent', 'Low,High');
        $frameworkid = (new framework_csv_importer($parsed, \context_system::instance(), false))->import()['frameworkid'];

        $framework = new competency_framework($frameworkid);
        $competency = competency::get_record(['competencyframeworkid' => $frameworkid]);
        $this->assertNotSame((int) $framework->get('scaleid'), (int) $competency->get('scaleid'), 'Premise');
        foreach ([$framework, $competency] as $stored) {
            $config = json_decode($stored->get('scaleconfiguration'));
            $this->assertSame((string) (int) $stored->get('scaleid'), $config[0]->scaleid);
            $this->assertSame(1, $config[1]->scaledefault);
        }
    }

    /**
     * While another import has the site's lock nothing is written, whatever structure it is of; once it is over the same import
     * goes through, and hands the lock back.
     *
     * Change that must make it fail: import without asking for the lock, or keep it.
     *
     * @return void
     */
    public function test_one_import_at_a_time(): void {
        global $CFG;
        require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
        $this->resetAfterTest();
        $this->setAdminUser();
        $context = \context_system::instance();
        $parsed = $this->parsed_with_scales('Brand,New', '');
        $CFG->lock_factory = \local_dimensions\held_lock_factory::class;
        \local_dimensions\held_lock_factory::$held = ['framework_import'];
        \local_dimensions\held_lock_factory::$taken = [];
        \local_dimensions\held_lock_factory::$released = [];
        $before = $this->write_counts();
        try {
            try {
                (new framework_csv_importer($parsed, $context, false))->import();
                $this->fail('Imported beside another');
            } catch (\moodle_exception $e) {
                $this->assertSame('central_frameworks_import_busy', $e->errorcode);
            }
            $this->assertSame($before, $this->write_counts());

            \local_dimensions\held_lock_factory::$held = [];
            $this->assertSame(1, (new framework_csv_importer($parsed, $context, false))->import()['competencycount'], 'Control');
            $this->assertContains('framework_import', \local_dimensions\held_lock_factory::$taken);
            $this->assertContains('framework_import', \local_dimensions\held_lock_factory::$released);

            // An import that is refused under the lock hands it back too.
            \local_dimensions\held_lock_factory::$released = [];
            try {
                (new framework_csv_importer($parsed, $context, false))->import();
                $this->fail('Imported twice');
            } catch (\moodle_exception $e) {
                $this->assertSame('central_frameworks_import_takenhere', $e->errorcode);
            }
            $this->assertContains('framework_import', \local_dimensions\held_lock_factory::$released);
        } finally {
            \local_dimensions\held_lock_factory::$held = [];
        }
    }

    /**
     * The ID number is asked for again once the lock is had: the import waited for may have been of the same structure, or have
     * made the scale this one needs.
     *
     * Change that must make it fail: trust what the form asked before the wait.
     *
     * @return void
     */
    public function test_the_id_number_is_asked_again_under_the_lock(): void {
        global $CFG;
        require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $context = \context_system::instance();
        $parsed = $this->parsed_with_scales('Brand,New', '');
        $other = $this->parsed_with_scales('Brand,New', '');
        $CFG->lock_factory = \local_dimensions\held_lock_factory::class;
        \local_dimensions\held_lock_factory::$held = [];
        $made = [];
        \local_dimensions\held_lock_factory::$meanwhile = static function () use ($other, $context, &$made): void {
            $made = (new framework_csv_importer($other, $context, false))->import();
        };
        $before = $this->write_counts();
        try {
            (new framework_csv_importer($parsed, $context, false))->import();
            $this->fail('Imported over the other');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_frameworks_import_takenhere', $e->errorcode);
        } finally {
            \local_dimensions\held_lock_factory::$meanwhile = null;
        }
        $this->assertSame(1, $made['competencycount'], 'Premise: the other one was imported');
        $this->assertSame([$before[0] + 1, $before[1] + 1, $before[2] + 1], $this->write_counts(), 'The other one alone');

        // Control: the same file updates what the other made.
        $result = (new framework_csv_importer($this->parsed_with_scales('Brand,New', ''), $context, true))->import();
        $this->assertSame($made['frameworkid'], $result['frameworkid']);
    }

    /**
     * Take a category's context away, as the end of its deletion by somebody else does. The structure that is being imported is
     * in a transaction still open, so the deletion finds none to take with it.
     *
     * @param \context $context The category's context.
     * @return void
     */
    private function lose_context(\context $context): void {
        global $DB;
        $this->assertSame(CONTEXT_COURSECAT, (int) $context->contextlevel);
        $DB->delete_records('context', ['id' => $context->id]);
    }

    /**
     * A category deleted while its import waits for another, or while it writes, refuses the import whole: its structure would be
     * where nobody can open or delete it.
     *
     * Change that must make it fail: trust the context the request has read, before the first write or after the last.
     *
     * @return void
     */
    public function test_a_category_deleted_meanwhile_refuses_the_import(): void {
        global $CFG;
        require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
        // The importer's transaction must be the outermost one, as it is in a request.
        $this->preventResetByRollback();
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $dg = $this->getDataGenerator();
        $CFG->lock_factory = \local_dimensions\held_lock_factory::class;
        \local_dimensions\held_lock_factory::$held = [];
        $refused = function (\context $context): void {
            $before = $this->write_counts();
            try {
                (new framework_csv_importer($this->parsed_with_scales('Brand,New', ''), $context, false))->import();
                $this->fail('Imported into a category that is gone');
            } catch (\moodle_exception $e) {
                $this->assertSame('category_gone', $e->errorcode);
            }
            $this->assertSame($before, $this->write_counts());
        };

        $waited = \context_coursecat::instance((int) $dg->create_category()->id);
        $created = 0;
        $observe = static function (?\Closure $then) use (&$created): void {
            \core\event\manager::phpunit_replace_observers([[
                'eventname' => '\core\event\competency_framework_created',
                'callback' => static function () use (&$created, $then): void {
                    $created++;
                    $then && $then();
                },
            ]]);
        };
        $observe(null);
        \local_dimensions\held_lock_factory::$meanwhile = fn() => $this->lose_context($waited);
        try {
            $refused($waited);
        } finally {
            \local_dimensions\held_lock_factory::$meanwhile = null;
        }
        $this->assertSame(0, $created, 'Refused before the first write');

        $written = \context_coursecat::instance((int) $dg->create_category()->id);
        $observe(fn() => $this->lose_context($written));
        $refused($written);
        $this->assertSame(1, $created, 'Premise: it was deleted once the structure was written');

        $observe(null);
        $context = \context_coursecat::instance((int) $dg->create_category()->id);
        $result = (new framework_csv_importer($this->parsed_with_scales('Brand,New', ''), $context, false))->import();
        $made = new competency_framework($result['frameworkid']);
        $this->assertSame((int) $context->id, (int) $made->get('contextid'), 'Control');
    }

    /**
     * The ID number of a structure whose category was deleted under it is taken, and no more is said of it: core's
     * get_context() throws for it, which the form would show in place of the field's error.
     *
     * Change that must make it fail: ask the structure for its context.
     *
     * @return void
     */
    public function test_the_id_number_of_a_structure_without_its_category_is_taken(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $context = \context_coursecat::instance((int) $dg->create_category(['name' => 'Old school'])->id);
        $dg->get_plugin_generator('core_competency')->create_framework(['idnumber' => 'LEFT', 'contextid' => $context->id]);
        $site = \context_system::instance();
        $this->assertSame(
            'central_frameworks_import_idnumbertakenin',
            framework_csv_importer::idnumber_problem('LEFT', $site, false)['key'],
            'Control: the category is there'
        );

        $this->lose_context($context);
        \context_helper::reset_caches();
        foreach ([false, true] as $updateexisting) {
            $this->assertSame(
                ['key' => 'central_frameworks_import_idnumbertaken', 'a' => 'LEFT'],
                framework_csv_importer::idnumber_problem('LEFT', $site, $updateexisting)
            );
        }
        $this->assertNull(framework_csv_importer::idnumber_problem('FREE', $site, false), 'Control: a free one');
    }

    /**
     * Of many rows with the same mistake the first twenty are named, and the rest counted.
     *
     * Change that must make it fail: name them all.
     *
     * @return void
     */
    public function test_a_long_list_of_rows_is_cut(): void {
        $this->resetAfterTest();
        $parsed = $this->parsed_with_scales('Not yet,Competent', '');
        $row = reset($parsed['competencies']);
        $nameless = static function (int $count) use ($parsed, $row): array {
            $rows = [];
            for ($i = 1; $i <= $count; $i++) {
                $rows["N$i"] = (object) (['idnumber' => "N$i", 'shortname' => ''] + (array) $row);
            }
            return ['competencies' => $rows] + $parsed;
        };
        $names = static fn(int $count): string => implode(', ', array_map(static fn(int $i): string => "N$i", range(1, $count)));
        $said = static fn(string $rows): string => get_string('central_frameworks_import_rows_noname', 'local_dimensions', $rows);

        $this->assertSame($said($names(20)), framework_csv_importer::row_problems($nameless(20)), 'Control');
        $this->assertSame(
            $said(get_string('central_frameworks_import_rows_more', 'local_dimensions', ['rows' => $names(20), 'more' => 3])),
            framework_csv_importer::row_problems($nameless(23))
        );
    }
}
