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
 * Tests for what the menu of a template's competency offers in the Learning plans tab.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use advanced_testcase;
use context_coursecat;
use context_system;
use local_dimensions\form\competency_dynamic_form;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * "Edit competency" is offered to whoever its form lets in, a competency at a time.
 */
#[CoversClass(\local_dimensions\output\dynamictabs\plans::class)]
final class plans_competency_menu_test extends advanced_testcase {
    /**
     * resetAfterTest() does not restore superglobals: drop the sesskey the form was asked with.
     *
     * @return void
     */
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        parent::tearDown();
    }

    /**
     * Who manages templates everywhere and competencies in one category is offered the edition of that category's competencies
     * alone; the form, which decides, lets in and refuses the same ones.
     *
     * @return void
     */
    public function test_a_competency_is_edited_by_who_manages_its_structure(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');
        $mine = context_coursecat::instance((int) $generator->create_category()->id);
        $theirs = context_coursecat::instance((int) $generator->create_category()->id);
        $templateid = (int) $ccg->create_template(['shortname' => 'Mixed'])->get('id');
        $expected = [];
        $frameworks = [];
        foreach ([[$mine, true], [$theirs, false]] as [$context, $canedit]) {
            $frameworkid = (int) $ccg->create_framework(['contextid' => $context->id])->get('id');
            $competencyid = (int) $ccg->create_competency(['competencyframeworkid' => $frameworkid])->get('id');
            $ccg->create_template_competency(['templateid' => $templateid, 'competencyid' => $competencyid]);
            $expected[$competencyid] = $canedit;
            $frameworks[$competencyid] = $frameworkid;
        }
        $roleid = (int) $generator->create_role();
        $managerid = (int) $generator->create_user()->id;
        $system = context_system::instance();
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, $system->id);
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $system->id);
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $mine->id);
        role_assign($roleid, $managerid, $system->id);
        $this->setUser($managerid);

        $this->assertSame($expected, array_column($this->tab($templateid)['competencies'], 'canedit', 'id'));
        $this->assertSame([array_search(true, $expected, true)], $this->offered($templateid));
        foreach ($expected as $competencyid => $canedit) {
            $this->assertSame($canedit, $this->is_let_in($competencyid, $frameworks[$competencyid]));
        }

        $this->setAdminUser();
        $this->assertSame(array_keys($expected), $this->offered($templateid));
    }

    /**
     * The right is asked once for each structure, however many of its competencies the template has.
     *
     * @return void
     */
    public function test_the_right_is_read_for_the_page_and_not_for_the_row(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $frameworkid = (int) $ccg->create_framework()->get('id');
        $templateid = (int) $ccg->create_template(['shortname' => 'Long'])->get('id');
        $add = static function () use ($ccg, $frameworkid, $templateid): void {
            $competency = $ccg->create_competency(['competencyframeworkid' => $frameworkid]);
            $ccg->create_template_competency(['templateid' => $templateid, 'competencyid' => $competency->get('id')]);
        };
        $reads = function () use ($DB, $templateid): int {
            $this->tab($templateid);
            $before = $DB->perf_get_reads();
            $this->tab($templateid);
            return $DB->perf_get_reads() - $before;
        };
        $add();
        $one = $reads();
        for ($i = 0; $i < 6; $i++) {
            $add();
        }
        $this->assertCount(7, $this->tab($templateid)['competencies']);
        $this->assertLessThan($one + 5, $reads());
    }

    /**
     * What the tab tells the page with a template selected.
     *
     * @param int $templateid The template.
     * @return array
     */
    private function tab(int $templateid): array {
        global $PAGE;
        $tab = new plans(['contexttype' => 'system', 'categoryid' => 0, 'templateid' => $templateid]);
        return $tab->export_for_template($PAGE->get_renderer('core'));
    }

    /**
     * The competencies whose menu has "Edit competency".
     *
     * @param int $templateid The template.
     * @return int[]
     */
    private function offered(int $templateid): array {
        global $PAGE;
        $html = $PAGE->get_renderer('core')->render_from_template('local_dimensions/central/plans', $this->tab($templateid));
        preg_match_all('/data-action="edit-competency"\s+data-id="(\d+)"/', $html, $found);
        // Every competency keeps the rest of its menu, for whoever manages the template.
        $this->assertSame(2, preg_match_all('/data-action="remove-competency"/', $html));
        return array_map('intval', $found[1]);
    }

    /**
     * Whether the competency's form opens for the user.
     *
     * @param int $competencyid The competency.
     * @param int $frameworkid Its structure.
     * @return bool
     */
    private function is_let_in(int $competencyid, int $frameworkid): bool {
        global $OUTPUT, $PAGE;
        // Each form is a request of its own, with a page and an output of its own.
        $PAGE = new \moodle_page();
        $OUTPUT = new \bootstrap_renderer();
        $_POST['sesskey'] = sesskey();
        try {
            \core_form\external\dynamic_form::execute(
                competency_dynamic_form::class,
                http_build_query(['id' => $competencyid, 'competencyframeworkid' => $frameworkid])
            );
        } catch (\required_capability_exception $e) {
            return false;
        }
        return true;
    }
}
