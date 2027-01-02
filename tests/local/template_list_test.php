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

use core_competency\template;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\CoversMethod;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The one rule of the templates' list: its orders, its pages, what a text and a competency find, and that the template it opens is
 * one it lists.
 *
 * Who is told of what is asked through the services' own doors: {@see \local_dimensions\external\list_templates_test}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(template_list::class)]
#[CoversMethod(helper::class, 'count_plans_by_template_and_status')]
#[CoversMethod(helper::class, 'context_places')]
final class template_list_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /** @var string Managing them. */
    private const string MANAGE = 'competency:templatemanage';

    /**
     * A page, with nothing asked unless it is said.
     *
     * @param array $asked Any of query, has, showhidden, sort, currentid, from and num.
     * @param template_list|null $list The list, the whole site's when null.
     * @return array The page.
     */
    private function page(array $asked = [], ?template_list $list = null): array {
        $asked += ['query' => '', 'has' => [], 'showhidden' => false, 'sort' => 'name', 'currentid' => 0];
        $asked += ['from' => 0, 'num' => 100];
        return ($list ?? template_list::whole())->page(...$asked);
    }

    /**
     * The names on a page.
     *
     * @param array $asked As {@see page()} takes it.
     * @return string[]
     */
    private function names(array $asked = []): array {
        return array_column($this->page($asked)['items'], 'shortname');
    }

    /**
     * Two categories whose order in the site's tree is neither that of their names nor that of their ids.
     *
     * @return \context_coursecat[] Zoology and Arts, as the tree has them.
     */
    private function categories_out_of_order(): array {
        global $DB;
        $arts = $this->category('Arts');
        $zoology = $this->category('Zoology');
        \core_course_category::get((int) $zoology->instanceid)->change_sortorder_by_one(true);
        $order = $DB->get_fieldset_select('course_categories', 'id', 'id IN (?, ?) ORDER BY sortorder', [
            $arts->instanceid, $zoology->instanceid,
        ]);
        $this->assertEquals([$zoology->instanceid, $arts->instanceid], $order, 'Precondition');
        return [$zoology, $arts];
    }

    /**
     * By name the site comes first and each category in its place of the site's tree, with its templates by name; each context
     * comes with its names and how many of its templates match on every page.
     *
     * @return void
     */
    public function test_the_order_by_name_goes_by_the_sites_tree(): void {
        [$zoology, $arts] = $this->categories_out_of_order();
        $below = $this->category('Birds', $zoology);
        $this->template('Alpha', $arts);
        $this->template('Gamma', $below);
        $this->template('Delta', $zoology);
        $this->template('Beta', $zoology);
        $this->template('Zeta', $this->site);

        $page = $this->page();
        $this->assertSame(['Zeta', 'Beta', 'Delta', 'Gamma', 'Alpha'], array_column($page['items'], 'shortname'));
        $this->assertSame([
            ['contextid' => (int) $this->site->id, 'kind' => 'system', 'categoryid' => 0, 'name' => '', 'path' => '', 'count' => 1],
            ['contextid' => (int) $zoology->id, 'kind' => 'coursecat', 'categoryid' => (int) $zoology->instanceid,
                'name' => 'Zoology', 'path' => 'Zoology', 'count' => 2],
            ['contextid' => (int) $below->id, 'kind' => 'coursecat', 'categoryid' => (int) $below->instanceid,
                'name' => 'Birds', 'path' => 'Zoology / Birds', 'count' => 1],
            ['contextid' => (int) $arts->id, 'kind' => 'coursecat', 'categoryid' => (int) $arts->instanceid,
                'name' => 'Arts', 'path' => 'Arts', 'count' => 1],
        ], $page['groups']);

        // Only the contexts of the page's own rows are named, each with the number of all the pages.
        $second = $this->page(['from' => 1, 'num' => 1]);
        $this->assertSame([['Beta'], ['Zoology' => 2], 5], [
            array_column($second['items'], 'shortname'), array_column($second['groups'], 'count', 'name'), $second['total'],
        ]);
    }

    /**
     * Two categories core has put in one place of the tree for a while are still each listed in one piece.
     *
     * @return void
     */
    public function test_categories_of_one_place_are_not_mixed(): void {
        global $DB;
        [$zoology, $arts] = $this->categories_out_of_order();
        foreach (['A' => $arts, 'B' => $zoology, 'C' => $arts, 'D' => $zoology] as $name => $context) {
            $this->template($name, $context);
        }
        $this->assertSame(['B', 'D', 'A', 'C'], $this->names(), 'Control: each in its own place');
        $DB->set_field('course_categories', 'sortorder', 10000);
        $this->assertSame(['A', 'C', 'B', 'D'], $this->names());
    }

    /**
     * By due date the soonest comes first over all the contexts, those of one date by name, and those with none at the end.
     *
     * @return void
     */
    public function test_the_order_by_due_date(): void {
        $category = $this->category('Arts');
        $now = time();
        $this->template('Undated', $this->site);
        $this->template('Later', $this->site, ['duedate' => $now + 2 * WEEKSECS]);
        $this->template('Soon b', $category, ['duedate' => $now + WEEKSECS]);
        $this->template('Soon a', $this->site, ['duedate' => $now + WEEKSECS]);
        $this->template('Also undated', $category);
        $this->assertSame(['Soon a', 'Soon b', 'Later', 'Also undated', 'Undated'], $this->names(['sort' => 'due']));
        $this->assertSame(
            ['' => 3, 'Arts' => 2],
            array_column($this->page(['sort' => 'due'])['groups'], 'count', 'name')
        );
    }

    /**
     * Templates of one name are paged each once, in either order.
     *
     * @return void
     */
    public function test_templates_of_one_name_are_paged_each_once(): void {
        global $DB;
        $ids = [];
        for ($i = 0; $i < 60; $i++) {
            $ids[] = $this->template('Same', $this->site);
        }
        // PostgreSQL moves a row that is written again, so the rows no longer lie in the order of their ids.
        foreach ([0, 15, 30, 45] as $i) {
            $DB->set_field('competency_template', 'description', 'Again', ['id' => $ids[$i]]);
        }
        foreach (template_list::SORTS as $sort) {
            $found = [];
            for ($from = 0; $from < 80; $from += 20) {
                $page = $this->page(['sort' => $sort, 'from' => $from, 'num' => 20]);
                $this->assertSame(60, $page['total']);
                $found[] = array_column($page['items'], 'id');
            }
            $this->assertSame([20, 20, 20, 0], array_map('count', $found), $sort);
            $this->assertSame($ids, array_merge(...$found), $sort);
        }
    }

    /**
     * The open template is listed though it is hidden and the viewer only reads it, and its id widens nothing else: not one of a
     * context they may not read, nor one the text does not find.
     *
     * @return void
     */
    public function test_the_open_template_is_listed_hidden_or_not(): void {
        $read = $this->category('Read');
        $this->template('Shown', $read);
        $hidden = $this->template('Hidden', $read, ['visible' => 0]);
        $elsewhere = $this->template('Elsewhere', $this->site);
        $this->become([[self::VIEW, $read]]);
        $this->assertSame(['Shown'], $this->names(), 'Control: none is open');

        $page = $this->page(['currentid' => $hidden]);
        $this->assertSame(['Hidden', 'Shown'], array_column($page['items'], 'shortname'));
        $this->assertSame([2, 0, 0], [$page['total'], $page['hidden'], $page['hiddenmatching']]);
        $this->assertSame(['Shown'], $this->names(['currentid' => $elsewhere]));
        $this->assertSame(['Shown'], $this->names(['currentid' => $hidden, 'query' => 'shown']));
    }

    /**
     * A text is looked for in the name and in the ID number, its wildcards being letters, and a long one is cut to what a name
     * holds. The ID number is that field's: another's value is not found.
     *
     * @return void
     */
    public function test_a_text_is_looked_for_in_the_name_and_in_the_id_number(): void {
        $this->template('Delta', $this->site, ['idnumber' => 'D-100%', 'bgcolor' => '#ABCDEF']);
        $this->template('Beta', $this->site, ['idnumber' => 'B_1']);
        $this->template('Gamma', $this->site);
        $long = str_repeat('n', 100);
        $this->template($long, $this->site);

        $this->assertSame(['Beta', 'Delta', 'Gamma'], $this->names(['query' => 'A']));
        $this->assertSame(['Delta'], $this->names(['query' => 'd-1']));
        $this->assertSame(['Delta'], $this->names(['query' => '%']));
        $this->assertSame(['Beta'], $this->names(['query' => '_']));
        $this->assertSame([], $this->names(['query' => 'abcdef']));
        $this->assertSame([$long], $this->names(['query' => $long . 'tail']));
        $this->assertSame([], $this->names(['query' => 'x' . $long]));
    }

    /**
     * A text with no accents finds a name, an ID number and a competency that have them.
     *
     * @return void
     */
    public function test_accents_do_not_matter(): void {
        global $DB;
        if ($DB->get_dbfamily() === 'postgres' && !helper::ensure_unaccent()) {
            $this->markTestSkipped('PostgreSQL unaccent extension is unavailable in this environment.');
        }
        $named = $this->template('Formação docente', $this->site);
        $this->template('Other', $this->site, ['idnumber' => 'GESTÃO-1']);
        $this->competency('Avaliação', [$named]);
        $this->assertSame(['Formação docente'], $this->names(['query' => 'formacao']));
        $this->assertSame(['Other'], $this->names(['query' => 'gestao']));
        $found = template_list::whole()->search('avaliacao', false, 5);
        $this->assertSame(['Avaliação'], array_column($found['competencies'], 'shortname'));
    }

    /**
     * A search says how many of the hidden ones it would find, listed or not, by the text and by the competencies alike; the
     * other number is of all that are hidden.
     *
     * @return void
     */
    public function test_the_hidden_ones_that_match_are_counted(): void {
        $old = $this->template('Course of 2021', $this->site, ['visible' => 0]);
        $this->template('Course of 2022', $this->site, ['visible' => 0]);
        $this->template('Course of 2024', $this->site);
        $this->template('Workshop', $this->site, ['visible' => 0]);
        $id = $this->competency('Weld', [$old]);
        $numbers = fn(array $asked): array => array_values(array_intersect_key(
            $this->page($asked),
            ['total' => 1, 'hidden' => 1, 'hiddenmatching' => 1]
        ));
        $this->assertSame([1, 3, 3], $numbers([]));
        $this->assertSame([1, 3, 2], $numbers(['query' => 'course']));
        $this->assertSame([3, 3, 2], $numbers(['query' => 'course', 'showhidden' => true]));
        $this->assertSame([0, 3, 1], $numbers(['has' => [$id]]));
        $this->assertSame([0, 3, 0], $numbers(['query' => 'nothing']));
    }

    /**
     * Filtered by two competencies, a template is listed when it holds both; ten are read, and one that cannot be read filters
     * nothing.
     *
     * @return void
     */
    public function test_a_template_holds_every_competency_asked_for(): void {
        $ids = [];
        foreach (['Both', 'First', 'Second'] as $name) {
            $ids[$name] = $this->template($name, $this->site);
        }
        $first = $this->competency('One', [$ids['Both'], $ids['First']]);
        $second = $this->competency('Two', [$ids['Both'], $ids['Second']]);
        $this->assertSame(['Both', 'First'], $this->names(['has' => [$first]]));
        $this->assertSame(['Both', 'Second'], $this->names(['has' => [$second]]));
        $this->assertSame(['Both'], $this->names(['has' => [$first, $second, $first, 0, -2]]));
        $this->assertSame(['Both', 'First', 'Second'], $this->names(['has' => [$second + 1000]]));

        $more = [];
        for ($i = 0; $i < 10; $i++) {
            $more[] = $this->competency("More {$i}", [$ids['First']]);
        }
        $page = $this->page(['has' => [...$more, $second]]);
        $this->assertSame([10, ['First']], [count($page['filters']), array_column($page['items'], 'shortname')]);
    }

    /**
     * Whoever the viewer is and wherever they come from, the template that is opened when it is asked for, the one that is held and
     * the one on the page when it is open are the same one; one that is not held opens what asking for none does.
     *
     * @return void
     */
    public function test_what_opens_is_what_is_listed(): void {
        global $DB;
        $parent = $this->category('Parent');
        $places = [
            'site' => $this->site, 'parent' => $parent, 'child' => $this->category('Child', $parent),
            'closed' => $this->category('Closed', $parent, ['visible' => 0]), 'apart' => $this->category('Apart'),
            'gone' => $this->category('Gone'), 'orphan' => $this->category('Orphan'),
        ];
        // As categories 5 and 59 are to each other.
        $DB->set_field('context', 'path', $parent->path . '9', ['id' => $places['apart']->id]);
        \context_helper::reset_caches();
        $templates = [];
        foreach ($places as $place => $context) {
            foreach (['' => 1, ' hidden' => 0] as $suffix => $visible) {
                $templates[$place . $suffix] = new template($this->template($place . $suffix, $context, ['visible' => $visible]));
            }
        }
        $DB->delete_records('context', ['id' => $places['gone']->id]);
        $DB->delete_records('course_categories', ['id' => $places['orphan']->instanceid]);
        \context_helper::reset_caches();

        $all = ['site', 'parent', 'child', 'closed', 'apart'];
        $lists = [
            'whole' => [fn() => template_list::whole(), $all, ['parent', 'child']],
            'parent' => [fn() => template_list::within($parent, false), ['parent'], ['parent']],
            'parent and below' => [
                fn() => template_list::within($parent, true), ['parent', 'child', 'closed'], ['parent', 'child'],
            ],
            'closed' => [fn() => template_list::within($places['closed'], true), ['closed'], ['closed']],
            'site' => [fn() => template_list::within($this->site, false), ['site'], []],
            'site and below' => [fn() => template_list::within($this->site, true), $all, ['parent', 'child']],
        ];
        $reader = [[self::VIEW, $parent]];
        foreach (['administrator' => null, 'reader of the parent' => $reader, 'nobody' => []] as $who => $rights) {
            if ($rights !== null) {
                $this->become($rights);
            }
            foreach ($lists as $where => [$list, $foradmin, $forreader]) {
                $expected = match ($who) {
                    'administrator' => $foradmin,
                    'nobody' => [],
                    default => $forreader,
                };
                $held = [];
                $unasked = $list()->resolve(0)?->get('shortname');
                foreach ($templates as $name => $template) {
                    $id = (int) $template->get('id');
                    $holds = $list()->holds($template);
                    $listed = in_array($id, array_column($this->page(['currentid' => $id], $list())['items'], 'id'), true);
                    $message = "{$name}, {$where}, {$who}";
                    $this->assertSame($holds, $listed, $message);
                    $this->assertSame($holds ? $name : $unasked, $list()->resolve($id)?->get('shortname'), $message);
                    if ($holds && !str_ends_with($name, ' hidden')) {
                        $held[] = $name;
                    }
                }
                $this->assertEqualsCanonicalizing($expected, $held, "{$where}, {$who}");
                $this->assertSame($expected !== [], $list()->any(), "{$where}, {$who}");
            }
        }
    }

    /**
     * With none asked for the first visible one in the list's order is opened; where all are hidden, the first of them, for who
     * manages it.
     *
     * @return void
     */
    public function test_the_first_visible_one_is_opened(): void {
        [$zoology, $arts] = $this->categories_out_of_order();
        $this->template('Aardvark', $zoology, ['visible' => 0]);
        $this->template('Alpha', $arts);
        $first = new template($this->template('Beta', $zoology));
        $opened = fn(): ?string => template_list::whole()->resolve(0)?->get('shortname');
        $this->assertSame('Beta', $opened());
        $first->set('visible', 0);
        $first->update();
        $this->assertSame('Alpha', $opened());

        $this->become([[self::MANAGE, $zoology]]);
        $this->assertSame('Aardvark', $opened());
        $this->become([[self::VIEW, $zoology]]);
        $this->assertNull($opened());
    }

    /**
     * With competencies off nothing is answered, whoever asks.
     *
     * @return void
     */
    public function test_nothing_is_answered_with_competencies_off(): void {
        $id = $this->template('Shown', $this->site);
        $asked = [
            'a page' => fn() => $this->page()['total'],
            'whether there is any' => fn() => template_list::whole()->any(),
            'the first one' => fn() => template_list::whole()->resolve(0)?->get('id'),
            'one by its number' => fn() => template_list::whole()->resolve($id)?->get('id'),
            'whether one is held' => fn() => template_list::whole()->holds(new template($id)),
        ];
        foreach ($asked as $what => $ask) {
            $this->assertNotEmpty($ask(), "Control: {$what} while they are on");
        }
        set_config('enabled', 0, 'core_competency');
        foreach ($asked as $what => $ask) {
            $ending = 'answered';
            try {
                $ask();
            } catch (\moodle_exception $e) {
                $ending = $e->errorcode;
            }
            $this->assertSame('competenciesarenotenabled', $ending, $what);
        }
    }

    /**
     * A page and a search read the database as often for thirty templates in twelve categories as for three in two.
     *
     * @return void
     */
    public function test_the_number_of_statements_is_constant(): void {
        global $DB;
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        $held = [];
        $fill = function (int $categories, int $templates) use ($frameworkid, &$held): void {
            $contexts = [];
            for ($i = 0; $i < $categories; $i++) {
                // Each below one of its own, whose name its path has.
                $contexts[] = $this->category("Below {$i}", $this->category("Above {$i}"));
            }
            for ($i = 0; $i < $templates; $i++) {
                $held[] = $this->template("Work {$i}", $contexts[$i % $categories], ['idnumber' => "W{$i}"]);
            }
            $this->competency('Work', $held, $frameworkid);
        };
        $reads = function (callable $ask) use ($DB): array {
            // As a request begins on a cold node: nothing is known of the contexts, the categories or the templates.
            \context_helper::reset_caches();
            \cache::make('core', 'coursecatrecords')->purge();
            \cache::make('local_dimensions', 'template_metadata')->purge();
            \cache::make('local_dimensions', 'competency_metadata')->purge();
            $before = $DB->perf_get_reads();
            return [$ask(), $DB->perf_get_reads() - $before];
        };
        $asked = [
            'a page' => fn(): int => count($this->page()['items']),
            'a search of the list' => fn(): int => count($this->page(['query' => 'work', 'showhidden' => true])['items']),
            'the search' => fn(): int => count(template_list::whole()->search('work', true, 100)['templates']),
        ];

        $fill(2, 3);
        $this->become([[self::MANAGE, $this->site]]);
        $few = [];
        foreach ($asked as $what => $ask) {
            $reads($ask);
            $few[$what] = $reads($ask);
            $this->assertSame(3, $few[$what][0], $what);
        }
        $user = clone $GLOBALS['USER'];
        $this->setAdminUser();
        $fill(10, 27);
        $this->setUser($user);
        foreach ($asked as $what => $ask) {
            $reads($ask);
            $this->assertSame([30, $few[$what][1]], $reads($ask), $what);
        }
    }

    /**
     * Plans are counted by their template and status, each pair apart; a template with none is not there.
     *
     * @return void
     */
    public function test_plans_are_counted_by_status(): void {
        $generator = $this->getDataGenerator()->get_plugin_generator('local_dimensions');
        [$one, $two, $none] = array_map(fn(string $name): int => $this->template($name, $this->site), ['One', 'Two', 'None']);
        foreach ([[$one, 1], [$one, 1], [$one, 2], [$two, 2]] as [$id, $status]) {
            $generator->create_template_plan([
                'templateid' => $id, 'userid' => $this->getDataGenerator()->create_user()->id, 'status' => $status,
            ]);
        }
        $this->assertEquals(
            [$one => [1 => 2, 2 => 1], $two => [2 => 1]],
            helper::count_plans_by_template_and_status([$one, $two, $none])
        );
        $this->assertSame([], helper::count_plans_by_template_and_status([]));
    }
}
