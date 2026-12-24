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

use core_competency\competency;
use core_competency\template;
use core_external\external_api;
use local_dimensions\customfield\lp_handler;
use local_dimensions\held_lock_factory;
use local_dimensions\helper;
use local_dimensions\local\template_csv_serializer;
use local_dimensions\local\template_import_analyser;
use local_dimensions\local\template_import_verdict;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the learning plan CSV apply web service.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\apply_import_templates::class)]
final class apply_import_templates_test extends \advanced_testcase {
    /**
     * A ticked row is written, and the response comes back through clean_returnvalue() with a
     * repainted row carrying its outcome.
     *
     * @return void
     */
    public function test_apply_writes_the_ticked_row(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-1', 'shortname' => 'Induction'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-1', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);
        $draftitemid = $this->upload($csv);
        $contextid = (int) \context_system::instance()->id;

        $result = apply_import_templates::execute(
            $draftitemid,
            $contextid,
            'comma',
            'UTF-8',
            false,
            $this->tick($csv, ['t0'])
        );
        $result = external_api::clean_returnvalue(apply_import_templates::execute_returns(), $result);

        $this->assertSame(1, $result['counts']['created']);
        $this->assertSame(0, $result['counts']['failed']);
        $this->assertCount(1, $result['results']);
        $this->assertSame(template_import_verdict::OUTCOME_CREATED, $result['results'][0]['outcome']);
        $this->assertStringContainsString('data-itemkey="t0"', $result['results'][0]['html']);
        $this->assertNotFalse(template::get_record(['shortname' => 'Induction']));
    }

    /**
     * A written row comes back with nothing left to choose; a refused one, still waiting, keeps its boxes.
     *
     * The dialogue offers its Apply button while a row can be ticked, so a box on a written row offers it again.
     *
     * @return void
     */
    public function test_a_written_row_offers_no_choice(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-1', 'shortname' => 'Late', 'duedate' => '2020-01-31'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-1', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-2', 'shortname' => 'Moved'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-2', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);
        $selections = $this->tick($csv, ['t0', 't1']);
        $selections[0]['remedies'] = [template_import_verdict::REMEDY_CLEARDUEDATE];
        $selections[1]['fingerprint'] = 'stale';

        $result = apply_import_templates::execute(
            $this->upload($csv),
            (int) \context_system::instance()->id,
            'comma',
            'UTF-8',
            false,
            $selections
        );
        [$written, $refused] = $result['results'];

        $this->assertSame(template_import_verdict::OUTCOME_CREATED, $written['outcome']);
        foreach (['item-check', 'link-check', 'remedy', 'remap'] as $choice) {
            $this->assertStringNotContainsString('data-region="' . $choice . '"', $written['html']);
        }
        $this->assertStringContainsString('data-region="import-link"', $written['html']);
        $blocked = template_import_verdict::verdict_label(template_import_verdict::VERDICT_BLOCKED);
        $this->assertStringNotContainsString('>' . $blocked . '<', $written['html']);
        $this->assertStringNotContainsString('local-dimensions-tplimport-reason', $written['html']);

        $this->assertSame(template_import_verdict::OUTCOME_CHANGED, $refused['outcome']);
        $this->assertStringContainsString('data-region="item-check"', $refused['html']);
        $this->assertStringContainsString('data-region="link-check"', $refused['html']);
    }

    /**
     * A template created beside the one of the same name says nothing of that one: no differences, no reach.
     *
     * Control: the same row of the file applied as an update of the existing template says both.
     *
     * @return void
     */
    public function test_a_separate_template_says_nothing_of_the_one_it_left_alone(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        foreach (['Apart', 'Adopted'] as $name) {
            $stored = $generator->create_template(['shortname' => $name, 'description' => 'Stored text']);
            $generator->create_plan([
                'userid' => (int) $this->getDataGenerator()->create_user()->id,
                'templateid' => (int) $stored->get('id'),
            ]);
            $generator->create_template_competency([
                'templateid' => (int) $stored->get('id'),
                'competencyid' => (int) competency::get_record(['idnumber' => 'C1'])->get('id'),
            ]);
        }
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-1', 'shortname' => 'Apart', 'description' => 'File text'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-1', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-2', 'shortname' => 'Adopted', 'description' => 'File text'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-2', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);
        $selections = $this->tick($csv, ['t0', 't1']);
        $selections[0]['remedies'] = [template_import_verdict::REMEDY_CREATEHERE];
        $selections[1]['remedies'] = [template_import_verdict::REMEDY_ADOPT];

        $result = apply_import_templates::execute(
            $this->upload($csv),
            (int) \context_system::instance()->id,
            'comma',
            'UTF-8',
            true,
            $selections
        );
        [$apart, $adopted] = $result['results'];

        $this->assertSame(template_import_verdict::OUTCOME_UPDATED, $adopted['outcome'], $adopted['message']);
        $this->assertStringContainsString('local-dimensions-tplimport-diff', $adopted['html']);
        $this->assertStringContainsString('Stored text', $adopted['html']);
        $this->assertStringContainsString('local-dimensions-tplimport-blast', $adopted['html']);
        $already = template_import_verdict::link_status_label(template_import_verdict::LINK_ALREADYLINKED);
        $this->assertStringContainsString($already, $adopted['html']);

        $this->assertSame(template_import_verdict::OUTCOME_CREATED, $apart['outcome'], $apart['message']);
        $this->assertStringNotContainsString('local-dimensions-tplimport-diff', $apart['html']);
        $this->assertStringNotContainsString('Stored text', $apart['html']);
        $this->assertStringNotContainsString('local-dimensions-tplimport-blast', $apart['html']);
        $this->assertStringContainsString('data-region="import-link"', $apart['html']);
        $this->assertStringNotContainsString($already, $apart['html']);
    }

    /**
     * A written row repeats no value of the file that a choice kept out of the template.
     *
     * Control: a row with nothing to choose about its due date and its tag shows both as the file has them.
     *
     * @return void
     */
    public function test_a_written_row_repeats_no_value_the_operator_replaced(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        [$storedtag, $chosentag] = explode("\n", get_string('tag1_options', 'local_dimensions'));
        $stored = time() + YEARSECS;
        $ids = [];
        foreach (['Replaced', 'Kept', 'Taken'] as $name) {
            $ids[$name] = (int) $generator->create_template([
                'shortname' => $name,
                'description' => 'Stored text',
                'duedate' => $stored,
            ])->get('id');
            $formdata = helper::template_customfields_to_formdata(['cf_tag1' => $storedtag]);
            lp_handler::create()->instance_form_save(
                (object) (['id' => $ids[$name]] + $formdata),
                true
            );
        }
        $long = str_repeat('n', template_import_analyser::SHORTNAME_MAXLENGTH + 1);
        $rows = [];
        foreach (
            [
                ['Replaced', '2020-01-31', 'No such tag'],
                ['Kept', '2020-01-31', 'No such tag'],
                ['Taken', '2099-01-31', $chosentag],
                [$long, '', ''],
            ] as $index => [$name, $duedate, $tag]
        ) {
            $rows[] = ['rowtype' => 'template', 'template_idnumber' => "TPL-$index", 'shortname' => $name,
                'description' => 'File text', 'duedate' => $duedate, 'cf_tag1' => $tag];
        }
        $csv = $this->csv($rows);
        $selections = $this->tick($csv, ['t0', 't1', 't2', 't3']);
        $adopt = template_import_verdict::REMEDY_ADOPT;
        $selections[0]['remedies'] = [$adopt, template_import_verdict::REMEDY_CLEARDUEDATE];
        $selections[0]['remaps'] = [['token' => 'cf_tag1', 'value' => $chosentag]];
        $selections[1]['remedies'] = [$adopt, template_import_verdict::REMEDY_KEEPDUEDATE];
        $selections[1]['remaps'] = [['token' => 'cf_tag1', 'value' => '']];
        $selections[2]['remedies'] = [$adopt];
        $selections[3]['remedies'] = [template_import_verdict::REMEDY_TRUNCATE];

        $result = apply_import_templates::execute(
            $this->upload($csv),
            (int) \context_system::instance()->id,
            'comma',
            'UTF-8',
            true,
            $selections
        );
        [$replaced, $kept, $taken, $shortened] = $result['results'];

        foreach (['Replaced' => $replaced, 'Kept' => $kept, 'Taken' => $taken] as $name => $row) {
            $this->assertSame(template_import_verdict::OUTCOME_UPDATED, $row['outcome'], $row['message']);
            $this->assertStringContainsString('File text', $row['html'], $name);
        }
        $duedate = static fn(string $name): int => (int) template::get_record(['id' => $ids[$name]])->get('duedate');
        $tag = static fn(string $name): string => (string) helper::export_template_customfields($ids[$name])['cf_tag1'];
        $this->assertSame([0, $chosentag], [$duedate('Replaced'), $tag('Replaced')]);
        $this->assertSame([$stored, ''], [$duedate('Kept'), $tag('Kept')]);
        foreach ([$replaced, $kept] as $row) {
            $this->assertStringNotContainsString('>duedate<', $row['html']);
            $this->assertStringNotContainsString('>cf_tag1<', $row['html']);
            $this->assertStringNotContainsString('No such tag', $row['html']);
        }

        $this->assertSame(template_csv_serializer::parse_duedate('2099-01-31'), $duedate('Taken'));
        $this->assertStringContainsString('>duedate<', $taken['html']);
        $this->assertStringContainsString('>cf_tag1<', $taken['html']);
        $this->assertStringContainsString(s($chosentag), $taken['html']);

        $this->assertSame(template_import_verdict::OUTCOME_CREATED, $shortened['outcome'], $shortened['message']);
        $this->assertStringNotContainsString($long, $shortened['html']);
        $this->assertStringContainsString(substr($long, 1), $shortened['html']);
    }

    /**
     * A written row lists and counts the competencies ticked, not the ones left out.
     *
     * Control: the same competencies, all ticked, are all listed and counted.
     *
     * @return void
     */
    public function test_a_written_row_leaves_out_the_competencies_not_ticked(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();
        $this->getDataGenerator()->get_plugin_generator('core_competency')->create_competency([
            'competencyframeworkid' => (int) competency::get_record(['idnumber' => 'C1'])->get('competencyframeworkid'),
            'shortname' => 'Second',
            'idnumber' => 'C2',
        ]);
        $rows = [];
        foreach (['TPL-1' => 'Some', 'TPL-2' => 'All'] as $idnumber => $name) {
            $rows[] = ['rowtype' => 'template', 'template_idnumber' => $idnumber, 'shortname' => $name];
            foreach (['C1', 'C2'] as $sortorder => $competency) {
                $rows[] = ['rowtype' => 'link', 'template_idnumber' => $idnumber, 'framework_idnumber' => 'FW-1',
                    'competency_idnumber' => $competency, 'sortorder' => (string) $sortorder];
            }
        }
        $csv = $this->csv($rows);
        $selections = $this->tick($csv, ['t0', 't1']);
        $selections[0]['links'] = ['t0l0'];

        $result = apply_import_templates::execute(
            $this->upload($csv),
            (int) \context_system::instance()->id,
            'comma',
            'UTF-8',
            false,
            $selections
        );
        [$some, $all] = $result['results'];
        $reach = static fn(int $added): string => get_string('central_plans_import_row_blast', 'local_dimensions', (object) [
            'openplans' => 0,
            'frozenplans' => 0,
            'cohorts' => 0,
            'linksadded' => $added,
            'linkskept' => 0,
        ]);

        $this->assertSame(template_import_verdict::OUTCOME_CREATED, $some['outcome'], $some['message']);
        $this->assertStringContainsString('data-itemkey="t0l0"', $some['html']);
        $this->assertStringNotContainsString('data-itemkey="t0l1"', $some['html']);
        $this->assertStringContainsString($reach(1), $some['html']);

        $this->assertSame(template_import_verdict::OUTCOME_CREATED, $all['outcome'], $all['message']);
        $this->assertStringContainsString('data-itemkey="t1l1"', $all['html']);
        $this->assertStringContainsString($reach(2), $all['html']);
    }

    /**
     * The run is logged once, with its per-outcome tally.
     *
     * @return void
     */
    public function test_the_run_is_logged(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-2', 'shortname' => 'Logged'],
        ]);
        $draftitemid = $this->upload($csv);

        $sink = $this->redirectEvents();
        apply_import_templates::execute(
            $draftitemid,
            (int) \context_system::instance()->id,
            'comma',
            'UTF-8',
            false,
            $this->tick($csv, ['t0'])
        );
        $events = $sink->get_events();
        $sink->close();

        $runs = array_filter($events, static function ($event): bool {
            return $event instanceof \local_dimensions\event\templates_imported;
        });
        $this->assertCount(1, $runs);
        $run = reset($runs);
        $this->assertSame(1, $run->other['created']);
        $this->assertNotEmpty($run->get_description());
    }

    /**
     * A user without templatemanage cannot apply an import.
     *
     * @return void
     */
    public function test_a_plain_user_is_refused(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();
        $draftitemid = $this->upload($this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-3', 'shortname' => 'Anything'],
        ]));

        $this->setUser($this->getDataGenerator()->create_user());

        $this->expectException(\required_capability_exception::class);
        apply_import_templates::execute($draftitemid, (int) \context_system::instance()->id, 'comma', 'UTF-8', false, []);
    }

    /**
     * An import is refused, with its own message and nothing written, while another one holds the lock.
     *
     * @return void
     */
    public function test_an_import_is_refused_while_another_runs(): void {
        global $CFG, $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-5', 'shortname' => 'Waiting'],
        ]);
        $selections = $this->tick($csv, ['t0']);
        $contextid = (int) \context_system::instance()->id;
        $draftitemid = $this->upload($csv);
        require_once(__DIR__ . '/../fixtures/held_lock_factory.php');
        $CFG->lock_factory = '\\local_dimensions\\held_lock_factory';
        held_lock_factory::$held = ['template_import'];
        try {
            apply_import_templates::execute($draftitemid, $contextid, 'comma', 'UTF-8', false, $selections);
            $this->fail('An import ran beside another one.');
        } catch (\moodle_exception $e) {
            $this->assertSame('central_plans_import_busy', $e->errorcode);
        } finally {
            held_lock_factory::$held = [];
        }
        $this->assertFalse($DB->record_exists('competency_template', ['shortname' => 'Waiting']));

        // Control: the same request once the other import has ended.
        $result = apply_import_templates::execute($draftitemid, $contextid, 'comma', 'UTF-8', false, $selections);
        $this->assertSame(1, $result['counts']['created']);
        $this->assertTrue($DB->record_exists('competency_template', ['shortname' => 'Waiting']));
    }

    /**
     * Applying nothing is legal and writes nothing.
     *
     * @return void
     */
    public function test_an_empty_selection_writes_nothing(): void {
        global $DB;

        $this->resetAfterTest();
        $this->setAdminUser();
        $this->prepare_site();
        $draftitemid = $this->upload($this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-4', 'shortname' => 'Untouched'],
        ]));

        $before = $DB->count_records('competency_template');
        $result = apply_import_templates::execute(
            $draftitemid,
            (int) \context_system::instance()->id,
            'comma',
            'UTF-8',
            false,
            []
        );
        $result = external_api::clean_returnvalue(apply_import_templates::execute_returns(), $result);

        $this->assertSame([], $result['results']);
        $this->assertSame(0, $result['counts']['created']);
        $this->assertSame($before, $DB->count_records('competency_template'));
    }

    /**
     * Seed the plugin fields, one structure and one competency.
     *
     * @return void
     */
    private function prepare_site(): void {
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $generator->create_framework(['shortname' => 'FW', 'idnumber' => 'FW-1']);
        $generator->create_competency([
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'First',
            'idnumber' => 'C1',
        ]);
    }

    /**
     * Build the selections a preview of this file would produce for the named items.
     *
     * @param string $csv The CSV text.
     * @param array $itemkeys The item keys to tick.
     * @return array
     */
    private function tick(string $csv, array $itemkeys): array {
        $plan = (new template_import_analyser(
            template_csv_serializer::parse($csv),
            \context_system::instance(),
            false
        ))->analyse();

        $selections = [];
        foreach ($itemkeys as $itemkey) {
            $item = $plan->get_item($itemkey);
            $links = [];
            foreach ($item['links'] as $linkkey => $link) {
                if (!empty($link['preselected'])) {
                    $links[] = $linkkey;
                }
            }
            $selections[] = [
                'itemkey' => $itemkey,
                'verdict' => $item['verdict'],
                'fingerprint' => $item['fingerprint'],
                'remedies' => [],
                'links' => $links,
            ];
        }
        return $selections;
    }

    /**
     * Put a CSV into the current user's draft area, as the upload form would.
     *
     * @param string $content The CSV text.
     * @return int The draft item id.
     */
    private function upload(string $content): int {
        global $USER;

        $draftitemid = file_get_unused_draft_itemid();
        get_file_storage()->create_file_from_string([
            'contextid' => \context_user::instance($USER->id)->id,
            'component' => 'user',
            'filearea' => 'draft',
            'itemid' => $draftitemid,
            'filepath' => '/',
            'filename' => 'templates.csv',
        ], $content);
        return $draftitemid;
    }

    /**
     * Build a CSV whose header is the real export header, from partial row maps.
     *
     * @param array $rows Each an array of column token => cell value; absent tokens are empty.
     * @return string
     */
    private function csv(array $rows): string {
        $headers = template_csv_serializer::headers(false);
        $lines = [$this->encode($headers)];
        foreach ($rows as $row) {
            $cells = [];
            foreach ($headers as $header) {
                $cells[] = (string) ($row[$header] ?? '');
            }
            $lines[] = $this->encode($cells);
        }
        return implode("\n", $lines) . "\n";
    }

    /**
     * Encode one CSV row, quoting every cell.
     *
     * @param array $cells The cell values.
     * @return string
     */
    private function encode(array $cells): string {
        return implode(',', array_map(static function ($cell): string {
            return '"' . str_replace('"', '""', (string) $cell) . '"';
        }, $cells));
    }
}
