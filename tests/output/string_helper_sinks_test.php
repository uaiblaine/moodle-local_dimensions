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

namespace local_dimensions\output;

use core_competency\plan;
use local_dimensions\constants;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use local_dimensions\local\template_import_plan;
use local_dimensions\output\central\template_import_preview;
use local_dimensions\output\dynamictabs\plans;
use local_dimensions\template_metadata_cache;

/**
 * Every sentence built from a value reaches its sink as the lang string, escaped exactly once.
 *
 * The templates used to build these sentences with the str helper, which prints the lang string unescaped
 * ({@see string_helper_arguments_test}, fleet D200, defect shape K41). Each test renders the real template with the
 * context its builder makes, from a value holding a quote, a double quote, an ampersand and a "<", and reads the
 * one element the sentence lands in. Where a module builds the sentence in the browser, the test builds it as
 * get_string() does, which is what core/str substitutes, and says so.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers \local_dimensions\output\dynamictabs\plans
 * @covers \local_dimensions\output\central\template_import_preview
 * @covers \local_dimensions\output\view_plan_summary_page
 */
final class string_helper_sinks_test extends \advanced_testcase {
    /** @var string A name format_string() keeps whole in its plain mode: both quotes, an ampersand and a "<". */
    private const VALUE = 'O\'Brien "A&B" < 5';

    /** @var string Text as an import file carries it, which nothing formats: a tag included. */
    private const RAW = 'O\'Brien "A&B" <i>';

    /**
     * The one capture of a pattern in the rendered HTML.
     *
     * @param string $pattern A pattern with one capturing group, scoped to the element.
     * @param string $html The rendered HTML.
     * @return string The capture.
     */
    private function capture(string $pattern, string $html): string {
        $this->assertSame(1, preg_match_all($pattern, $html, $matches), "Not exactly one match for $pattern");
        return $matches[1][0];
    }

    /**
     * Assert the HTML escapes nothing twice and lets no tag of the value through.
     *
     * @param string $html The rendered HTML.
     * @return void
     */
    private function assert_escaped_once(string $html): void {
        $this->assertStringNotContainsString('&amp;amp;', $html);
        $this->assertStringNotContainsString('&amp;quot;', $html);
        $this->assertStringNotContainsString('&amp;lt;', $html);
        $this->assertStringNotContainsString('<i>', $html);
    }

    /**
     * The Plans tab's filter chip, type chip, list title and display chip are its own lang strings, escaped once.
     *
     * @return void
     */
    public function test_plans_tab_builds_its_sentences_from_plain_values(): void {
        global $DB, $OUTPUT, $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');

        $framework = $ccg->create_framework();
        $competencyid = (int) $ccg->create_competency([
            'competencyframeworkid' => $framework->get('id'),
            'shortname' => self::VALUE,
        ])->get('id');
        $templateid = (int) $ccg->create_template(['shortname' => 'Induction'])->get('id');
        $ccg->create_template_competency(['templateid' => $templateid, 'competencyid' => $competencyid]);

        // The template's type label is the option the select stores at index 1.
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        $fieldid = (int) helper::find_field_by_shortname(constants::CFIELD_TYPE, helper::AREA_LP)->get('id');
        $config = json_decode((string) $DB->get_field('customfield_field', 'configdata', ['id' => $fieldid]), true);
        $config['options'] = self::VALUE . "\nOther";
        $DB->set_field('customfield_field', 'configdata', json_encode($config), ['id' => $fieldid]);
        lp_handler::create()->instance_form_save((object) [
            'id' => $templateid,
            'customfield_' . constants::CFIELD_TYPE => 1,
        ], true);
        template_metadata_cache::purge_all();

        $data = (new plans([
            'contexttype' => 'system',
            'templateid' => $templateid,
            'competencyids' => (string) $competencyid,
        ]))->export_for_template($PAGE->get_renderer('core'));
        // The values the sentences are built from are the plain spellings.
        $this->assertSame(self::VALUE, $data['competencyfilters'][0]['label']);
        $this->assertSame(self::VALUE, $data['selectedtemplatetype']);
        $this->assertNotSame('', $data['selectedtemplatedisplaymode']);

        $html = $OUTPUT->render_from_template('local_dimensions/central/plans', $data);

        $this->assertSame(
            s(get_string('central_plans_removefilter', 'local_dimensions', self::VALUE)),
            $this->capture('~data-action="remove-filter-competency" data-id="' . $competencyid
                . '"\s+aria-label="([^"]*)"~', $html)
        );
        $this->assertSame(
            s(get_string('central_plans_labelchip', 'local_dimensions', self::VALUE)),
            $this->capture('~local-dimensions-central-plans-chip-glass">\s*<i class="fa fa-tag" aria-hidden="true"></i>'
                . '([^<]*?)\s*</span>~', $html)
        );
        $this->assertSame(
            s(get_string('central_plans_competencylistlabelled', 'local_dimensions', self::VALUE)),
            $this->capture('~local-dimensions-central-plans-list-title">\s*([^<]*?)\s*</span>~', $html)
        );
        $this->assertSame(
            s(get_string('central_plans_displayformat', 'local_dimensions', $data['selectedtemplatedisplaymode'])),
            $this->capture('~local-dimensions-central-plans-chip-accent">\s*<i class="fa fa-eye" aria-hidden="true"></i>'
                . '([^<]*?)\s*</span>~', $html)
        );
        $this->assert_escaped_once($html);
    }

    /**
     * The import preview names the missing structures as the file spells them, inside its lang string, escaped once.
     *
     * @return void
     */
    public function test_import_preview_names_missing_structures_once(): void {
        global $OUTPUT, $PAGE;
        $this->resetAfterTest();

        $missing = [
            ['idnumber' => self::RAW, 'shortname' => 'Ignored when the ID number is set'],
            ['idnumber' => '', 'shortname' => 'R&D'],
        ];
        $plan = new template_import_plan([], [], $missing, \context_system::instance());
        $data = (new template_import_preview($plan, []))->export_for_template($PAGE->get_renderer('core'));
        $html = $OUTPUT->render_from_template('local_dimensions/central/plans_import_preview', $data);

        $this->assertSame(
            s(get_string('central_plans_import_missingstructures', 'local_dimensions', self::RAW . ', R&D')),
            $this->capture('~<div class="alert alert-warning" role="alert">\s*([^<]*?)\s*</div>~', $html)
        );
        $this->assert_escaped_once($html);

        // The control: a file that needs no structure draws no warning.
        $plan = new template_import_plan([], [], [], \context_system::instance());
        $data = (new template_import_preview($plan, []))->export_for_template($PAGE->get_renderer('core'));
        $this->assertSame('', $data['missingstructureslabel']);
        $html = $OUTPUT->render_from_template('local_dimensions/central/plans_import_preview', $data);
        $this->assertStringNotContainsString('alert-warning', $html);
    }

    /**
     * The plan overview's ghost card counts the rest of the plan, and each star names its competency, escaped once.
     *
     * The value is an integer the renderable counts, so it carries no markup; the test pins that the title is the
     * string accordion.js writes over it when stars change.
     *
     * @return void
     */
    public function test_plan_overview_ghost_title_is_the_lang_string(): void {
        global $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework();
        $template = $ccg->create_template();
        $names = ['Alpha', 'Bravo', 'R&D "core" < all'];
        foreach ($names as $shortname) {
            $competency = $ccg->create_competency([
                'competencyframeworkid' => $framework->get('id'),
                'shortname' => $shortname,
            ]);
            $ccg->create_template_competency(['templateid' => $template->get('id'), 'competencyid' => $competency->get('id')]);
        }
        $user = $this->getDataGenerator()->create_user();
        $plan = $ccg->create_plan([
            'userid' => $user->id,
            'templateid' => $template->get('id'),
            'status' => plan::STATUS_ACTIVE,
        ]);
        $this->setUser($user);

        $renderer = $PAGE->get_renderer('core');
        $data = (new view_plan_summary_page($plan))->export_for_template($renderer);
        $this->assertTrue($data['showstar']);
        $this->assertSame(3, $data['nonfavouritecount']);
        $html = $renderer->render_from_template('local_dimensions/view_plan_summary', $data);

        $this->assertSame(
            s(get_string('fav_ghost', 'local_dimensions', 3)),
            $this->capture('~<span class="local-dimensions-ghost-title" data-ghost-count>([^<]*)</span>~', $html)
        );
        preg_match_all('~data-fav-star\s[^>]*?aria-label="([^"]*)"~', $html, $stars);
        $this->assertSame(array_map(fn(string $name): string => s("Favourite: {$name}"), $names), $stars[1]);
    }

    /**
     * The tracker card's labels, which competency_view.js builds with core/str before rendering, are printed once.
     *
     * The module builds each label from the service's plain value; the test builds the same strings with
     * get_string() and renders the template with the context the module completes.
     *
     * @return void
     */
    public function test_progress_card_prints_module_built_labels_once(): void {
        global $OUTPUT;
        $this->resetAfterTest();

        $state = [
            'key' => 'none', 'label' => 'No enrolment available', 'icon' => 'fa-circle-minus',
            'family' => 'local-dimensions-state-neutral', 'actionlabel' => '', 'actionurl' => '', 'routelabel' => '',
            'routelinklabel' => '', 'routeurl' => '', 'opens' => 0, 'openslabel' => '',
        ];
        $available = get_string('available_at', 'local_dimensions', self::RAW);
        $locked = $OUTPUT->render_from_template('local_dimensions/progress_card_body', [
            'courseid' => 42,
            'enabled' => false,
            'locked' => true,
            'state' => $state,
            'formatted_start_date' => self::RAW,
            'availableatlabel' => $available,
            'islearnmore' => false,
            'showlockeddate' => true,
            'customicon' => '',
            'courseurl' => '',
            'cardmode' => 'timeline',
            'istimeline' => true,
            'sections' => [],
        ]);
        $this->assertSame(
            s($available),
            $this->capture('~<div class="local-dimensions-locked-date">\s*<i [^>]*></i>\s*([^<]*?)\s*</div>~', $locked)
        );
        $this->assert_escaped_once($locked);

        $view = get_string('view_section', 'local_dimensions', self::RAW);
        $ring = get_string('aria_completion_percentage', 'local_dimensions', 40);
        $continue = get_string('continue_to', 'local_dimensions', self::RAW);
        $timeline = $OUTPUT->render_from_template('local_dimensions/progress_card_body', [
            'courseid' => 42,
            'enabled' => true,
            'tracked' => true,
            'locked' => false,
            'cardmode' => 'timeline',
            'istimeline' => true,
            'hascontinue' => true,
            'continueurl' => '/course/section.php?id=7',
            'continuename' => self::RAW,
            'continuelabel' => $continue,
            'sections' => [[
                'name' => self::RAW,
                'percentage' => 40,
                'dasharray' => '30.16',
                'has_activities' => true,
                'url' => '/course/section.php?id=7',
                'is_completed' => false,
                'is_started' => true,
                'locked' => false,
                'percentagelabel' => $ring,
                'viewlabel' => $view,
            ]],
        ]);
        $this->assertSame(
            s($view),
            $this->capture('~<a href="[^"]*" aria-label="([^"]*)">~', $timeline)
        );
        $this->assertSame(
            s($ring),
            $this->capture('~role="progressbar" aria-valuenow="40" [^>]*aria-label="([^"]*)"~', $timeline)
        );
        $this->assertSame(
            s($continue),
            $this->capture('~class="local-dimensions-continue" aria-label="([^"]*)"~', $timeline)
        );
        $this->assert_escaped_once($timeline);

        $sectionring = get_string('aria_completion_percentage', 'local_dimensions', 75);
        $single = $OUTPUT->render_from_template('local_dimensions/progress_card_body', [
            'courseid' => 42,
            'enabled' => true,
            'locked' => false,
            'cardmode' => 'section',
            'section' => ['name' => 'Unit', 'hasownname' => true, 'url' => '', 'tracked' => true],
            'sectionpercentage' => 75,
            'sectiondasharray' => '56.55',
            'sectionpercentagelabel' => $sectionring,
        ]);
        $this->assertSame(
            s($sectionring),
            $this->capture('~local-dimensions-progress-ring-lg"\s+role="progressbar"\s+aria-valuenow="75"\s+'
                . 'aria-valuemin="0"\s+aria-valuemax="100"\s+aria-label="([^"]*)"~', $single)
        );
    }

    /**
     * The rule modal's per-child labels, which rule_config.js builds with tool_lp's strings, are printed once.
     *
     * @return void
     */
    public function test_rule_config_prints_module_built_labels_once(): void {
        global $OUTPUT;
        $this->resetAfterTest();

        $points = get_string('pointsgivenfor', 'tool_lp', self::RAW);
        $required = get_string('aisrequired', 'tool_lp', self::RAW);
        $html = $OUTPUT->render_from_template('local_dimensions/central/rule_config', [
            'hasrule' => true,
            'ispoints' => true,
            'showerror' => false,
            'haschildren' => true,
            'requiredpoints' => 1,
            'outcomes' => [],
            'ruletypes' => [],
            'children' => [[
                'id' => 7,
                'shortname' => self::RAW,
                'points' => 1,
                'required' => false,
                'pointslabel' => $points,
                'requiredlabel' => $required,
            ]],
        ]);

        $this->assertSame(
            s($points),
            $this->capture('~<label class="visually-hidden" for="local-dimensions-rule-points-7">\s*([^<]*?)\s*</label>~', $html)
        );
        $this->assertSame(
            s($required),
            $this->capture('~<label class="visually-hidden" for="local-dimensions-rule-required-7">\s*([^<]*?)\s*</label>~', $html)
        );
        $this->assert_escaped_once($html);
    }

    /**
     * The delete modal's three sentences, which plans.js builds from an integer count, keep the first one's markup.
     *
     * The first lang string carries its own strong tags and is printed with a triple stash; the other two are
     * printed escaped once.
     *
     * @return void
     */
    public function test_delete_template_modal_prints_module_built_counts(): void {
        global $OUTPUT;
        $this->resetAfterTest();

        $inplans = get_string('managetemplates_delete_inplans', 'local_dimensions', 12);
        $unlink = get_string('managetemplates_delete_unlink_note', 'local_dimensions', 12);
        $deleteplans = get_string('managetemplates_delete_deleteplans_note', 'local_dimensions', 12);
        $this->assertStringContainsString('<strong>', $inplans);

        $html = $OUTPUT->render_from_template('local_dimensions/delete_template_modal', [
            'name' => self::RAW,
            'inplanslabel' => $inplans,
            'unlinknote' => $unlink,
            'deleteplansnote' => $deleteplans,
        ]);

        $this->assertSame(
            $inplans,
            $this->capture('~<p class="local-dimensions-delete-template-inplans">\s*(.*?)\s*</p>~s', $html)
        );
        $notes = [];
        preg_match_all('~local-dimensions-delete-template-option-note">\s*([^<]*?)\s*</span>~', $html, $notes);
        $this->assertSame([s($unlink), s($deleteplans)], $notes[1]);
        $this->assert_escaped_once($html);
    }

    /**
     * With a completed plan, unlinking is shown and cannot be chosen, its reason tied to it, and nothing is chosen
     * beforehand; without one, unlinking is the choice made, as before.
     *
     * @return void
     */
    public function test_delete_template_modal_takes_unlinking_away_for_a_completed_plan(): void {
        global $OUTPUT;
        $this->resetAfterTest();
        $context = [
            'name' => 'T',
            'inplanslabel' => 'I',
            'unlinknote' => 'Kept.',
            'deleteplansnote' => 'D',
            'completednote' => '',
        ];
        $radio = fn(string $html, string $value): string
            => $this->capture('~(<input type="radio"[^>]* value="' . $value . '"[^>]*>)~', $html);

        $html = $OUTPUT->render_from_template('local_dimensions/delete_template_modal', $context);
        $this->assertMatchesRegularExpression('~ checked>$~', $radio($html, 'unlink'));
        $this->assertDoesNotMatchRegularExpression('~disabled|aria-describedby~', $radio($html, 'unlink'));
        $this->assertStringContainsString('Kept.', $html);
        $this->assertStringNotContainsString('local-dimensions-delete-template-reason', $html);

        $reason = get_string('managetemplates_delete_completed_one', 'local_dimensions');
        $html = $OUTPUT->render_from_template('local_dimensions/delete_template_modal', ['completednote' => $reason] + $context);
        $this->assertMatchesRegularExpression(
            '~ disabled aria-describedby="local-dimensions-delete-template-reason">$~',
            $radio($html, 'unlink')
        );
        $this->assertStringNotContainsString('checked', $html);
        $this->assertStringNotContainsString('disabled', $radio($html, 'delete'));
        $this->assertStringNotContainsString('Kept.', $html);
        $this->assertSame(
            s($reason),
            $this->capture('~<p id="local-dimensions-delete-template-reason"[^>]*>\s*([^<]*?)\s*</p>~', $html)
        );
        // Where the dialogue says that a choice is missing: there from the start, so that it is announced.
        $this->assertMatchesRegularExpression('~<div role="alert"[^>]* data-region="delete-template-missing"></div>~', $html);
    }
}
