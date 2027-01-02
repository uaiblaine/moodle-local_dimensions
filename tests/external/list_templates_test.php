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

use core_competency\plan;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\local\template_list;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The service of the templates' list: whom it answers, which templates it tells of, and by what numbers.
 *
 * Every call goes through core's own entry, as the page's does, and every refusal stands beside the same call answered. That a
 * guest is refused is in {@see guest_reads_test}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(list_templates::class)]
#[CoversClass(template_list::class)]
final class list_templates_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /** @var string Managing them. */
    private const string MANAGE = 'competency:templatemanage';

    /**
     * An answer in short: the templates' names, each context's name with its number, and the three numbers.
     *
     * @param array $args What is asked, the whole site unless a context is named.
     * @return array [names, groups by name, [total, hidden, hiddenmatching]]
     */
    private function told(array $args = []): array {
        $data = $this->answer('list_templates', $args);
        return [
            array_column($data['items'], 'shortname'),
            array_column($data['groups'], 'count', 'name'),
            [$data['total'], $data['hidden'], $data['hiddenmatching']],
        ];
    }

    /**
     * A learner is told of no template of the site, by name or by number, and is refused in a place.
     *
     * @return void
     */
    public function test_a_learner_is_told_of_nothing(): void {
        $category = $this->category('Arts');
        $this->template('Site', $this->site);
        $this->template('Painter', $category);
        $this->template('Old painter', $category, ['visible' => 0]);
        $place = ['contextid' => (int) $category->id];
        $all = [['Site', 'Painter'], ['' => 1, 'Arts' => 1], [2, 1, 1]];
        $this->assertSame($all, $this->told(), 'Control: the administrator');
        $this->assertSame([['Painter'], ['Arts' => 1], [1, 1, 1]], $this->told($place), 'Control: in the place');

        $this->become([]);
        $this->assertSame([[], [], [0, 0, 0]], $this->told());
        $this->assertSame([[], [], [0, 0, 0]], $this->told(['showhidden' => true, 'query' => 'painter']));
        $this->assertFalse($this->answer('list_templates', [])['cancreate']);
        $this->assertSame('nopermissions', $this->refusal('list_templates', $place));
    }

    /**
     * Who manages one category is told, over the whole site, of its templates and of nothing else: no name, category or number.
     *
     * @return void
     */
    public function test_a_category_manager_is_told_of_that_category_alone(): void {
        $mine = $this->category('Mine');
        $other = $this->category('Other');
        foreach ([$mine, $other, $this->site] as $context) {
            $this->template("Shown {$context->id}", $context);
            $this->template("Hidden {$context->id}", $context, ['visible' => 0]);
        }
        $asked = ['showhidden' => true];
        $this->assertSame([6, 3, 3], $this->told($asked)[2], 'Control: the administrator');

        $this->become([[self::MANAGE, $mine]]);
        $this->assertSame([["Hidden {$mine->id}", "Shown {$mine->id}"], ['Mine' => 2], [2, 1, 1]], $this->told($asked));
        $this->assertSame([["Shown {$mine->id}"], ['Mine' => 1], [1, 1, 1]], $this->told());
        $this->assertSame('nopermissions', $this->refusal('list_templates', ['contextid' => (int) $other->id]));
        $this->assertSame('nopermissions', $this->refusal('list_templates', ['contextid' => (int) $this->site->id]));
    }

    /**
     * Each hidden template is judged by the context it lives in: who reads in the parent and manages in the child is told of the
     * child's, on both ways in, and is not told that the parent has one.
     *
     * @return void
     */
    public function test_a_hidden_template_is_judged_by_its_own_context(): void {
        $parent = $this->category('Parent');
        $child = $this->category('Child', $parent);
        foreach (['parent' => $parent, 'child' => $child] as $name => $context) {
            $this->template("In the {$name}", $context);
            $this->template("Hidden in the {$name}", $context, ['visible' => 0]);
        }
        $ways = ['whole' => ['showhidden' => true], 'entry' => [
            'showhidden' => true, 'contextid' => (int) $parent->id, 'children' => true,
        ]];
        $all = ['Hidden in the parent', 'In the parent', 'Hidden in the child', 'In the child'];
        foreach ($ways as $way => $args) {
            $this->assertSame([$all, ['Parent' => 2, 'Child' => 2], [4, 2, 2]], $this->told($args), "Control: {$way}");
        }

        $this->become([[self::VIEW, $parent], [self::MANAGE, $child]]);
        $kept = ['In the parent', 'Hidden in the child', 'In the child'];
        foreach ($ways as $way => $args) {
            $this->assertSame([$kept, ['Parent' => 1, 'Child' => 2], [3, 1, 1]], $this->told($args), $way);
            $can = array_column($this->answer('list_templates', $args)['items'], 'canmanage', 'shortname');
            $this->assertSame([false, true, true], array_values($can), $way);
        }
    }

    /**
     * What a category withheld by local_unlistedcourses holds is in no name, group or number, though the viewer manages
     * templates everywhere, and asking for the category is asking for one that is not there.
     *
     * @return void
     */
    public function test_a_withheld_category_is_told_nowhere(): void {
        $parent = $this->category('Parent');
        $secret = $this->category('Secret', $parent);
        $this->template('Above', $parent);
        $id = $this->template('Withheld', $secret);
        $this->template('Withheld and hidden', $secret, ['visible' => 0]);
        $this->unlist($secret);
        $entry = ['contextid' => (int) $parent->id, 'children' => true, 'showhidden' => true];
        $all = [['Above', 'Withheld', 'Withheld and hidden'], ['Parent' => 1, 'Secret' => 2], [3, 1, 1]];
        $this->assertSame($all, $this->told($entry), 'Control: the administrator');

        $this->become_unrelated(self::MANAGE);
        $this->assertTrue(has_capability('moodle/' . self::MANAGE, $secret), 'Precondition');
        foreach ([$entry, ['showhidden' => true], ['currentid' => $id]] as $args) {
            $this->assertSame([['Above'], ['Parent' => 1], [1, 0, 0]], $this->told($args));
        }
        $this->assertSame('invalidcontext', $this->refusal('list_templates', ['contextid' => (int) $secret->id]));
    }

    /**
     * A hidden category is not named to somebody who only reads templates in it, but to whoever sees hidden categories or manages
     * templates there; one that is asked for by itself lists what it holds.
     *
     * @return void
     */
    public function test_a_hidden_category_is_not_named_to_a_reader(): void {
        $parent = $this->category('Parent');
        $closed = $this->category('Closed', $parent, ['visible' => 0]);
        $this->template('Open to all', $parent);
        $this->template('Behind', $closed);
        $entry = ['contextid' => (int) $parent->id, 'children' => true];
        $all = [['Open to all', 'Behind'], ['Parent' => 1, 'Closed' => 1], [2, 0, 0]];

        foreach (['category:viewhiddencategories' => $closed, self::MANAGE => $closed] as $right => $where) {
            $this->become([[self::VIEW, $this->site], [$right, $where]]);
            $this->assertSame($all[0], $this->told()[0], "Control: {$right}");
            $this->assertSame($all[1], $this->told($entry)[1], "Control: {$right}");
        }

        $this->become([[self::VIEW, $this->site]]);
        $this->assertTrue(has_capability('moodle/' . self::VIEW, $closed), 'Precondition');
        foreach ([[], $entry] as $args) {
            $this->assertSame([['Open to all'], ['Parent' => 1], [1, 0, 0]], $this->told($args));
        }
        $this->assertSame([['Behind'], ['Closed' => 1], [1, 0, 0]], $this->told(['contextid' => (int) $closed->id]));
    }

    /**
     * Contexts no template lives in.
     *
     * @return array
     */
    public static function no_place_provider(): array {
        return [
            'a number that is none' => ['negative'], 'one that is not there' => ['missing'],
            'a course' => ['course'], 'a user' => ['user'],
        ];
    }

    /**
     * A context of another level, and one that is not there, get one refusal; only 0 means the whole site.
     *
     * @param string $which The case.
     * @return void
     */
    #[DataProvider('no_place_provider')]
    public function test_a_context_no_template_lives_in_is_refused(string $which): void {
        global $DB, $USER;
        $this->template('Shown', $this->site);
        $this->assertSame(['Shown'], $this->told(['contextid' => (int) $this->site->id])[0], 'Control: the site');
        $this->assertSame(['Shown'], $this->told(['contextid' => 0])[0], 'Control: the whole site');

        $contextid = match ($which) {
            'negative' => -1,
            'missing' => (int) $DB->get_field('context', 'MAX(id)', []) + 1000,
            'course' => (int) \context_course::instance((int) $this->getDataGenerator()->create_course()->id)->id,
            'user' => (int) \context_user::instance((int) $USER->id)->id,
        };
        $this->assertSame('invalidcontext', $this->refusal('list_templates', ['contextid' => $contextid]));
    }

    /**
     * An order that is none is refused, and with competencies off nobody is answered.
     *
     * @return void
     */
    public function test_an_unknown_order_and_competencies_off_are_refused(): void {
        $this->template('Shown', $this->site);
        $this->assertSame(['Shown'], $this->told(['sort' => 'due'])[0], 'Control: a known one');
        $this->assertSame('invalidparameter', $this->refusal('list_templates', ['sort' => 'visible']));

        set_config('enabled', 0, 'core_competency');
        $this->assertSame('competenciesarenotenabled', $this->refusal('list_templates', []));
    }

    /**
     * A new template is offered where the viewer may make one: in the place asked for, or over the whole site somewhere in it.
     *
     * @return void
     */
    public function test_a_new_one_is_offered_where_it_can_be_made(): void {
        $mine = $this->category('Mine');
        $read = $this->category('Read');
        $this->template('Mine', $mine);
        $this->template('Read', $read);
        $can = fn(int $contextid): bool => $this->answer('list_templates', ['contextid' => $contextid])['cancreate'];

        $this->become([[self::MANAGE, $mine], [self::VIEW, $read]]);
        $this->assertSame([true, true, false], [$can(0), $can((int) $mine->id), $can((int) $read->id)]);
        $this->become([[self::VIEW, $mine], [self::VIEW, $read]]);
        $this->assertSame([false, false, false], [$can(0), $can((int) $mine->id), $can((int) $read->id)]);
        // At the site, where there is none yet.
        $this->become([[self::MANAGE, $this->site]]);
        $this->assertTrue($can((int) $this->site->id));
        $this->assertTrue($can(0));
    }

    /**
     * The first template of a category is made by whoever manages templates there, so an empty category is no reason to offer none:
     * the whole site offers a new one, and has something for whoever only reads there too. A learner is offered neither.
     *
     * @return void
     */
    public function test_the_first_template_of_a_category_can_be_made(): void {
        $empty = $this->category('Empty');
        $this->template('Elsewhere', $this->site);
        $told = function (): array {
            $data = $this->answer('list_templates', []);
            return [array_column($data['items'], 'shortname'), $data['cancreate'], template_list::whole()->any()];
        };
        $this->become([]);
        $this->assertSame([[], false, false], $told());
        $this->become([[self::VIEW, $empty]]);
        $this->assertSame([[], false, true], $told());
        $this->assertTrue(template_list::within($empty, false)->any());
        $this->assertFalse(template_list::within($this->site, false)->any());

        $this->become([[self::MANAGE, $empty]]);
        $this->assertSame([[], true, true], $told());
        $this->assertTrue(template_list::within($empty, false)->any());
    }

    /**
     * A row tells what the list draws of it: whose numbers they are, and a date that is past by the server's clock.
     *
     * @return void
     */
    public function test_a_row_tells_its_own_numbers_and_dates(): void {
        $now = time();
        $this->mock_clock_with_frozen($now);
        $category = $this->category('Arts');
        $generator = $this->getDataGenerator()->get_plugin_generator('local_dimensions');
        $full = $this->template('Full', $category, [
            'duedate' => $now + WEEKSECS, 'idnumber' => 'F-1', 'bgcolor' => '#112233',
        ]);
        $this->template('Plain', $category, ['visible' => 0]);
        $this->competency('One', [$full]);
        $this->competency('Two', [$full]);
        foreach ([plan::STATUS_ACTIVE, plan::STATUS_ACTIVE, plan::STATUS_COMPLETE] as $status) {
            $generator->create_template_plan([
                'templateid' => $full, 'userid' => $this->getDataGenerator()->create_user()->id, 'status' => $status,
            ]);
        }

        $rows = fn(): array => array_column(
            $this->answer('list_templates', ['showhidden' => true])['items'],
            null,
            'shortname'
        );
        $expected = [
            'id' => $full, 'shortname' => 'Full', 'idnumber' => 'F-1', 'contextid' => (int) $category->id, 'visible' => true,
            'canmanage' => true, 'competencycount' => 2, 'activeplans' => 2, 'duedate' => $now + WEEKSECS,
            'duedatetext' => userdate($now + WEEKSECS, get_string('strftimedatemonthabbr', 'langconfig')), 'past' => false,
            'bgcolor' => '#112233',
        ];
        $this->assertSame($expected, $rows()['Full']);
        $plain = ['competencycount' => 0, 'activeplans' => 0, 'duedate' => 0, 'duedatetext' => '', 'past' => false,
            'bgcolor' => '', 'idnumber' => '', 'visible' => false];
        $this->assertSame($plain, array_replace($plain, array_intersect_key($rows()['Plain'], $plain)));

        $this->mock_clock_with_frozen($now + WEEKSECS);
        $this->assertFalse($rows()['Full']['past'], 'At the very second');
        $this->mock_clock_with_frozen($now + WEEKSECS + 1);
        $this->assertTrue($rows()['Full']['past']);
        $this->assertFalse($rows()['Plain']['past'], 'With no date');
    }

    /**
     * A page is of a hundred, and never of more than two hundred.
     *
     * @return void
     */
    public function test_a_page_has_a_cap(): void {
        for ($i = 0; $i < 205; $i++) {
            $this->template("T{$i}", $this->site);
        }
        $count = fn(array $args): int => count($this->answer('list_templates', $args)['items']);
        $this->assertSame(
            [100, 200, 7, 100, 5],
            [$count([]), $count(['limitnum' => 500]), $count(['limitnum' => 7]), $count(['limitnum' => -1, 'limitfrom' => -3]),
                $count(['limitfrom' => 200])]
        );
    }

    /**
     * The list is filtered by competencies, sent as one text, and says by which: one that is not there is left out.
     *
     * @return void
     */
    public function test_the_list_says_what_it_is_filtered_by(): void {
        $both = $this->template('Both', $this->site);
        $one = $this->template('One', $this->site);
        $first = $this->competency('First', [$both, $one]);
        $second = $this->competency('Second', [$both]);
        $asked = fn(string $ids): array => $this->answer('list_templates', ['competencyids' => $ids]);

        $this->assertSame(['Both', 'One'], array_column($asked((string) $first)['items'], 'shortname'));
        $data = $asked("{$second},{$first}," . ($second + 1000));
        $this->assertSame(['Both'], array_column($data['items'], 'shortname'));
        $this->assertSame(
            [['id' => $second, 'shortname' => 'Second'], ['id' => $first, 'shortname' => 'First']],
            $data['filters']
        );
    }
}
