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
use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * A structure somebody deleted after the page was opened: nothing is drawn, written or made in its place.
 *
 * All as the administrator, whom no capability refuses: a form that fell back to the site's context would let them make
 * a new structure there out of the edit of one that is gone.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(framework_dynamic_form::class)]
#[CoversClass(competency_dynamic_form::class)]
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
}
