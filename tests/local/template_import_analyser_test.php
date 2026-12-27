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

use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use local_dimensions\output\central\template_import_preview;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the learning plan import analyser, starting with its zero-writes guarantee.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\local\template_import_analyser::class)]
final class template_import_analyser_test extends \advanced_testcase {
    /**
     * Analysing a file that exercises every verdict writes nothing at all.
     *
     * The snapshot includes customfield_field and customfield_category because the analyser must
     * never provision fields: ensure_custom_fields_exist() inserts into both, so a stray call shows
     * up here.
     *
     * @return void
     */
    public function test_analyse_writes_nothing(): void {
        global $DB;

        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['shortname' => 'FW', 'idnumber' => 'FW-1']);
        $competency = $ccg->create_competency([
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'First',
            'idnumber' => 'C1',
        ]);
        $existing = $ccg->create_template(['shortname' => 'Existing', 'description' => '']);
        $this->set_template_idnumber((int) $existing->get('id'), 'TPL-1');
        $ccg->create_template(['shortname' => 'Taken']);

        // The fields must already exist: the analyser reports a missing field, it never creates one.
        $this->assertNotNull(helper::find_field_by_shortname(
            \local_dimensions\constants::CFIELD_TEMPLATE_IDNUMBER,
            helper::AREA_LP
        ));

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-1', 'shortname' => 'Existing renamed'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-1', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-2', 'shortname' => 'Brand new'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-2', 'framework_idnumber' => 'GONE',
             'competency_idnumber' => 'X9', 'sortorder' => '0'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-3', 'shortname' => 'Taken'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-4', 'shortname' => 'Late',
             'duedate' => '2001-01-01'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-5', 'shortname' => ''],
            ['rowtype' => 'link', 'template_idnumber' => 'NOBODY', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);

        $before = $this->snapshot();
        $plan = $this->analyse($csv, \context_system::instance(), true);
        $after = $this->snapshot();

        $this->assertSame($before['counts'], $after['counts']);
        $this->assertEquals($before['templates'], $after['templates']);

        // And the fixture really did exercise the range, so the proof is not vacuous.
        $verdicts = [];
        foreach ($plan->get_items() as $item) {
            $verdicts[$item['verdict']] = true;
        }
        $this->assertArrayHasKey(
            template_import_verdict::VERDICT_UPDATE,
            $verdicts,
            $this->describe($plan->get_item('t0'))
        );
        $this->assertArrayHasKey(template_import_verdict::VERDICT_BLOCKED, $verdicts);
        $this->assertArrayHasKey(template_import_verdict::VERDICT_CONFLICT, $verdicts);
        $this->assertArrayHasKey(template_import_verdict::VERDICT_ORPHANLINK, $verdicts);
        $matchedlinks = $plan->get_item('t0')['links'];
        $matchedlink = reset($matchedlinks);
        $this->assertSame((int) $competency->get('id'), $matchedlink['competencyid']);
        // Its structure is named by ID number, so the link reaches the exact tier, not a fallback.
        $this->assertSame(template_import_verdict::LINK_MATCHED, $matchedlink['status']);
        $this->assertSame(template_import_verdict::CONFIDENCE_EXACT, $matchedlink['confidence']);
    }

    /**
     * A row matching nothing on the site is a create, ticked by default.
     *
     * @return void
     */
    public function test_an_unmatched_row_is_a_create(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-NEW', 'shortname' => 'Brand new'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));

        $this->assertSame(template_import_verdict::VERDICT_CREATE, $item['verdict']);
        $this->assertSame(0, $item['matchedid']);
        $this->assertTrue($item['selectable']);
        $this->assertTrue($item['preselected']);
    }

    /**
     * A plan whose competencies are all missing is blocked: importing it would create an empty
     * template that looks like the real thing.
     *
     * @return void
     */
    public function test_a_plan_with_no_structure_here_is_blocked(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-NEW', 'shortname' => 'Needs structure'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-NEW', 'framework_idnumber' => 'ABSENT',
             'framework_shortname' => 'Absent structure', 'competency_idnumber' => 'C9', 'sortorder' => '0'],
        ]);

        $plan = $this->analyse($csv, \context_system::instance(), false);
        $item = $this->first_item($plan);

        $this->assertSame(template_import_verdict::VERDICT_BLOCKED, $item['verdict']);
        $this->assertSame(template_import_verdict::REASON_STRUCTUREMISSING, $item['reason']);
        $this->assertFalse($item['selectable']);
        $this->assertSame(
            [['idnumber' => 'ABSENT', 'shortname' => 'Absent structure']],
            $plan->get_missing_structures()
        );
    }

    /**
     * A template with no competency rows at all is a legitimate export and is not blocked:
     * the roll-up only fires when competencies were named and none of them resolved.
     *
     * @return void
     */
    public function test_a_template_with_no_links_is_not_blocked(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-EMPTY', 'shortname' => 'No competencies'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));

        $this->assertSame(template_import_verdict::VERDICT_CREATE, $item['verdict']);
        $this->assertSame(0, $item['linkstotal']);
    }

    /**
     * A competency that moved to another structure is reported as a hint, never matched across
     * structures: the same ID number in another structure is a different competency.
     *
     * @return void
     */
    public function test_a_competency_in_another_structure_is_only_a_hint(): void {
        $site = $this->prepare_site();
        $other = $site['generator']->create_framework(['shortname' => 'Other', 'idnumber' => 'FW-2']);
        $site['generator']->create_competency([
            'competencyframeworkid' => (int) $other->get('id'),
            'shortname' => 'Moved',
            'idnumber' => 'C-MOVED',
        ]);

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-NEW', 'shortname' => 'Wants moved'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-NEW', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C-MOVED', 'sortorder' => '0'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $link = reset($item['links']);

        $this->assertSame(template_import_verdict::LINK_MISSINGCOMPETENCY, $link['status']);
        $this->assertSame(0, $link['competencyid']);
        $this->assertStringContainsString('Other', $link['detail']);
    }

    /**
     * A file ID number that matches nothing here, against a context that already holds a
     * template with the same name, is a conflict offering both ways out.
     *
     * @return void
     */
    public function test_a_taken_shortname_is_a_conflict_offering_adopt(): void {
        $site = $this->prepare_site();
        $site['generator']->create_template(['shortname' => 'Induction']);

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-IND', 'shortname' => 'Induction'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $remedies = array_column($item['remedies'], 'remedy');

        $this->assertSame(template_import_verdict::VERDICT_CONFLICT, $item['verdict']);
        $this->assertSame(template_import_verdict::REASON_SHORTNAMETAKEN, $item['reason']);
        $this->assertContains(template_import_verdict::REMEDY_ADOPT, $remedies);
        $this->assertContains(template_import_verdict::REMEDY_CREATEHERE, $remedies);
        $this->assertTrue($item['selectable']);
        $this->assertFalse($item['preselected']);
    }

    /**
     * Updating the template that uses the name is offered with what it would change and whom it reaches, and the
     * decision is bound to them.
     *
     * Changes that must make it fail: return the conflict before the differences are worked out.
     *
     * @return void
     */
    public function test_adopting_a_template_shows_what_it_changes(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Induction', 'description' => 'Stored']);
        $templateid = (int) $stored->get('id');
        $site['generator']->create_plan([
            'userid' => $this->getDataGenerator()->create_user()->id,
            'templateid' => $templateid,
            'status' => \core_competency\plan::STATUS_ACTIVE,
        ]);
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-IND', 'shortname' => 'Induction',
             'description' => 'From the file'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-IND', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $this->assertSame(template_import_verdict::REASON_SHORTNAMETAKEN, $item['reason'], $this->describe($item));
        $changes = array_column($item['diff'], null, 'field');
        $this->assertSame(['field' => 'description', 'from' => 'Stored', 'to' => 'From the file'], $changes['description']);
        $this->assertSame('TPL-IND', $changes['template_idnumber']['to']);
        $this->assertSame(1, $item['blast']['openplans']);
        $this->assertSame(1, $item['blast']['linksadded']);

        // The row says so, under the choice it belongs to.
        $row = template_import_preview::export_row($item);
        $this->assertTrue($row['hasdiff']);
        $this->assertSame(get_string('central_plans_import_row_ifupdated', 'local_dimensions'), $row['ifupdated']);

        // Another manager edits the template: the decision was made on something else.
        $stored->set('description', 'Edited since');
        $stored->update();
        $after = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $this->assertNotSame($item['fingerprint'], $after['fingerprint']);
    }

    /**
     * The later of two rows that name one template is refused, and says which row it repeats: one ID number, one
     * existing template, or one name when a row has no ID number to tell the two apart.
     *
     * Two new templates of one name with an ID number each are two templates (the control), as an export writes them.
     *
     * @return void
     */
    public function test_a_later_row_of_the_same_template_is_refused(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Stored', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-E');
        $rows = [
            ['template_idnumber' => 'TPL-N', 'shortname' => 'New first'],
            ['template_idnumber' => 'TPL-N', 'shortname' => 'New second'],
            ['template_idnumber' => 'TPL-E', 'shortname' => 'By its ID number'],
            ['shortname' => 'Stored'],
            ['shortname' => 'By name'],
            ['shortname' => 'By name'],
            ['template_idnumber' => 'TPL-1', 'shortname' => 'Twin'],
            ['template_idnumber' => 'TPL-2', 'shortname' => 'Twin'],
        ];
        $csv = $this->csv(array_map(fn(array $row): array => ['rowtype' => 'template'] + $row, $rows));

        $items = array_values($this->analyse($csv, \context_system::instance(), true)->get_items());

        foreach ([0 => 1, 2 => 3, 4 => 5] as $earlier => $later) {
            $this->assertTrue($items[$earlier]['selectable'], $this->describe($items[$earlier]));
            $this->assertFalse($items[$later]['selectable'], $this->describe($items[$later]));
            $this->assertSame(template_import_verdict::VERDICT_BLOCKED, $items[$later]['verdict']);
            $this->assertSame(
                get_string('central_plans_import_detail_row', 'local_dimensions', $items[$earlier]['rownumber']),
                $items[$later]['detail']
            );
        }
        $this->assertTrue($items[6]['selectable']);
        $this->assertTrue($items[7]['selectable'], $this->describe($items[7]));
    }

    /**
     * Two names that differ in case alone are one template where the site's database compares them without case, and
     * two where it does not: the next import looks them up that way.
     *
     * @return void
     */
    public function test_names_are_compared_as_the_database_does(): void {
        global $DB;
        $site = $this->prepare_site();
        $site['generator']->create_template(['shortname' => 'CASE']);
        $found = $DB->record_exists('competency_template', ['shortname' => 'case']);
        $csv = $this->csv([
            ['rowtype' => 'template', 'shortname' => 'By name'],
            ['rowtype' => 'template', 'shortname' => 'by NAME'],
        ]);

        $items = array_values($this->analyse($csv, \context_system::instance(), true)->get_items());

        $this->assertTrue($items[0]['selectable']);
        $this->assertSame(!$found, $items[1]['selectable'], $this->describe($items[1]));
    }

    /**
     * A row whose name is taken by a template that another row updates may only create its own.
     *
     * @return void
     */
    public function test_a_template_another_row_updates_is_not_offered(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Taken', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-A');
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-B', 'shortname' => 'Taken'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-A', 'shortname' => 'Renamed'],
        ]);

        $items = array_values($this->analyse($csv, \context_system::instance(), true)->get_items());

        $this->assertSame([template_import_verdict::REMEDY_CREATEHERE], array_column($items[0]['remedies'], 'remedy'));
        $this->assertSame([], $items[0]['diff']);
        $this->assertSame('', template_import_preview::export_row($items[0])['ifupdated']);
        $this->assertSame(template_import_verdict::VERDICT_UPDATE, $items[1]['verdict']);
    }

    /**
     * Every decision a row waits for is in its row: the long name, the ID number used elsewhere and the past date.
     *
     * @return void
     */
    public function test_every_decision_of_a_row_is_shown(): void {
        global $PAGE;
        $site = $this->prepare_site();
        $category = \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $elsewhere = $site['generator']->create_template(['shortname' => 'Elsewhere', 'contextid' => $category->id]);
        $this->set_template_idnumber((int) $elsewhere->get('id'), 'TPL-X');
        $csv = $this->csv([[
            'rowtype' => 'template', 'template_idnumber' => 'TPL-X', 'duedate' => '2020-01-31',
            'shortname' => str_repeat('x', template_import_analyser::SHORTNAME_MAXLENGTH + 1),
        ]]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));

        $this->assertSame(
            [
                template_import_verdict::REMEDY_TRUNCATE,
                template_import_verdict::REMEDY_CREATEHERE,
                template_import_verdict::REMEDY_CLEARDUEDATE,
                template_import_verdict::REMEDY_SHIFTDUEDATE,
            ],
            array_column($item['remedies'], 'remedy')
        );
        $html = $PAGE->get_renderer('core')->render_from_template(
            'local_dimensions/central/plans_import_row',
            template_import_preview::export_row($item)
        );
        foreach (['shortnametoolong', 'contextmismatch', 'duedatepast'] as $reason) {
            $this->assertStringContainsString(s(template_import_verdict::reason_label($reason)), $html, $reason);
        }
        // One group of radios per decision, or a choice in one would undo the choice in another.
        preg_match_all('/<input type="radio"[^>]* name="([^"]+)"/', $html, $names);
        $this->assertSame([1, 1, 2], array_values(array_count_values($names[1])));
    }

    /**
     * A past date the same-named template already has is kept by default: only a template created beside it needs
     * another one.
     *
     * @return void
     */
    public function test_a_past_date_the_template_has_is_kept(): void {
        global $DB;
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Taken', 'description' => '']);
        $past = template_csv_serializer::parse_duedate('2020-01-31');
        $DB->set_field('competency_template', 'duedate', $past, ['id' => $stored->get('id')]);
        $selected = function (string $duedate): array {
            $item = $this->first_item($this->analyse($this->csv([
                ['rowtype' => 'template', 'template_idnumber' => 'TPL-K', 'shortname' => 'Taken', 'duedate' => $duedate],
            ]), \context_system::instance(), false));
            return array_column(array_filter($item['remedies'], fn(array $remedy): bool => $remedy['selected']), 'remedy');
        };

        $adopt = template_import_verdict::REMEDY_ADOPT;
        $this->assertSame([$adopt, template_import_verdict::REMEDY_KEEPDUEDATE], $selected('2020-01-31'));
        // Control: another past date is cleared by default.
        $this->assertSame([$adopt, template_import_verdict::REMEDY_CLEARDUEDATE], $selected('2020-02-28'));
    }

    /**
     * A row that failed says why, escaped once.
     *
     * @return void
     */
    public function test_a_failed_row_says_why(): void {
        global $PAGE;
        $this->prepare_site();
        $item = $this->first_item($this->analyse($this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-W', 'shortname' => 'Why'],
        ]), \context_system::instance(), false));

        $html = $PAGE->get_renderer('core')->render_from_template(
            'local_dimensions/central/plans_import_row',
            template_import_preview::export_row($item, template_import_verdict::OUTCOME_FAILED, 'R&D "refused"')
        );
        $this->assertStringContainsString('R&amp;D &quot;refused&quot;', $html);

        // The service hands the importer's message over.
        $service = (string) file_get_contents(dirname(__DIR__, 2) . '/classes/external/apply_import_templates.php');
        $this->assertStringContainsString("export_row(\$item, \$result['outcome'], \$result['message'], ", $service);
    }

    /**
     * A row whose name must be shortened shows what it changes on the template its ID number matches.
     *
     * @return void
     */
    public function test_shortening_a_name_shows_what_it_changes(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Short', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-L');
        $long = str_repeat('a', template_import_analyser::SHORTNAME_MAXLENGTH + 5);
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-L', 'shortname' => $long],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-L', 'shortname' => ''],
        ]);

        $items = array_values($this->analyse($csv, \context_system::instance(), true)->get_items());
        $this->assertSame(template_import_verdict::REASON_SHORTNAMETOOLONG, $items[0]['reason']);
        $this->assertSame([[
            'field' => 'shortname',
            'from' => 'Short',
            'to' => str_repeat('a', template_import_analyser::SHORTNAME_MAXLENGTH),
        ]], $items[0]['diff']);
        // Control: a row nothing can apply shows no change.
        $this->assertSame(template_import_verdict::REASON_SHORTNAMEMISSING, $items[1]['reason']);
        $this->assertSame([], $items[1]['diff']);
    }

    /**
     * The same ID number in another context is a conflict offering a separate copy here, and
     * the other context is named so the operator can tell what happened.
     *
     * @return void
     */
    public function test_an_idnumber_in_another_context_offers_createhere(): void {
        $site = $this->prepare_site();
        $category = $this->getDataGenerator()->create_category(['name' => 'Nursing school']);
        $categorycontext = \context_coursecat::instance((int) $category->id);
        $elsewhere = $site['generator']->create_template([
            'shortname' => 'Elsewhere',
            'contextid' => $categorycontext->id,
        ]);
        $this->set_template_idnumber((int) $elsewhere->get('id'), 'TPL-ELSE');

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-ELSE', 'shortname' => 'Elsewhere'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));

        $this->assertSame(template_import_verdict::VERDICT_CONFLICT, $item['verdict']);
        $this->assertSame(template_import_verdict::REASON_CONTEXTMISMATCH, $item['reason']);
        $this->assertSame(
            [template_import_verdict::REMEDY_CREATEHERE],
            array_column($item['remedies'], 'remedy')
        );
        $this->assertStringContainsString('Nursing school', $item['detail']);
    }

    /** @var string[] Capabilities that let a user read templates and structures in a context. */
    private const READ_CAPABILITIES = [
        'moodle/competency:templatemanage',
        'moodle/competency:templateview',
        'moodle/competency:competencymanage',
        'moodle/competency:competencyview',
    ];

    /**
     * Act as a template and structure manager of the whole site, barred from one context.
     *
     * @param \context $hidden The context the user may not read.
     * @return int The role id, to lift the bar with {@see self::lift_the_bar()}.
     */
    private function become_manager_barred_from(\context $hidden): int {
        $roleid = $this->getDataGenerator()->create_role();
        $system = \context_system::instance();
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, $system->id, true);
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $system->id, true);
        foreach (self::READ_CAPABILITIES as $capability) {
            assign_capability($capability, CAP_PROHIBIT, $roleid, $hidden->id, true);
        }
        $user = $this->getDataGenerator()->create_user();
        role_assign($roleid, $user->id, $system->id);
        $this->setUser($user);
        return $roleid;
    }

    /**
     * Remove the prohibitions that bar the manager from a context.
     *
     * @param int $roleid The role from {@see self::become_manager_barred_from()}.
     * @param \context $hidden The context to open.
     * @return void
     */
    private function lift_the_bar(int $roleid, \context $hidden): void {
        foreach (self::READ_CAPABILITIES as $capability) {
            unassign_capability($capability, $roleid, $hidden->id);
        }
        accesslib_clear_all_caches_for_unit_testing();
    }

    /**
     * A template in a context the viewer cannot read is not named in the conflict detail; with
     * read access (the control) it is.
     *
     * @return void
     */
    public function test_an_unreadable_context_is_not_named(): void {
        $site = $this->prepare_site();
        $a = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Alpha school'])->id);
        $b = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Bravo secret'])->id);
        $elsewhere = $site['generator']->create_template(['shortname' => 'Elsewhere', 'contextid' => $b->id]);
        $this->set_template_idnumber((int) $elsewhere->get('id'), 'TPL-ELSE');
        $csv = $this->csv([['rowtype' => 'template', 'template_idnumber' => 'TPL-ELSE', 'shortname' => 'Elsewhere']]);

        $roleid = $this->become_manager_barred_from($b);
        $item = $this->first_item($this->analyse($csv, $a, false));
        $this->assertSame(template_import_verdict::REASON_CONTEXTMISMATCH, $item['reason']);
        $this->assertStringNotContainsString('Bravo secret', $item['detail']);
        $this->assertStringContainsString(get_string('central_plans_import_hiddencontext', 'local_dimensions'), $item['detail']);

        $this->lift_the_bar($roleid, $b);
        $item = $this->first_item($this->analyse($csv, $a, false));
        $this->assertStringContainsString('Bravo secret', $item['detail']);
    }

    /**
     * What stands in a category that was deleted under it is told as what the viewer cannot read, a template and a structure alike:
     * core's get_context() throws for both, and the file could not be looked at.
     *
     * Change that must make it fail: ask either for its context.
     *
     * @return void
     */
    public function test_what_lost_its_category_is_not_named(): void {
        global $DB;
        $site = $this->prepare_site();
        $mine = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Alpha school'])->id);
        $lost = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Old school'])->id);
        $elsewhere = $site['generator']->create_template(['shortname' => 'Elsewhere', 'contextid' => $lost->id]);
        $this->set_template_idnumber((int) $elsewhere->get('id'), 'TPL-ELSE');
        $other = $site['generator']->create_framework([
            'shortname' => 'Old framework',
            'idnumber' => 'FW-2',
            'contextid' => $lost->id,
        ]);
        $site['generator']->create_competency(['competencyframeworkid' => (int) $other->get('id'), 'idnumber' => 'C-MOVED']);
        $template = $this->csv([['rowtype' => 'template', 'template_idnumber' => 'TPL-ELSE', 'shortname' => 'Elsewhere']]);
        $link = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-NEW', 'shortname' => 'Wants moved'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-NEW', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C-MOVED', 'sortorder' => '0'],
        ]);
        $details = fn(): array => [
            $this->first_item($this->analyse($template, $mine, false))['detail'],
            current($this->first_item($this->analyse($link, $mine, false))['links'])['detail'],
        ];
        [$ofcontext, $offramework] = $details();
        $this->assertStringContainsString('Old school', $ofcontext, 'Control: the category is there');
        $this->assertStringContainsString('Old framework', $offramework, 'Control: the category is there');

        $DB->delete_records('context', ['id' => $lost->id]);
        \context_helper::reset_caches();
        [$ofcontext, $offramework] = $details();
        $this->assertStringContainsString(get_string('central_plans_import_hiddencontext', 'local_dimensions'), $ofcontext);
        $this->assertStringContainsString(get_string('central_plans_import_hiddenframework', 'local_dimensions'), $offramework);
    }

    /**
     * A structure the viewer cannot read is not named in the missing-competency hint; with read
     * access (the control) it is.
     *
     * @return void
     */
    public function test_an_unreadable_framework_is_not_named(): void {
        $site = $this->prepare_site();
        $a = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Alpha school'])->id);
        $b = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Bravo secret'])->id);
        $other = $site['generator']->create_framework([
            'shortname' => 'Hidden framework',
            'idnumber' => 'FW-2',
            'contextid' => $b->id,
        ]);
        $site['generator']->create_competency([
            'competencyframeworkid' => (int) $other->get('id'),
            'shortname' => 'Moved',
            'idnumber' => 'C-MOVED',
        ]);
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-NEW', 'shortname' => 'Wants moved'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-NEW', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C-MOVED', 'sortorder' => '0'],
        ]);

        $roleid = $this->become_manager_barred_from($b);
        $links = $this->first_item($this->analyse($csv, $a, false))['links'];
        $link = reset($links);
        $this->assertStringNotContainsString('Hidden framework', $link['detail']);
        $this->assertStringContainsString(get_string('central_plans_import_hiddenframework', 'local_dimensions'), $link['detail']);

        $this->lift_the_bar($roleid, $b);
        $links = $this->first_item($this->analyse($csv, $a, false))['links'];
        $link = reset($links);
        $this->assertStringContainsString('Hidden framework', $link['detail']);
    }

    /**
     * A structure in a category local_unlistedcourses withholds from the viewer is not named in
     * the missing-competency hint, though competencyview still reads it; the administrator (the
     * control) sees its name.
     *
     * @return void
     */
    public function test_a_framework_in_an_unlisted_category_is_not_named(): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        $reset = static function (): void {
            \local_unlistedcourses\category_discoverability::reset_caches();
            \local_unlistedcourses\category_access::reset_caches();
        };
        $reset();
        $site = $this->prepare_site();
        $mine = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Mine'])->id);
        $unlisted = $this->getDataGenerator()->create_category(['name' => 'Unlisted school']);
        $other = $site['generator']->create_framework([
            'shortname' => 'Unlisted framework',
            'contextid' => \context_coursecat::instance((int) $unlisted->id)->id,
        ]);
        $site['generator']->create_competency([
            'competencyframeworkid' => (int) $other->get('id'),
            'shortname' => 'Moved',
            'idnumber' => 'C-MOVED',
        ]);
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $unlisted->id,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-NEW', 'shortname' => 'Wants moved'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-NEW', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C-MOVED', 'sortorder' => '0'],
        ]);
        $links = $this->first_item($this->analyse($csv, $mine, false))['links'];
        $this->assertStringContainsString('Unlisted framework', reset($links)['detail'], 'Control: the administrator');

        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, $mine->id);
        role_assign($roleid, (int) $user->id, $mine->id);
        $this->setUser($user);
        $reset();
        $links = $this->first_item($this->analyse($csv, $mine, false))['links'];
        $this->assertStringNotContainsString('Unlisted framework', reset($links)['detail']);
        $this->assertStringContainsString(
            get_string('central_plans_import_hiddenframework', 'local_dimensions'),
            reset($links)['detail']
        );
        $reset();
    }

    /**
     * A due date in the past blocks, with clearing it pre-selected and shifting it available.
     * keepduedate is not offered on a create: there is no stored value to keep.
     *
     * @return void
     */
    public function test_a_past_duedate_blocks_with_clearduedate_preselected(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-OLD', 'shortname' => 'Old deadline',
             'duedate' => '2001-06-30'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $selected = [];
        foreach ($item['remedies'] as $remedy) {
            if ($remedy['selected']) {
                $selected[] = $remedy['remedy'];
            }
        }

        $this->assertSame(template_import_verdict::VERDICT_BLOCKED, $item['verdict']);
        $this->assertSame(template_import_verdict::REASON_DUEDATEPAST, $item['reason']);
        $this->assertSame([template_import_verdict::REMEDY_CLEARDUEDATE], $selected);
        $this->assertSame(
            [template_import_verdict::REMEDY_CLEARDUEDATE, template_import_verdict::REMEDY_SHIFTDUEDATE],
            array_column($item['remedies'], 'remedy')
        );
        $this->assertTrue($item['selectable']);
    }

    /**
     * An unreadable due date blocks on its own reason rather than being silently dropped.
     *
     * @return void
     */
    public function test_an_unreadable_duedate_blocks(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-BAD', 'shortname' => 'Bad date',
             'duedate' => 'next tuesday'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));

        $this->assertSame(template_import_verdict::VERDICT_BLOCKED, $item['verdict']);
        $this->assertSame(template_import_verdict::REASON_DUEDATEUNPARSEABLE, $item['reason']);
    }

    /**
     * An empty template ID number is not a key: the ID-number lookup is skipped, so a row with an
     * empty ID number cannot match a stored template whose ID number is also empty.
     *
     * @return void
     */
    public function test_an_empty_template_idnumber_skips_the_idnumber_tier(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Stored']);
        $this->set_template_idnumber((int) $stored->get('id'), '');

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => '', 'shortname' => 'Something else'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));

        $this->assertSame(template_import_verdict::VERDICT_CREATE, $item['verdict']);
        $this->assertSame(0, $item['matchedid']);
    }

    /**
     * With "update existing" off a matched row is a skip that still shows its diff; with it on
     * the same row is an update.
     *
     * @return void
     */
    public function test_a_matched_row_is_skipped_or_updated_by_the_flag(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Original', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-M');

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-M', 'shortname' => 'Renamed'],
        ]);

        $skipped = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $this->assertSame(template_import_verdict::VERDICT_SKIP, $skipped['verdict'], $this->describe($skipped));
        $this->assertSame(template_import_verdict::REASON_UPDATEEXISTINGOFF, $skipped['reason']);
        $this->assertFalse($skipped['preselected']);
        $this->assertTrue($skipped['selectable']);
        $this->assertSame(
            [['field' => 'shortname', 'from' => 'Original', 'to' => 'Renamed']],
            $skipped['diff']
        );

        $updated = $this->first_item($this->analyse($csv, \context_system::instance(), true));
        $this->assertSame(template_import_verdict::VERDICT_UPDATE, $updated['verdict'], $this->describe($updated));
        $this->assertTrue($updated['preselected']);
        $this->assertSame((int) $stored->get('id'), $updated['matchedid']);
    }

    /**
     * A row that changes nothing is in sync, and is left unticked: applying it would still bump the
     * template's timemodified, which re-arms core's cohort plan sync.
     *
     * @return void
     */
    public function test_an_unchanged_row_is_insync_and_unticked(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Unchanged', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-S');

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-S', 'shortname' => 'Unchanged'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), true));

        $this->assertSame(template_import_verdict::VERDICT_INSYNC, $item['verdict'], $this->describe($item));
        $this->assertSame([], $item['diff']);
        $this->assertTrue($item['selectable']);
        $this->assertFalse($item['preselected']);
    }

    /**
     * A competency row whose parent key names no template row in the file is its own item.
     *
     * @return void
     */
    public function test_a_link_with_no_parent_is_an_orphan(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-A', 'shortname' => 'A'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-ZZZ', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);

        $plan = $this->analyse($csv, \context_system::instance(), false);
        $items = array_values($plan->get_items());

        $this->assertCount(2, $items);
        $this->assertSame(template_import_verdict::VERDICT_ORPHANLINK, $items[1]['verdict']);
        $this->assertSame(template_import_verdict::REASON_NOPARENT, $items[1]['reason']);
        $this->assertFalse($items[1]['selectable']);
    }

    /**
     * A resolved link that is already on the matched template is reported, not re-added.
     *
     * @return void
     */
    public function test_an_existing_link_is_reported_as_already_linked(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Has one', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-L');
        $site['generator']->create_template_competency([
            'templateid' => (int) $stored->get('id'),
            'competencyid' => (int) $site['competency']->get('id'),
        ]);

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-L', 'shortname' => 'Has one'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-L', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), true));
        $link = reset($item['links']);

        $this->assertSame(template_import_verdict::LINK_ALREADYLINKED, $link['status'], $this->describe($item));
        $this->assertFalse($link['selectable']);
        $this->assertSame(template_import_verdict::VERDICT_INSYNC, $item['verdict']);
    }

    /**
     * A competency matched by name rather than by ID number is still ticked, but says so.
     *
     * @return void
     */
    public function test_a_name_matched_competency_is_badged_as_a_fallback(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-N', 'shortname' => 'By name'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-N', 'framework_idnumber' => 'FW-1',
             'competency_idnumber' => '', 'competency_shortname' => 'First', 'sortorder' => '0'],
        ]);

        $item = $this->first_item($this->analyse($csv, \context_system::instance(), false));
        $link = reset($item['links']);

        $this->assertSame(template_import_verdict::LINK_MATCHEDFALLBACK, $link['status']);
        $this->assertSame(template_import_verdict::CONFIDENCE_COMPETENCYSHORTNAME, $link['confidence']);
        $this->assertTrue($link['preselected']);
        $this->assertSame('bg-warning text-dark', $link['statusbadge']);
    }

    /**
     * A competency matched by ID number inside a structure found only by its name is a fallback
     * match too: competency ID numbers are unique only within a structure.
     *
     * @return void
     */
    public function test_a_structure_matched_by_name_makes_the_link_a_fallback(): void {
        $this->prepare_site();
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-S', 'shortname' => 'By structure name'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-S', 'framework_idnumber' => '',
             'framework_shortname' => 'FW', 'competency_idnumber' => 'C1', 'sortorder' => '0'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-S', 'framework_idnumber' => 'FW-RENAMED',
             'framework_shortname' => 'FW', 'competency_idnumber' => 'C1', 'sortorder' => '1'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-S', 'framework_idnumber' => '',
             'framework_shortname' => 'FW', 'competency_idnumber' => '', 'competency_shortname' => 'First',
             'sortorder' => '2'],
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-X', 'shortname' => 'By structure ID number'],
            ['rowtype' => 'link', 'template_idnumber' => 'TPL-X', 'framework_idnumber' => 'FW-1',
             'framework_shortname' => 'FW', 'competency_idnumber' => 'C1', 'sortorder' => '0'],
        ]);

        $plan = $this->analyse($csv, \context_system::instance(), false);
        $byname = array_values($plan->get_item('t0')['links']);
        $byidnumber = array_values($plan->get_item('t1')['links']);

        foreach ([0, 1] as $offset) {
            $this->assertSame(template_import_verdict::LINK_MATCHEDFALLBACK, $byname[$offset]['status'], "link $offset");
            $this->assertSame(
                template_import_verdict::CONFIDENCE_FRAMEWORKSHORTNAME,
                $byname[$offset]['confidence'],
                "link $offset"
            );
            $this->assertSame(
                get_string('central_plans_import_confidence_frameworkshortname', 'local_dimensions'),
                $byname[$offset]['confidencelabel']
            );
            $this->assertTrue($byname[$offset]['preselected']);
        }
        // A competency matched by name keeps its own, weaker label.
        $this->assertSame(template_import_verdict::LINK_MATCHEDFALLBACK, $byname[2]['status']);
        $this->assertSame(template_import_verdict::CONFIDENCE_COMPETENCYSHORTNAME, $byname[2]['confidence']);
        // The control: the same competency in the structure named by its ID number is an exact match.
        $this->assertSame(template_import_verdict::LINK_MATCHED, $byidnumber[0]['status']);
        $this->assertSame(template_import_verdict::CONFIDENCE_EXACT, $byidnumber[0]['confidence']);
    }

    /**
     * A manager who holds templatemanage in one category only may import a template ID number
     * into that category: the fields' editing rights resolve in the target, not at the site, and
     * the context the analyser named is cleared once it has read them.
     *
     * @return void
     */
    public function test_a_category_manager_may_write_the_fields_in_their_category(): void {
        $this->prepare_site();
        $category = \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, $category->id);
        role_assign($roleid, (int) $user->id, $category->id);
        $this->setUser($user);
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-CAT', 'shortname' => 'Category plan'],
        ]);

        $item = $this->first_item($this->analyse($csv, $category, false));

        $this->assertSame(template_import_verdict::REASON_NONE, $item['reason'], $this->describe($item));
        $this->assertSame(template_import_verdict::VERDICT_CREATE, $item['verdict']);
        $field = helper::find_field_by_shortname(\local_dimensions\constants::CFIELD_TEMPLATE_IDNUMBER, helper::AREA_LP);
        $this->assertFalse(lp_handler::create()->can_edit($field, 0), 'The category must not stay hinted after the analysis');
    }

    /**
     * Every item carries a fingerprint, and it moves when the projected result moves.
     *
     * @return void
     */
    public function test_the_fingerprint_moves_with_the_projection(): void {
        $site = $this->prepare_site();
        $stored = $site['generator']->create_template(['shortname' => 'Fingerprinted', 'description' => '']);
        $this->set_template_idnumber((int) $stored->get('id'), 'TPL-F');

        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-F', 'shortname' => 'Fingerprinted'],
        ]);
        $before = $this->first_item($this->analyse($csv, \context_system::instance(), true))['fingerprint'];

        $renamed = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-F', 'shortname' => 'Renamed'],
        ]);
        $after = $this->first_item($this->analyse($renamed, \context_system::instance(), true))['fingerprint'];

        $this->assertNotEmpty($before);
        $this->assertNotSame($before, $after, 'the fingerprint did not move when the projection did');
    }

    /**
     * Seed a site with the plugin fields, one structure and one competency.
     *
     * @return array The generator, the framework and the competency.
     */
    private function prepare_site(): array {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $generator->create_framework(['shortname' => 'FW', 'idnumber' => 'FW-1']);
        $competency = $generator->create_competency([
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'First',
            'idnumber' => 'C1',
        ]);
        return ['generator' => $generator, 'framework' => $framework, 'competency' => $competency];
    }

    /**
     * Write a template ID number through the same handler the importer uses.
     *
     * @param int $templateid The template id.
     * @param string $idnumber The ID number to store.
     * @return void
     */
    private function set_template_idnumber(int $templateid, string $idnumber): void {
        $formdata = (object) (['id' => $templateid] + helper::template_customfields_to_formdata([
            'template_idnumber' => $idnumber,
        ]));
        lp_handler::create()->instance_form_save($formdata, true);
    }

    /**
     * Parse a CSV and analyse it against a context.
     *
     * @param string $csv The CSV text.
     * @param \context $target The target context.
     * @param bool $updateexisting Whether matched templates are updated.
     * @return template_import_plan
     */
    private function analyse(string $csv, \context $target, bool $updateexisting): template_import_plan {
        $parsed = template_csv_serializer::parse($csv);
        $this->assertSame('', $parsed['error']);
        return (new template_import_analyser($parsed, $target, $updateexisting))->analyse();
    }

    /**
     * One item as a one-line diagnosis, for assertion messages.
     *
     * Carries the reason and detail the analyser computed, so a wrong verdict explains itself.
     *
     * @param array $item The projected item.
     * @return string
     */
    private function describe(array $item): string {
        return sprintf(
            'verdict=%s reason=%s detail=%s matched=%d links=%d/%d/%d',
            $item['verdict'],
            $item['reason'],
            $item['detail'],
            $item['matchedid'],
            $item['linksmatched'],
            $item['linksunresolved'],
            $item['linkstotal']
        );
    }

    /**
     * The first item of a plan.
     *
     * @param template_import_plan $plan The plan.
     * @return array
     */
    private function first_item(template_import_plan $plan): array {
        $items = $plan->get_items();
        $this->assertNotEmpty($items);
        return reset($items);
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

    /**
     * Row counts of every table an import could touch, plus the whole template table.
     *
     * @return array
     */
    private function snapshot(): array {
        global $DB;

        $tables = [
            'competency_template', 'competency_templatecomp', 'competency_templatecohort',
            'competency_plan', 'customfield_data', 'customfield_field', 'customfield_category', 'files',
        ];
        $counts = [];
        foreach ($tables as $table) {
            $counts[$table] = $DB->count_records($table);
        }
        return ['counts' => $counts, 'templates' => $DB->get_records('competency_template', null, 'id')];
    }

    /**
     * An unlisted category that holds a template with the file's ID number is not named to somebody it is
     * withheld from; the administrator is the control.
     *
     * @return void
     */
    public function test_an_unlisted_context_is_not_named(): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        $reset = static function (): void {
            \local_unlistedcourses\category_discoverability::reset_caches();
            \local_unlistedcourses\category_access::reset_caches();
        };
        $reset();
        $site = $this->prepare_site();
        $mine = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Mine'])->id);
        $unlisted = $this->getDataGenerator()->create_category(['name' => 'Unlisted school']);
        $elsewhere = $site['generator']->create_template([
            'shortname' => 'Elsewhere',
            'contextid' => \context_coursecat::instance((int) $unlisted->id)->id,
        ]);
        $this->set_template_idnumber((int) $elsewhere->get('id'), 'TPL-ELSE');
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $unlisted->id,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
        $csv = $this->csv([
            ['rowtype' => 'template', 'template_idnumber' => 'TPL-ELSE', 'shortname' => 'Elsewhere'],
        ]);
        $detail = fn(): string => $this->first_item($this->analyse($csv, $mine, false))['detail'];
        $this->assertStringContainsString('Unlisted school', $detail(), 'Control: the administrator');

        // Reads templates everywhere, so only the listing rule can withhold the name.
        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, \context_system::instance()->id);
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, \context_system::instance()->id);
        $barred = \context_coursecat::instance($unlisted->id)->id;
        assign_capability('moodle/competency:templatemanage', CAP_PREVENT, $roleid, $barred);
        role_assign($roleid, (int) $user->id, \context_system::instance()->id);
        $this->setUser($user);
        $this->assertTrue(\core_competency\template::can_read_context($elsewhere->get_context()));
        $reset();
        $this->assertStringNotContainsString('Unlisted school', $detail());
        $this->assertStringContainsString(
            get_string('central_plans_import_hiddencontext', 'local_dimensions'),
            $detail()
        );
        $reset();
    }
}
