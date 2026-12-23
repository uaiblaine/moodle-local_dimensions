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

/**
 * Tests for what the structure import form refuses before anything is written.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\form;

use local_dimensions\local\framework_csv_serializer;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * An ID number another structure of the site has is an error on the file, and says where only to who may know.
 */
#[CoversClass(\local_dimensions\form\import_framework_dynamic_form::class)]
final class import_framework_dynamic_form_test extends \advanced_testcase {
    /**
     * The import file's error for the current user, or ''.
     *
     * @param \context $target Where the structure is imported.
     * @param string $csv The file.
     * @param bool $updateexisting The form's checkbox.
     * @return string
     */
    private function file_error(\context $target, string $csv, bool $updateexisting): string {
        global $USER;
        $draftid = file_get_unused_draft_itemid();
        get_file_storage()->create_file_from_string([
            'contextid' => \context_user::instance($USER->id)->id,
            'component' => 'user',
            'filearea' => 'draft',
            'itemid' => $draftid,
            'filepath' => '/',
            'filename' => 'structure.csv',
        ], $csv);
        $data = [
            'contextid' => $target->id,
            'importfile' => $draftid,
            'delimiter' => 'comma',
            'encoding' => 'UTF-8',
            'updateexisting' => (int) $updateexisting,
        ];
        $form = new import_framework_dynamic_form(null, null, 'post', '', [], true, $data, true);
        return (string) ($form->validation($data, [])['importfile'] ?? '');
    }

    /**
     * The four places the ID number can be: here, elsewhere readable, elsewhere unreadable, nowhere.
     *
     * @return void
     */
    public function test_a_taken_id_number_is_a_file_error(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $mine = \context_coursecat::instance((int) $dg->create_category(['name' => 'My school'])->id);
        $other = \context_coursecat::instance((int) $dg->create_category(['name' => 'Other school'])->id);
        $csvs = [];
        foreach (['MINE' => $mine, 'OTHER' => $other, 'FREE' => $mine] as $idnumber => $context) {
            $framework = $ccg->create_framework(['idnumber' => $idnumber, 'contextid' => $context->id]);
            $ccg->create_competency(['competencyframeworkid' => $framework->get('id'), 'idnumber' => "$idnumber-1"]);
            $csvs[$idnumber] = framework_csv_serializer::export_framework((int) $framework->get('id'), false)['content'];
        }
        \core_competency\api::delete_framework($framework->get('id'));
        $manager = $dg->create_user();
        $roleid = $dg->create_role();
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $mine->id);
        role_assign($roleid, (int) $manager->id, $mine->id);
        // The default role of every user reads structures everywhere: taken back in the other school.
        foreach (['moodle/competency:competencyview', 'moodle/competency:competencymanage'] as $capability) {
            assign_capability($capability, CAP_PROHIBIT, $roleid, $other->id, true);
            role_assign($roleid, (int) $manager->id, $other->id);
        }
        accesslib_clear_all_caches_for_unit_testing();

        $this->assertSame('', $this->file_error($mine, $csvs['FREE'], false), 'Control: a free ID number');
        $this->assertSame('', $this->file_error($mine, $csvs['MINE'], true), 'Control: the structure to update');
        $this->assertStringContainsString('My school', $this->file_error($mine, $csvs['MINE'], false));
        foreach ([true, false] as $updateexisting) {
            $this->assertStringContainsString('Other school', $this->file_error($mine, $csvs['OTHER'], $updateexisting));
        }

        $this->setUser($manager);
        $this->assertSame('', $this->file_error($mine, $csvs['MINE'], true), 'Control: the manager imports too');
        $this->assertSame(
            get_string('central_frameworks_import_idnumbertaken', 'local_dimensions', 'OTHER'),
            $this->file_error($mine, $csvs['OTHER'], true),
            'An unreadable place is not named'
        );
    }

    /**
     * A competency whose parent the file does not have is an error on the file.
     *
     * @return void
     */
    public function test_an_orphan_row_is_a_file_error(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['idnumber' => 'FW']);
        $parent = $ccg->create_competency(['competencyframeworkid' => $framework->get('id'), 'idnumber' => 'PARENT']);
        $ccg->create_competency([
            'competencyframeworkid' => $framework->get('id'),
            'parentid' => $parent->get('id'),
            'idnumber' => 'CHILD',
        ]);
        $csv = framework_csv_serializer::export_framework((int) $framework->get('id'), false)['content'];
        $context = \context_system::instance();

        $this->assertSame('', $this->file_error($context, $csv, true), 'Control');
        $broken = preg_replace('/^("?)PARENT\\1,("?)CHILD/m', '$1TYPO$1,$2CHILD', $csv, 1, $count);
        $this->assertSame(1, $count, 'Premise: the row starts with its parent');
        $this->assertStringContainsString('CHILD', $this->file_error($context, $broken, true));
    }

    /**
     * The rows are named as text: the form prints its errors as HTML.
     *
     * @return void
     */
    public function test_a_named_row_is_escaped(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['idnumber' => 'R&D "1"']);
        $csv = framework_csv_serializer::export_framework((int) $framework->get('id'), false)['content'];
        $width = count(str_getcsv(strtok($csv, "\n"), ',', '"', '\\'));
        $orphan = implode(',', array_pad(['GONE', '"A & B"', 'Lost'], $width, ''));
        $context = \context_system::instance();

        $this->assertStringContainsString('A &amp; B', $this->file_error($context, rtrim($csv) . "\n" . $orphan . "\n", true));
        $this->assertStringContainsString('R&amp;D &quot;1&quot;', $this->file_error($context, $csv, false));
    }
}
