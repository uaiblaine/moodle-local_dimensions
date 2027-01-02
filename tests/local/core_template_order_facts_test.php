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

use core_competency\api;
use local_dimensions\fixtures\plan_template_places;
use PHPUnit\Framework\Attributes\CoversNothing;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * What core does with the competencies of a template, as {@see template_order} counts on it: a core release that changes one of
 * these must fail here and not there.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class core_template_order_facts_test extends \advanced_testcase {
    use plan_template_places;

    /** @var int The template. */
    private int $templateid;

    /** @var int[] Competency ids by their letter. */
    private array $ids = [];

    /**
     * A template of five, A to E, of one structure.
     *
     * @return int The structure.
     */
    private function plant(): int {
        $this->templateid = $this->template('Painter', $this->site);
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        foreach (['A', 'B', 'C', 'D', 'E'] as $letter) {
            $this->ids[$letter] = $this->competency($letter, [$this->templateid], $frameworkid);
        }
        return $frameworkid;
    }

    /**
     * Each letter with its number, in order.
     *
     * @return string
     */
    private function stored(): string {
        global $DB;
        $letters = array_flip($this->ids);
        return implode(' ', array_map(
            static fn(\stdClass $row): string => $letters[(int) $row->competencyid] . $row->sortorder,
            $DB->get_records('competency_templatecomp', ['templateid' => $this->templateid], 'sortorder, id')
        ));
    }

    /**
     * Core's move, by letters.
     *
     * @param string $from The one that moves.
     * @param string $to The one whose place it takes.
     * @return bool
     */
    private function move(string $from, string $to): bool {
        return api::reorder_template_competency($this->templateid, $this->ids[$from], $this->ids[$to]);
    }

    /**
     * Core puts the one that moves after the other going down and before it going up, and orders none that is not there.
     *
     * @return void
     */
    public function test_a_move_lands_on_the_side_it_comes_from(): void {
        $this->plant();
        $this->assertTrue($this->move('B', 'D'));
        $this->assertSame('A0 C1 D2 B3 E4', $this->stored());
        $this->assertTrue($this->move('B', 'C'));
        $this->assertSame('A0 B1 C2 D3 E4', $this->stored());
        api::remove_competency_from_template($this->templateid, $this->ids['B']);
        $this->expectException(\coding_exception::class);
        $this->move('B', 'D');
    }

    /**
     * Two rows of one number stay so: core says that it moved one over the other, and changes nothing.
     *
     * @return void
     */
    public function test_a_tie_is_not_parted(): void {
        global $DB;
        $this->plant();
        $DB->set_field('competency_templatecomp', 'sortorder', 1, [
            'templateid' => $this->templateid, 'competencyid' => $this->ids['C'],
        ]);
        $this->assertSame('A0 B1 C1 D3 E4', $this->stored(), 'Precondition');
        $this->assertTrue($this->move('C', 'B'));
        $this->assertSame('A0 B1 C1 D3 E4', $this->stored());
    }

    /**
     * A removal closes its gap and an addition goes last; each answers false when there is nothing to do.
     *
     * @return void
     */
    public function test_a_removal_closes_the_gap_and_an_addition_goes_last(): void {
        $this->plant();
        $this->assertTrue(api::remove_competency_from_template($this->templateid, $this->ids['B']));
        $this->assertSame('A0 C1 D2 E3', $this->stored());
        $this->assertFalse(api::remove_competency_from_template($this->templateid, $this->ids['B']));
        $this->assertTrue(api::add_competency_to_template($this->templateid, $this->ids['B']));
        $this->assertSame('A0 C1 D2 E3 B4', $this->stored());
        $this->assertFalse(api::add_competency_to_template($this->templateid, $this->ids['B']));
        $this->assertSame('A0 C1 D2 E3 B4', $this->stored());
    }

    /**
     * One that is there twice loses one row at a removal, and stays in the template.
     *
     * @return void
     */
    public function test_a_removal_takes_one_row(): void {
        global $DB;
        $this->plant();
        $row = $DB->get_record('competency_templatecomp', ['templateid' => $this->templateid, 'competencyid' => $this->ids['B']]);
        $DB->insert_record('competency_templatecomp', (object) (['sortorder' => 5] + (array) $row));
        $this->assertTrue(api::remove_competency_from_template($this->templateid, $this->ids['B']));
        $this->assertStringContainsString('B', $this->stored());
    }

    /**
     * One of a hidden structure leaves, and core refuses to take it back with a coding error.
     *
     * @return void
     */
    public function test_one_of_a_hidden_structure_leaves_for_good(): void {
        global $DB;
        $frameworkid = $this->plant();
        $DB->set_field('competency_framework', 'visible', 0, ['id' => $frameworkid]);
        $this->assertTrue(api::remove_competency_from_template($this->templateid, $this->ids['B']));
        $this->expectException(\coding_exception::class);
        api::add_competency_to_template($this->templateid, $this->ids['B']);
    }

    /**
     * Core lets a template's manager add a competency whose structure they may not read.
     *
     * @return void
     */
    public function test_core_asks_nothing_of_the_structures_reading(): void {
        $this->plant();
        $closed = $this->category('Closed');
        $frameworkid = (int) $this->competencies()->create_framework(['contextid' => $closed->id])->get('id');
        $this->ids['X'] = $this->competency('X', [], $frameworkid);
        $user = $this->become([['competency:templatemanage', $this->site]]);
        $roleid = (int) $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $closed->id);
        role_assign($roleid, (int) $user->id, $closed->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        $this->assertFalse(\core_competency\competency_framework::can_read_context($closed), 'Precondition');
        $this->assertTrue(api::add_competency_to_template($this->templateid, $this->ids['X']));
    }
}
