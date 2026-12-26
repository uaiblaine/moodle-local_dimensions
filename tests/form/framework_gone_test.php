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

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use core_competency\template;
use core_external\external_api;
use local_dimensions\local\framework_csv_serializer;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * A structure, a template or a category somebody deleted after the page was opened: nothing is drawn, written or made in its place.
 *
 * All as the administrator, whom no capability refuses: a form that fell back to the site's context would let them make
 * a new structure there out of the edit of one that is gone, or write over one of the site's what was meant for a category.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(framework_dynamic_form::class)]
#[CoversClass(competency_dynamic_form::class)]
#[CoversClass(import_framework_dynamic_form::class)]
#[CoversClass(template_dynamic_form::class)]
#[CoversClass(import_templates_dynamic_form::class)]
#[CoversClass(\local_dimensions\external\set_framework_visibility::class)]
#[CoversClass(\local_dimensions\external\framework_delete_check::class)]
#[CoversClass(\local_dimensions\external\export_framework::class)]
#[CoversClass(\local_dimensions\helper::class)]
final class framework_gone_test extends \advanced_testcase {
    /** @var competency_framework A structure in a course category. */
    private competency_framework $framework;

    /**
     * An administrator and one structure in a category.
     *
     * @return void
     */
    #[\Override]
    protected function setUp(): void {
        parent::setUp();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $category = $this->getDataGenerator()->create_category();
        $this->framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework([
            'shortname' => 'Mine',
            'idnumber' => 'MINE',
            'contextid' => \context_coursecat::instance((int) $category->id)->id,
        ]);
    }

    /**
     * Drop the session key of the request.
     *
     * @return void
     */
    #[\Override]
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        parent::tearDown();
    }

    /**
     * Ask core's web service for a form, or send one.
     *
     * @param string $formclass The form.
     * @param string $data What is sent, as the browser writes it.
     * @return array The answer.
     */
    private function call(string $formclass, string $data): array {
        global $OUTPUT, $PAGE;
        // Each call is a request of its own, with a page and an output of its own.
        $PAGE = new \moodle_page();
        $OUTPUT = new \bootstrap_renderer();
        $_POST['sesskey'] = sesskey();
        return \core_form\external\dynamic_form::execute($formclass, $data);
    }

    /**
     * What the browser would send of a form as it was drawn, less what a person typed.
     *
     * @param string $html The form.
     * @param array $typed What the person changed, by the name of its field.
     * @return string
     */
    private function sent(string $html, array $typed): string {
        $document = new \DOMDocument();
        libxml_use_internal_errors(true);
        $document->loadHTML('<?xml encoding="utf-8"?>' . $html);
        libxml_clear_errors();
        $xpath = new \DOMXPath($document);
        $values = [];
        foreach ($xpath->query('//input[@name and not(@type="checkbox") and not(@type="submit") and not(@disabled)]') as $input) {
            $values[$input->getAttribute('name')] = $input->getAttribute('value');
        }
        foreach ($xpath->query('//textarea[@name]') as $area) {
            $values[$area->getAttribute('name')] = $area->textContent;
        }
        foreach ($xpath->query('//select[@name and not(@disabled)]') as $select) {
            $chosen = $xpath->evaluate('string(.//option[@selected]/@value)', $select);
            $values[$select->getAttribute('name')] = $chosen !== '' ? $chosen
                : $xpath->evaluate('string(.//option[1]/@value)', $select);
        }
        $pairs = [];
        foreach ($typed + $values as $name => $value) {
            $pairs[] = rawurlencode((string) $name) . '=' . rawurlencode((string) $value);
        }
        return implode('&', $pairs);
    }

    /**
     * How a call ends.
     *
     * @param callable $call The call.
     * @return string The error's code, or a word that is none when it goes through.
     */
    private function ending(callable $call): string {
        try {
            $call();
        } catch (\moodle_exception $e) {
            return $e->errorcode;
        }
        return 'went through';
    }

    /**
     * The structures there are: name => context.
     *
     * @return array
     */
    private function structures(): array {
        global $DB;
        return $DB->get_records_menu(competency_framework::TABLE, null, 'id', 'shortname, contextid');
    }

    /**
     * The edit of a structure that is gone is not drawn; drawn blank, saving it would make a new one at the site.
     *
     * @return void
     */
    public function test_the_edit_of_a_structure_that_is_gone_is_not_drawn(): void {
        $id = (int) $this->framework->get('id');
        $scale = [
            'scaleid' => (int) $this->framework->get('scaleid'),
            'scaleconfiguration' => $this->framework->get('scaleconfiguration'),
        ];
        // Draws the form and saves it with another name, as somebody would who sees one.
        $edit = function (string $name) use ($id, $scale): void {
            $form = $this->call(framework_dynamic_form::class, "id={$id}");
            $typed = ['shortname' => $name, 'idnumber' => $name] + $scale;
            $answer = $this->call(framework_dynamic_form::class, $this->sent($form['html'], $typed));
            $this->assertTrue($answer['submitted'], strip_tags($answer['html'] ?? ''));
        };
        $contextid = (string) $this->framework->get('contextid');
        $this->assertSame('went through', $this->ending(fn() => $edit('Renamed')), 'Control: while it is there');
        $this->assertSame(['Renamed' => $contextid], $this->structures());

        $this->assertTrue(api::delete_framework($id));
        $ending = $this->ending(fn() => $edit('Born of an edit'));
        $this->assertSame([[], 'framework_gone'], [$this->structures(), $ending]);
    }

    /**
     * A form left open while its structure went is refused with the same words, and makes nothing.
     *
     * @return void
     */
    public function test_a_form_left_open_over_a_structure_that_went_is_not_saved(): void {
        $id = (int) $this->framework->get('id');
        $form = $this->call(framework_dynamic_form::class, "id={$id}");
        $save = function (string $name) use ($form): void {
            $data = $this->sent($form['html'], ['shortname' => $name]);
            $this->assertTrue($this->call(framework_dynamic_form::class, $data)['submitted']);
        };
        $this->assertSame('went through', $this->ending(fn() => $save('Renamed')), 'Control: while it is there');
        $this->assertSame(['Renamed'], array_keys($this->structures()));

        $this->assertTrue(api::delete_framework($id));
        $ending = $this->ending(fn() => $save('Too late'));
        $this->assertSame([[], 'framework_gone'], [$this->structures(), $ending]);
    }

    /**
     * A new structure is still made: the number 0 asks for one, and is not a structure that is gone.
     *
     * @return void
     */
    public function test_a_new_structure_is_still_made(): void {
        $contextid = (string) $this->framework->get('contextid');
        $form = $this->call(framework_dynamic_form::class, "id=0&contextid={$contextid}");
        $answer = $this->call(framework_dynamic_form::class, $this->sent($form['html'], [
            'shortname' => 'Another',
            'idnumber' => 'ANOTHER',
            'scaleid' => (int) $this->framework->get('scaleid'),
            'scaleconfiguration' => $this->framework->get('scaleconfiguration'),
        ]));
        $this->assertTrue($answer['submitted']);
        $this->assertSame(['Mine' => $contextid, 'Another' => $contextid], $this->structures());
    }

    /**
     * No competency is offered in a structure that is gone, nor saved in one that went while the form was open.
     *
     * @return void
     */
    public function test_a_competency_form_of_a_structure_that_is_gone_is_neither_drawn_nor_saved(): void {
        $id = (int) $this->framework->get('id');
        $asked = "id=0&competencyframeworkid={$id}&parentid=0";
        $form = $this->call(competency_dynamic_form::class, $asked);
        $save = function (string $name) use ($form): void {
            $data = $this->sent($form['html'], ['shortname' => $name, 'idnumber' => $name]);
            $this->assertTrue($this->call(competency_dynamic_form::class, $data)['submitted']);
        };
        $this->assertSame('went through', $this->ending(fn() => $save('First')), 'Control: while it is there');
        $this->assertSame(1, competency::count_records());

        $this->assertTrue(api::delete_framework($id));
        $drawn = $this->ending(fn() => $this->call(competency_dynamic_form::class, $asked));
        $saved = $this->ending(fn() => $save('Second'));
        $this->assertSame([0, 'framework_gone', 'framework_gone'], [competency::count_records(), $drawn, $saved]);
    }

    /**
     * The services behind a structure's actions, with what each is asked beside the structure.
     *
     * @return array
     */
    public static function action_provider(): array {
        return [
            'hide' => ['local_dimensions_set_framework_visibility', ['visible' => 0]],
            'export' => ['local_dimensions_export_framework', []],
            'the check before a deletion' => ['local_dimensions_framework_delete_check', []],
        ];
    }

    /**
     * Each of the plugin's own actions on a structure that is gone says so, in the same words as its form.
     *
     * @param string $service The service.
     * @param array $args What it is asked beside the structure.
     * @return void
     */
    #[DataProvider('action_provider')]
    public function test_an_action_on_a_structure_that_is_gone_says_so(string $service, array $args): void {
        $args['frameworkid'] = (int) $this->framework->get('id');
        $_POST['sesskey'] = sesskey();
        $this->assertFalse(external_api::call_external_function($service, $args, true)['error'], 'Control: while it is there');

        $this->assertTrue(api::delete_framework($args['frameworkid']));
        $response = external_api::call_external_function($service, $args, true);
        $this->assertTrue($response['error']);
        $this->assertSame('framework_gone', $response['exception']->errorcode);
        $this->assertSame(get_string('framework_gone', 'local_dimensions'), $response['exception']->message);
    }

    /**
     * What core answers for the two actions that are its own services: the page reads this code as "it is gone" too.
     *
     * @return void
     */
    public function test_core_says_a_structure_is_gone_with_a_code_of_its_own(): void {
        $id = (int) $this->framework->get('id');
        $this->assertTrue(api::delete_framework($id));
        $_POST['sesskey'] = sesskey();
        foreach (['duplicate', 'delete'] as $action) {
            $service = "core_competency_{$action}_competency_framework";
            $response = external_api::call_external_function($service, ['id' => $id], true);
            $this->assertTrue($response['error'], $action);
            $this->assertSame('invalidrecord', $response['exception']->errorcode, $action);
        }
    }

    /**
     * The forms that make something in a context they are told: all there are but the competency's, which is made in a structure.
     *
     * @return array
     */
    public static function making_form_provider(): array {
        $forms = [];
        foreach (glob(__DIR__ . '/../../classes/form/*_dynamic_form.php') as $file) {
            $name = basename($file, '.php');
            if ($name !== 'competency_dynamic_form') {
                $forms[$name] = ['local_dimensions\\form\\' . $name];
            }
        }
        return $forms;
    }

    /**
     * No form is drawn for a category that is gone: drawn for the site, what it makes would be the site's.
     *
     * @param string $formclass The form.
     * @return void
     */
    #[DataProvider('making_form_provider')]
    public function test_a_form_in_a_category_that_is_gone_is_not_drawn(string $formclass): void {
        $category = $this->getDataGenerator()->create_category();
        $contextid = (int) \context_coursecat::instance((int) $category->id)->id;
        $drawn = fn(int $contextid): string => $this->ending(fn() => $this->call($formclass, "id=0&contextid={$contextid}"));
        $this->assertSame('went through', $drawn($contextid), 'Control: while it is there');

        $category->delete_full(false);
        $this->assertSame('category_gone', $drawn($contextid));
        $this->assertSame('went through', $drawn(0), 'Control: no number asks for the site');
    }

    /**
     * The edit of a learning plan template that is gone is neither drawn, blank, nor saved when it went while the form was
     * open; each says so in the same words, and makes nothing.
     *
     * @return void
     */
    public function test_the_edit_of_a_template_that_is_gone_is_neither_drawn_nor_saved(): void {
        $contextid = (string) $this->framework->get('contextid');
        $template = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_template(['shortname' => 'First year', 'contextid' => $contextid]);
        $asked = 'id=' . (int) $template->get('id');
        $templates = fn(): array => $this->everything()['templates'];
        $form = $this->call(template_dynamic_form::class, $asked);
        $save = function (string $name) use ($form): void {
            $data = $this->sent($form['html'], ['shortname' => $name]);
            $this->assertTrue($this->call(template_dynamic_form::class, $data)['submitted']);
        };
        $this->assertSame('went through', $this->ending(fn() => $save('Renamed')), 'Control: while it is there');
        $this->assertSame(['Renamed' => $contextid], $templates());

        $this->assertTrue(api::delete_template((int) $template->get('id')));
        $drawn = $this->ending(fn() => $this->call(template_dynamic_form::class, $asked));
        $saved = $this->ending(fn() => $save('Too late'));
        $this->assertSame([[], 'template_gone', 'template_gone'], [$templates(), $drawn, $saved]);
        // No template has a number below 1 but the 0 that asks for a new one.
        $this->assertSame('template_gone', $this->ending(fn() => $this->call(template_dynamic_form::class, 'id=-1')));
        $new = fn() => $this->call(template_dynamic_form::class, "id=0&contextid={$contextid}");
        $this->assertSame('went through', $this->ending($new), 'Control: a new one is still offered');
    }

    /**
     * A file in the draft area of whoever imports it.
     *
     * @param string $content What it holds.
     * @return int The draft area's number.
     */
    private function draft(string $content): int {
        global $USER;
        $draftid = file_get_unused_draft_itemid();
        get_file_storage()->create_file_from_string([
            'contextid' => \context_user::instance($USER->id)->id,
            'component' => 'user',
            'filearea' => 'draft',
            'itemid' => $draftid,
            'filepath' => '/',
            'filename' => 'import.csv',
        ], $content);
        return $draftid;
    }

    /**
     * The file of a structure with one competency, which is left at the site under other names or taken away.
     *
     * @param string $idnumber The ID number of the structure.
     * @param bool $kept Whether it stays.
     * @return string
     */
    private function structure_file(string $idnumber, bool $kept): string {
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $generator->create_framework(['shortname' => "File {$idnumber}", 'idnumber' => $idnumber]);
        $competency = $generator->create_competency([
            'competencyframeworkid' => $framework->get('id'),
            'shortname' => 'In the file',
            'idnumber' => "{$idnumber}-1",
        ]);
        $csv = framework_csv_serializer::export_framework((int) $framework->get('id'), false)['content'];
        if (!$kept) {
            api::delete_framework($framework->get('id'));
            return $csv;
        }
        foreach ([$framework, $competency] as $record) {
            $record->set('shortname', 'Of the site');
            $record->update();
        }
        return $csv;
    }

    /**
     * Everything the forms make: the names of the structures, their competencies and the templates, with their contexts.
     *
     * @return array
     */
    private function everything(): array {
        global $DB;
        return [
            'structures' => $this->structures(),
            'competencies' => $DB->get_fieldset_select(competency::TABLE, 'shortname', '1 = 1 ORDER BY id'),
            'templates' => $DB->get_records_menu(template::TABLE, null, 'id', 'shortname, contextid'),
        ];
    }

    /**
     * A form left open while its category went saves nothing; while the category is there it saves in it.
     *
     * @param string $formclass The form.
     * @return void
     */
    #[DataProvider('making_form_provider')]
    public function test_a_form_left_open_over_a_category_that_went_is_not_saved(string $formclass): void {
        $typed = fn(string $name): array => match ($formclass) {
            framework_dynamic_form::class => [
                'shortname' => $name,
                'idnumber' => $name,
                'scaleid' => (int) $this->framework->get('scaleid'),
                'scaleconfiguration' => $this->framework->get('scaleconfiguration'),
            ],
            template_dynamic_form::class => ['shortname' => $name],
            import_framework_dynamic_form::class => ['importfile' => $this->draft($this->structure_file($name, false))],
            import_templates_dynamic_form::class => ['importfile' => $this->draft(
                "rowtype,template_idnumber,shortname,description\ntemplate,{$name},{$name},x\n"
            )],
        };
        $answer = null;
        $save = function (int $contextid, string $name, ?\core_course_category $going) use ($formclass, $typed, &$answer): string {
            $form = $this->call($formclass, "id=0&contextid={$contextid}");
            $data = $this->sent($form['html'], $typed($name));
            $going?->delete_full(false);
            return $this->ending(function () use ($formclass, $data, &$answer): void {
                $answer = $this->call($formclass, $data);
                $this->assertTrue($answer['submitted'], strip_tags($answer['html'] ?? ''));
            });
        };
        $contextid = (int) $this->framework->get('contextid');
        $before = $this->everything();
        $this->assertSame('went through', $save($contextid, 'ALIVE', null), 'Control: while it is there');
        if ($formclass === import_templates_dynamic_form::class) {
            // This one makes nothing itself: it says where the preview and what follows it are to work.
            $this->assertSame($contextid, json_decode($answer['data'], true)['contextid']);
        } else {
            $this->assertNotSame($before, $this->everything());
            $made = array_merge($this->everything()['structures'], $this->everything()['templates']);
            $this->assertSame([(string) $contextid], array_values(array_unique($made)));
        }

        $category = $this->getDataGenerator()->create_category();
        $before = $this->everything();
        $ending = $save((int) \context_coursecat::instance((int) $category->id)->id, 'LATE', $category);
        $this->assertSame([$before, 'category_gone'], [$this->everything(), $ending]);
    }

    /**
     * An import that updates what is there writes over nothing of the site when its category is gone.
     *
     * @return void
     */
    public function test_an_import_for_a_category_that_is_gone_updates_nothing_of_the_site(): void {
        $file = $this->structure_file('SHARED', true);
        $import = function (int $contextid, ?\core_course_category $going) use ($file): string {
            $form = $this->call(import_framework_dynamic_form::class, "contextid={$contextid}");
            $data = $this->sent($form['html'], ['importfile' => $this->draft($file), 'updateexisting' => 1]);
            $going?->delete_full(false);
            $ending = 'refused on its field';
            $code = $this->ending(function () use ($data, &$ending): void {
                if ($this->call(import_framework_dynamic_form::class, $data)['submitted']) {
                    $ending = 'saved';
                }
            });
            return $code === 'went through' ? $ending : $code;
        };
        $category = $this->getDataGenerator()->create_category();
        $contextid = (int) \context_coursecat::instance((int) $category->id)->id;
        $before = $this->everything();
        $this->assertSame('refused on its field', $import($contextid, null), 'Control: the number is the site\'s');
        $this->assertSame([$before, 'category_gone'], [$this->everything(), $import($contextid, $category)]);
        $this->assertSame($before, $this->everything());
        // At the site itself the same file is what updates it.
        $this->assertSame('saved', $import((int) \context_system::instance()->id, null));
        $this->assertArrayHasKey('File SHARED', $this->structures());
        $this->assertSame(['In the file'], $this->everything()['competencies']);
    }
}
