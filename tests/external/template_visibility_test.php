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

use core\event\competency_template_updated;
use core_competency\plan;
use local_dimensions\fixtures\plan_template_places;
use PHPUnit\Framework\Attributes\CoversClass;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The service that hides a template or shows it: who may, and that nothing else of it changes.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(set_template_visibility::class)]
final class template_visibility_test extends \advanced_testcase {
    use plan_template_places;

    /**
     * The stored template.
     *
     * @param int $id Its id.
     * @return array Every field but the time of the change and who made it.
     */
    private function stored(int $id): array {
        global $DB;
        $record = (array) $DB->get_record('competency_template', ['id' => $id], '*', MUST_EXIST);
        unset($record['timemodified'], $record['usermodified']);
        return $record;
    }

    /**
     * A guest, a learner, who only reads the template and who manages another category are refused, and the template stays as it
     * was; its manager hides it.
     *
     * @return void
     */
    public function test_only_its_manager_hides_a_template(): void {
        global $CFG;
        $category = $this->category('Arts');
        $id = $this->template('Painter', $category);
        $before = $this->stored($id);
        $asked = ['templateid' => $id, 'visible' => false];

        assign_capability('moodle/competency:templateview', CAP_ALLOW, (int) $CFG->guestroleid, $this->site->id, true);
        $this->setGuestUser();
        $this->assertSame('noguest', $this->refusal('set_template_visibility', $asked));
        // The guest learns nothing of what is there.
        $this->assertSame('noguest', $this->refusal('set_template_visibility', ['templateid' => $id + 1000] + $asked));
        $this->become([]);
        $this->assertSame('template_gone', $this->refusal('set_template_visibility', $asked));
        $this->become([['competency:templateview', $category], ['competency:templatemanage', $this->category('Other')]]);
        $this->assertSame('nopermissions', $this->refusal('set_template_visibility', $asked));
        $this->assertSame($before, $this->stored($id));

        $this->become([['competency:templatemanage', $category]]);
        $this->assertSame(['success' => true, 'visible' => false], $this->answer('set_template_visibility', $asked));
        $this->assertSame(['visible' => '0'] + $before, ['visible' => $this->stored($id)['visible']] + $this->stored($id));
        $this->assertSame(
            ['success' => true, 'visible' => true],
            $this->answer('set_template_visibility', ['visible' => true] + $asked)
        );
        $this->assertSame($before, $this->stored($id));
    }

    /**
     * Whoever may not be told of a template gets one answer for it and for one that is not there, byte for byte, so that no number
     * tells that a template exists. Who reads it is told that they may not.
     *
     * @return void
     */
    public function test_a_refusal_does_not_tell_that_a_template_exists(): void {
        global $DB;
        $read = $this->category('Read');
        $ids = [
            'another category' => $this->template('Other', $this->category('Other')),
            'a hidden category' => $this->template('Behind', $this->category('Hidden', $read, ['visible' => 0])),
            'the site' => $this->template('Site', $this->site),
            'nowhere' => (int) $DB->get_field('competency_template', 'MAX(id)', []) + 1000,
        ];
        $mine = $this->template('Mine', $read);
        $before = $DB->get_records('competency_template', null, 'id');
        $this->become([['competency:templateview', $read]]);
        $this->assertSame('nopermissions', $this->refusal('set_template_visibility', ['templateid' => $mine, 'visible' => false]));

        $answers = [];
        foreach ($ids as $where => $id) {
            $answers[$where] = json_encode($this->call('set_template_visibility', ['templateid' => $id, 'visible' => false]));
        }
        $this->assertStringContainsString('"errorcode":"template_gone"', $answers['nowhere']);
        $this->assertSame(array_fill_keys(array_keys($ids), $answers['nowhere']), $answers);
        $this->assertEquals($before, $DB->get_records('competency_template', null, 'id'));
    }

    /**
     * One in a category withheld by local_unlistedcourses is gone too, though the viewer manages templates everywhere.
     *
     * @return void
     */
    public function test_one_of_a_withheld_category_is_told_as_gone(): void {
        $secret = $this->category('Secret');
        $id = $this->template('Withheld', $secret);
        $open = $this->template('Open', $this->site);
        $this->unlist($secret);
        $before = $this->stored($id);
        $this->become_unrelated('competency:templatemanage');
        $this->assertSame('template_gone', $this->refusal('set_template_visibility', ['templateid' => $id, 'visible' => false]));
        $this->assertSame($before, $this->stored($id));
        $asked = ['templateid' => $open, 'visible' => false];
        $this->assertSame('answered', $this->refusal('set_template_visibility', $asked), 'Control: one that is here');
    }

    /**
     * Hiding one whose date has passed, which core refuses to store anew, changes the flag alone: no date, no name, no plan. Core
     * tells of the change once.
     *
     * @return void
     */
    public function test_nothing_but_the_flag_changes(): void {
        global $DB;
        $id = $this->template('Painter', $this->site, ['duedate' => time() + DAYSECS, 'idnumber' => 'P-1']);
        $plan = $this->getDataGenerator()->get_plugin_generator('local_dimensions')->create_template_plan([
            'templateid' => $id, 'userid' => $this->getDataGenerator()->create_user()->id, 'name' => 'A name of its own',
        ]);
        $DB->set_field('competency_template', 'duedate', time() - WEEKSECS, ['id' => $id]);
        $before = $this->stored($id);
        $planbefore = $DB->get_record(plan::TABLE, ['id' => $plan->get('id')], '*', MUST_EXIST);

        $sink = $this->redirectEvents();
        $this->answer('set_template_visibility', ['templateid' => $id, 'visible' => false]);
        $events = array_filter($sink->get_events(), static fn($event): bool => $event instanceof competency_template_updated);
        $sink->close();

        $this->assertCount(1, $events);
        $after = $this->stored($id);
        $this->assertSame('0', $after['visible']);
        $this->assertSame(array_replace($before, ['visible' => '0']), $after);
        $this->assertEquals($planbefore, $DB->get_record(plan::TABLE, ['id' => $plan->get('id')], '*', MUST_EXIST));
        $number = $this->answer('list_templates', ['showhidden' => true])['items'][0]['idnumber'];
        $this->assertSame('P-1', $number, 'Its custom fields stay');
    }

    /**
     * A template that is gone is told as gone, in words of the page's own.
     *
     * @return void
     */
    public function test_one_that_is_gone_is_told_as_gone(): void {
        $id = $this->template('Painter', $this->site);
        $asked = ['templateid' => $id, 'visible' => false];
        $this->assertSame('answered', $this->refusal('set_template_visibility', $asked), 'Control: while it is there');
        \core_competency\api::delete_template($id);
        $this->assertSame('template_gone', $this->refusal('set_template_visibility', $asked));
    }
}
