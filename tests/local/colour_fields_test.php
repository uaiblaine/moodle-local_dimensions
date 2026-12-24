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

use local_dimensions\constants;
use local_dimensions\customfield\competency_handler;
use local_dimensions\customfield\lp_handler;
use local_dimensions\form\competency_dynamic_form;
use local_dimensions\form\template_dynamic_form;
use local_dimensions\helper;
use local_dimensions\picture_manager;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * What the two forms print for their colour fields: the column they stand in, and the place of the contrast panel.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(colour_fields::class)]
#[CoversClass(competency_dynamic_form::class)]
#[CoversClass(template_dynamic_form::class)]
final class colour_fields_test extends \advanced_testcase {
    /** @var string The two colours' fields, in the order they are drawn. */
    private const array COLOURS = [
        'customfield_' . constants::CFIELD_CUSTOMBGCOLOR,
        'customfield_' . constants::CFIELD_CUSTOMTEXTCOLOR,
    ];

    /** @var string[] The fields drawn under them. */
    private const array BESIDE = [
        'customfield_' . constants::CFIELD_TAG1,
        'customfield_' . constants::CFIELD_TAG2,
        'customfield_' . constants::CFIELD_TYPE,
    ];

    /** @var string The class of the panel's place. */
    private const string PANEL = 'local-dimensions-colour-panel';

    /**
     * An administrator, competencies on, and the custom fields of both areas.
     *
     * @return void
     */
    private function site(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
    }

    /**
     * A form drawn as its window draws it, through core's web service.
     *
     * @param string $formclass The form.
     * @return \DOMXPath Its markup.
     */
    private function draw(string $formclass): \DOMXPath {
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $args = $formclass === competency_dynamic_form::class
            ? ['id' => 0, 'competencyframeworkid' => (int) $framework->get('id'), 'parentid' => 0]
            : ['id' => 0, 'contextid' => \context_system::instance()->id];
        $answer = \core_form\external\dynamic_form::execute($formclass, http_build_query($args, '', '&'));
        // Nothing of the panel is asked for of RequireJS: core's react_autoinit finds it.
        $this->assertStringNotContainsString('central/contrast', $answer['javascript']);
        $this->assertStringNotContainsString('central/colour_swatch', $answer['javascript']);
        $document = new \DOMDocument();
        libxml_use_internal_errors(true);
        $document->loadHTML('<?xml encoding="utf-8"?>' . $answer['html']);
        libxml_clear_errors();
        return new \DOMXPath($document);
    }

    /**
     * The blocks of the layout in the order they are drawn, each as the names of its fields; the panel as its class. A
     * description is named by its words, where it stands.
     *
     * @param \DOMXPath $page The form.
     * @return array
     */
    private function blocks(\DOMXPath $page): array {
        $blocks = [];
        foreach ($page->query("//div[@class='local-dimensions-colour-layout']/*") as $block) {
            $class = $block->getAttribute('class');
            $query = ".//*[self::input or self::select][starts-with(@name, 'customfield_')]/@name"
                . "|.//*[@data-fieldtype='static']//p/text()";
            $blocks[] = $class !== 'local-dimensions-colour-column' ? $class : array_map(
                static fn(\DOMNode $name): string => $name->nodeValue,
                iterator_to_array($page->query($query, $block), false)
            );
        }
        return $blocks;
    }

    /**
     * The two forms.
     *
     * @return array
     */
    public static function forms(): array {
        return [
            'competency' => [competency_dynamic_form::class, helper::AREA_COMPETENCY],
            'template' => [template_dynamic_form::class, helper::AREA_LP],
        ];
    }

    /**
     * Both forms draw the colours, then the element core mounts the panel in, then the narrow fields that follow, inside
     * their section: on a phone the panel is next to the colours it measures. The panel has the names of the form's own
     * fields and words for all it says.
     *
     * Changes that must make it fail: do not lay the fields out in one of the forms; name another field in the props.
     *
     * @param string $formclass The form.
     * @return void
     */
    #[DataProvider('forms')]
    public function test_the_form_places_the_panel_beside_its_colour_fields(string $formclass): void {
        $this->site();
        $page = $this->draw($formclass);

        $this->assertSame([self::COLOURS, self::PANEL, self::BESIDE], $this->blocks($page));
        // Each once: moved, not copied, and still within a section of the form.
        foreach ([...self::COLOURS, ...self::BESIDE] as $name) {
            $this->assertSame(1, $page->query("//form//fieldset//*[@name='{$name}']")->length, $name);
        }
        $mount = $page->query("//div[@class='local-dimensions-colour-layout']/div[@class='local-dimensions-colour-panel']"
            . '/div[@data-react-component]');
        $this->assertSame(1, $mount->length);
        // Nothing else is drawn there: the end of an example's JSON once closed the template's comment early.
        $this->assertSame('', trim($mount->item(0)->parentNode->textContent));
        $this->assertSame(
            '@moodle/lms/local_dimensions/hubv2/ColourFields',
            $mount->item(0)->getAttribute('data-react-component')
        );
        $props = json_decode($mount->item(0)->getAttribute('data-react-props'), true, 8, JSON_THROW_ON_ERROR);
        $this->assertSame(self::COLOURS, [$props['background'], $props['text']]);
        $this->assertSame('min. {$a}', $props['labels']['min']);
        $this->assertNotContains('', $props['labels']);
        // The type in ColourFields.tsx names what the page reads.
        $source = file_get_contents(__DIR__ . '/../../js/esm/src/hubv2/ColourFields.tsx')
            . file_get_contents(__DIR__ . '/../../js/esm/src/hubv2/ContrastPanel.tsx')
            . file_get_contents(__DIR__ . '/../../js/esm/src/hubv2/contrast.ts');
        foreach (array_keys($props['labels']) as $label) {
            $this->assertStringContainsString("'{$label}'", $source, "No component reads {$label}");
        }
        // What follows the column is outside of it: the images are as wide as the form.
        $this->assertSame(0, $page->query("//div[@class='local-dimensions-colour-layout']//textarea")->length);
    }

    /**
     * The text colour stands under the background's even where an administrator has put another field between them, and
     * the column ends at the first field that is not one of the plugin's narrow ones.
     *
     * Change that must make it fail: gather the narrow fields wherever they are.
     *
     * @return void
     */
    public function test_an_administrators_order_moves_the_text_colour_alone(): void {
        $this->site();
        $handler = competency_handler::create();
        $fields = [];
        foreach ($handler->get_categories_with_fields() as $category) {
            foreach ($category->get_fields() as $field) {
                $fields[$field->get('shortname')] = $field;
            }
        }
        $look = (int) $fields[constants::CFIELD_CUSTOMBGCOLOR]->get('categoryid');
        $own = $this->getDataGenerator()->get_plugin_generator('core_customfield')
            ->create_field(['categoryid' => $look, 'type' => 'text', 'shortname' => 'sitefield', 'name' => 'Site field']);
        // Background, tag 1, the site's field, tag 2, type, text colour.
        \core_customfield\api::move_field($own, $look, (int) $fields[constants::CFIELD_TAG2]->get('id'));
        \core_customfield\api::move_field($fields[constants::CFIELD_CUSTOMTEXTCOLOR], $look, 0);
        $handler->reset_configuration_cache();

        $page = $this->draw(competency_dynamic_form::class);
        $this->assertSame([self::COLOURS, self::PANEL, [self::BESIDE[0]]], $this->blocks($page));
        $after = $page->query("//div[@class='local-dimensions-colour-layout']/following::*"
            . "[starts-with(@name, 'customfield_')]/@name");
        $names = array_map(static fn(\DOMNode $name): string => $name->nodeValue, iterator_to_array($after, false));
        $this->assertSame(['customfield_sitefield', self::BESIDE[1], self::BESIDE[2]], array_slice($names, 0, 3));
    }

    /**
     * The words an administrator gave a field stay right under it, for a colour and for a narrow field, and end neither
     * block: core draws them as an element of their own.
     *
     * Change that must make it fail: move the fields without their descriptions.
     *
     * @return void
     */
    public function test_a_description_goes_with_its_field(): void {
        $this->site();
        $handler = competency_handler::create();
        foreach ($handler->get_categories_with_fields() as $category) {
            foreach ($category->get_fields() as $field) {
                if (in_array($field->get('shortname'), [constants::CFIELD_CUSTOMBGCOLOR, constants::CFIELD_TAG1], true)) {
                    $words = '<p>About ' . $field->get('shortname') . '</p>';
                    $field->set('description', $words)->set('descriptionformat', FORMAT_HTML)->save();
                }
            }
        }
        $handler->reset_configuration_cache();

        $page = $this->draw(competency_dynamic_form::class);
        $colours = [self::COLOURS[0], 'About ' . constants::CFIELD_CUSTOMBGCOLOR, self::COLOURS[1]];
        $beside = [self::BESIDE[0], 'About ' . constants::CFIELD_TAG1, self::BESIDE[1], self::BESIDE[2]];
        $this->assertSame([$colours, self::PANEL, $beside], $this->blocks($page));
    }

    /**
     * A layout whose colours nothing narrow follows ends with the panel, and closes what it opened: what comes after it
     * is outside.
     *
     * @return void
     */
    public function test_a_layout_without_narrow_fields_ends_with_the_panel(): void {
        $this->site();
        $handler = competency_handler::create();
        foreach ($handler->get_categories_with_fields() as $category) {
            foreach ($category->get_fields() as $field) {
                if (in_array('customfield_' . $field->get('shortname'), self::BESIDE, true)) {
                    $handler->delete_field_configuration($field);
                }
            }
        }
        $handler->reset_configuration_cache();

        $page = $this->draw(competency_dynamic_form::class);
        $this->assertSame([self::COLOURS, self::PANEL], $this->blocks($page));
        // It holds its two fields and nothing after them.
        $fields = "//div[@class='local-dimensions-colour-layout']%s[contains(concat(' ', @class, ' '), ' fitem ')]";
        $this->assertSame(2, $page->query(sprintf($fields, '//*'))->length);
        $this->assertGreaterThan(0, $page->query(sprintf($fields, '/following::*'))->length);
    }

    /**
     * A form with one of the colours lays that one out; a form with neither is left as it is.
     *
     * @return void
     */
    public function test_a_form_without_the_fields_is_left_alone(): void {
        $this->site();
        $handler = lp_handler::create();
        helper::get_custombgcolor_field(helper::AREA_LP);
        $delete = static function (string $shortname) use ($handler): void {
            foreach ($handler->get_categories_with_fields() as $category) {
                foreach ($category->get_fields() as $field) {
                    if ($field->get('shortname') === $shortname) {
                        $handler->delete_field_configuration($field);
                    }
                }
            }
            $handler->reset_configuration_cache();
        };

        $delete(constants::CFIELD_CUSTOMBGCOLOR);
        $this->assertSame(
            [[self::COLOURS[1]], self::PANEL, self::BESIDE],
            $this->blocks($this->draw(template_dynamic_form::class))
        );

        $delete(constants::CFIELD_CUSTOMTEXTCOLOR);
        $page = $this->draw(template_dynamic_form::class);
        $this->assertSame(0, $page->query("//div[@class='local-dimensions-colour-layout']")->length);
        $this->assertSame(0, $page->query('//*[@data-react-component]')->length);
        $this->assertSame(1, $page->query("//*[@name='" . self::BESIDE[0] . "']")->length);
    }

    /**
     * The two images end the section that holds the colours, in both forms, whatever sections the site has after it; no
     * other field moves, and both are saved from there. Without the colours, or with nothing after their section, they are
     * the last fields, as before.
     *
     * Changes that must make it fail: leave the images after the last section; put them in another order.
     *
     * @param string $formclass The form.
     * @param string $area The area of its fields.
     * @return void
     */
    #[DataProvider('forms')]
    public function test_the_images_end_the_section_of_the_colours(string $formclass, string $area): void {
        $this->site();
        $handler = $area === helper::AREA_LP ? lp_handler::create() : competency_handler::create();
        $images = array_map(
            static fn(string $type): string => picture_manager::get_form_element_name($area, $type),
            ['bgimage', 'cardimage']
        );
        $last = $this->order($this->draw($formclass));
        $this->assertSame($images, array_slice($last, -2));

        // A section of the site's own, after the plugin's.
        $generator = $this->getDataGenerator()->get_plugin_generator('core_customfield');
        $category = $generator->create_category(['component' => 'local_dimensions', 'area' => $area, 'name' => 'Site fields']);
        foreach (['siteone', 'sitetwo'] as $shortname) {
            $generator->create_field(['categoryid' => $category->get('id'), 'type' => 'text', 'shortname' => $shortname]);
        }
        $handler->reset_configuration_cache();
        $page = $this->draw($formclass);
        $this->assertSame([...$last, 'customfield_siteone', 'customfield_sitetwo'], $this->order($page));
        $section = "//fieldset[starts-with(@name, 'category_')][.//*[@name='%s']]/@name";
        $look = $page->evaluate('string(' . sprintf($section, self::COLOURS[0]) . ')');
        $this->assertNotSame('', $look);
        foreach ($images as $name) {
            $this->assertSame($look, $page->evaluate('string(' . sprintf($section, $name) . ')'), $name);
        }
        $this->assert_images_are_saved($formclass, $area, $images);

        foreach ($handler->get_categories_with_fields() as $plugins) {
            foreach ($plugins->get_fields() as $field) {
                if (in_array('customfield_' . $field->get('shortname'), self::COLOURS, true)) {
                    $handler->delete_field_configuration($field);
                }
            }
        }
        $handler->reset_configuration_cache();
        $this->assertSame($images, array_slice($this->order($this->draw($formclass)), -2));
    }

    /**
     * Send a form with a file in each image field and a site's field filled, and find them where they are kept.
     *
     * @param string $formclass The form.
     * @param string $area The area of its fields.
     * @param string[] $images The names of the image fields: the background's, the card's.
     * @return void
     */
    private function assert_images_are_saved(string $formclass, string $area, array $images): void {
        global $CFG, $USER;
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $post = [
            'id' => 0,
            'contextid' => \context_system::instance()->id,
            'competencyframeworkid' => (int) $framework->get('id'),
            'parentid' => 0,
            'shortname' => 'Pictured',
            'idnumber' => 'PICTURED',
            'visible' => 1,
            'description' => ['text' => '', 'format' => FORMAT_HTML],
            'customfield_siteone' => 'Kept',
        ];
        foreach ($images as $name) {
            $post[$name] = file_get_unused_draft_itemid();
            get_file_storage()->create_file_from_pathname([
                'contextid' => \context_user::instance($USER->id)->id,
                'component' => 'user',
                'filearea' => 'draft',
                'itemid' => $post[$name],
                'filepath' => '/',
                'filename' => $name . '.png',
            ], $CFG->dirroot . '/lib/tests/fixtures/gd-logo.png');
        }
        $_POST['sesskey'] = sesskey();
        $query = http_build_query($formclass::mock_generate_submit_keys($post), '', '&');
        $answer = \core_form\external\dynamic_form::execute($formclass, $query);
        $this->assertTrue($answer['submitted']);
        $data = json_decode($answer['data'], true);
        $id = (int) ($data['competencyid'] ?? $data['templateid']);
        foreach (['bgimage', 'cardimage'] as $index => $type) {
            $files = get_file_storage()->get_area_files(
                \context_system::instance()->id,
                'local_dimensions',
                picture_manager::get_filearea($area, $type),
                $id,
                'id',
                false
            );
            $this->assertSame([$images[$index] . '.png'], array_values(array_map(
                static fn(\stored_file $file): string => $file->get_filename(),
                $files
            )));
        }
        $handler = $area === helper::AREA_LP ? lp_handler::create() : competency_handler::create();
        $this->assertSame('Kept', $handler->export_instance_data_object($id)->siteone);
    }

    /**
     * The custom fields and the images of a form, each once, in the order they are drawn.
     *
     * @param \DOMXPath $page The form.
     * @return string[] Their names.
     */
    private function order(\DOMXPath $page): array {
        $names = [];
        foreach ($page->query('//form//*[self::input or self::select or self::textarea]/@name') as $name) {
            if (preg_match('/^(customfield_|local_dimensions_(bg|card)image_)[a-z0-9_]+/', $name->nodeValue, $match)) {
                $names[$match[0]] = $match[0];
            }
        }
        return array_values($names);
    }

    /**
     * Laid out, the fields are saved as before, and the panel's own elements reach nothing.
     *
     * @param string $formclass The form.
     * @param string $area The area of its fields.
     * @return void
     */
    #[DataProvider('forms')]
    public function test_the_colours_are_saved_from_where_they_stand(string $formclass, string $area): void {
        global $DB;
        $this->site();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $post = [
            'id' => 0,
            'contextid' => \context_system::instance()->id,
            'competencyframeworkid' => (int) $framework->get('id'),
            'parentid' => 0,
            'shortname' => 'Coloured',
            'idnumber' => 'COLOURED',
            'visible' => 1,
            'description' => ['text' => '', 'format' => FORMAT_HTML],
            self::COLOURS[0] => '#1d7a46',
            self::COLOURS[1] => '#fff',
            self::BESIDE[0] => 1,
        ];
        $_POST['sesskey'] = sesskey();
        $answer = \core_form\external\dynamic_form::execute(
            $formclass,
            http_build_query($formclass::mock_generate_submit_keys($post), '', '&')
        );
        $this->assertTrue($answer['submitted']);
        $data = json_decode($answer['data'], true);
        $id = (int) ($data['competencyid'] ?? $data['templateid']);
        $stored = $DB->get_records_sql_menu(
            "SELECT f.shortname, d.value
               FROM {customfield_data} d
               JOIN {customfield_field} f ON f.id = d.fieldid
               JOIN {customfield_category} c ON c.id = f.categoryid
              WHERE c.component = :component AND c.area = :area AND d.instanceid = :id",
            ['component' => 'local_dimensions', 'area' => $area, 'id' => $id]
        );
        $this->assertSame('#1d7a46', $stored[constants::CFIELD_CUSTOMBGCOLOR]);
        $this->assertSame('#fff', $stored[constants::CFIELD_CUSTOMTEXTCOLOR]);
        $this->assertSame('1', $stored[constants::CFIELD_TAG1]);
    }
}
