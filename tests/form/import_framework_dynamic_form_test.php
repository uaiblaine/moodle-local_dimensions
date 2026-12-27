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
        $this->assertSame(
            get_string('central_frameworks_import_takenhere', 'local_dimensions'),
            $this->file_error($mine, $csvs['MINE'], false),
            'Here, with a box to update it'
        );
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
        // Taken somewhere else, whose name is somebody's text too.
        $school = \context_coursecat::instance((int) $this->getDataGenerator()->create_category(['name' => 'Arts & Crafts'])->id);
        $there = $ccg->create_framework(['idnumber' => 'THERE', 'contextid' => $school->id]);
        $this->assertStringContainsString('R&amp;D &quot;1&quot;', $this->file_error($school, $csv, false));
        $taken = framework_csv_serializer::export_framework((int) $there->get('id'), false)['content'];
        $this->assertStringContainsString('"Arts &amp; Crafts"', $this->file_error($context, $taken, false));
    }

    /**
     * A structure's file, with a scale of its own for the structure.
     *
     * @param string $scale The scale's values.
     * @return string
     */
    private function file_with_scale(string $scale): string {
        $config = '[{"scaleid":"0"},{"id":2,"scaledefault":1,"proficient":1}]';
        $rows = [
            framework_csv_serializer::CORE_HEADERS,
            ['', 'SCALED', 'Scaled', '', '1', $scale, $config, '', '', '', '', '', '1', 'competency'],
            array_pad(['', 'SCALED-1', 'One'], 14, ''),
        ];
        return implode("\n", array_map(static fn(array $row): string => implode(',', array_map(
            static fn(string $cell): string => '"' . str_replace('"', '""', $cell) . '"',
            $row
        )), $rows)) . "\n";
    }

    /**
     * A scale the person may not create is said on the file, before anything is written, with its values as text; whoever manages
     * the site's scales is let through.
     *
     * Change that must make it fail: leave it to the importer, whose refusal comes with no field.
     *
     * @return void
     */
    public function test_a_scale_that_may_not_be_created_is_a_file_error(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $dg->create_scale(['scale' => 'Known,Values']);
        $context = \context_coursecat::instance((int) $dg->create_category()->id);
        $manager = $dg->create_user();
        $roleid = $dg->create_role();
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $context->id);
        role_assign($roleid, (int) $manager->id, $context->id);
        $scales = $DB->count_records('scale');
        $refusal = get_string('central_frameworks_import_scalenotallowed', 'local_dimensions', 'Brand &amp; Co,New');

        $this->setUser($manager);
        $this->assertSame('', $this->file_error($context, $this->file_with_scale('Known,Values'), false), 'Control: a known scale');
        $this->assertSame($refusal, $this->file_error($context, $this->file_with_scale('Brand & Co,New'), false));
        $this->assertSame(
            get_string('central_frameworks_import_emptyscale', 'local_dimensions'),
            $this->file_error($context, $this->file_with_scale(''), false)
        );
        $this->assertSame($scales, $DB->count_records('scale'));

        $sitewide = $dg->create_role();
        assign_capability('moodle/course:managescales', CAP_ALLOW, $sitewide, \context_system::instance()->id);
        role_assign($sitewide, (int) $manager->id, \context_system::instance()->id);
        $this->assertSame('', $this->file_error($context, $this->file_with_scale('Brand & Co,New'), false), 'Control: may create');
    }

    /**
     * Post the import's form as the browser does, in a request that holds the person's session.
     *
     * @param string $csv The file.
     * @param bool $updateexisting The form's checkbox.
     * @param string $event The event of the import's first write.
     * @return array{answer: array, active: bool[]} What the form answers, and whether the session was held as the import wrote.
     */
    private function post_holding_the_session(string $csv, bool $updateexisting, string $event): array {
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
        $active = new \ReflectionProperty(\core\session\manager::class, 'sessionactive');
        $before = $active->getValue();
        $seen = [];
        \core\event\manager::phpunit_replace_observers([[
            'eventname' => $event,
            'callback' => static function () use (&$seen): void {
                $seen[] = \core\session\manager::is_session_active();
            },
        ]]);
        // As in a request that may write the session: write_close() would call what changed since a mistake otherwise.
        (new \ReflectionProperty(\core\session\manager::class, 'requireslockdebug'))->setValue(null, true);
        (new \ReflectionProperty(\core\session\manager::class, 'handler'))->getValue()->set_requires_write_lock(true);
        try {
            $active->setValue(null, true);
            $_POST['sesskey'] = sesskey();
            $answer = \core_form\external\dynamic_form::execute(
                import_framework_dynamic_form::class,
                http_build_query(import_framework_dynamic_form::mock_generate_submit_keys([
                    'contextid' => \context_system::instance()->id,
                    'importfile' => $draftid,
                    'delimiter' => 'comma',
                    'encoding' => 'UTF-8',
                    'updateexisting' => (int) $updateexisting,
                ]), '', '&')
            );
        } finally {
            $active->setValue(null, $before);
        }
        return ['answer' => $answer, 'active' => $seen];
    }

    /**
     * The person's session is let go before a new structure is imported, so that the rest of their work does not wait for it.
     *
     * Core's own write_close() marks the session closed here too; nothing is stored under PHPUnit.
     *
     * Change that must make it fail: let it go after the import, or not at all.
     *
     * @return void
     */
    public function test_the_session_is_let_go_before_the_import(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        ['answer' => $answer, 'active' => $active] = $this->post_holding_the_session(
            $this->file_with_scale('Brand,New'),
            false,
            '\core\event\competency_framework_created'
        );
        $this->assertTrue($answer['submitted']);
        $this->assertSame([false], $active);
    }

    /**
     * It is kept while a structure is updated, so that the person's own changes to it wait: core's save of a competency that was
     * read before the update was committed would put the old values back. The new structure's test is the control.
     *
     * Change that must make it fail: let the session go for every import.
     *
     * @return void
     */
    public function test_the_session_is_kept_while_a_structure_is_updated(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $csv = $this->file_with_scale('Brand,New');
        $this->post_holding_the_session($csv, false, '\core\event\competency_framework_created');
        ['answer' => $answer, 'active' => $active] = $this->post_holding_the_session(
            $csv,
            true,
            '\core\event\competency_framework_updated'
        );
        $this->assertTrue($answer['submitted']);
        $this->assertSame([true], $active);
    }
}
