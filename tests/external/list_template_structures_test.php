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
 * Tests for what the window that adds competencies to a learning plan template reads.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use local_dimensions\constants;
use local_dimensions\customfield\competency_handler;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\helper;
use local_dimensions\local\template_structures;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * The list of the structures a template is offered competencies from and the search over them: whom they refuse, what they leave
 * out and what they tell; and what both they and the browsing of one structure show beside a competency.
 *
 * Every refusal stands beside the same call answered.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(list_template_structures::class)]
#[CoversClass(search_competencies::class)]
#[CoversClass(browse_competencies::class)]
#[CoversClass(template_structures::class)]
final class list_template_structures_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Managing templates. */
    private const string MANAGE = 'competency:templatemanage';

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /**
     * A structure with one competency, "Skill of <name>".
     *
     * @param string $name Its name.
     * @param \context $context Where it lives.
     * @param int $visible Whether it is visible.
     * @return int Its id.
     */
    private function structure(string $name, \context $context, int $visible = 1): int {
        $record = ['shortname' => $name, 'contextid' => $context->id, 'visible' => $visible];
        $id = (int) $this->competencies()->create_framework($record)->get('id');
        $this->competency("Skill of {$name}", [], $id);
        return $id;
    }

    /**
     * The calls of the two services that answer for a template.
     *
     * @param int $templateid The template.
     * @param string $query What is searched for.
     * @return array Service => arguments.
     */
    private static function calls(int $templateid, string $query = 'Skill'): array {
        return [
            'list_template_structures' => ['templateid' => $templateid],
            'search_competencies' => ['query' => $query, 'templateid' => $templateid],
        ];
    }

    /**
     * The names of the structures a template is offered, once the search was found to have the competencies of those and of no
     * others.
     *
     * @param int $templateid The template.
     * @return string[]
     */
    private function offered(int $templateid): array {
        $calls = self::calls($templateid);
        $items = $this->answer('list_template_structures', $calls['list_template_structures'])['items'];
        $found = $this->answer('search_competencies', $calls['search_competencies']);
        $names = array_column($items, 'name');
        $this->assertSame(array_map(static fn(string $name): string => "Skill of {$name}", $names), array_column(
            $found['items'],
            'shortname'
        ));
        $this->assertSame(array_column($items, 'id'), array_column($found['items'], 'frameworkid'));
        $this->assertSame(count($names), $found['total']);
        return $names;
    }

    /**
     * A guest is refused as a guest by both, before anything is looked for, though the guests' role was given the right; a user
     * with that right is answered.
     *
     * @return void
     */
    public function test_a_guest_is_refused(): void {
        global $CFG;
        $templateid = $this->template('Painter', $this->site);
        $this->structure('Site', $this->site);
        foreach ([$CFG->guestroleid, $CFG->defaultuserroleid] as $roleid) {
            foreach ([self::MANAGE, 'competency:competencyview'] as $right) {
                assign_capability("moodle/{$right}", CAP_ALLOW, (int) $roleid, $this->site->id, true);
            }
        }
        $this->setGuestUser();
        foreach ([$templateid, $templateid + 1000] as $id) {
            foreach (self::calls($id) as $service => $args) {
                $this->assertSame('noguest', $this->refusal($service, $args), $service);
            }
        }
        $this->become([]);
        $this->assertSame(['Site'], $this->offered($templateid), 'Control');
    }

    /**
     * Who only reads the template is refused with core's own word by both, whatever the text, and its manager is answered.
     *
     * @return void
     */
    public function test_who_only_reads_it_is_refused(): void {
        $category = $this->category('Arts');
        $templateid = $this->template('Painter', $category);
        $this->structure('Site', $this->site);
        $this->become([[self::VIEW, $category], [self::MANAGE, $this->category('Other')]]);
        $this->assertTrue($this->answer('get_template', ['templateid' => $templateid])['found'], 'Precondition: it is told');
        foreach (['Skill', 'S'] as $query) {
            foreach (self::calls($templateid, $query) as $service => $args) {
                $this->assertSame('nopermissions', $this->refusal($service, $args), $service);
            }
        }
        $this->become([[self::MANAGE, $category]]);
        $this->assertSame(['Site'], $this->offered($templateid), 'Control');
    }

    /**
     * Who manages the templates of one category gets, for a template of another, for one of a hidden category they read and for a
     * number that is no template, one and the same answer, byte for byte.
     *
     * @return void
     */
    public function test_a_template_that_is_not_theirs_is_gone(): void {
        global $DB;
        $mine = $this->category('Mine');
        $read = $this->category('Read');
        $own = $this->template('Own', $mine);
        $this->structure('Site', $this->site);
        $others = [
            'another category' => $this->template('Other', $this->category('Other')),
            'a hidden category' => $this->template('Hidden', $this->category('Hidden', $read, ['visible' => 0])),
            'the site' => $this->template('Site', $this->site),
            'nowhere' => (int) $DB->get_field('competency_template', 'MAX(id)', []) + 1000,
            'no number of one' => -1,
        ];
        $this->become([[self::MANAGE, $mine], [self::VIEW, $read]]);
        foreach (array_keys(self::calls($own)) as $service) {
            $answers = [];
            foreach ($others as $where => $templateid) {
                // All at one line: core's answer holds the way it came while a site debugs.
                $answers[$where] = json_encode($this->call($service, self::calls($templateid)[$service]));
            }
            $this->assertStringContainsString('"errorcode":"template_gone"', $answers['nowhere'], $service);
            $this->assertSame(array_fill_keys(array_keys($others), $answers['nowhere']), $answers, $service);
        }
        $this->assertSame('template_gone', $this->refusal('list_template_structures', ['templateid' => 0]));
        $this->assertSame(['Site'], $this->offered($own), 'Control');
    }

    /**
     * One of a category withheld by local_unlistedcourses is gone as well, though the viewer manages templates everywhere.
     *
     * @return void
     */
    public function test_a_template_of_a_withheld_category_is_gone(): void {
        $secret = $this->category('Secret');
        $templateid = $this->template('Painter', $secret);
        $open = $this->template('Open', $this->site);
        $this->structure('Site', $this->site);
        $this->unlist($secret);
        $this->become_unrelated(self::MANAGE);
        $this->assertTrue(has_capability('moodle/' . self::MANAGE, $secret), 'Precondition');
        foreach (self::calls($templateid) as $service => $args) {
            $this->assertSame('template_gone', $this->refusal($service, $args), $service);
        }
        $this->assertSame(['Site'], $this->offered($open), 'Control');
    }

    /**
     * The structures offered are those of the template's own context and of those above it, in the order of their names, each with
     * its place and its number: not of a category beside it, nor of one below, though the viewer reads them all. A hidden one is
     * offered once it is shown.
     *
     * @return void
     */
    public function test_a_template_is_offered_what_is_around_and_above_it(): void {
        global $DB;
        $parent = $this->category('Arts & co');
        $mine = $this->category('Mine', $parent);
        $sibling = $this->category('Sibling', $parent);
        $templateid = $this->template('Painter', $mine);
        $siblings = $this->template('Sculptor', $sibling);
        $ids = [];
        foreach (['D' => $this->site, 'C' => $parent, 'A' => $mine, 'S' => $sibling] as $name => $context) {
            $ids[$name] = $this->structure($name, $context);
        }
        $this->structure('Below', $this->category('Below', $mine));
        $hidden = $this->structure('B', $this->site, 0);
        $this->competency('Another', [], $ids['C']);
        $empty = (int) $this->competencies()->create_framework(['shortname' => 'E', 'contextid' => $mine->id])->get('id');

        $this->become([[self::MANAGE, $parent]]);
        $this->assertSame([
            ['id' => $ids['A'], 'name' => 'A', 'place' => 'Mine', 'count' => 1],
            ['id' => $ids['C'], 'name' => 'C', 'place' => 'Arts & co', 'count' => 2],
            ['id' => $ids['D'], 'name' => 'D', 'place' => '', 'count' => 1],
            ['id' => $empty, 'name' => 'E', 'place' => 'Mine', 'count' => 0],
        ], $this->answer('list_template_structures', ['templateid' => $templateid])['items']);
        $DB->delete_records('competency_framework', ['id' => $empty]);
        $this->assertSame(['A', 'C', 'D'], $this->offered($templateid));
        $this->assertSame(['C', 'D', 'S'], $this->offered($siblings), 'Control: the one of the category beside it, there');
        $all = $this->answer('search_competencies', ['query' => 'Skill']);
        $this->assertSame(6, $all['total'], 'Control: for no template every structure is searched, hidden ones too');

        $DB->set_field('competency_framework', 'visible', 1, ['id' => $hidden]);
        $this->assertSame(['A', 'B', 'C', 'D'], $this->offered($templateid), 'Control: shown');
    }

    /**
     * A structure the viewer may not read is not offered, and is to who may.
     *
     * @return void
     */
    public function test_an_unread_structure_is_not_offered(): void {
        $parent = $this->category('Parent');
        $mine = $this->category('Mine', $parent);
        $templateid = $this->template('Painter', $mine);
        $this->structure('Parent', $parent);
        $this->structure('Site', $this->site);
        $user = $this->become([[self::MANAGE, $mine]]);
        $this->assertSame(['Parent', 'Site'], $this->offered($templateid), 'Control');
        $roleid = (int) $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $parent->id);
        role_assign($roleid, (int) $user->id, $parent->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        $this->assertSame(['Site'], $this->offered($templateid));
    }

    /**
     * A category above the template's that local_unlistedcourses withholds takes the template with it: nobody is told of the
     * template and not of a category its structures are offered from.
     *
     * @return void
     */
    public function test_a_withheld_category_above_takes_the_template_with_it(): void {
        $secret = $this->category('Secret');
        $mine = $this->category('Mine', $secret);
        $templateid = $this->template('Painter', $mine);
        $this->structure('Secret', $secret);
        $this->structure('Site', $this->site);
        $this->unlist($secret);
        $this->assertSame(['Secret', 'Site'], $this->offered($templateid), 'Control: the administrator');
        $this->become([[self::MANAGE, $mine], ['category:viewhiddencategories', $mine]]);
        $this->assertTrue(has_capability('moodle/' . self::MANAGE, $mine), 'Precondition');
        foreach (self::calls($templateid) as $service => $args) {
            $this->assertSame('template_gone', $this->refusal($service, $args), $service);
        }
    }

    /**
     * What is found for a template comes by structure, and two pages never have the same one, though all have one name; without a
     * template the rows are as they were, with nothing more in them.
     *
     * @return void
     */
    public function test_what_is_found_comes_by_structure_and_page_by_page(): void {
        $templateid = $this->template('Painter', $this->site);
        $expected = [];
        // The structures have one name too: only the ids keep them apart.
        $structures = array_map(
            fn(string $idnumber): int => (int) $this->competencies()->create_framework([
                'shortname' => 'Same', 'idnumber' => $idnumber,
            ])->get('id'),
            ['S-1', 'S-2']
        );
        for ($i = 0; $i < 6; $i++) {
            $expected[$structures[$i % 2]][] = $this->competency('Equal', [], $structures[$i % 2]);
        }
        $expected = array_merge(...array_values($expected));
        $read = [];
        for ($from = 0; $from < 6; $from += 2) {
            $args = ['query' => 'equal', 'limitfrom' => $from, 'limitnum' => 2, 'templateid' => $templateid];
            $page = $this->answer('search_competencies', $args);
            $this->assertSame(6, $page['total']);
            array_push($read, ...array_column($page['items'], 'id'));
        }
        $this->assertSame($expected, $read);

        $before = $this->answer('search_competencies', ['query' => 'equal']);
        $this->assertEqualsCanonicalizing($expected, array_column($before['items'], 'id'));
        $this->assertSame(['id', 'shortname', 'idnumber', 'frameworktag', 'path'], array_keys($before['items'][0]));
    }

    /**
     * For a template a text is cut at what a name holds, and one of a single character finds nothing.
     *
     * @return void
     */
    public function test_a_text_is_cut_at_what_a_name_holds(): void {
        $templateid = $this->template('Painter', $this->site);
        $name = str_repeat('n', search_competencies::QUERY_LENGTH);
        $this->competency($name);
        $total = fn(array $args): int => $this->answer('search_competencies', $args)['total'];
        $this->assertSame(1, $total(['query' => "{$name}more", 'templateid' => $templateid]));
        $this->assertSame(0, $total(['query' => "{$name}more"]), 'With no template it is as it was');
        $this->assertSame(0, $total(['query' => 'n', 'templateid' => $templateid]));
        $this->assertSame(1, $total(['query' => 'nn', 'templateid' => $templateid]), 'Control');
    }

    /**
     * Names are plain, and go through the filters of the template's context.
     *
     * @return void
     */
    public function test_names_are_formatted_in_the_templates_context(): void {
        $category = $this->category('Arts');
        filter_set_global_state('multilang', TEXTFILTER_OFF);
        filter_set_local_state('multilang', $category->id, TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        $text = '<span lang="en" class="multilang">R&D</span><span lang="xx" class="multilang">X</span>';
        $structure = ['shortname' => $text, 'idnumber' => '', 'contextid' => $this->site->id];
        $frameworkid = (int) $this->competencies()->create_framework($structure)->get('id');
        $this->competency($text, [], $frameworkid);
        foreach (['R&D' => $category, 'R&DX' => $this->site] as $expected => $context) {
            $calls = self::calls($this->template('Painter', $context), 'multilang');
            $listed = $this->answer('list_template_structures', $calls['list_template_structures'])['items'];
            $this->assertSame([$expected], array_column($listed, 'name'));
            $found = $this->answer('search_competencies', $calls['search_competencies'])['items'];
            $this->assertSame([$expected, $expected], [$found[0]['shortname'], $found[0]['frameworktag']]);
        }
    }

    /**
     * The colour and the number of courses are told beside a competency by the search and by the browsing alike. The number is the
     * usage service's for the same viewer, and null for who is told of no course, never 0.
     *
     * @return void
     */
    public function test_a_competency_is_told_with_its_colour_and_its_courses(): void {
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $templateid = $this->template('Painter', $this->site);
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        $ids = [];
        foreach (['Skill one', 'Skill two'] as $name) {
            $ids[] = $this->competency($name, [], $frameworkid);
        }
        competency_handler::create()->instance_form_save((object) [
            'id' => $ids[0], 'customfield_' . constants::CFIELD_CUSTOMBGCOLOR => '#112233',
        ], true);
        $courses = [$this->getDataGenerator()->create_course(), $this->getDataGenerator()->create_course()];
        foreach ($courses as $course) {
            $this->competencies()->create_course_competency(['courseid' => $course->id, 'competencyid' => $ids[0]]);
        }
        $marks = function (string $who) use ($templateid, $frameworkid, $ids): array {
            $found = $this->answer('search_competencies', ['query' => 'Skill', 'templateid' => $templateid])['items'];
            $read = $this->answer('browse_competencies', ['frameworkid' => $frameworkid])['items'];
            $this->assertSame($ids, array_column($found, 'id'));
            foreach (['id', 'bgcolor', 'coursecount'] as $key) {
                $this->assertSame(array_column($found, $key), array_column($read, $key), "{$who}: {$key}");
            }
            $this->assertSame(['#112233', ''], array_column($found, 'bgcolor'), $who);
            $counts = array_column($found, 'coursecount');
            foreach ($ids as $at => $id) {
                $usage = $this->answer('competency_usage', ['competencyid' => $id, 'kind' => 'courses'])['summary']['courses'];
                $this->assertSame($usage['access'] === 'none' ? null : $usage['total'], $counts[$at], $who);
            }
            return $counts;
        };
        $this->assertSame([2, 0], $marks('The administrator'));
        $this->become([
            [self::MANAGE, $this->site], ['competency:coursecompetencymanage', \context_course::instance($courses[0]->id)],
            ['course:view', $this->site],
        ]);
        $this->assertSame([1, 0], $marks('Who manages one of the courses'));
        $this->become([[self::MANAGE, $this->site], ['competency:coursecompetencymanage', $this->category('With no course')]]);
        $this->assertSame([null, null], $marks('Who manages no course, and has the right somewhere'));
        $this->become([[self::MANAGE, $this->site]]);
        $this->assertSame([null, null], $marks('Who has no such right'));
    }

    /**
     * Each service with what it is asked.
     *
     * @return array Data sets of [service].
     */
    public static function counted_service_provider(): array {
        return ['the list' => ['list_template_structures'], 'the search' => ['search_competencies'],
            'the browsing' => ['browse_competencies']];
    }

    /**
     * Ten structures of two categories and twenty competencies take as many statements as two and two.
     *
     * @param string $service The service.
     * @return void
     */
    #[DataProvider('counted_service_provider')]
    public function test_the_number_of_statements_is_constant(string $service): void {
        global $DB;
        $this->getDataGenerator()->create_course();
        $reads = function (int $structures, int $competencies) use ($DB, $service): array {
            $this->setAdminUser();
            $parent = $this->category("Parent of {$structures}");
            $mine = $this->category("Mine of {$structures}", $parent);
            $templateid = $this->template('Painter', $mine);
            $word = "Word{$structures}";
            $ids = [];
            for ($i = 0; $i < $structures; $i++) {
                $context = $i % 2 ? $parent : $mine;
                $ids[] = (int) $this->competencies()->create_framework(['contextid' => $context->id])->get('id');
            }
            for ($i = 0; $i < $competencies; $i++) {
                // The browsing reads one structure, whose first level is as long as the search is.
                $own = $service === 'browse_competencies' ? $ids[0] : $ids[$i % $structures];
                $this->competency("{$word} {$i}", [], $own);
            }
            $args = [
                'list_template_structures' => ['templateid' => $templateid],
                'search_competencies' => ['query' => $word, 'templateid' => $templateid],
                'browse_competencies' => ['frameworkid' => $ids[0]],
            ][$service];
            $this->become([
                [self::MANAGE, $this->site], ['competency:coursecompetencymanage', $this->site],
                ['course:view', $this->site], ['course:viewhiddencourses', $this->site],
            ]);
            $ask = function () use ($DB, $service, $args): array {
                \context_helper::reset_caches();
                \cache::make('core', 'coursecatrecords')->purge();
                \cache::make('local_dimensions', 'competency_metadata')->purge();
                $before = $DB->perf_get_reads();
                $items = $this->answer($service, $args)['items'];
                return [count($items), $DB->perf_get_reads() - $before];
            };
            $ask();
            return $ask();
        };
        [$some, $few] = $reads(2, 2);
        $this->assertSame(2, $some);
        $this->assertSame([$service === 'list_template_structures' ? 10 : 20, $few], $reads(10, 20));
    }
}
