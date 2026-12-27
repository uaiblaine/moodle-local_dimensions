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

use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tests for the competency activity-link external functions.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\external\get_competency_module_links::class)]
#[CoversClass(\local_dimensions\external\link_competency_module::class)]
#[CoversClass(\local_dimensions\external\unlink_competency_module::class)]
#[CoversClass(\local_dimensions\external\set_module_link_outcome::class)]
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
     * Ask a service as the page does.
     *
     * @param string $service Its name, without the component.
     * @param array $args Its arguments.
     * @return array call_external_function()'s answer.
     */
    private function ask(string $service, array $args): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function("local_dimensions_{$service}", $args, true);
    }

    /**
     * What a site shows of its debugging.
     *
     * @return array [int $level, string $row, string $activity] each: the level, core's code for a row that is not there, and for
     *     an activity.
     */
    public static function debugging_provider(): array {
        return [
            'in production' => [DEBUG_NONE, 'invalidrecordunknown', 'invalidrecordunknown'],
            'under development' => [DEBUG_DEVELOPER, 'invalidrecord', 'invalidcoursemodule'],
        ];
    }

    /**
     * What is not there any more is refused with a code of core's, which is another where the site shows no debugging. The hub's
     * workspace knows them all by isGone() of moves.ts, whose list is this one and the plugin's own.
     *
     * @param int $level The site's debugging.
     * @param string $row The code for a row.
     * @param string $activity The code for an activity.
     * @return void
     */
    #[DataProvider('debugging_provider')]
    public function test_what_is_gone_is_refused_with_a_code_the_workspace_knows(int $level, string $row, string $activity): void {
        global $CFG;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid, $cmid, $deleted] = $this->fixture();
        $course = ['competencyid' => $competencyid, 'courseid' => $courseid, 'ruleoutcome' => 1];
        $module = ['competencyid' => $competencyid, 'cmid' => $cmid, 'ruleoutcome' => 1];
        link_competency_module::execute($competencyid, $cmid);
        set_debugging($level);
        // The control: while they are there both are answered.
        $this->assertFalse($this->ask('set_course_link_outcome', $course)['error']);
        $this->assertFalse($this->ask('set_module_link_outcome', $module)['error']);

        unlink_competency_course::execute($competencyid, $courseid);
        \core_courseformat\formatactions::cm($courseid)->delete($deleted);
        $codes = [];
        foreach (
            [
                ['set_course_link_outcome', $course],
                ['set_module_link_outcome', $module],
                ['set_module_link_outcome', ['cmid' => $deleted] + $module],
                ['get_competency_links', ['competencyid' => $competencyid + 1000]],
            ] as [$service, $args]
        ) {
            $codes[] = $this->ask($service, $args)['exception']->errorcode;
        }
        $this->assertSame([$row, $row, $activity, $row], $codes);

        $source = file_get_contents($CFG->dirroot . '/local/dimensions/js/esm/src/hubv2/moves.ts');
        $this->assertSame(1, preg_match('/^const GONE = \[([^\]]+)\];$/m', $source, $found));
        foreach (array_unique($codes) as $code) {
            $this->assertStringContainsString("'{$code}'", $found[1]);
        }
    }

    /**
     * Core takes an activity of a course that is not linked, and a course under a hidden structure, for a mistake in the program,
     * and its words say so. The window looks for the reason then, in what it reads of the course alone.
     *
     * @return void
     */
    public function test_a_link_core_has_no_room_for_is_told_by_the_reading_of_its_course(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, $courseid, $cmid, $other] = $this->fixture();
        $links = ['competencyid' => $competencyid];
        $alone = ['competencyid' => $competencyid, 'onlycourseid' => $courseid];
        // The control: with the course linked the activity is, and the reading has the course.
        $this->assertFalse($this->ask('link_competency_module', ['competencyid' => $competencyid, 'cmid' => $cmid])['error']);
        $this->assertCount(1, $this->ask('get_competency_links', $alone)['data']['items']);

        unlink_competency_course::execute($competencyid, $courseid);
        foreach ([DEBUG_NONE, DEBUG_DEVELOPER] as $level) {
            set_debugging($level);
            $answer = $this->ask('link_competency_module', ['competencyid' => $competencyid, 'cmid' => $other]);
            $this->assertSame('codingerror', $answer['exception']->errorcode);
        }
        $this->assertSame(0, $DB->count_records('competency_modulecomp', $links));
        $reading = $this->ask('get_competency_links', $alone)['data'];
        $this->assertSame([[], true], [$reading['items'], $reading['canlink']]);

        $frameworkid = (int) $DB->get_field('competency', 'competencyframeworkid', ['id' => $competencyid], MUST_EXIST);
        $framework = new \core_competency\competency_framework($frameworkid);
        $framework->set('visible', 0);
        $framework->update();
        $answer = $this->ask('link_competency_course', ['competencyid' => $competencyid, 'courseid' => $courseid]);
        $this->assertSame('codingerror', $answer['exception']->errorcode);
        $this->assertSame(0, $DB->count_records('competency_coursecomp', $links));
        $this->assertFalse($this->ask('get_competency_links', $alone)['data']['canlink']);
    }

    /**
     * "Override existing grade" is ticked in the activity's own settings, and a new outcome leaves it as it was.
     *
     * @return void
     */
    public function test_a_new_outcome_keeps_the_grade_override(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        [$competencyid, , $cmid1] = $this->fixture();
        link_competency_module::execute($competencyid, $cmid1);
        $link = \core_competency\course_module_competency::get_record(['competencyid' => $competencyid, 'cmid' => $cmid1]);

        foreach ([true, false] as $override) {
            \core_competency\api::set_course_module_competency_ruleoutcome(
                (int) $link->get('id'),
                \core_competency\course_module_competency::OUTCOME_EVIDENCE,
                $override
            );
            $answer = set_module_link_outcome::execute(
                $competencyid,
                $cmid1,
                \core_competency\course_module_competency::OUTCOME_COMPLETE
            );
            $this->assertTrue($answer['success']);
            $link->read();
            $this->assertSame(\core_competency\course_module_competency::OUTCOME_COMPLETE, (int) $link->get('ruleoutcome'));
            $this->assertSame($override, (bool) $link->get('overridegrade'));
        }
    }
}
