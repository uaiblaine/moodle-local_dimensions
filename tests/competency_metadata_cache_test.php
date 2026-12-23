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

use local_dimensions\customfield\competency_handler;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the competency metadata the learner views read their tag and type labels from.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\competency_metadata_cache::class)]
final class competency_metadata_cache_test extends \advanced_testcase {
    /**
     * Drop the handler's cached field list, which would outlive the rollback of the rows it holds.
     *
     * @return void
     */
    protected function tearDown(): void {
        competency_handler::create()->reset_configuration_cache();
        parent::tearDown();
    }

    /**
     * A blank line in a select's option text does not shift the label a competency shows.
     *
     * Core's select skips blank lines, so with the options "Alpha", "", "Bravo" it offers two
     * choices and stores Bravo as index 2.
     *
     * @return void
     */
    public function test_a_blank_option_line_does_not_shift_the_tag_label(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);

        $field = helper::find_field_by_shortname(constants::CFIELD_TAG1, helper::AREA_COMPETENCY);
        $this->assertNotNull($field);
        $fieldid = (int) $field->get('id');
        $config = json_decode((string) $DB->get_field('customfield_field', 'configdata', ['id' => $fieldid]), true);
        $config['options'] = "Alpha\n\nBravo";
        $DB->set_field('customfield_field', 'configdata', json_encode($config), ['id' => $fieldid]);
        competency_handler::create()->reset_configuration_cache();

        // Precondition: core's own select lists Bravo at index 2.
        $field = helper::find_field_by_shortname(constants::CFIELD_TAG1, helper::AREA_COMPETENCY);
        $this->assertSame(['', 'Alpha', 'Bravo'], array_values($field->get_options()));

        $cgen = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $cgen->create_framework();
        $competencyid = (int) $cgen->create_competency(['competencyframeworkid' => $framework->get('id')])->get('id');
        competency_handler::create()->instance_form_save(
            (object) ['id' => $competencyid, 'customfield_' . constants::CFIELD_TAG1 => 2],
            false
        );
        competency_metadata_cache::purge_all();

        $single = competency_metadata_cache::get_competency_metadata($competencyid);
        competency_metadata_cache::purge_all();
        $batch = competency_metadata_cache::get_many([$competencyid])[$competencyid];

        $this->assertSame('Bravo', $single['tag1']);
        $this->assertSame('Bravo', $batch['tag1']);
    }

    /**
     * Cold metadata of two and of eight competencies costs the same number of reads, with the card images of
     * both stores: the plugin's own first, customfield_picture's for a competency without one.
     *
     * @return void
     */
    public function test_cold_card_images_are_listed_together(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        // A field row of customfield_picture's type: the plugin itself need not be installed for its files to be read.
        $category = $DB->get_field('customfield_field', 'categoryid', [
            'id' => helper::find_field_by_shortname(constants::CFIELD_TAG1, helper::AREA_COMPETENCY)->get('id'),
        ]);
        $DB->delete_records('customfield_field', ['categoryid' => $category, 'shortname' => constants::CFIELD_CUSTOMCARD]);
        $fieldid = $DB->insert_record('customfield_field', (object) [
            'shortname' => constants::CFIELD_CUSTOMCARD, 'name' => 'Card', 'type' => 'picture', 'categoryid' => $category,
            'configdata' => '{}', 'sortorder' => 99, 'timecreated' => 0, 'timemodified' => 0,
        ]);
        $cgen = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $frameworkid = $cgen->create_framework()->get('id');
        $syscontextid = \core\context\system::instance()->id;
        $fs = get_file_storage();
        $ids = [];
        $expected = [];
        for ($i = 0; $i < 8; $i++) {
            $ids[] = $id = (int) $cgen->create_competency(['competencyframeworkid' => $frameworkid])->get('id');
            $dataid = $DB->insert_record('customfield_data', (object) [
                'fieldid' => $fieldid, 'instanceid' => $id, 'value' => '', 'valueformat' => 0, 'valuetrust' => 0,
                'contextid' => $syscontextid, 'timecreated' => 0, 'timemodified' => 0,
            ]);
            if ($i % 4 !== 3) {
                $fs->create_file_from_string([
                    'contextid' => $syscontextid, 'component' => 'customfield_picture', 'filearea' => 'file',
                    'itemid' => $dataid, 'filepath' => '/', 'filename' => "legacy$i.png",
                ], 'x');
                $expected[$id] = "legacy$i.png";
            }
            if ($i % 2 === 0) {
                $fs->create_file_from_string([
                    'contextid' => $syscontextid, 'component' => 'local_dimensions',
                    'filearea' => picture_manager::FILEAREA_COMPETENCY_CARD,
                    'itemid' => $id, 'filepath' => '/', 'filename' => "own$i.png",
                ], 'x');
                $expected[$id] = "own$i.png";
            }
        }

        competency_metadata_cache::purge_all();
        $before = $DB->perf_get_reads();
        competency_metadata_cache::get_many(array_slice($ids, 0, 2));
        $few = $DB->perf_get_reads() - $before;
        competency_metadata_cache::purge_all();
        $before = $DB->perf_get_reads();
        $batch = competency_metadata_cache::get_many($ids);
        $this->assertSame($few, $DB->perf_get_reads() - $before);

        competency_metadata_cache::purge_all();
        foreach ($ids as $id) {
            $url = $batch[$id]['cardimageurl'];
            $this->assertSame($expected[$id] ?? '', basename((string) $url));
            $this->assertSame($url, competency_metadata_cache::get_competency_metadata($id)['cardimageurl']);
        }
    }
}
