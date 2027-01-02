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

use local_dimensions\event\template_competency_added;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\local\template_order;
use local_dimensions\refusing_lock_factory;
use PHPUnit\Framework\Attributes\CoversClass;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The three services that place, remove and add a template's competencies: whom they refuse, and that what they refuse leaves the
 * rows as they were.
 *
 * Every refusal stands beside the same call accepted. What the acts do is in {@see \local_dimensions\local\template_order_test}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(place_template_competency::class)]
#[CoversClass(remove_template_competencies::class)]
#[CoversClass(add_template_competencies::class)]
#[CoversClass(template_order::class)]
final class template_competencies_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Managing templates. */
    private const string MANAGE = 'competency:templatemanage';

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /**
     * Every stored row of a template's competencies, whole.
     *
     * @param int $templateid The template.
     * @return array
     */
    private function rows(int $templateid): array {
        global $DB;
        return $DB->get_records('competency_templatecomp', ['templateid' => $templateid], 'id');
    }

    /**
     * The competencies of a template, in its order.
     *
     * @param int $templateid The template.
     * @return int[]
     */
    private function order(int $templateid): array {
        global $DB;
        return array_map('intval', array_column(
            $DB->get_records('competency_templatecomp', ['templateid' => $templateid], 'sortorder, id'),
            'competencyid'
        ));
    }

    /**
     * A call of each service that changes a template of three: the last goes first, the first leaves, and a new one comes.
     *
     * @param int $templateid The template.
     * @param int[] $ids Its three competencies.
     * @param int $new A competency it has not.
     * @return array Service => arguments.
     */
    private function calls(int $templateid, array $ids, int $new): array {
        return [
            'place_template_competency' => ['templateid' => $templateid, 'competencyid' => $ids[2], 'afterid' => 0],
            'remove_template_competencies' => ['templateid' => $templateid, 'competencyids' => [$ids[0]]],
            'add_template_competencies' => ['templateid' => $templateid, 'competencyids' => [$new]],
        ];
    }

    /**
     * A template of three competencies and one it has not, all of one structure of the site.
     *
     * @param \context $context Where the template lives.
     * @return array{0: int, 1: int[], 2: int} The template, its competencies in order, and the other one.
     */
    private function three(\context $context): array {
        $templateid = $this->template('Painter', $context);
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        $ids = array_map(fn(string $name): int => $this->competency($name, [$templateid], $frameworkid), ['A', 'B', 'C']);
        return [$templateid, $ids, $this->competency('New', [], $frameworkid)];
    }

    /**
     * Each of the three calls, by somebody it accepts, changes the template as it says.
     *
     * @param int $templateid The template.
     * @param int[] $ids Its three competencies, as they stand.
     * @param int $new The one it has not.
     * @return void
     */
    private function assert_all_accepted(int $templateid, array $ids, int $new): void {
        $orders = [[$ids[2], $ids[0], $ids[1]], [$ids[2], $ids[1]], [$ids[2], $ids[1], $new]];
        foreach ($this->calls($templateid, $ids, $new) as $service => $args) {
            $expected = array_shift($orders);
            $this->assertSame($expected, $this->answer($service, $args)['order'], "Control: {$service}");
            $this->assertSame($expected, $this->order($templateid), "Control: {$service}, as stored");
        }
    }

    /**
     * A guest is refused as a guest by all three, before anything is looked for, though the guests' role was given the right; a
     * user with that right is answered.
     *
     * @return void
     */
    public function test_a_guest_is_refused(): void {
        global $CFG;
        [$templateid, $ids, $new] = $this->three($this->site);
        $before = $this->rows($templateid);
        foreach ([$CFG->guestroleid, $CFG->defaultuserroleid] as $roleid) {
            assign_capability('moodle/' . self::MANAGE, CAP_ALLOW, (int) $roleid, $this->site->id, true);
        }
        $this->setGuestUser();
        foreach ($this->calls($templateid, $ids, $new) as $service => $args) {
            $this->assertSame('noguest', $this->refusal($service, $args), $service);
            $this->assertSame('noguest', $this->refusal($service, ['templateid' => $templateid + 1000] + $args), $service);
        }
        $this->assertEquals($before, $this->rows($templateid));

        $this->become([]);
        $this->assert_all_accepted($templateid, $ids, $new);
    }

    /**
     * Who only reads the template is refused with core's own word by all three, and its manager is answered.
     *
     * @return void
     */
    public function test_who_only_reads_it_changes_nothing(): void {
        $category = $this->category('Arts');
        [$templateid, $ids, $new] = $this->three($category);
        $before = $this->rows($templateid);
        $this->become([[self::VIEW, $category], [self::MANAGE, $this->category('Other')]]);
        $this->assertTrue($this->answer('get_template', ['templateid' => $templateid])['found'], 'Precondition: it is told');
        foreach ($this->calls($templateid, $ids, $new) as $service => $args) {
            $this->assertSame('nopermissions', $this->refusal($service, $args), $service);
        }
        $this->assertEquals($before, $this->rows($templateid));

        $this->become([[self::MANAGE, $category]]);
        $this->assert_all_accepted($templateid, $ids, $new);
    }

    /**
     * Who manages the templates of one category gets, for a template of another, for one of a hidden category they read and for a
     * number that is no template, one and the same answer, byte for byte, and no row changes.
     *
     * @return void
     */
    public function test_a_template_that_is_not_theirs_is_gone(): void {
        global $DB;
        $mine = $this->category('Mine');
        $read = $this->category('Read');
        [$own, $ownids, $new] = $this->three($mine);
        $others = [
            'another category' => $this->three($this->category('Other')),
            'a hidden category' => $this->three($this->category('Hidden', $read, ['visible' => 0])),
            'the site' => $this->three($this->site),
        ];
        $missing = (int) $DB->get_field('competency_template', 'MAX(id)', []) + 1000;
        $this->become([[self::MANAGE, $mine], [self::VIEW, $read]]);
        $before = $DB->get_records('competency_templatecomp', null, 'id');
        $others += ['nowhere' => [$missing, $ownids], 'no number of one' => [0, $ownids]];
        foreach (array_keys($this->calls($missing, $ownids, $new)) as $service) {
            $answers = [];
            foreach ($others as $where => [$templateid, $ids]) {
                // All at one line: core's answer holds the way it came while a site debugs.
                $answers[$where] = json_encode($this->call($service, $this->calls($templateid, $ids, $new)[$service]));
            }
            $this->assertStringContainsString('"errorcode":"template_gone"', $answers['nowhere'], $service);
            $this->assertSame(array_fill_keys(array_keys($others), $answers['nowhere']), $answers, $service);
        }
        $this->assertEquals($before, $DB->get_records('competency_templatecomp', null, 'id'));
        $this->assert_all_accepted($own, $ownids, $new);
    }

    /**
     * One of a category withheld by local_unlistedcourses is gone as well, though the viewer manages templates everywhere.
     *
     * @return void
     */
    public function test_a_template_of_a_withheld_category_is_gone(): void {
        $secret = $this->category('Secret');
        [$templateid, $ids, $new] = $this->three($secret);
        [$open, $openids, $opennew] = $this->three($this->site);
        $this->unlist($secret);
        $before = $this->rows($templateid);
        $this->become_unrelated(self::MANAGE);
        $this->assertTrue(has_capability('moodle/' . self::MANAGE, $secret), 'Precondition');
        foreach ($this->calls($templateid, $ids, $new) as $service => $args) {
            $this->assertSame('template_gone', $this->refusal($service, $args), $service);
        }
        $this->assertEquals($before, $this->rows($templateid));
        $this->assert_all_accepted($open, $openids, $opennew);
    }

    /**
     * A competency of another template is no neighbour and no competency of this one: nothing is written, in either.
     *
     * @return void
     */
    public function test_a_neighbour_of_another_template_is_none(): void {
        global $DB;
        [$templateid, $ids] = $this->three($this->site);
        $foreign = $this->three($this->site)[1];
        $before = $DB->get_records('competency_templatecomp', null, 'id');
        $place = fn(array $args): array => $this->answer('place_template_competency', ['templateid' => $templateid] + $args);
        $changed = ['status' => 'changed', 'order' => $ids];
        $both = ['afterid' => $foreign[0], 'beforeid' => $foreign[1]];
        foreach ([['afterid' => $foreign[0]], ['beforeid' => $foreign[0]], $both, []] as $near) {
            $this->assertSame($changed, $place(['competencyid' => $ids[0]] + $near));
        }
        $this->assertSame(['status' => 'gone', 'order' => $ids], $place(['competencyid' => $foreign[0], 'afterid' => $ids[0]]));
        $removed = $this->answer('remove_template_competencies', ['templateid' => $templateid, 'competencyids' => [$foreign[0]]]);
        $this->assertSame(['removed' => [], 'order' => $ids], $removed);
        $this->assertEquals($before, $DB->get_records('competency_templatecomp', null, 'id'));

        $placed = ['status' => 'placed', 'order' => [$ids[1], $ids[0], $ids[2]]];
        $this->assertSame($placed, $place(['competencyid' => $ids[0], 'afterid' => $ids[1]]), 'Control: one of its own');
    }

    /**
     * A competency of a hidden structure is refused as hidden; one whose structure the viewer may not read is gone, hidden or not,
     * byte for byte as a number that is no competency. With the right, and shown, each is added.
     *
     * @return void
     */
    public function test_a_structure_says_what_may_come_from_it(): void {
        global $DB;
        $category = $this->category('Arts');
        $closed = $this->category('Closed');
        $templateid = $this->template('Painter', $category);
        $structure = fn(\context $context, int $visible): int => (int) $this->competencies()->create_framework([
            'contextid' => $context->id, 'visible' => $visible,
        ])->get('id');
        $hidden = $structure($this->site, 0);
        $one = $this->competency('Hidden', [], $hidden);
        $unread = $structure($closed, 1);
        $secret = $this->competency('Unread', [], $unread);
        $both = $this->competency('Unread and hidden', [], $structure($closed, 0));
        $missing = (int) $DB->get_field('competency', 'MAX(id)', []) + 1000;

        $user = $this->become([[self::MANAGE, $category]]);
        $this->refuse_reading($closed, (int) $user->id);
        $this->assertFalse(has_capability('moodle/competency:competencyview', $closed), 'Precondition');
        $this->assertTrue(has_capability('moodle/competency:competencyview', $this->site), 'Precondition');
        $add = fn(int $id): array => $this->answer('add_template_competencies', [
            'templateid' => $templateid, 'competencyids' => [$id],
        ]);
        $refused = static fn(int $id, string $status): array => ['results' => [['id' => $id, 'status' => $status]], 'order' => []];
        $this->assertSame($refused($one, 'hidden'), $add($one));
        $nowhere = json_encode($add($missing));
        $this->assertSame(json_encode($refused($missing, 'gone')), $nowhere);
        foreach ([$secret, $both] as $id) {
            $this->assertSame($nowhere, str_replace("\"id\":{$id}", "\"id\":{$missing}", json_encode($add($id))));
        }
        $this->assertSame('gone', $add(0)['results'][0]['status']);
        $this->assertSame([], $this->rows($templateid));

        $DB->set_field('competency_framework', 'visible', 1, ['id' => $hidden]);
        $this->assertSame([['id' => $one, 'status' => 'added']], $add($one)['results'], 'Control: shown');
        $this->become([[self::MANAGE, $category]]);
        $this->assertSame([['id' => $secret, 'status' => 'added']], $add($secret)['results'], 'Control: read');
        $this->assertSame([['id' => $both, 'status' => 'hidden']], $add($both)['results'], 'Control: read, and hidden');
        $this->assertSame([$one, $secret], $this->order($templateid));
    }

    /**
     * Take from one user the reading of structures in a context, which every user has over the site.
     *
     * @param \context $context The context.
     * @param int $userid The user.
     * @return void
     */
    private function refuse_reading(\context $context, int $userid): void {
        $roleid = (int) $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $context->id);
        role_assign($roleid, $userid, $context->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($userid);
    }

    /**
     * A structure of a category withheld by local_unlistedcourses is as good as none, for who manages the template.
     *
     * @return void
     */
    public function test_a_structure_of_a_withheld_category_gives_nothing(): void {
        $secret = $this->category('Secret');
        $templateid = $this->template('Painter', $this->site);
        $frameworkid = (int) $this->competencies()->create_framework(['contextid' => $secret->id])->get('id');
        $id = $this->competency('Withheld', [], $frameworkid);
        $open = $this->competency('Open');
        $this->unlist($secret);
        $this->become_unrelated(self::MANAGE);
        $answer = $this->answer('add_template_competencies', ['templateid' => $templateid, 'competencyids' => [$id, $open]]);
        $this->assertSame([['id' => $id, 'status' => 'gone'], ['id' => $open, 'status' => 'added']], $answer['results']);
        $this->assertSame([$open], $this->order($templateid));
    }

    /**
     * One that is refused does not stop the others: who may come in does, in the order asked for, with one event each.
     *
     * @return void
     */
    public function test_a_refused_one_does_not_stop_the_others(): void {
        global $DB;
        [$templateid, $ids, $new] = $this->three($this->site);
        $another = $this->competency('Another');
        $hidden = $this->competency('Hidden', [], (int) $this->competencies()->create_framework(['visible' => 0])->get('id'));
        $missing = (int) $DB->get_field('competency', 'MAX(id)', []) + 1000;
        $sink = $this->redirectEvents();
        $answer = $this->answer('add_template_competencies', [
            'templateid' => $templateid, 'competencyids' => [$hidden, $another, $ids[1], $missing, $new, $another],
        ]);
        $events = array_filter($sink->get_events(), static fn($event): bool => $event instanceof template_competency_added);
        $sink->close();
        $this->assertSame([
            ['id' => $hidden, 'status' => 'hidden'], ['id' => $another, 'status' => 'added'],
            ['id' => $ids[1], 'status' => 'already'], ['id' => $missing, 'status' => 'gone'], ['id' => $new, 'status' => 'added'],
        ], $answer['results']);
        $this->assertSame([...$ids, $another, $new], $answer['order']);
        $this->assertSame($answer['order'], $this->order($templateid));
        $this->assertSame([$another, $new], array_values(array_map(
            static fn($event): int => $event->other['competencyid'],
            $events
        )));
    }

    /**
     * A request names a hundred at the most, and one at the least; repeated ones are counted as they were sent.
     *
     * @return void
     */
    public function test_a_request_names_a_hundred_at_the_most(): void {
        [$templateid, $ids, $new] = $this->three($this->site);
        $before = $this->rows($templateid);
        foreach (['remove_template_competencies' => $ids[0], 'add_template_competencies' => $new] as $service => $id) {
            foreach ([101, 0] as $number) {
                $asked = ['templateid' => $templateid, 'competencyids' => array_fill(0, $number, $id)];
                $this->assertSame('invalidparameter', $this->refusal($service, $asked), "{$service}, {$number}");
            }
        }
        $this->assertEquals($before, $this->rows($templateid));
        foreach (['remove_template_competencies' => $ids[0], 'add_template_competencies' => $new] as $service => $id) {
            $asked = ['templateid' => $templateid, 'competencyids' => array_fill(0, 100, $id)];
            $this->assertSame('answered', $this->refusal($service, $asked), "Control: {$service}");
        }
        $this->assertSame([$ids[1], $ids[2], $new], $this->order($templateid));
    }

    /**
     * While somebody else holds the template's lock nothing is written, and the refusal says so.
     *
     * @return void
     */
    public function test_nothing_is_written_without_the_lock(): void {
        global $CFG;
        require_once(__DIR__ . '/../fixtures/refusing_lock_factory.php');
        [$templateid, $ids, $new] = $this->three($this->site);
        $before = $this->rows($templateid);
        $free = $CFG->lock_factory ?? null;
        $CFG->lock_factory = '\\' . refusing_lock_factory::class;
        foreach ($this->calls($templateid, $ids, $new) as $service => $args) {
            $this->assertSame('locktimeout', $this->refusal($service, $args), $service);
        }
        $this->assertEquals($before, $this->rows($templateid));
        $CFG->lock_factory = $free;
        $this->assert_all_accepted($templateid, $ids, $new);
    }

    /**
     * With competencies off nobody is answered.
     *
     * @return void
     */
    public function test_nobody_is_answered_with_competencies_off(): void {
        [$templateid, $ids, $new] = $this->three($this->site);
        $before = $this->rows($templateid);
        set_config('enabled', 0, 'core_competency');
        foreach ($this->calls($templateid, $ids, $new) as $service => $args) {
            $this->assertSame('competenciesarenotenabled', $this->refusal($service, $args), $service);
        }
        $this->assertEquals($before, $this->rows($templateid));
        set_config('enabled', 1, 'core_competency');
        $this->assert_all_accepted($templateid, $ids, $new);
    }

    /**
     * The neighbours of what was removed go out as the services take them, null for none after it and 0 for the start, so that the
     * answer puts each back.
     *
     * @return void
     */
    public function test_a_removal_answers_what_puts_it_back(): void {
        [$templateid, $ids] = $this->three($this->site);
        $asked = ['templateid' => $templateid, 'competencyids' => [$ids[2], $ids[0]]];
        $answer = $this->answer('remove_template_competencies', $asked);
        $this->assertSame([
            'removed' => [
                ['id' => $ids[0], 'afterid' => 0, 'beforeid' => $ids[1]],
                ['id' => $ids[2], 'afterid' => $ids[1], 'beforeid' => null],
            ],
            'order' => [$ids[1]],
        ], $answer);
        foreach ($answer['removed'] as ['id' => $id, 'afterid' => $after, 'beforeid' => $before]) {
            $this->answer('add_template_competencies', [
                'templateid' => $templateid, 'competencyids' => [$id], 'afterid' => $after, 'beforeid' => $before,
            ]);
        }
        $this->assertSame($ids, $this->order($templateid));
    }
}
