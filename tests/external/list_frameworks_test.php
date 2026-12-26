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

use core_competency\competency_framework;
use core_external\external_api;
use local_dimensions\local\framework_list;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * The structure picker's service: whom it answers, which structures it tells of, and how it pages them.
 *
 * Every call goes through core's own entry, as the page's does, and every refusal stands beside the same call answered.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(list_frameworks::class)]
#[CoversClass(framework_list::class)]
final class list_frameworks_test extends \advanced_testcase {
    /** @var string Reading competencies. */
    private const string VIEW = 'moodle/competency:competencyview';

    /** @var string Managing them. */
    private const string MANAGE = 'moodle/competency:competencymanage';

    /** @var \context_system The site. */
    private \context_system $site;

    /**
     * An administrator, with competencies on.
     *
     * @return void
     */
    #[\Override]
    protected function setUp(): void {
        parent::setUp();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $this->site = \context_system::instance();
        $this->forget_unlisted();
    }

    /**
     * Drop the session key of the request, and what local_unlistedcourses remembers past a rollback.
     *
     * @return void
     */
    #[\Override]
    protected function tearDown(): void {
        unset($_POST['sesskey']);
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
     * Unlist a category, or skip where local_unlistedcourses is not installed.
     *
     * @param \context_coursecat $context The category's context.
     * @return void
     */
    private function unlist(\context_coursecat $context): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $context->instanceid,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
    }

    /**
     * A course category's context.
     *
     * @param \context_coursecat|null $parent The category it goes under, null for the top.
     * @return \context_coursecat
     */
    private function category(?\context_coursecat $parent = null): \context_coursecat {
        $category = $this->getDataGenerator()->create_category(['parent' => $parent ? (int) $parent->instanceid : 0]);
        return \context_coursecat::instance((int) $category->id);
    }

    /**
     * A structure.
     *
     * @param string $name Its name, and its ID number unless one is given.
     * @param \context $context Where it lives.
     * @param array $more Anything else of it.
     * @return int Its id.
     */
    private function framework(string $name, \context $context, array $more = []): int {
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $record = $more + ['shortname' => $name, 'idnumber' => $name, 'contextid' => $context->id];
        return (int) $generator->create_framework($record)->get('id');
    }

    /**
     * Go on as a user who manages competencies in a context and below it.
     *
     * @param \context $context Where.
     * @return int The role that lets them.
     */
    private function become_manager(\context $context): int {
        $user = $this->getDataGenerator()->create_user();
        $roleid = (int) $this->getDataGenerator()->create_role();
        assign_capability(self::MANAGE, CAP_ALLOW, $roleid, $context->id);
        role_assign($roleid, (int) $user->id, $context->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        return $roleid;
    }

    /**
     * Go on as a user who reads competencies, as every authenticated user does, and manages none.
     *
     * @return \stdClass The user.
     */
    private function become_reader(): \stdClass {
        $user = $this->getDataGenerator()->create_user();
        $this->setUser($user);
        $this->assertTrue(has_capability(self::VIEW, $this->site));
        $this->assertFalse(has_capability(self::MANAGE, $this->site));
        return $user;
    }

    /**
     * Ask the service, as the page does.
     *
     * @param \context|int $context The context, or a number in its place.
     * @param array $args The rest.
     * @return array Core's answer: error, and data or exception.
     */
    private function call(\context|int $context, array $args = []): array {
        $_POST['sesskey'] = sesskey();
        $args['contextid'] = is_int($context) ? $context : (int) $context->id;
        return external_api::call_external_function('local_dimensions_list_frameworks', $args, true);
    }

    /**
     * What the service answers somebody it does answer.
     *
     * @param \context $context The context.
     * @param array $args The rest.
     * @return array items, total, hidden, hiddenmatching.
     */
    private function listed(\context $context, array $args = []): array {
        $response = $this->call($context, $args);
        $this->assertFalse($response['error'], (string) json_encode($response['exception'] ?? null));
        return $response['data'];
    }

    /**
     * An answer in one line: the names in their order, and the three numbers.
     *
     * @param \context $context The context.
     * @param array $args The rest.
     * @return array [names, total, hidden, hiddenmatching]
     */
    private function told(\context $context, array $args = []): array {
        $data = $this->listed($context, $args);
        return [array_column($data['items'], 'shortname'), $data['total'], $data['hidden'], $data['hiddenmatching']];
    }

    /**
     * The refusal's code.
     *
     * @param \context|int $context The context, or a number in its place.
     * @param array $args The rest.
     * @return string The error code, or a word that is none when the call is answered.
     */
    private function refusal(\context|int $context, array $args = []): string {
        $response = $this->call($context, $args);
        return $response['error'] ? (string) $response['exception']->errorcode : 'answered';
    }

    /**
     * The guest is refused, though the guest role may be given the reading of competencies; a user is answered.
     *
     * @return void
     */
    public function test_the_guest_is_refused(): void {
        global $CFG;
        $this->framework('Shown', $this->site);
        assign_capability(self::VIEW, CAP_ALLOW, (int) $CFG->guestroleid, $this->site->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->become_reader();
        $this->assertSame([['Shown'], 1, 0, 0], $this->told($this->site), 'Control: a user');

        $this->setGuestUser();
        $this->assertTrue(has_capability(self::VIEW, $this->site));
        $this->assertSame('noguest', $this->refusal($this->site));
    }

    /**
     * With competencies off nobody is answered.
     *
     * @return void
     */
    public function test_nobody_is_answered_with_competencies_off(): void {
        $this->framework('Shown', $this->site);
        $this->assertSame([['Shown'], 1, 0, 0], $this->told($this->site), 'Control: competencies on');

        set_config('enabled', 0, 'core_competency');
        $this->assertSame('competenciesarenotenabled', $this->refusal($this->site));
    }

    /**
     * Contexts no structure lives in.
     *
     * @return array
     */
    public static function no_place_provider(): array {
        return ['none' => ['none'], 'one that is not there' => ['missing'], 'a course' => ['course'], 'a user' => ['user']];
    }

    /**
     * Zero, a context that is not there and one of another level get one refusal; 0 never means the site.
     *
     * @param string $which The case.
     * @return void
     */
    #[DataProvider('no_place_provider')]
    public function test_a_context_no_structure_lives_in_is_refused(string $which): void {
        global $DB, $USER;
        $this->framework('Shown', $this->site);
        $this->assertSame([['Shown'], 1, 0, 0], $this->told($this->site), 'Control: the site');

        $contextid = match ($which) {
            'none' => 0,
            'missing' => (int) $DB->get_field('context', 'MAX(id)', []) + 1000,
            'course' => (int) \context_course::instance((int) $this->getDataGenerator()->create_course()->id)->id,
            'user' => (int) \context_user::instance((int) $USER->id)->id,
        };
        $this->assertSame('invalidcontext', $this->refusal($contextid));
    }

    /**
     * An unlisted category reads, to somebody unrelated to it, as one that is not there; the administrator lists it.
     *
     * @return void
     */
    public function test_an_unlisted_category_reads_as_a_missing_one(): void {
        $category = $this->category();
        $this->framework('Withheld', $category);
        $this->unlist($category);
        $this->assertSame([['Withheld'], 1, 0, 0], $this->told($category), 'Control: the administrator');

        $this->become_reader();
        $this->assertTrue(has_capability(self::VIEW, $category));
        $this->assertSame('invalidcontext', $this->refusal($category));
    }

    /**
     * Somebody who may not read competencies in the category is refused there, whatever they read elsewhere.
     *
     * @return void
     */
    public function test_a_category_the_viewer_may_not_read_is_refused(): void {
        global $CFG;
        $category = $this->category();
        $this->framework('Closed', $category);
        $this->become_reader();
        $this->assertSame([['Closed'], 1, 0, 0], $this->told($category), 'Control: may read there');

        assign_capability(self::VIEW, CAP_PROHIBIT, (int) $CFG->defaultuserroleid, $category->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->assertTrue(has_capability(self::VIEW, $this->site));
        $this->assertSame('nopermissions', $this->refusal($category));
        $this->assertSame([[], 0, 0, 0], $this->told($this->site));
    }

    /**
     * A reader is told of no hidden structure, by name or by number, whatever is asked; whoever manages it is told how
     * many there are, and lists them when asked to.
     *
     * @return void
     */
    public function test_a_reader_is_told_of_no_hidden_structure(): void {
        $this->framework('Old one', $this->site, ['visible' => 0]);
        $this->framework('One', $this->site);
        $this->assertSame([['One'], 1, 1, 1], $this->told($this->site), 'Control: the manager, without asking');
        $this->assertSame([['Old one', 'One'], 2, 1, 1], $this->told($this->site, ['showhidden' => true]), 'Control: and asking');

        $this->become_reader();
        foreach ([[], ['query' => 'one'], ['query' => 'old']] as $args) {
            $names = ($args['query'] ?? '') === 'old' ? [] : ['One'];
            $this->assertSame([$names, count($names), 0, 0], $this->told($this->site, $args + ['showhidden' => true]));
        }
    }

    /**
     * Each hidden structure is judged by the context it lives in: managing the category entered from is not managing
     * every category below it.
     *
     * @return void
     */
    public function test_a_hidden_structure_is_judged_by_its_own_context(): void {
        $parent = $this->category();
        $child = $this->category($parent);
        $this->framework('Hidden above', $parent, ['visible' => 0]);
        $this->framework('Hidden below', $child, ['visible' => 0]);
        $this->framework('Shown below', $child);
        $entry = ['children' => true, 'showhidden' => true];
        $roleid = $this->become_manager($parent);
        $all = ['Hidden above', 'Hidden below', 'Shown below'];
        $this->assertSame([$all, 3, 2, 2], $this->told($parent, $entry), 'Control: manages both');

        assign_capability(self::MANAGE, CAP_PROHIBIT, $roleid, $child->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->assertSame([['Hidden above', 'Shown below'], 2, 1, 1], $this->told($parent, $entry));
        $this->assertSame([true, false], array_column($this->listed($parent, $entry)['items'], 'canmanage'));
    }

    /**
     * The open structure is listed first, hidden or not, since core opens it by its id anyway.
     *
     * @return void
     */
    public function test_the_open_structure_is_listed_hidden_or_not(): void {
        $hidden = $this->framework('Zeta', $this->site, ['visible' => 0]);
        $this->framework('Alpha', $this->site);
        $this->become_reader();
        $this->assertSame([['Alpha'], 1, 0, 0], $this->told($this->site), 'Control: another one is open');

        $this->assertSame([['Zeta', 'Alpha'], 2, 0, 0], $this->told($this->site, ['currentid' => $hidden]));
    }

    /**
     * The open structure's id widens nothing: one of another context is not returned, hidden or not.
     *
     * @return void
     */
    public function test_the_open_structure_of_another_context_is_not_returned(): void {
        $category = $this->category();
        $elsewhere = $this->framework('Elsewhere', $category);
        $here = $this->framework('Here', $this->site);
        $this->assertSame([['Here'], 1, 0, 0], $this->told($this->site, ['currentid' => $here]), 'Control: of this one');

        $this->assertSame([['Here'], 1, 0, 0], $this->told($this->site, ['currentid' => $elsewhere]));
    }

    /**
     * The site lists its own structures and no category's, whatever is asked: only a category's entry lists what is below.
     *
     * @return void
     */
    public function test_the_site_never_lists_a_category(): void {
        $category = $this->category();
        $this->framework('Site', $this->site);
        $this->framework('Category', $category);
        $this->framework('Below', $this->category($category));
        $told = $this->told($category, ['children' => true]);
        $this->assertSame([['Below', 'Category'], 2, 0, 0], $told, 'Control: a category lists what is below it');
        $this->assertSame([['Category'], 1, 0, 0], $this->told($category), 'Control: and not unless asked');

        $this->assertSame([['Site'], 1, 0, 0], $this->told($this->site, ['children' => true]));
    }

    /**
     * What an unlisted subcategory holds is told neither by name nor by number to somebody unrelated to it, on the entry
     * of the listed category above.
     *
     * @return void
     */
    public function test_an_unlisted_subcategory_is_withheld(): void {
        $parent = $this->category();
        $child = $this->category($parent);
        $this->framework('Above', $parent);
        $below = $this->framework('Below', $child);
        $this->framework('Below, hidden', $child, ['visible' => 0]);
        $this->unlist($child);
        $entry = ['children' => true, 'showhidden' => true];
        $all = ['Above', 'Below', 'Below, hidden'];
        $this->assertSame([$all, 3, 1, 1], $this->told($parent, $entry), 'Control: the administrator');

        // One who manages everything and is related to nothing: the category's rule alone can withhold it.
        $user = $this->getDataGenerator()->create_user();
        assign_capability(self::MANAGE, CAP_ALLOW, $this->user_role(), $this->site->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        $this->assertTrue(has_capability(self::MANAGE, $child));
        $this->assertSame([['Above'], 1, 0, 0], $this->told($parent, $entry));
        $this->assertSame([['Above'], 1, 0, 0], $this->told($parent, $entry + ['currentid' => $below]));
    }

    /**
     * The role of every user who logs in, which relates nobody to a category.
     *
     * @return int
     */
    private function user_role(): int {
        global $CFG;
        return (int) $CFG->defaultuserroleid;
    }

    /**
     * A text is looked for in the name and in the ID number, its wildcards being letters; what is found comes by name
     * alone, the open one in its place.
     *
     * @return void
     */
    public function test_a_text_is_looked_for_in_the_name_and_in_the_id_number(): void {
        $this->framework('Delta', $this->site, ['idnumber' => 'D-100%']);
        $this->framework('Beta', $this->site, ['idnumber' => 'B_1']);
        $gamma = $this->framework('Gamma', $this->site, ['idnumber' => 'GX1']);
        $names = fn(string $query): array => $this->told($this->site, ['query' => $query, 'currentid' => $gamma])[0];

        $this->assertSame(['Gamma', 'Beta', 'Delta'], $names(''), 'Control: nothing looked for, the open one first');
        $this->assertSame(['Beta', 'Delta', 'Gamma'], $names('A'));
        $this->assertSame(['Delta'], $names('d-1'));
        $this->assertSame(['Delta'], $names('%'));
        $this->assertSame(['Beta'], $names('_'));
        $this->assertSame([], $names('nothing'));
    }

    /**
     * A search says how many of the hidden ones it would find, listed or not; the other number is of all that are hidden.
     *
     * @return void
     */
    public function test_a_search_says_how_many_hidden_ones_match(): void {
        $this->framework('Course of 2021', $this->site, ['visible' => 0]);
        $this->framework('Course of 2022', $this->site, ['visible' => 0]);
        $this->framework('Course of 2024', $this->site);
        $this->framework('Workshop', $this->site, ['visible' => 0]);

        $this->assertSame([['Course of 2024'], 1, 3, 3], $this->told($this->site));
        $this->assertSame([['Course of 2024'], 1, 3, 2], $this->told($this->site, ['query' => 'course']));
        $this->assertSame([[], 0, 3, 1], $this->told($this->site, ['query' => '2021']));
        $this->assertSame([['Course of 2021'], 1, 3, 1], $this->told($this->site, ['query' => '2021', 'showhidden' => true]));
        $this->assertSame([[], 0, 3, 0], $this->told($this->site, ['query' => 'nothing']));
    }

    /**
     * A text longer than what a name holds is cut to it, and not looked for whole.
     *
     * @return void
     */
    public function test_a_text_longer_than_a_name_is_cut(): void {
        $name = str_repeat('n', 100);
        $this->framework($name, $this->site);
        $this->assertSame([$name], $this->told($this->site, ['query' => $name])[0], 'Control: the whole name');
        $this->assertSame([$name], $this->told($this->site, ['query' => $name . 'tail'])[0]);
        $this->assertSame([], $this->told($this->site, ['query' => 'x' . $name])[0]);
    }

    /**
     * Structures of one name are paged each once, in one order; a page is never longer than the cap.
     *
     * @return void
     */
    public function test_structures_of_one_name_are_paged_each_once(): void {
        global $DB;
        $ids = [];
        for ($i = 0; $i < 120; $i++) {
            $ids[] = $this->framework('Same', $this->site, ['idnumber' => "S{$i}"]);
        }
        // PostgreSQL moves a row that is written again, so the rows no longer lie in the order of their ids.
        foreach ([0, 30, 60, 90] as $i) {
            $DB->set_field(competency_framework::TABLE, 'description', 'Again', ['id' => $ids[$i]]);
        }

        $found = [];
        for ($from = 0; $from < 150; $from += 50) {
            $page = $this->listed($this->site, ['limitfrom' => $from]);
            $this->assertSame(120, $page['total']);
            $found[] = array_column($page['items'], 'id');
        }
        $this->assertSame([50, 50, 20], array_map('count', $found));
        $this->assertSame($ids, array_merge(...$found));

        $this->assertCount(100, $this->listed($this->site, ['limitnum' => 500])['items']);
        $this->assertCount(7, $this->listed($this->site, ['limitnum' => 7])['items']);
        $this->assertCount(50, $this->listed($this->site, ['limitnum' => -1, 'limitfrom' => -5])['items']);
    }

    /**
     * Each row says how many competencies its structure holds, those of every level, and none for one that is empty.
     *
     * @return void
     */
    public function test_each_row_counts_its_own_competencies(): void {
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $this->framework('Empty', $this->site);
        foreach (['One' => 0, 'Three' => 2] as $name => $below) {
            $id = $this->framework($name, $this->site);
            $top = $generator->create_competency(['competencyframeworkid' => $id]);
            for ($i = 0; $i < $below; $i++) {
                $generator->create_competency(['competencyframeworkid' => $id, 'parentid' => $top->get('id')]);
            }
        }
        $items = $this->listed($this->site)['items'];
        $this->assertSame(['Empty' => 0, 'One' => 1, 'Three' => 3], array_column($items, 'competencycount', 'shortname'));
    }

    /**
     * The statements do not grow with the structures listed.
     *
     * @return void
     */
    public function test_the_reads_do_not_grow_with_the_list(): void {
        global $DB;
        $reads = function (int $expected) use ($DB): int {
            $before = $DB->perf_get_reads();
            $this->assertCount($expected, $this->listed($this->site)['items']);
            return $DB->perf_get_reads() - $before;
        };
        for ($i = 0; $i < 5; $i++) {
            $this->framework("Few {$i}", $this->site);
        }
        $reads(5);
        $few = $reads(5);
        for ($i = 0; $i < 45; $i++) {
            $this->framework("Many {$i}", $this->site);
        }
        $this->assertSame($few, $reads(50));
    }
}
