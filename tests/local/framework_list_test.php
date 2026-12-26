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

use core_competency\competency_framework;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The structure the workspace opens and the structures its picker lists follow one rule.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(framework_list::class)]
final class framework_list_test extends \advanced_testcase {
    /** @var string Managing competencies. */
    private const string MANAGE = 'moodle/competency:competencymanage';

    /** @var \context[] Where structures live: site, parent, child (below parent) and apart. */
    private array $places = [];

    /** @var competency_framework[] The structures, by place and by whether they are hidden: "parent", "parent hidden". */
    private array $frameworks = [];

    /**
     * A visible and a hidden structure at the site, in a category, in one below it and in one apart from both.
     *
     * @return void
     */
    #[\Override]
    protected function setUp(): void {
        parent::setUp();
        $this->forget_unlisted();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $parent = $generator->create_category();
        $child = $generator->create_category(['parent' => $parent->id]);
        $apart = $generator->create_category();
        $this->places = ['site' => \context_system::instance()];
        foreach (['parent' => $parent, 'child' => $child, 'apart' => $apart] as $place => $category) {
            $this->places[$place] = \context_coursecat::instance((int) $category->id);
        }
        foreach ($this->places as $place => $context) {
            foreach (['' => 1, ' hidden' => 0] as $suffix => $visible) {
                $this->frameworks[$place . $suffix] = $generator->get_plugin_generator('core_competency')->create_framework([
                    'shortname' => $place . $suffix,
                    'idnumber' => $place . $suffix,
                    'contextid' => $context->id,
                    'visible' => $visible,
                ]);
            }
        }
    }

    /**
     * Leave nothing in local_unlistedcourses' memos.
     *
     * @return void
     */
    #[\Override]
    protected function tearDown(): void {
        $this->forget_unlisted();
        parent::tearDown();
    }

    /**
     * Empty local_unlistedcourses' memos, where it is installed.
     *
     * @return void
     */
    private function forget_unlisted(): void {
        if (class_exists('\local_unlistedcourses\category_access')) {
            \local_unlistedcourses\category_discoverability::reset_caches();
            \local_unlistedcourses\category_access::reset_caches();
        }
    }

    /**
     * Unlist the category below, or skip where local_unlistedcourses is not installed.
     *
     * @return void
     */
    private function unlist_child(): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $this->places['child']->instanceid,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
    }

    /**
     * Go on as a user who reads competencies everywhere and manages them where told.
     *
     * @param string $manages A place, below which they manage too; '' for nowhere.
     * @return void
     */
    private function become(string $manages): void {
        $user = $this->getDataGenerator()->create_user();
        if ($manages !== '') {
            $roleid = $this->getDataGenerator()->create_role();
            assign_capability(self::MANAGE, CAP_ALLOW, $roleid, $this->places[$manages]->id);
            role_assign($roleid, (int) $user->id, $this->places[$manages]->id);
            accesslib_clear_all_caches_for_unit_testing();
        }
        $this->setUser($user);
    }

    /**
     * What the list of a place holds, after checking that its three answers agree about every structure there is.
     *
     * One that is held is the one opened when it is asked for, and is on the page when it is open; one that is not is
     * neither, and asking for it opens what asking for none does.
     *
     * @param string $place Where.
     * @param bool $children Whether what is below is listed.
     * @return string[] The names held, sorted.
     */
    private function held(string $place, bool $children): array {
        $list = new framework_list($this->places[$place], $children);
        $unasked = $list->resolve(0)?->get('shortname');
        $held = [];
        foreach ($this->frameworks as $name => $framework) {
            $id = (int) $framework->get('id');
            $holds = $list->holds($framework);
            $page = $list->page('', false, $id, 0, 100);
            $this->assertSame($holds, in_array($id, array_column($page['items'], 'id'), true), "{$name} on the page of {$place}");
            $this->assertSame($holds ? $name : $unasked, $list->resolve($id)?->get('shortname'), "{$name} opened from {$place}");
            if ($holds) {
                $held[] = $name;
            }
        }
        sort($held);
        return $held;
    }

    /**
     * Each place lists its own structures; a category entered from its menu, what is below it too; the site no category's.
     *
     * @return void
     */
    public function test_a_place_holds_its_own_and_a_locked_category_what_is_below(): void {
        foreach (['site', ''] as $manages) {
            $this->become($manages);
            $this->assertSame(['site', 'site hidden'], $this->held('site', false));
            $this->assertSame(['site', 'site hidden'], $this->held('site', true));
            $this->assertSame(['parent', 'parent hidden'], $this->held('parent', false));
            $this->assertSame(['child', 'child hidden', 'parent', 'parent hidden'], $this->held('parent', true));
            $this->assertSame(['child', 'child hidden'], $this->held('child', true));
        }
    }

    /**
     * A category whose number begins as another's is not below it: the path is compared by whole steps.
     *
     * @return void
     */
    public function test_a_neighbour_is_not_below(): void {
        global $DB;
        // As categories 5 and 59 are to each other.
        $DB->set_field('context', 'path', $this->places['parent']->path . '9', ['id' => $this->places['apart']->id]);
        \context_helper::reset_caches();
        $this->assertStringStartsWith($this->places['parent']->path, $this->frameworks['apart']->get_context()->path);
        $list = new framework_list($this->places['parent'], true);
        $this->assertTrue($list->holds($this->frameworks['child']), 'Control: the one below');
        $this->assertFalse($list->holds($this->frameworks['apart']));
        $this->assertFalse($list->holds($this->frameworks['site']));
    }

    /**
     * What an unlisted subcategory holds is not held for somebody unrelated to it; for the administrator it is.
     *
     * @return void
     */
    public function test_an_unlisted_subcategory_holds_nothing_for_an_unrelated_viewer(): void {
        $this->unlist_child();
        $all = ['child', 'child hidden', 'parent', 'parent hidden'];
        $this->assertSame($all, $this->held('parent', true), 'Control: the administrator');

        $this->become('');
        $this->assertTrue(competency_framework::can_read_context($this->places['child']));
        $this->assertSame(['parent', 'parent hidden'], $this->held('parent', true));
    }

    /**
     * What the viewer may not read is not held, below a category they read.
     *
     * @return void
     */
    public function test_a_subcategory_the_viewer_may_not_read_holds_nothing(): void {
        global $CFG;
        $this->become('');
        $this->assertContains('child', $this->held('parent', true), 'Control: may read there');

        $roleid = (int) $CFG->defaultuserroleid;
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $this->places['child']->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->assertSame(['parent', 'parent hidden'], $this->held('parent', true));
    }

    /**
     * With none asked for, the first visible by name is opened, for whoever manages the hidden ones too.
     *
     * @return void
     */
    public function test_the_first_visible_one_is_opened(): void {
        $list = fn(): framework_list => new framework_list($this->places['parent'], true);
        foreach ([0, -1, 999999, (int) $this->frameworks['apart']->get('id')] as $wanted) {
            $this->assertSame('child', $list()->resolve($wanted)->get('shortname'), "Asked for {$wanted}");
        }
        // The first by name is hidden from now on.
        $this->frameworks['child']->set('visible', 0);
        $this->frameworks['child']->update();
        $this->assertSame('parent', $list()->resolve(0)->get('shortname'));
    }

    /**
     * Where all are hidden, whoever manages them is shown the first, and a reader is told that there is none.
     *
     * @return void
     */
    public function test_a_hidden_one_is_opened_unasked_only_for_its_manager(): void {
        $this->frameworks['parent']->set('visible', 0);
        $this->frameworks['parent']->update();
        $opened = fn(): ?string => (new framework_list($this->places['parent'], false))->resolve(0)?->get('shortname');
        $this->become('parent');
        $this->assertSame('parent', $opened(), 'Control: the manager');

        $this->become('');
        $this->assertNull($opened());
        // By its id it still opens, as in core.
        $asked = (new framework_list($this->places['parent'], false))->resolve((int) $this->frameworks['parent']->get('id'));
        $this->assertSame('parent', $asked->get('shortname'));
    }

    /**
     * With competencies switched off neither the page nor the structure to open is answered, whoever asks for them.
     *
     * @return void
     */
    public function test_nothing_is_answered_with_competencies_off(): void {
        $list = fn(): framework_list => new framework_list($this->places['parent'], true);
        $asked = [
            'a page' => fn() => $list()->page('', false, 0, 0, 50)['total'],
            'the first one' => fn() => $list()->resolve(0)?->get('id'),
            'one by its number' => fn() => $list()->resolve((int) $this->frameworks['parent']->get('id'))?->get('id'),
        ];
        foreach ($asked as $what => $ask) {
            $this->assertGreaterThan(0, (int) $ask(), "Control: {$what} while they are on");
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
     * Listing a category with what is below it reads the database as often for many subcategories as for one.
     *
     * @return void
     */
    public function test_the_categories_below_are_read_at_once(): void {
        global $DB;
        $page = function () use ($DB): array {
            // As a request begins: no context is known.
            \context_helper::reset_caches();
            $list = new framework_list(\context::instance_by_id($this->places['parent']->id), true);
            $before = $DB->perf_get_reads();
            $total = $list->page('', false, 0, 0, 50)['total'];
            return [$total, $DB->perf_get_reads() - $before];
        };
        $page();
        [$total, $few] = $page();
        $this->assertSame(2, $total);

        $generator = $this->getDataGenerator();
        for ($i = 0; $i < 20; $i++) {
            $category = $generator->create_category(['parent' => $this->places['parent']->instanceid]);
            $generator->get_plugin_generator('core_competency')->create_framework([
                'shortname' => "below {$i}",
                'idnumber' => "below {$i}",
                'contextid' => \context_coursecat::instance((int) $category->id)->id,
            ]);
        }
        $page();
        $this->assertSame([22, $few], $page());
    }
}
