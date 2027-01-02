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
use local_dimensions\local\template_detail;
use local_dimensions\local\template_list;
use PHPUnit\Framework\Attributes\CoversClass;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The service that tells one template: to whom, and that every way of not being there for them is one answer.
 *
 * What it tells is in {@see \local_dimensions\local\template_detail_test}, and that a guest is refused in {@see guest_reads_test}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(get_template::class)]
#[CoversClass(template_list::class)]
#[CoversClass(template_detail::class)]
final class get_template_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /** @var string The whole answer for a template that is not here. */
    private const string NOT_FOUND = '{"found":false}';

    /**
     * The whole answer, as it leaves the server.
     *
     * @param int $templateid The template asked for.
     * @return string
     */
    private function told(int $templateid): string {
        return json_encode($this->answer('get_template', ['templateid' => $templateid]));
    }

    /**
     * A template that is not there, one the viewer may not read, one in a withheld category and one in a hidden category are
     * told by one answer, byte for byte.
     *
     * @return void
     */
    public function test_every_way_of_not_being_here_is_one_answer(): void {
        global $DB;
        $read = $this->category('Read');
        $hiddencategory = $this->category('Hidden', $read, ['visible' => 0]);
        $ids = [
            'another category' => $this->template('Other', $this->category('Other')),
            'a hidden category' => $this->template('Behind', $hiddencategory),
            'the site' => $this->template('Site', $this->site),
        ];
        $mine = $this->template('Mine', $read);
        foreach ($ids as $where => $id) {
            $this->assertStringContainsString('"found":true', $this->told($id), "Control: the administrator, {$where}");
        }

        $this->become([[self::VIEW, $read]]);
        $this->assertTrue(has_capability('moodle/' . self::VIEW, $hiddencategory), 'Precondition');
        $this->assertStringContainsString('"found":true', $this->told($mine), 'Control: one that is here');
        foreach ($ids as $where => $id) {
            $this->assertSame(self::NOT_FOUND, $this->told($id), $where);
        }
        $missing = (int) $DB->get_field('competency_template', 'MAX(id)', []) + 1000;
        foreach ([$missing, 0, -1] as $id) {
            $this->assertSame(self::NOT_FOUND, $this->told($id));
        }
    }

    /**
     * A template of a withheld category is not here for whoever reads templates everywhere and is related to no category.
     *
     * @return void
     */
    public function test_a_template_of_a_withheld_category_is_not_here(): void {
        $secret = $this->category('Secret');
        $id = $this->template('Withheld', $secret);
        $open = $this->template('Open', $this->site);
        $this->unlist($secret);
        $this->assertStringContainsString('"found":true', $this->told($id), 'Control: the administrator');

        $this->become_unrelated(self::VIEW);
        $this->assertTrue(has_capability('moodle/' . self::VIEW, $secret), 'Precondition');
        $this->assertStringContainsString('"found":true', $this->told($open), 'Control: one that is here');
        $this->assertSame(self::NOT_FOUND, $this->told($id));
    }

    /**
     * A hidden template is told to whoever reads it, as core does by its id: hiding keeps it out of lists. A template whose
     * context was deleted is not here, for anybody.
     *
     * @return void
     */
    public function test_a_hidden_one_opens_and_one_with_no_context_does_not(): void {
        global $DB;
        $category = $this->category('Arts');
        $hidden = $this->template('Hidden', $this->site, ['visible' => 0]);
        $orphan = $this->template('Orphan', $category);
        $this->assertStringContainsString('"found":true', $this->told($orphan), 'Control: while it has one');
        $DB->delete_records('context', ['id' => $category->id]);
        \context_helper::reset_caches();
        $this->assertSame(self::NOT_FOUND, $this->told($orphan));

        $this->become([[self::VIEW, $this->site]]);
        $data = $this->answer('get_template', ['templateid' => $hidden]);
        $this->assertSame([true, false, false], [$data['found'], $data['template']['visible'], $data['template']['canmanage']]);
    }

    /**
     * A reader who came into a hidden category by its address opens what its list shows, by naming the place; the place opens
     * nothing of another hidden category.
     *
     * @return void
     */
    public function test_a_hidden_category_opens_from_within(): void {
        $parent = $this->category('Parent');
        $closed = $this->category('Closed', $parent, ['visible' => 0]);
        $id = $this->template('Behind', $closed);
        $this->become([[self::VIEW, $parent]]);
        $this->assertSame(
            [$id],
            array_column($this->answer('list_templates', ['contextid' => (int) $closed->id])['items'], 'id'),
            'Precondition: its own list shows it'
        );
        $found = fn(array $args): bool => $this->answer('get_template', ['templateid' => $id] + $args)['found'];
        $this->assertTrue($found(['contextid' => (int) $closed->id]));
        $this->assertFalse($found([]));
        $this->assertFalse($found(['contextid' => (int) $parent->id]));
    }

    /**
     * Whatever refuses the place gives the one answer of a template that is not here and no code of its own, though the template
     * itself is one the viewer reads.
     *
     * @return void
     */
    public function test_a_refused_place_is_the_same_answer(): void {
        global $DB, $USER;
        $parent = $this->category('Parent');
        $child = $this->category('Child', $parent);
        $id = $this->template('Mine', $child);
        $course = (int) \context_course::instance((int) $this->getDataGenerator()->create_course()->id)->id;
        $this->become([[self::VIEW, $child]]);
        $told = fn(int $contextid): string => json_encode(
            $this->answer('get_template', ['templateid' => $id, 'contextid' => $contextid])
        );
        foreach ([0, (int) $child->id] as $contextid) {
            $this->assertStringContainsString('"found":true', $told($contextid), 'Control');
        }
        $refused = [
            'not read' => (int) $parent->id, 'a course' => $course, 'a user' => (int) \context_user::instance((int) $USER->id)->id,
            'missing' => (int) $DB->get_field('context', 'MAX(id)', []) + 1000, 'no number of a context' => -1,
        ];
        foreach ($refused as $which => $contextid) {
            $this->assertSame(self::NOT_FOUND, $told($contextid), $which);
        }
    }

    /**
     * A withheld category is no place either.
     *
     * @return void
     */
    public function test_a_withheld_place_is_the_same_answer(): void {
        $secret = $this->category('Secret');
        $open = $this->template('Open', $this->site);
        $id = $this->template('Withheld', $secret);
        $this->unlist($secret);
        $this->become_unrelated(self::VIEW);
        $this->assertStringContainsString('"found":true', $this->told($open), 'Control');
        foreach ([$id, $open] as $templateid) {
            $data = $this->answer('get_template', ['templateid' => $templateid, 'contextid' => (int) $secret->id]);
            $this->assertSame(self::NOT_FOUND, json_encode($data));
        }
    }

    /**
     * With competencies off nobody is answered.
     *
     * @return void
     */
    public function test_nobody_is_answered_with_competencies_off(): void {
        $id = $this->template('Shown', $this->site);
        $this->assertStringContainsString('"found":true', $this->told($id), 'Control: on');
        set_config('enabled', 0, 'core_competency');
        $this->assertSame('competenciesarenotenabled', $this->refusal('get_template', ['templateid' => $id]));
    }
}
