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

namespace local_dimensions\external;

use local_dimensions\fixtures\plan_template_places;
use local_dimensions\local\template_list;
use PHPUnit\Framework\Attributes\CoversClass;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The service behind the search of the Learning plans tab: templates, and the competencies of the templates listed.
 *
 * That a guest is refused is in {@see guest_reads_test}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(search_templates::class)]
#[CoversClass(template_list::class)]
final class search_templates_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /** @var string Managing them. */
    private const string MANAGE = 'competency:templatemanage';

    /**
     * An answer in short.
     *
     * @param array $args What is asked.
     * @return array [templates' names, competencies' names with their number of templates, [more templates, more competencies,
     *     hidden ones that match]]
     */
    private function found(array $args): array {
        $data = $this->answer('search_templates', $args);
        return [
            array_column($data['templates'], 'shortname'),
            array_column($data['competencies'], 'templatecount', 'shortname'),
            [$data['moretemplates'], $data['morecompetencies'], $data['hiddenmatching']],
        ];
    }

    /**
     * A learner finds nothing over the whole site and is refused in a place.
     *
     * @return void
     */
    public function test_a_learner_finds_nothing(): void {
        $category = $this->category('Arts');
        $id = $this->template('Painter', $category);
        $this->template('Painter of old', $category, ['visible' => 0]);
        $this->competency('Paint a wall', [$id]);
        $asked = ['query' => 'pain'];
        $this->assertSame([['Painter'], ['Paint a wall' => 1], [0, 0, 1]], $this->found($asked), 'Control: the administrator');

        $this->become([]);
        $this->assertSame([[], [], [0, 0, 0]], $this->found($asked + ['showhidden' => true]));
        $this->assertSame('nopermissions', $this->refusal('search_templates', $asked + ['contextid' => (int) $category->id]));
    }

    /**
     * Only the templates of the category somebody manages are found, and only its numbers told.
     *
     * @return void
     */
    public function test_a_category_manager_finds_that_category_alone(): void {
        $mine = $this->category('Mine');
        $other = $this->category('Other');
        $ids = [];
        foreach (['mine' => $mine, 'other' => $other] as $name => $context) {
            $ids[] = $this->template("Work {$name}", $context);
            $this->template("Work hidden {$name}", $context, ['visible' => 0]);
            $this->competency("Work well {$name}", [end($ids)]);
        }
        $this->competency('Work in both', $ids);
        $asked = ['query' => 'work'];
        $all = [['Work mine', 'Work other'], ['Work in both' => 2, 'Work well mine' => 1, 'Work well other' => 1], [0, 0, 2]];
        $this->assertEqualsCanonicalizing($all, $this->found($asked), 'Control: the administrator');

        $this->become([[self::MANAGE, $mine]]);
        $mineonly = [['Work mine'], ['Work in both' => 1, 'Work well mine' => 1], [0, 0, 1]];
        $this->assertSame($mineonly, $this->found($asked));
        $this->assertSame($mineonly, $this->found($asked + ['contextid' => (int) $mine->id]));
        $this->assertSame('nopermissions', $this->refusal('search_templates', $asked + ['contextid' => (int) $other->id]));
    }

    /**
     * A withheld category is in no hit and no number, though the viewer manages templates everywhere.
     *
     * @return void
     */
    public function test_a_withheld_category_is_found_nowhere(): void {
        $open = $this->category('Open');
        $secret = $this->category('Secret');
        $shown = $this->template('Work', $open);
        $withheld = $this->template('Work withheld', $secret);
        $this->template('Work withheld and hidden', $secret, ['visible' => 0]);
        $this->competency('Work in both', [$shown, $withheld]);
        $this->competency('Work in secret', [$withheld]);
        $this->unlist($secret);
        $this->assertSame(1, $this->found(['query' => 'work'])[1]['Work in secret'], 'Control: the administrator');

        $this->become_unrelated(self::MANAGE);
        foreach ([false, true] as $showhidden) {
            $found = $this->found(['query' => 'work', 'showhidden' => $showhidden]);
            $this->assertSame([['Work'], ['Work in both' => 1], [0, 0, 0]], $found);
        }
        $this->assertSame(
            'invalidcontext',
            $this->refusal('search_templates', ['query' => 'work', 'contextid' => (int) $secret->id])
        );
    }

    /**
     * Five of each kind are answered, and how many others there are.
     *
     * @return void
     */
    public function test_five_of_each_come_with_the_number_of_the_others(): void {
        $ids = [];
        for ($i = 1; $i <= 7; $i++) {
            $ids[] = $this->template("Work {$i}", $this->site, ['idnumber' => "W-{$i}", 'bgcolor' => '#112233']);
        }
        for ($i = 1; $i <= 8; $i++) {
            $this->competency("Work well {$i}", array_slice($ids, 0, $i === 1 ? 3 : 1));
        }
        [$templates, $competencies, $more] = $this->found(['query' => 'Work']);
        $this->assertSame(['Work 1', 'Work 2', 'Work 3', 'Work 4', 'Work 5'], $templates);
        $this->assertSame(
            ['Work well 1' => 3, 'Work well 2' => 1, 'Work well 3' => 1, 'Work well 4' => 1, 'Work well 5' => 1],
            $competencies
        );
        $this->assertSame([2, 3, 0], $more);
        $first = $this->answer('search_templates', ['query' => 'Work'])['templates'][0];
        $this->assertSame(
            ['id' => $ids[0], 'shortname' => 'Work 1', 'idnumber' => 'W-1', 'visible' => true, 'bgcolor' => '#112233'],
            $first
        );
        $this->assertSame([['Work 7'], [], [0, 0, 0]], $this->found(['query' => 'w-7']), 'By the ID number');
    }

    /**
     * The number beside a competency is how many templates the list has once it is filtered by it, with the hidden ones shown or
     * not; a pair core stored twice counts once, and a competency of no template is no hit.
     *
     * @return void
     */
    public function test_a_competencys_number_is_what_its_press_lists(): void {
        global $DB;
        $shown = $this->template('Shown', $this->site);
        $hidden = $this->template('Hidden', $this->site, ['visible' => 0]);
        $id = $this->competency('Weld', [$shown, $hidden]);
        $this->competency('Weld under water');
        $pair = $DB->get_record('competency_templatecomp', ['templateid' => $shown, 'competencyid' => $id]);
        unset($pair->id);
        $DB->insert_record('competency_templatecomp', $pair);

        foreach ([1 => false, 2 => true] as $number => $showhidden) {
            $this->assertSame(['Weld' => $number], $this->found(['query' => 'weld', 'showhidden' => $showhidden])[1]);
            $listed = $this->answer('list_templates', ['competencyids' => (string) $id, 'showhidden' => $showhidden]);
            $this->assertSame($number, $listed['total']);
        }
    }

    /**
     * A competency whose structure the viewer may not read is no hit, since the list cannot be filtered by it.
     *
     * @return void
     */
    public function test_a_competency_of_a_closed_structure_is_no_hit(): void {
        global $CFG;
        $closed = $this->category('Closed');
        $id = $this->template('Work', $this->site);
        $frameworkid = (int) $this->competencies()->create_framework(['contextid' => $closed->id])->get('id');
        $inside = $this->competency('Work inside', [$id], $frameworkid);
        $this->competency('Work outside', [$id]);

        $this->become([[self::VIEW, $this->site]]);
        $asked = ['query' => 'work'];
        $this->assertSame(['Work inside' => 1, 'Work outside' => 1], $this->found($asked)[1], 'Control: may read there');
        $filtered = fn(): array => $this->answer('list_templates', ['competencyids' => (string) $inside])['filters'];
        $this->assertCount(1, $filtered(), 'Control: may read there');

        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, (int) $CFG->defaultuserroleid, $closed->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->assertSame([['Work'], ['Work outside' => 1], [0, 0, 0]], $this->found($asked));
        $this->assertSame([], $filtered());
    }

    /**
     * A competency whose structure is in a withheld category is no hit, in name or number, though a template that is listed holds
     * it; by its id the list is still filtered by it, as core answers for one.
     *
     * @return void
     */
    public function test_a_competency_of_a_withheld_structure_is_no_hit(): void {
        $secret = $this->category('Secret');
        $id = $this->template('Work', $this->site);
        $frameworkid = (int) $this->competencies()->create_framework(['contextid' => $secret->id])->get('id');
        $inside = $this->competency('Work inside', [$id], $frameworkid);
        $this->competency('Work outside', [$id]);
        $this->unlist($secret);
        $asked = ['query' => 'work'];
        $this->assertSame(['Work inside' => 1, 'Work outside' => 1], $this->found($asked)[1], 'Control: the administrator');

        $this->become_unrelated(self::VIEW);
        $this->assertTrue(has_capability('moodle/competency:competencyview', $secret), 'Precondition');
        $this->assertSame([['Work'], ['Work outside' => 1], [0, 0, 0]], $this->found($asked));
        $listed = $this->answer('list_templates', ['competencyids' => (string) $inside]);
        $this->assertSame([[$inside], 1], [array_column($listed['filters'], 'id'), $listed['total']]);
    }

    /**
     * Nothing is looked for under two characters, and with competencies off nobody is answered.
     *
     * @return void
     */
    public function test_a_single_character_finds_nothing(): void {
        $this->template('Ab', $this->site);
        $this->assertSame(['Ab'], $this->found(['query' => 'ab'])[0], 'Control: two');
        foreach (['', 'a'] as $query) {
            $this->assertSame([[], [], [0, 0, 0]], $this->found(['query' => $query]));
        }
        set_config('enabled', 0, 'core_competency');
        $this->assertSame('competenciesarenotenabled', $this->refusal('search_templates', ['query' => 'ab']));
    }
}
