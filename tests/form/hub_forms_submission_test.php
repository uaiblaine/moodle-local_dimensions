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

namespace local_dimensions\form;

use core_competency\competency;
use core_competency\template;
use local_dimensions\constants;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * What the hub's template, framework and competency modals trust from a submission.
 *
 * The context comes from the record being edited or the context access was checked in, never
 * from the posted hidden field; the custom fields' own rules apply; the custom SCSS is stored as
 * plain text.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\form\template_dynamic_form::class)]
#[CoversClass(\local_dimensions\form\framework_dynamic_form::class)]
#[CoversClass(\local_dimensions\form\competency_dynamic_form::class)]
#[CoversClass(\local_dimensions\helper::class)]
final class hub_forms_submission_test extends \advanced_testcase {
    /**
     * An administrator, competencies on, the custom fields of both areas, and one category.
     *
     * @return \context_coursecat
     */
    private function category(): \context_coursecat {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        return \context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
    }

    /**
     * What the template modal posts.
     *
     * @param int $id Template id, 0 to create.
     * @param int $contextid The hidden contextid field.
     * @param string $shortname The short name typed in.
     * @return array
     */
    private function template_post(int $id, int $contextid, string $shortname): array {
        return [
            'id' => $id,
            'contextid' => $contextid,
            'shortname' => $shortname,
            'description' => ['text' => '', 'format' => FORMAT_HTML],
            'visible' => 1,
        ];
    }

    /**
     * Run the dynamic form web service the way the modal calls it.
     *
     * @param string $formclass The form class.
     * @param array $post The posted values.
     * @return array The web service result.
     */
    private function submit(string $formclass, array $post): array {
        // The form checks the sesskey of the request, which the modal's web service call carries.
        $_POST['sesskey'] = sesskey();
        $post = $formclass::mock_generate_submit_keys($post);
        return \core_form\external\dynamic_form::execute($formclass, http_build_query($post, '', '&'));
    }

    /**
     * Editing a template with another context posted saves it in its own context; core's update
     * refuses a context change, so the posted one used to end the save in an exception.
     *
     * @return void
     */
    public function test_an_edit_keeps_the_templates_own_context(): void {
        $category = $this->category();
        $own = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_template(['shortname' => 'Before', 'contextid' => $category->id]);

        $result = $this->submit(
            template_dynamic_form::class,
            $this->template_post((int) $own->get('id'), \context_system::instance()->id, 'After')
        );

        $this->assertTrue($result['submitted']);
        $saved = template::get_record(['id' => $own->get('id')]);
        $this->assertSame('After', $saved->get('shortname'));
        $this->assertSame((int) $category->id, (int) $saved->get('contextid'));
    }

    /**
     * The short name is unique in the template's or framework's own context, whatever context is
     * posted: the clash in the category is found though the site context is posted, and a name
     * free in the category (the control) passes.
     *
     * @return void
     */
    public function test_shortname_uniqueness_reads_the_templates_own_context(): void {
        $category = $this->category();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $ccg->create_template(['shortname' => 'Taken', 'contextid' => $category->id]);
        $own = $ccg->create_template(['shortname' => 'Mine', 'contextid' => $category->id]);
        $system = \context_system::instance()->id;

        $taken = $this->template_post((int) $own->get('id'), $system, 'Taken');
        $form = new template_dynamic_form(null, null, 'post', '', [], true, $taken);
        $this->assertArrayHasKey('shortname', $form->validation($taken, []));

        $free = $this->template_post((int) $own->get('id'), $system, 'Free');
        $form = new template_dynamic_form(null, null, 'post', '', [], true, $free);
        $this->assertArrayNotHasKey('shortname', $form->validation($free, []));

        // The framework modal reads the same way.
        $ccg->create_framework(['shortname' => 'Taken', 'contextid' => $category->id]);
        $mine = $ccg->create_framework(['shortname' => 'Mine', 'contextid' => $category->id]);
        foreach (['Taken' => true, 'Free' => false] as $shortname => $clashes) {
            $post = [
                'id' => (int) $mine->get('id'),
                'contextid' => $system,
                'shortname' => $shortname,
                'idnumber' => (string) $mine->get('idnumber'),
                'scaleid' => (int) $mine->get('scaleid'),
                'scaleconfiguration' => $mine->get('scaleconfiguration'),
            ];
            $form = new framework_dynamic_form(null, null, 'post', '', [], true, $post);
            $this->assertSame($clashes, array_key_exists('shortname', $form->validation($post, [])), "Framework $shortname");
        }
    }

    /**
     * The template and framework modals open only at the site or a course category, as core
     * keeps both there; the site (the control) opens.
     *
     * @return void
     */
    public function test_the_modals_refuse_a_context_core_keeps_no_template_in(): void {
        $this->category();
        $coursecontext = \context_course::instance((int) $this->getDataGenerator()->create_course()->id);
        foreach ([template_dynamic_form::class, framework_dynamic_form::class] as $formclass) {
            $result = \core_form\external\dynamic_form::execute(
                $formclass,
                http_build_query(['id' => 0, 'contextid' => \context_system::instance()->id], '', '&')
            );
            $this->assertFalse($result['submitted'], "$formclass at the site");
            try {
                \core_form\external\dynamic_form::execute(
                    $formclass,
                    http_build_query(['id' => 0, 'contextid' => $coursecontext->id], '', '&')
                );
                $this->fail("$formclass opened in a course context.");
            } catch (\moodle_exception $e) {
                $this->assertSame('invalidcontext', $e->errorcode, $formclass);
            }
        }
    }

    /**
     * The custom fields' own rules apply in both modals: the colour fields' 255-character limit
     * is a field error, and a value within it (the control) is not.
     *
     * @return void
     */
    public function test_the_custom_fields_rules_apply(): void {
        $category = $this->category();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $template = $ccg->create_template(['contextid' => $category->id]);
        $framework = $ccg->create_framework(['contextid' => $category->id]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $key = 'customfield_' . constants::CFIELD_CUSTOMBGCOLOR;

        $post = $this->template_post((int) $template->get('id'), $category->id, 'Plan');
        $form = new template_dynamic_form(null, null, 'post', '', [], true, $post);
        $this->assertArrayHasKey($key, $form->validation([$key => str_repeat('a', 256)] + $post, []));
        $this->assertArrayNotHasKey($key, $form->validation([$key => '#123456'] + $post, []));

        $post = [
            'id' => (int) $competency->get('id'),
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'Competency',
            'idnumber' => 'C-RULES',
        ];
        $form = new competency_dynamic_form(null, null, 'post', '', [], true, $post);
        $this->assertArrayHasKey($key, $form->validation([$key => str_repeat('a', 256)] + $post, []));
        $this->assertArrayNotHasKey($key, $form->validation([$key => '#123456'] + $post, []));
    }

    /**
     * An ID number another competency of the framework has is refused on its field, in words the site has; a free
     * one is saved.
     *
     * @return void
     */
    public function test_a_taken_id_number_is_refused_on_its_field(): void {
        $category = $this->category();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['contextid' => $category->id]);
        $ccg->create_competency(['competencyframeworkid' => $framework->get('id'), 'idnumber' => 'TAKEN']);
        $post = [
            'id' => 0,
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'Second',
            'idnumber' => 'TAKEN',
            'description' => ['text' => '', 'format' => FORMAT_HTML],
        ];

        $form = new competency_dynamic_form(null, null, 'post', '', [], true, $post);
        $this->assertSame(get_string('idnumbertaken', 'error'), $form->validation($post, [])['idnumber'] ?? null);

        $free = ['idnumber' => 'FREE'] + $post;
        $this->assertArrayNotHasKey('idnumber', $form->validation($free, []));
        $this->assertTrue($this->submit(competency_dynamic_form::class, $free)['submitted']);
        $this->assertSame(2, competency::count_records(['competencyframeworkid' => $framework->get('id')]));
    }

    /**
     * The button that configures a scale has the same name and icon in the competency's form and in the framework's.
     *
     * Change that must make it fail: name it with core's string in the competency's form, as before.
     *
     * @return void
     */
    public function test_the_two_forms_name_the_scales_button_alike(): void {
        $category = $this->category();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_framework(['contextid' => $category->id]);
        $buttons = [
            '//button[@id="id_scaleconfigbutton_central"]' =>
                [competency_dynamic_form::class, ['id' => 0, 'competencyframeworkid' => (int) $framework->get('id')]],
            '//button[@data-action="configure-scale"]' => [framework_dynamic_form::class, ['id' => (int) $framework->get('id')]],
        ];
        foreach ($buttons as $query => [$formclass, $args]) {
            $html = \core_form\external\dynamic_form::execute($formclass, http_build_query($args, '', '&'))['html'];
            $document = new \DOMDocument();
            libxml_use_internal_errors(true);
            $document->loadHTML('<?xml encoding="utf-8"?>' . $html);
            libxml_clear_errors();
            $button = (new \DOMXPath($document))->query($query);
            $this->assertSame(1, $button->length, $formclass);
            $label = get_string('central_frameworks_configurescale', 'local_dimensions');
            $this->assertSame($label, trim($button->item(0)->textContent), $formclass);
            $icon = $button->item(0)->getElementsByTagName('i');
            $this->assertSame(1, $icon->length, $formclass);
            $this->assertStringContainsString('fa-scale-balanced', $icon->item(0)->getAttribute('class'));
            $this->assertSame('true', $icon->item(0)->getAttribute('aria-hidden'));
        }
    }

    /**
     * The modules a form's answer starts, each as many times as it does.
     *
     * @param array $answer The answer of the dynamic form web service.
     * @return string[] Their names, sorted.
     */
    private function modules(array $answer): array {
        $this->assertFalse($answer['submitted']);
        preg_match_all("~require\(\['((?:local_dimensions|tool_lp)/[a-z_/]+)'\]~", $answer['javascript'], $matches);
        $modules = $matches[1];
        sort($modules);
        return $modules;
    }

    /**
     * A form drawn again after a refusal starts the modules it started when it was opened, once: without them the
     * competency's form says nothing of the rules a parent loses, and its scale cannot be configured. The colours' panel
     * is a place core mounts by itself, there once too; the structure's form is served from the page.
     *
     * Change that must make it fail: queue them in definition_after_data(), which has run by the time core collects them.
     *
     * @return void
     */
    public function test_a_form_drawn_again_starts_its_modules(): void {
        $category = $this->category();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_framework(['contextid' => $category->id]);
        $forms = [
            [
                competency_dynamic_form::class,
                ['id' => 0, 'competencyframeworkid' => (int) $framework->get('id')],
                ['local_dimensions/central/rule_reset', 'tool_lp/scaleconfig'],
                1,
            ],
            [template_dynamic_form::class, ['id' => 0, 'contextid' => (int) $category->id], [], 1],
            [framework_dynamic_form::class, ['id' => 0, 'contextid' => (int) $category->id], [], 0],
        ];
        foreach ($forms as [$formclass, $args, $modules, $panels]) {
            $opened = \core_form\external\dynamic_form::execute($formclass, http_build_query($args, '', '&'));
            // Sent without a name, which the three require.
            $empty = ['shortname' => '', 'idnumber' => '', 'description' => ['text' => '', 'format' => FORMAT_HTML]];
            $refused = $this->submit($formclass, $args + $empty);
            $this->assertStringContainsString(get_string('required'), $refused['html'], $formclass);
            foreach ([$opened, $refused] as $answer) {
                $this->assertSame($modules, $this->modules($answer), $formclass);
                $this->assertSame($panels, substr_count($answer['html'], 'hubv2/ColourFields'), $formclass);
            }
        }
    }

    /**
     * The structure's form says "Configured" of the scale configuration it holds, and not of the stored one: drawn again
     * after a refusal it has what was sent.
     *
     * Change that must make it fail: read the stored configuration alone.
     *
     * @return void
     */
    public function test_a_structure_drawn_again_speaks_of_the_configuration_it_holds(): void {
        $category = $this->category();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_framework(['contextid' => $category->id]);
        $complete = (string) $framework->get('scaleconfiguration');
        $this->assertTrue(helper::scaleconfig_is_complete($complete));
        $says = function (array $answer): array {
            $this->assertFalse($answer['submitted']);
            $document = new \DOMDocument();
            libxml_use_internal_errors(true);
            $document->loadHTML('<?xml encoding="utf-8"?>' . $answer['html']);
            libxml_clear_errors();
            $xpath = new \DOMXPath($document);
            return [
                trim($xpath->evaluate('string(//*[@data-region="scaleconfig-summary"])')),
                $xpath->evaluate('string(//input[@name="scaleconfiguration"]/@value)'),
            ];
        };
        $configured = get_string('central_frameworks_scaleconfigured', 'local_dimensions');
        $new = ['id' => 0, 'contextid' => (int) $category->id];
        $stored = ['id' => (int) $framework->get('id'), 'contextid' => (int) $category->id];
        $sent = [
            'shortname' => '',
            'idnumber' => 'NEW',
            'description' => ['text' => '', 'format' => FORMAT_HTML],
            'scaleid' => (int) $framework->get('scaleid'),
        ];

        // The controls: opened, each says what is stored.
        foreach ([[$new, ['', '']], [$stored, [$configured, $complete]]] as [$args, $expected]) {
            $opened = \core_form\external\dynamic_form::execute(
                framework_dynamic_form::class,
                http_build_query($args, '', '&')
            );
            $this->assertSame($expected, $says($opened));
        }
        // Configured in the form of a new one; another scale chosen, and not configured, in that of a stored one.
        $refused = $this->submit(framework_dynamic_form::class, $new + $sent + ['scaleconfiguration' => $complete]);
        $this->assertSame([$configured, $complete], $says($refused));
        $refused = $this->submit(framework_dynamic_form::class, $stored + $sent + ['scaleconfiguration' => '']);
        $this->assertStringContainsString(get_string('central_frameworks_scaleincomplete', 'local_dimensions'), $refused['html']);
        $this->assertSame(['', ''], $says($refused));
    }

    /**
     * The competency modal stores the custom SCSS as plain text whatever format is posted, as the
     * template modal does.
     *
     * @return void
     */
    public function test_the_competency_modal_pins_the_scss_to_plain_text(): void {
        global $DB;
        $category = $this->category();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_framework(['contextid' => $category->id]);
        $field = helper::get_customscss_field(helper::AREA_COMPETENCY);
        $this->assertNotNull($field);

        $result = $this->submit(competency_dynamic_form::class, [
            'id' => 0,
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'Styled',
            'idnumber' => 'C-STYLED',
            'description' => ['text' => '', 'format' => FORMAT_HTML],
            'customfield_' . constants::CFIELD_CUSTOMSCSS . '_editor' => ['text' => '.x { color: red; }', 'format' => FORMAT_HTML],
        ]);

        $this->assertTrue($result['submitted']);
        $competencyid = (int) json_decode($result['data'], true)['competencyid'];
        $row = $DB->get_record('customfield_data', ['fieldid' => $field->get('id'), 'instanceid' => $competencyid]);
        $this->assertNotFalse($row, 'The SCSS was saved');
        $this->assertSame((int) FORMAT_PLAIN, (int) $row->valueformat);
    }

    /**
     * A competency's own scale is refused on its field while its marks are missing, or are another scale's, and so is another scale
     * once somebody was rated: core answers each with an exception and no field. The structure's scale is always let back in.
     *
     * Change that must make it fail: leave any of them to core.
     *
     * @return void
     */
    public function test_a_competencys_scale_is_refused_on_its_field(): void {
        $category = $this->category();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['contextid' => $category->id]);
        [$scale, $other] = [(int) $dg->create_scale()->id, (int) $dg->create_scale()->id];
        $config = static fn(int $id, int $proficient = 1): string => json_encode([
            ['scaleid' => (string) $id],
            ['id' => 1, 'scaledefault' => 1, 'proficient' => $proficient],
        ]);
        $post = [
            'id' => 0,
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => 'Scaled',
            'idnumber' => 'C-SCALED',
            'description' => ['text' => '', 'format' => FORMAT_HTML],
        ];
        $error = function (array $scaled) use (&$post): string {
            $form = new competency_dynamic_form(null, null, 'post', '', [], true, $post);
            return (string) ($form->validation($scaled + $post, [])['scaleid'] ?? '');
        };
        $incomplete = get_string('central_frameworks_scaleincomplete', 'local_dimensions');
        $marks = [
            'none' => ['', $incomplete],
            'no proficient value' => [$config($scale, 0), $incomplete],
            'of another scale' => [$config($other), $incomplete],
            'complete' => [$config($scale), ''],
        ];
        foreach ($marks as $label => [$json, $expected]) {
            $this->assertSame($expected, $error(['scaleid' => $scale, 'scaleconfiguration' => $json]), $label);
        }

        // A refusal writes nothing, and the control is saved.
        $refused = $this->submit(competency_dynamic_form::class, ['scaleid' => $scale, 'scaleconfiguration' => ''] + $post);
        $this->assertFalse($refused['submitted']);
        $this->assertSame(0, competency::count_records(['competencyframeworkid' => $framework->get('id')]));
        $complete = ['scaleid' => $scale, 'scaleconfiguration' => $config($scale)];
        $saved = $this->submit(competency_dynamic_form::class, $complete + $post);
        $this->assertTrue($saved['submitted']);

        $post['id'] = (int) json_decode($saved['data'], true)['competencyid'];
        $change = ['scaleid' => $other, 'scaleconfiguration' => $config($other)];
        $this->assertSame('', $error($change), 'Control: nobody was rated yet');
        $ccg->create_user_competency(['userid' => $dg->create_user()->id, 'competencyid' => $post['id']]);
        $this->assertSame(get_string('errorscalealreadyused', 'core_competency'), $error($change));
        $this->assertSame('', $error($complete), 'The one it has');
        foreach (['', '0'] as $structures) {
            $this->assertSame('', $error(['scaleid' => $structures, 'scaleconfiguration' => '']), "Back to the structure's");
        }
    }

    /**
     * A scale chosen for a competency and deleted before the save is refused on its field, and nothing of the competency changes.
     * The select drops a value it does not offer, which is no choice of the structure's scale.
     *
     * Change that must make it fail: read a scale that did not arrive as the structure's.
     *
     * @return void
     */
    public function test_a_competencys_scale_deleted_meanwhile_is_refused_on_its_field(): void {
        global $DB;
        $category = $this->category();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['contextid' => $category->id]);
        [$kept, $chosen] = [(int) $dg->create_scale()->id, (int) $dg->create_scale()->id];
        $marked = static fn(int $id): array => ['scaleid' => $id, 'scaleconfiguration' => json_encode([
            ['scaleid' => (string) $id],
            ['id' => 1, 'scaledefault' => 1, 'proficient' => 1],
        ])];
        $post = static fn(int $id, string $idnumber): array => [
            'id' => $id,
            'competencyframeworkid' => (int) $framework->get('id'),
            'shortname' => "Named $idnumber",
            'idnumber' => $idnumber,
            'description' => ['text' => '', 'format' => FORMAT_HTML],
        ];
        $own = $marked($kept) + ['competencyframeworkid' => $framework->get('id')];
        $free = (int) $ccg->create_competency($own + ['idnumber' => 'FREE'])->get('id');
        $rated = (int) $ccg->create_competency($own + ['idnumber' => 'RATED'])->get('id');
        $ccg->create_user_competency(['userid' => $dg->create_user()->id, 'competencyid' => $rated]);
        $changed = $this->submit(competency_dynamic_form::class, $marked($chosen) + $post($free, 'FREE'));
        $this->assertTrue($changed['submitted'], 'Control');
        $this->submit(competency_dynamic_form::class, $marked($kept) + $post($free, 'FREE'));

        $DB->delete_records('scale', ['id' => $chosen]);
        $fields = 'id, idnumber, shortname, scaleid, scaleconfiguration';
        $rows = static fn(): array => $DB->get_records('competency', null, 'id', $fields);
        $before = $rows();
        $this->assertEquals($kept, $before[$free]->scaleid, 'Premise');
        foreach (['NEW' => 0, 'FREE' => $free, 'RATED' => $rated] as $idnumber => $id) {
            $answer = $this->submit(competency_dynamic_form::class, $marked($chosen) + $post($id, $idnumber));
            $this->assertFalse($answer['submitted'], $idnumber);
            $this->assertStringContainsString(get_string('competency_scale_gone', 'local_dimensions'), $answer['html'], $idnumber);
        }
        $this->assertEquals($before, $rows());

        // Control: the structure's scale, chosen as the select offers it.
        $structures = ['scaleid' => '', 'scaleconfiguration' => ''] + $post($free, 'FREE');
        $this->assertTrue($this->submit(competency_dynamic_form::class, $structures)['submitted']);
        $this->assertNull($rows()[$free]->scaleid);
    }

    /**
     * A stored configuration that names its scale by a number is drawn with text, in both forms: core's dialogue reads no other.
     *
     * Change that must make it fail: draw what is stored.
     *
     * @return void
     */
    public function test_a_stored_number_is_drawn_as_text(): void {
        $category = $this->category();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $scale = (int) $dg->create_scale()->id;
        $marks = ['id' => 1, 'scaledefault' => 1, 'proficient' => 1];
        $stored = ['scaleid' => $scale, 'scaleconfiguration' => json_encode([['scaleid' => $scale], $marks])];
        $framework = $ccg->create_framework($stored + ['contextid' => $category->id]);
        $competency = $ccg->create_competency($stored + ['competencyframeworkid' => $framework->get('id')]);
        $this->assertStringContainsString('"scaleid":' . $scale, $framework->get('scaleconfiguration'), 'Premise: a number');
        $forms = [
            framework_dynamic_form::class => ['id' => (int) $framework->get('id')],
            competency_dynamic_form::class => [
                'id' => (int) $competency->get('id'),
                'competencyframeworkid' => (int) $framework->get('id'),
            ],
        ];
        foreach ($forms as $formclass => $args) {
            $html = \core_form\external\dynamic_form::execute($formclass, http_build_query($args, '', '&'))['html'];
            $document = new \DOMDocument();
            libxml_use_internal_errors(true);
            $document->loadHTML('<?xml encoding="utf-8"?>' . $html);
            libxml_clear_errors();
            $value = (new \DOMXPath($document))->evaluate('string(//input[@name="scaleconfiguration"]/@value)');
            $this->assertSame(json_encode([['scaleid' => (string) $scale], $marks]), $value, $formclass);
        }
    }

    /**
     * Another scale chosen for a structure, whose scale ratings pin before the form is sent, is refused on the field, and the form
     * drawn again has the structure's scale, not configured: core answers the marks of another scale with an exception.
     *
     * Change that must make it fail: ask only whether the marks are complete.
     *
     * @return void
     */
    public function test_a_structures_scale_pinned_meanwhile_is_refused_on_its_field(): void {
        $category = $this->category();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['contextid' => $category->id]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $stored = (int) $framework->get('scaleid');
        $other = (int) $dg->create_scale()->id;
        $config = json_encode([['scaleid' => (string) $other], ['id' => 1, 'scaledefault' => 1, 'proficient' => 1]]);
        $post = [
            'id' => (int) $framework->get('id'),
            'contextid' => (int) $category->id,
            'shortname' => $framework->get('shortname'),
            'idnumber' => $framework->get('idnumber'),
            'description' => ['text' => '', 'format' => FORMAT_HTML],
            'scaleid' => $other,
            'scaleconfiguration' => $config,
        ];

        $rating = $ccg->create_user_competency([
            'userid' => $dg->create_user()->id,
            'competencyid' => $competency->get('id'),
        ]);
        $refused = $this->submit(framework_dynamic_form::class, $post);
        $this->assertFalse($refused['submitted']);
        $this->assertStringContainsString(get_string('central_frameworks_scaleincomplete', 'local_dimensions'), $refused['html']);
        $configured = get_string('central_frameworks_scaleconfigured', 'local_dimensions');
        $this->assertStringNotContainsString($configured, $refused['html']);
        $this->assertSame($stored, (int) (new \core_competency\competency_framework($framework->get('id')))->get('scaleid'));

        // Control: without the rating the same post is saved.
        $rating->delete();
        $this->assertTrue($this->submit(framework_dynamic_form::class, $post)['submitted']);
        $this->assertSame($other, (int) (new \core_competency\competency_framework($framework->get('id')))->get('scaleid'));
    }
}
