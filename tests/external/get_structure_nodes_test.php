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
 * Tests for the local_dimensions_get_structure_nodes external function.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use context_coursecat;
use context_system;
use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use core_external\external_api;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\CoversMethod;

/**
 * Many competencies of one structure by their ids: who is told, of which, how many at once, and that each row is what
 * get_structure_node answers.
 *
 * Asked through core's own door for a web service, so that what is declared is what is compared.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(get_structure_nodes::class)]
#[CoversMethod(helper::class, 'structure_node_rows')]
final class get_structure_nodes_test extends \advanced_testcase {
    /** @var array The row of a competency nothing is told of. */
    private const array NOT_FOUND = ['found' => false, 'pathids' => []];

    /**
     * Every test starts on a site with competencies turned on.
     *
     * @return void
     */
    protected function setUp(): void {
        parent::setUp();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
    }

    /**
     * resetAfterTest() does not restore superglobals: drop the sesskey the calls plant in $_POST.
     *
     * @return void
     */
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        parent::tearDown();
    }

    /**
     * core_competency's generator.
     *
     * @return \core_competency_generator
     */
    private function ccg(): \core_competency_generator {
        return $this->getDataGenerator()->get_plugin_generator('core_competency');
    }

    /**
     * Create a competency.
     *
     * @param competency_framework $framework Its structure.
     * @param array $record Its fields besides.
     * @return int Its id.
     */
    private function competency(competency_framework $framework, array $record = []): int {
        return (int) $this->ccg()->create_competency(['competencyframeworkid' => $framework->get('id')] + $record)->get('id');
    }

    /**
     * Ask as the page does.
     *
     * @param int $frameworkid The structure.
     * @param array $ids The competencies.
     * @return array The whole answer of external_api::call_external_function().
     */
    private function ask(int $frameworkid, array $ids): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function(
            'local_dimensions_get_structure_nodes',
            ['frameworkid' => $frameworkid, 'competencyids' => $ids]
        );
    }

    /**
     * Ask, and expect an answer.
     *
     * @param int $frameworkid The structure.
     * @param array $ids The competencies.
     * @return array The rows.
     */
    private function rows(int $frameworkid, array $ids): array {
        $answer = $this->ask($frameworkid, $ids);
        $this->assertFalse($answer['error'], json_encode($answer['exception'] ?? null));
        return $answer['data'];
    }

    /**
     * What get_structure_node answers for one, asked the same way.
     *
     * @param int $id The competency.
     * @return array The row.
     */
    private function single(int $id): array {
        $_POST['sesskey'] = sesskey();
        $answer = external_api::call_external_function('local_dimensions_get_structure_node', ['competencyid' => $id]);
        $this->assertFalse($answer['error'], json_encode($answer['exception'] ?? null));
        return $answer['data'];
    }

    /**
     * Take "view competencies" from who is merely logged in, and give it to somebody in one category.
     *
     * With core's default in place every user holds it at the site, and nobody could be refused.
     *
     * @param \stdClass|null $user The user, null for the guest, who has the guest's role and no other.
     * @param int $categoryid The category.
     * @return void
     */
    private function let_read_in(?\stdClass $user, int $categoryid): void {
        global $CFG;
        $capability = 'moodle/competency:competencyview';
        assign_capability($capability, CAP_PREVENT, (int) $CFG->defaultuserroleid, context_system::instance()->id, true);
        $context = context_coursecat::instance($categoryid);
        $roleid = $user ? $this->getDataGenerator()->create_role() : (int) $CFG->guestroleid;
        assign_capability($capability, CAP_ALLOW, $roleid, $context->id);
        if ($user) {
            role_assign($roleid, (int) $user->id, $context->id);
        }
        accesslib_clear_all_caches_for_unit_testing();
    }

    /**
     * Who may not read competencies in the structure's category is told what is told of a structure that is not there; who may
     * is told of them.
     *
     * @return void
     */
    public function test_a_reader_without_the_right_in_the_category_is_told_nothing(): void {
        [$mine, $other] = [$this->getDataGenerator()->create_category(), $this->getDataGenerator()->create_category()];
        $framework = $this->ccg()->create_framework(['contextid' => context_coursecat::instance((int) $other->id)->id]);
        $fwid = (int) $framework->get('id');
        $ids = [$this->competency($framework), $this->competency($framework)];
        [$stranger, $holder] = [$this->getDataGenerator()->create_user(), $this->getDataGenerator()->create_user()];
        $this->let_read_in($stranger, (int) $mine->id);
        $this->let_read_in($holder, (int) $other->id);

        // The convenient fact: the first holds the right as well, in another category.
        $this->setUser($stranger);
        $this->assertTrue(competency_framework::can_read_context(context_coursecat::instance((int) $mine->id)));
        $refused = $this->rows($fwid, $ids);
        $this->assertSame([self::NOT_FOUND, self::NOT_FOUND], $refused);
        $this->assertFalse(competency_framework::get_record(['id' => $fwid + 1000]));
        $this->assertSame($this->rows($fwid + 1000, $ids), $refused);

        $this->setUser($holder);
        $told = $this->rows($fwid, $ids);
        $this->assertSame([true, true], array_column($told, 'found'));
        $this->assertSame($ids, array_column(array_column($told, 'node'), 'id'));
        // And nothing of a structure that is not there, whoever asks.
        $this->assertSame([self::NOT_FOUND, self::NOT_FOUND], $this->rows($fwid + 1000, $ids));
    }

    /**
     * A competency of another structure is not found, for somebody who may read both, beside one of this that is; the rows are
     * those of the ids asked, in the order asked.
     *
     * @return void
     */
    public function test_a_competency_of_another_structure_is_not_found(): void {
        [$one, $two] = [$this->ccg()->create_framework(), $this->ccg()->create_framework()];
        $first = $this->competency($one);
        $foreign = $this->competency($two);
        $second = $this->competency($one);
        $gone = $second + 1000;
        $this->assertFalse(competency::record_exists($gone));

        $rows = $this->rows((int) $one->get('id'), [$second, $foreign, $gone, 0, $first, $second]);
        $this->assertSame([true, false, false, false, true, true], array_column($rows, 'found'));
        $this->assertSame([self::NOT_FOUND, self::NOT_FOUND, self::NOT_FOUND], array_slice($rows, 1, 3));
        $this->assertSame([$second, $first, $second], array_column(array_column($rows, 'node'), 'id'));

        // The control: by its own structure it is found.
        $this->assertSame([true], array_column($this->rows((int) $two->get('id'), [$foreign]), 'found'));
        $this->assertSame([], $this->rows((int) $one->get('id'), []));
    }

    /**
     * As many as the limit are answered, the last one too; one more is refused, and not cut.
     *
     * @return void
     */
    public function test_one_more_than_the_limit_is_refused(): void {
        $framework = $this->ccg()->create_framework();
        $fwid = (int) $framework->get('id');
        $id = $this->competency($framework);
        $this->assertSame(120, get_structure_nodes::MAX_COMPETENCIES);

        // None of the others is there, so that only their number decides.
        $rows = $this->rows($fwid, [...range($id + 1, $id + 119), $id]);
        $this->assertCount(120, $rows);
        $this->assertSame($id, $rows[119]['node']['id']);

        $answer = $this->ask($fwid, [...range($id + 1, $id + 120), $id]);
        $this->assertTrue($answer['error']);
        $this->assertSame('invalidparameter', $answer['exception']->errorcode);
        // What is asked twice counts twice, since it is answered twice.
        $this->assertTrue($this->ask($fwid, array_fill(0, 121, $id))['error']);
    }

    /**
     * The guest is refused, though somebody gave them the right, and in the same words for a structure that is not there.
     *
     * @return void
     */
    public function test_the_guest_is_refused(): void {
        $category = $this->getDataGenerator()->create_category();
        $framework = $this->ccg()->create_framework(['contextid' => context_coursecat::instance((int) $category->id)->id]);
        $fwid = (int) $framework->get('id');
        $id = $this->competency($framework);
        $user = $this->getDataGenerator()->create_user();
        $this->let_read_in(null, (int) $category->id);
        $this->let_read_in($user, (int) $category->id);

        $this->setGuestUser();
        $this->assertTrue(competency_framework::can_read_context($framework->get_context()));
        $answers = [$this->ask($fwid, [$id]), $this->ask($fwid + 1000, [$id])];
        $this->assertSame([true, true], array_column($answers, 'error'));
        foreach ($answers as $answer) {
            $this->assertSame('noguest', $answer['exception']->errorcode);
        }

        $this->setUser($user);
        $this->assertTrue($this->rows($fwid, [$id])[0]['found']);
    }

    /**
     * With competencies turned off nobody is told anything, of a structure that is there or of one that is not.
     *
     * @return void
     */
    public function test_nothing_is_told_with_competencies_off(): void {
        $framework = $this->ccg()->create_framework();
        $fwid = (int) $framework->get('id');
        $id = $this->competency($framework);
        $this->assertTrue($this->rows($fwid, [$id])[0]['found']);

        set_config('enabled', 0, 'core_competency');
        foreach ([$fwid, $fwid + 1000] as $asked) {
            $answer = $this->ask($asked, [$id]);
            $this->assertTrue($answer['error']);
            $this->assertSame('competenciesarenotenabled', $answer['exception']->errorcode);
        }
    }

    /**
     * Each row is what get_structure_node answers for that competency, whoever asks: at every depth, with a scale and a rule of
     * its own, with courses, and for one that is not there.
     *
     * @return void
     */
    public function test_each_row_is_what_the_service_for_one_answers(): void {
        $scale = $this->getDataGenerator()->create_scale(['name' => 'Steps', 'scale' => 'Not yet, Nearly, R&D done']);
        $framework = $this->ccg()->create_framework();
        $root = $this->competency($framework, ['shortname' => 'Reading & writing', 'description' => '<p>All of <i>it</i></p>']);
        $child = $this->competency($framework, ['parentid' => $root, 'idnumber' => 'R-1 & 2', 'scaleid' => $scale->id,
            'scaleconfiguration' => json_encode([['scaleid' => $scale->id], ['id' => 1, 'scaledefault' => 1, 'proficient' => 0],
                ['id' => 3, 'scaledefault' => 0, 'proficient' => 1]])]);
        $leaf = $this->competency($framework, ['parentid' => $child]);
        $record = (new competency($root))->to_record();
        $record->ruletype = 'core_competency\\competency_rule_all';
        $record->ruleoutcome = competency::OUTCOME_COMPLETE;
        api::update_competency($record);
        api::add_competency_to_course((int) $this->getDataGenerator()->create_course()->id, $child);

        $ids = [$leaf, $root, $leaf + 1000, $child];
        foreach ([get_admin(), $this->getDataGenerator()->create_user()] as $viewer) {
            $this->setUser($viewer);
            $rows = $this->rows((int) $framework->get('id'), $ids);
            $this->assertSame(array_map(fn(int $id): array => $this->single($id), $ids), $rows);
            // Neither is empty where the other is.
            $this->assertSame([true, true, false, true], array_column($rows, 'found'));
            $this->assertSame([$root, $child], $rows[0]['pathids']);
        }
    }

    /**
     * As many statements read five as read fifty.
     *
     * @return void
     */
    public function test_the_reads_are_the_same_for_five_and_for_fifty(): void {
        global $DB;
        $scale = $this->getDataGenerator()->create_scale(['scale' => 'No, Yes']);
        $marks = json_encode([['scaleid' => $scale->id], ['id' => 2, 'scaledefault' => 1, 'proficient' => 1]]);
        $course = (int) $this->getDataGenerator()->create_course()->id;
        $framework = $this->ccg()->create_framework();
        $ids = [];
        for ($i = 0; $i < 50; $i++) {
            // Three deep, and with links and a scale of their own here and there, in the five as in the fifty.
            $parent = $i % 5 === 0 ? 0 : $ids[$i - 1 - ($i % 5 === 4 ? 1 : 0)];
            $own = $i % 5 === 1 ? ['scaleid' => $scale->id, 'scaleconfiguration' => $marks] : [];
            $ids[] = $this->competency($framework, ['parentid' => $parent] + $own);
            if ($i % 5 === 2) {
                api::add_competency_to_course($course, $ids[$i]);
            }
        }
        $fwid = (int) $framework->get('id');
        $reads = [];
        $this->rows($fwid, $ids);
        foreach ([5, 50] as $many) {
            $before = $DB->perf_get_reads();
            $rows = $this->rows($fwid, array_slice($ids, 0, $many));
            $reads[$many] = $DB->perf_get_reads() - $before;
            $this->assertCount($many, array_filter(array_column($rows, 'found')));
        }
        $this->assertGreaterThan(0, $reads[5]);
        $this->assertSame($reads[5], $reads[50]);
    }
}
