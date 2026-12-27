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

use core_competency\api;
use core_competency\course_module_competency;
use core_external\external_api;

/**
 * Tests for the competency activity-link external functions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \local_dimensions\external\get_competency_module_links
 * @covers     \local_dimensions\external\link_competency_module
 * @covers     \local_dimensions\external\unlink_competency_module
 * @covers     \local_dimensions\external\set_module_link_outcome
 */
final class competency_module_links_test extends \advanced_testcase {
    /**
     * Create a visible competency, a course linked to it, and two activities.
     *
     * @return array [int $competencyid, int $courseid, int $cmid1, int $cmid2]
     */
    private function fixture(): array {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $course = $this->getDataGenerator()->create_course();
        link_competency_course::execute($competencyid, (int) $course->id);
        $a1 = $this->getDataGenerator()->create_module('assign', ['course' => $course->id]);
        $a2 = $this->getDataGenerator()->create_module('assign', ['course' => $course->id]);
        return [$competencyid, (int) $course->id, (int) $a1->cmid, (int) $a2->cmid];
    }

    /**
     * The read splits linked vs available activities.
     *
     * @return void
     */
    public function test_split_linked_available(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid, $cmid1] = $this->fixture();

        link_competency_module::execute($competencyid, $cmid1);

        $result = get_competency_module_links::execute($competencyid, $courseid);
        $linkedids = array_map(static fn($m): int => (int) $m['cmid'], $result['linked']);
        $availableids = array_map(static fn($m): int => (int) $m['cmid'], $result['available']);
        $this->assertContains($cmid1, $linkedids);
        $this->assertNotContains($cmid1, $availableids);
        $this->assertSame(1, (int) $result['canmanage']);
        $this->assertArrayHasKey('hascompletion', $result['linked'][0]);
        $this->assertArrayHasKey('sharedcount', $result['linked'][0]);
    }

    /**
     * Linked rows expose completion state, shared-competency count and settings deep links.
     *
     * @return void
     */
    public function test_completion_and_shared_flags(): void {
        global $CFG;
        $this->resetAfterTest();
        $this->setAdminUser();
        require_once($CFG->libdir . '/completionlib.php');
        set_config('enablecompletion', 1);
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $other = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $competencyid = (int) $competency->get('id');
        $course = $this->getDataGenerator()->create_course(['enablecompletion' => 1]);
        $courseid = (int) $course->id;
        $assign = $this->getDataGenerator()->create_module(
            'assign',
            ['course' => $courseid, 'completion' => COMPLETION_TRACKING_MANUAL]
        );
        link_competency_course::execute($competencyid, $courseid);
        link_competency_course::execute((int) $other->get('id'), $courseid);
        link_competency_module::execute($competencyid, (int) $assign->cmid);
        link_competency_module::execute((int) $other->get('id'), (int) $assign->cmid);

        $result = get_competency_module_links::execute($competencyid, $courseid);
        $this->assertCount(1, $result['linked']);
        $row = $result['linked'][0];
        $this->assertSame(1, (int) $row['hascompletion']);
        $this->assertSame(1, (int) $row['sharedcount']);
        $this->assertSame('Assignment', $row['modtype']);
        $this->assertStringContainsString('showonly=activitycompletionheader', $row['editurl']);
        $this->assertStringContainsString('showonly=competenciessection', $row['competenciesurl']);
    }

    /**
     * Linking an activity that is already linked logs nothing: core adds no link, so there is no
     * decision to record, while the row for the existing link still comes back.
     *
     * @return void
     */
    public function test_relinking_an_activity_logs_no_second_event(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, , $cmid1] = $this->fixture();
        $sink = $this->redirectEvents();

        link_competency_module::execute($competencyid, $cmid1);
        $again = link_competency_module::execute($competencyid, $cmid1);

        $added = array_values(array_filter(
            $sink->get_events(),
            static fn($event): bool => $event instanceof \local_dimensions\event\module_link_added
        ));
        $sink->close();
        // The control is the first call's event: the second adds none.
        $this->assertCount(1, $added);
        $linkid = (int) $DB->get_field('competency_modulecomp', 'id', ['competencyid' => $competencyid, 'cmid' => $cmid1]);
        $this->assertSame($linkid, (int) $added[0]->objectid);
        $this->assertSame($cmid1, (int) $again['cmid']);
    }

    /**
     * Only the requested course's activity links are read: the same competency linked to an
     * activity of another course, under another outcome, reaches neither list.
     *
     * @return void
     */
    public function test_links_in_another_course_stay_out(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid, $cmid1, $cmid2] = $this->fixture();
        $othercourseid = (int) $this->getDataGenerator()->create_course()->id;
        link_competency_course::execute($competencyid, $othercourseid);
        $othercmid = (int) $this->getDataGenerator()->create_module('assign', ['course' => $othercourseid])->cmid;
        link_competency_module::execute($competencyid, $cmid1);
        link_competency_module::execute($competencyid, $othercmid);
        $recommend = \core_competency\course_module_competency::OUTCOME_RECOMMEND;
        set_module_link_outcome::execute($competencyid, $othercmid, $recommend);

        $result = get_competency_module_links::execute($competencyid, $courseid);

        $this->assertSame([$cmid1], array_map(static fn($m): int => (int) $m['cmid'], $result['linked']));
        $this->assertSame([$cmid2], array_map(static fn($m): int => (int) $m['cmid'], $result['available']));
        $this->assertNotSame($recommend, (int) $result['linked'][0]['ruleoutcome']);
        // The control: the other course reports its own link under its own outcome.
        $other = get_competency_module_links::execute($competencyid, $othercourseid);
        $this->assertSame([$othercmid], array_map(static fn($m): int => (int) $m['cmid'], $other['linked']));
        $this->assertSame($recommend, (int) $other['linked'][0]['ruleoutcome']);
    }

    /**
     * Link / set outcome / unlink an activity round-trips.
     *
     * @return void
     */
    public function test_link_set_outcome_unlink_module(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, , $cmid1] = $this->fixture();

        $added = link_competency_module::execute($competencyid, $cmid1);
        $this->assertSame($cmid1, (int) $added['cmid']);
        $count = $DB->count_records('competency_modulecomp', ['competencyid' => $competencyid, 'cmid' => $cmid1]);
        $this->assertSame(1, $count);

        $outcome = \core_competency\course_module_competency::OUTCOME_RECOMMEND;
        $this->assertTrue(set_module_link_outcome::execute($competencyid, $cmid1, $outcome)['success']);
        $record = $DB->get_record('competency_modulecomp', ['competencyid' => $competencyid, 'cmid' => $cmid1]);
        $this->assertSame($outcome, (int) $record->ruleoutcome);

        $this->assertTrue(unlink_competency_module::execute($competencyid, $cmid1)['success']);
        $count = $DB->count_records('competency_modulecomp', ['competencyid' => $competencyid, 'cmid' => $cmid1]);
        $this->assertSame(0, $count);
    }

    /**
     * "Override existing grade" is ticked in the activity's own settings, and a new outcome leaves it as it was.
     *
     * @return void
     */
    public function test_a_new_outcome_keeps_the_grade_override(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $_POST['sesskey'] = sesskey();
        [$competencyid, , $cmid1] = $this->fixture();
        link_competency_module::execute($competencyid, $cmid1);
        $link = course_module_competency::get_record(['competencyid' => $competencyid, 'cmid' => $cmid1]);
        $linkid = (int) $link->get('id');

        foreach ([true, false] as $override) {
            // The activity's settings form saves through the same core call.
            api::set_course_module_competency_ruleoutcome($linkid, course_module_competency::OUTCOME_EVIDENCE, $override);
            $link->read();
            $this->assertSame($override, (bool) $link->get('overridegrade'));

            $response = external_api::call_external_function('local_dimensions_set_module_link_outcome', [
                'competencyid' => $competencyid,
                'cmid' => $cmid1,
                'ruleoutcome' => course_module_competency::OUTCOME_COMPLETE,
            ]);

            $this->assertFalse($response['error'], json_encode($response['exception'] ?? null));
            $this->assertTrue($response['data']['success']);
            $link->read();
            $this->assertSame(course_module_competency::OUTCOME_COMPLETE, (int) $link->get('ruleoutcome'));
            $this->assertSame($override, (bool) $link->get('overridegrade'));
        }
    }
}
