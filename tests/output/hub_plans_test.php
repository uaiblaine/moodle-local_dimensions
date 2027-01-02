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

namespace local_dimensions\output;

use local_dimensions\constants;
use local_dimensions\fixtures\plan_template_places;
use local_dimensions\helper;
use local_dimensions\output\dynamictabs\plans;
use PHPUnit\Framework\Attributes\CoversClass;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * What the Learning plans tab hands its workspace: where it is, the list's first page and the open template as the services answer
 * them, the words, the frame, and the choices that are kept.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(hub_plans::class)]
#[CoversClass(plans::class)]
#[CoversClass(hub_map::class)]
final class hub_plans_test extends \advanced_testcase {
    use plan_template_places;

    /** @var string Reading templates. */
    private const string VIEW = 'competency:templateview';

    /** @var string Managing them. */
    private const string MANAGE = 'competency:templatemanage';

    /**
     * The tab as it is exported for a pane.
     *
     * @param array $pane The pane's data.
     * @return array The export, with the props decoded under `props`.
     */
    private function tab(array $pane = []): array {
        global $PAGE;
        $PAGE = new \moodle_page();
        $tab = new plans($pane);
        $this->assertTrue($tab->is_available(), 'Precondition');
        $told = $tab->export_for_template($PAGE->get_renderer('core'));
        return $told + ['props' => json_decode($told['plansprops'], true, 512, JSON_THROW_ON_ERROR)];
    }

    /**
     * A pane over one category.
     *
     * @param \context_coursecat $context The category's context.
     * @param array $more What else it carries.
     * @return array
     */
    private function pane(\context_coursecat $context, array $more = []): array {
        return $more + ['contexttype' => 'coursecat', 'categoryid' => (int) $context->instanceid, 'wholesite' => 0];
    }

    /**
     * The names of the list's first page.
     *
     * @param array $told What {@see tab()} gives.
     * @return string[]
     */
    private function names(array $told): array {
        return array_column($told['props']['start']['page']['items'], 'shortname');
    }

    /**
     * A list of a TypeScript file, as it is written there.
     *
     * @param string $name The constant's name.
     * @return string The array literal's body.
     */
    private function ts_array(string $name): string {
        $source = (string) file_get_contents(__DIR__ . '/../../js/esm/src/plans/strings.ts');
        $this->assertSame(1, preg_match('/export const ' . $name . '(?::[^=]+)? = \[(.*?)\n\];/s', $source, $found), $name);
        return $found[1];
    }

    /**
     * The workspace reads exactly the strings the tab hands over, and every one of them exists in both languages: a key on one
     * side only is a string fetched by a request, or one handed over for nothing.
     *
     * @return void
     */
    public function test_the_workspace_reads_the_strings_the_tab_hands_over(): void {
        preg_match_all("/'([a-z0-9_]+)'/", $this->ts_array('KEYS'), $keys);
        $this->assertSame(hub_plans::STRINGS, $keys[1]);
        $this->assertSame(array_unique($keys[1]), $keys[1]);

        preg_match_all("/\['([a-z_]+)', '([a-z0-9_]+)'\]/", $this->ts_array('OTHER'), $pairs, PREG_SET_ORDER);
        $other = [];
        foreach ($pairs as [, $component, $key]) {
            $other[$component][] = $key;
            $this->assertTrue(get_string_manager()->string_exists($key, $component), "{$component}:{$key}");
        }
        $this->assertSame(hub_plans::OTHER_STRINGS, $other);

        foreach (['en', 'pt_br'] as $lang) {
            $string = [];
            include(__DIR__ . "/../../lang/{$lang}/local_dimensions.php");
            $this->assertSame([], array_values(array_diff(hub_plans::STRINGS, array_keys($string))), $lang);
            // And each of the tab's own is handed over.
            $own = array_filter(array_keys($string), static fn(string $key): bool => str_starts_with($key, 'hubplans_'));
            $this->assertSame([], array_values(array_diff($own, hub_plans::STRINGS)), $lang);
        }
    }

    /**
     * A page that says nothing opens on the whole site; the one that says that it does not, on the context both tabs share, alone;
     * and the one entered from a category, on it and what is below it, whatever it says.
     *
     * @return void
     */
    public function test_the_page_opens_on_the_whole_site(): void {
        $arts = $this->category('Arts');
        $dance = $this->category('Dance', $arts);
        $this->template('In the site', $this->site);
        $this->template('In arts', $arts);
        $this->template('In dance', $dance);
        $all = ['In the site', 'In arts', 'In dance'];

        foreach ([[], ['wholesite' => '1'], $this->pane($arts, ['wholesite' => 1])] as $pane) {
            $told = $this->tab($pane);
            $this->assertSame([$all, ['kind' => 'whole'], 1], [
                $this->names($told), $told['props']['start']['asked']['scope'], $told['wholesite'],
            ]);
        }
        // The context both tabs share is told all the same: it is one press away.
        $this->assertSame([(int) $arts->instanceid, 'Arts'], [
            $told['props']['context']['id'], $told['props']['context']['name'],
        ]);

        // As the page's script sends it back.
        $one = $this->tab($this->pane($arts, ['wholesite' => '0', 'locked' => '0']));
        $this->assertSame([['In arts'], 'context', (int) $arts->id, 0], [
            $this->names($one), $one['props']['start']['asked']['scope']['kind'],
            $one['props']['start']['asked']['scope']['contextid'], $one['wholesite'],
        ]);
        $this->assertSame($one['props']['context'], $one['props']['start']['asked']['scope']['context']);

        $locked = $this->tab($this->pane($arts, ['wholesite' => 1, 'locked' => 1]));
        $this->assertSame([['In arts', 'In dance'], 'locked', (int) $arts->id, 0], [
            $this->names($locked), $locked['props']['start']['asked']['scope']['kind'],
            $locked['props']['start']['asked']['scope']['contextid'], $locked['wholesite'],
        ]);

        // A category that is still to be chosen, or is none, is the whole site too.
        foreach ([0, 987654] as $categoryid) {
            $none = $this->tab(['contexttype' => 'coursecat', 'categoryid' => $categoryid, 'wholesite' => 0]);
            $this->assertSame([$all, 'whole', 1], [
                $this->names($none), $none['props']['start']['asked']['scope']['kind'], $none['wholesite'],
            ]);
        }
    }

    /**
     * The entry of a category stays in it: where that category cannot be read the tab is not there, and it falls back neither on
     * the system's templates nor on the template asked for.
     *
     * @return void
     */
    public function test_the_entry_of_a_category_that_cannot_be_read_lists_nothing(): void {
        global $PAGE;
        $arts = $this->category('Arts');
        $id = $this->template('In the site', $this->site);
        $this->template('In arts', $arts);
        $pane = ['contexttype' => 'coursecat', 'locked' => 1, 'wholesite' => 0, 'templateid' => $id];

        $told = $this->tab(['categoryid' => (int) $arts->instanceid] + $pane);
        $this->assertSame(['In arts'], $this->names($told), 'Control: the category is there');

        foreach ([0, 987654] as $categoryid) {
            $PAGE = new \moodle_page();
            $tab = new plans(['categoryid' => $categoryid] + $pane);
            $this->assertFalse($tab->is_available());
            $told = $tab->export_for_template($PAGE->get_renderer('core'));
            $props = json_decode($told['plansprops'], true, 512, JSON_THROW_ON_ERROR);
            $page = $props['start']['page'];
            $this->assertSame([[], 0, false, null, 0], [
                $page['items'], $page['total'], $page['cancreate'], $props['start']['detail'], $told['templateid'],
            ]);
            $this->assertStringNotContainsString('In the site', $told['plansprops']);
        }
    }

    /**
     * Over the whole site each is told of what their own rights reach, and whoever reads no template anywhere has no tab.
     *
     * @return void
     */
    public function test_the_whole_site_is_what_the_viewer_reads_of_it(): void {
        $arts = $this->category('Arts');
        $law = $this->category('Law');
        $this->template('In the site', $this->site);
        $this->template('In arts', $arts);
        $this->template('Hidden in arts', $arts, ['visible' => 0]);
        $inlaw = $this->template('In law', $law);
        $this->assertSame(['In the site', 'In arts', 'In law'], $this->names($this->tab()), 'Control: the administrator');

        $this->become([[self::VIEW, $arts]]);
        // By the address of another's too.
        $told = $this->tab(['templateid' => $inlaw]);
        $this->assertSame(['In arts'], $this->names($told));
        $this->assertSame('In arts', $told['props']['start']['detail']['template']['shortname']);
        $this->assertSame(['Arts'], array_column($told['props']['start']['page']['groups'], 'name'));
        $this->assertSame([0, false, false], [
            $told['props']['start']['page']['hidden'], $told['props']['start']['page']['cancreate'],
            $told['props']['context']['cansystem'],
        ]);
        $this->assertStringNotContainsString('law', strtolower($told['plansprops']));

        $this->become([]);
        $this->assertFalse((new plans([]))->is_available());
        $this->assertFalse((new plans($this->pane($arts)))->is_available());
    }

    /**
     * A category with no template yet is a place for whoever manages it: the tab is there, empty, and the first one can be made.
     *
     * @return void
     */
    public function test_an_empty_category_is_a_place(): void {
        $arts = $this->category('Arts');
        $this->become([[self::MANAGE, $arts]]);
        foreach ([[], $this->pane($arts), $this->pane($arts, ['locked' => 1])] as $pane) {
            $told = $this->tab($pane);
            $this->assertSame([[], null, true], [
                $told['props']['start']['page']['items'], $told['props']['start']['detail'],
                $told['props']['start']['page']['cancreate'],
            ]);
            $this->assertSame([0, true, 'none'], [$told['templateid'], $told['frame']['none'], $told['frame']['layout']]);
        }
        // Control: who only reads there makes none.
        $this->become([[self::VIEW, $arts]]);
        $this->assertFalse($this->tab()['props']['start']['page']['cancreate']);
    }

    /**
     * What comes with the page is what the services answer for the same place, so that the workspace draws the two alike.
     *
     * @return void
     */
    public function test_the_first_page_and_the_open_template_are_the_services_answers(): void {
        $arts = $this->category('Arts');
        $first = $this->template('Alpha', $arts, ['idnumber' => 'A-1', 'bgcolor' => '#336699']);
        $second = $this->template('Beta', $arts, ['visible' => 0]);
        $this->template('Gamma', $this->site, ['duedate' => time() + WEEKSECS]);
        $this->competency('Reading', [$first, $second]);

        $places = [
            [[], 0, false],
            [$this->pane($arts), (int) $arts->id, false],
            [$this->pane($arts, ['locked' => 1]), (int) $arts->id, true],
        ];
        foreach ($places as [$pane, $contextid, $children]) {
            $props = $this->tab($pane + ['templateid' => $second])['props'];
            // The open one is listed though it is hidden and nobody asked for those.
            $asked = ['contextid' => $contextid, 'children' => $children, 'currentid' => $second];
            $this->assertEquals($this->answer('list_templates', $asked), $props['start']['page']);
            $this->assertContains('Beta', array_column($props['start']['page']['items'], 'shortname'));
            $this->assertEquals(
                $this->answer('get_template', ['templateid' => $second, 'contextid' => $contextid]),
                ['found' => true] + $props['start']['detail']
            );
        }
        $this->assertSame(
            [100, ['scope' => $props['start']['asked']['scope'], 'has' => [], 'withhidden' => false, 'sort' => 'name']],
            [$props['pagesize'], $props['start']['asked']]
        );

        // And as the viewer last chose: with the hidden ones, by due date.
        $chosen = ['plansshowdisabled' => true, 'plans' => ['sort' => 'due']];
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode($chosen));
        $props = $this->tab()['props'];
        $this->assertSame(['Gamma', 'Alpha', 'Beta'], array_column($props['start']['page']['items'], 'shortname'));
        $this->assertSame([true, 'due'], [$props['start']['asked']['withhidden'], $props['start']['asked']['sort']]);
    }

    /**
     * Only a template that the address names is told to be missing, in one way whichever way it is: gone, in a category the viewer
     * may not read, or out of the place. The one that was open last may have been deleted since, and nobody asked for it now.
     *
     * @return void
     */
    public function test_only_the_address_is_told_to_lead_nowhere(): void {
        $arts = $this->category('Arts');
        $law = $this->category('Law');
        $mine = $this->template('Mine', $arts);
        $other = $this->template('Other', $arts);
        $theirs = $this->template('Theirs', $law);
        $this->become([[self::VIEW, $arts]]);

        $told = function (int $asked, int $linked): array {
            $tab = $this->tab(['templateid' => $asked, 'linkedtemplateid' => $linked]);
            $this->assertSame($tab['linkgone'], $tab['props']['linkgone']);
            return [$tab['templateid'], $tab['linkgone']];
        };
        $this->assertSame([$other, false], $told($other, $other), 'Control: it leads somewhere');
        foreach ([$theirs, 987654] as $gone) {
            $this->assertSame([$mine, true], $told($gone, $gone));
            $this->assertSame([$mine, false], $told($gone, 0), 'The one saved');
        }
        // Another was chosen since, and then the tab was drawn again.
        $this->assertSame([$other, false], $told($other, $theirs));
        $this->assertSame([$mine, false], $told(0, $theirs));

        // Out of the place.
        $this->setAdminUser();
        $there = $this->tab($this->pane($arts, ['templateid' => $theirs, 'linkedtemplateid' => $theirs]));
        $this->assertSame([$mine, true], [$there['templateid'], $there['linkgone']]);
    }

    /**
     * The system is named by its context to whoever may go to it alone, and said to be managed to whoever manages its templates;
     * what the viewer is told of where a competency is used is what the usage service tells them.
     *
     * @return void
     */
    public function test_the_page_says_what_the_viewer_may_do_in_the_system(): void {
        $arts = $this->category('Arts');
        $this->template('In arts', $arts);
        $told = fn(array $pane = []): array => array_intersect_key(
            $this->tab($pane)['props'],
            array_flip(['sitecontextid', 'managessite', 'usageaccess'])
        );
        $all = ['courses' => 'all', 'activities' => 'all', 'templates' => 'all'];
        $admin = ['sitecontextid' => (int) $this->site->id, 'managessite' => true, 'usageaccess' => $all];
        $this->assertSame($admin, $told());
        // Wherever the list is of.
        $this->assertSame($admin, $told($this->pane($arts)));

        $some = ['courses' => 'none', 'activities' => 'none', 'templates' => 'some'];
        $this->become([[self::VIEW, $this->site]]);
        $reader = ['sitecontextid' => (int) $this->site->id, 'managessite' => false, 'usageaccess' => $some];
        $this->assertSame($reader, $told());

        $this->become([[self::VIEW, $arts], [self::MANAGE, $arts]]);
        $this->assertSame(['sitecontextid' => 0, 'managessite' => false, 'usageaccess' => $some], $told());
    }

    /**
     * The window of a competency's links is given what completing a course, and an activity, may do, as the other tab gives it.
     *
     * @return void
     */
    public function test_the_window_of_the_links_has_its_outcomes(): void {
        $this->template('One', $this->category('Arts'));
        $props = $this->tab()['props'];
        $outcomes = [
            'courseoutcomes' => helper::course_outcome_options(),
            'moduleoutcomes' => helper::module_outcome_options(),
        ];
        foreach ($outcomes as $key => $own) {
            $this->assertNotEmpty($own, $key);
            $this->assertSame(json_decode(json_encode($own), true), $props[$key], $key);
        }
    }

    /**
     * The way out is core's own page of the templates: of the place, and for the whole site of the system where the viewer may open
     * it, else of the template that is shown.
     *
     * @return void
     */
    public function test_the_way_out_is_cores_page_of_the_templates(): void {
        $arts = $this->category('Arts');
        $this->template('In arts', $arts);
        $way = static fn(array $told): array => [
            $told['props']['wayout']['url'], $told['props']['wayout']['label'], $told['props']['wayout']['waiting'],
        ];
        $page = static fn(\context $context): array => [
            (new \moodle_url('/admin/tool/lp/learningplans.php', ['pagecontextid' => $context->id]))->out(false),
            get_string('hubplans_corepage', 'local_dimensions'),
            get_string('hubplans_loading', 'local_dimensions'),
        ];
        $this->assertSame($page($this->site), $way($this->tab()));
        $this->assertSame($page($arts), $way($this->tab($this->pane($arts))));
        $this->assertSame(array_keys(hub_map::way_out($arts)), array_keys(hub_plans::way_out($arts)));
        $this->become([[self::VIEW, $arts]]);
        $this->assertSame($page($arts), $way($this->tab()));
    }

    /**
     * With nothing open, whoever reads no template at the system is sent to core's page of a context they do read: one the list
     * has, else the one both tabs share.
     *
     * @return void
     */
    public function test_the_way_out_with_nothing_open_is_of_what_the_viewer_reads(): void {
        $arts = $this->category('Arts');
        $law = $this->category('Law');
        $empty = $this->category('Empty');
        $this->template('Hidden', $law, ['visible' => 0]);
        $url = static fn(\context $context): string =>
            (new \moodle_url('/admin/tool/lp/learningplans.php', ['pagecontextid' => $context->id]))->out(false);

        // A reader of hidden templates alone opens none of them.
        $this->become([[self::VIEW, $law]]);
        $told = $this->tab();
        $this->assertSame([0, $url($law)], [$told['templateid'], $told['wayout']['url']]);

        // Where the list has no context, the one both tabs share.
        $this->become([[self::MANAGE, $empty]]);
        $told = $this->tab($this->pane($empty, ['wholesite' => 1]));
        $this->assertSame([1, $url($empty)], [$told['wholesite'], $told['wayout']['url']]);

        // Control: whoever reads the system goes there.
        $this->become([[self::VIEW, $this->site], [self::VIEW, $law]]);
        $this->assertSame($url($this->site), $this->tab($this->pane($empty, ['wholesite' => 1]))['wayout']['url']);
    }

    /**
     * The frame has the list, the open template and the panel, or its rail for whoever hid it, at the widths they were left at;
     * and its words are those of where the tab is.
     *
     * @return void
     */
    public function test_the_frame_is_of_what_comes(): void {
        $arts = $this->category('Arts & crafts');
        $this->template('In arts', $arts);
        $drawn = static fn(array $frame): string => implode(' ', array_keys(array_filter(
            array_intersect_key($frame, array_flip(['outline', 'map', 'work', 'panel', 'rail', 'none']))
        )));

        $whole = $this->tab();
        $this->assertSame('outline work panel', $drawn($whole['frame']));
        $this->assertSame(['Whole site', 'fa-layer-group', 'plans', '', ''], [
            $whole['frame']['context'], $whole['frame']['contexticon'], $whole['frame']['layout'],
            $whole['frame']['structure'], $whole['frame']['view'],
        ]);
        $this->assertSame($whole['props']['frame'], $whole['frame']);
        $keys = array_keys(hub_map::frame(null, $whole['props']['context'], 'both', []));
        $this->assertEqualsCanonicalizing($keys, array_keys($whole['frame']));

        $chosen = ['plans' => ['outlinewidth' => 300, 'panelwidth' => 500, 'panelhidden' => true]];
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode($chosen));
        $one = $this->tab($this->pane($arts));
        $this->assertSame('outline work rail', $drawn($one['frame']));
        $this->assertSame(['Arts & crafts', 'fa-folder', 300, 500], [
            $one['frame']['context'], $one['frame']['contexticon'], $one['frame']['outlinewidth'], $one['frame']['panelwidth'],
        ]);
        $this->assertSame(['outline' => 300, 'panel' => 500, 'panelhidden' => true], $one['props']['panes']);
        $this->assertSame(['outline' => 0, 'panel' => 0, 'panelhidden' => null], $whole['props']['panes']);
    }

    /**
     * The props are inert in the page, whatever somebody wrote, and whole once they are read.
     *
     * @return void
     */
    public function test_the_props_are_inert_in_the_page(): void {
        global $PAGE;
        $number = "</textarea></script><img src=x onerror=alert(1)> '\" & {{#js}}";
        // A value that is told as it was written.
        $this->competency('Reading', [$this->template('Plain', $this->site)], 0, ['idnumber' => $number]);
        $told = $this->tab();
        $html = $PAGE->get_renderer('core')->render_from_template('local_dimensions/central/plans', $told);
        $this->assertStringNotContainsString('<img', $html);
        $this->assertSame(1, substr_count(strtolower($html), '@moodle/lms/local_dimensions/bundle'));
        // What the mount reads is the attribute.
        $this->assertSame(1, preg_match("/data-react-props='([^']*)'/", $html, $attribute));
        $mounted = json_decode(html_entity_decode($attribute[1], ENT_QUOTES | ENT_HTML5), true, 512, JSON_THROW_ON_ERROR);
        $this->assertEquals($told['props'], $mounted);
        $this->assertSame('plans', $told['props']['app']);
        $this->assertSame([$number], array_column($told['props']['start']['detail']['competencies'], 'idnumber'));
    }

    /**
     * Two names that look like the tags of a helper core withholds take nothing out of what lies between them.
     *
     * @return void
     */
    public function test_names_like_a_helpers_tags_lose_nothing(): void {
        global $PAGE;
        $names = ['Aa #js one', 'Bb between', 'Cc /js two'];
        foreach ($names as $name) {
            $this->template($name, $this->site);
        }
        $html = $PAGE->get_renderer('core')->render_from_template('local_dimensions/central/plans', $this->tab());
        $this->assertSame(1, preg_match("/data-react-props='([^']*)'/", $html, $attribute));
        $props = json_decode(html_entity_decode($attribute[1], ENT_QUOTES | ENT_HTML5), true, 512, JSON_THROW_ON_ERROR);
        $this->assertSame($names, array_column($props['start']['page']['items'], 'shortname'));
    }

    /**
     * A write of the display keeps the tab's choices it does not make, and stores nothing that nobody chose. A panel that was shown
     * is a choice: a narrow workspace starts without one that nobody asked for.
     *
     * @return void
     */
    public function test_a_display_write_keeps_the_choices_it_does_not_make(): void {
        $name = constants::PREF_CENTRAL_DISPLAY;
        $write = static fn(array $display): array =>
            json_decode(\core_user::clean_preference(json_encode($display), $name), true);

        $this->assertSame(['modalexpanded' => true], $write(['modalexpanded' => true]));
        $this->assertSame(['modalexpanded' => true], $write(['modalexpanded' => true, 'plans' => []]));

        $stored = ['sort' => 'due', 'outlinewidth' => 300, 'panelwidth' => 500, 'panelhidden' => false];
        set_user_preference($name, json_encode(['plans' => $stored]));
        foreach ([[], ['plans' => []], ['plans' => 'none'], ['plans' => null]] as $other) {
            $this->assertEquals($stored, $write($other + ['modalexpanded' => true])['plans'], json_encode($other));
        }
        // The control: each is taken when it is chosen, and the others stay.
        foreach (['sort' => 'name', 'outlinewidth' => 0, 'panelwidth' => 640, 'panelhidden' => true] as $member => $value) {
            $this->assertEquals([$member => $value] + $stored, $write(['plans' => [$member => $value]])['plans'], $member);
        }
        // What is none of them is no choice, and is not stored.
        $invalid = [
            'sort' => ['date', '', 'Name', null, 1, ['name']],
            'outlinewidth' => [199, 561, '300', null],
            'panelwidth' => [279, 641, [400]],
            'panelhidden' => ['true', 1, null],
            'query' => ['safety'],
        ];
        foreach ($invalid as $member => $values) {
            foreach ($values as $value) {
                $kept = $write(['plans' => [$member => $value]])['plans'];
                $this->assertEquals($stored, $kept, "{$member}: " . json_encode($value));
            }
        }
        // And as it is read.
        $nobody = ['sort' => '', 'outlinewidth' => 0, 'panelwidth' => 0, 'panelhidden' => null];
        $this->assertEquals($stored, helper::get_central_prefs()['display']['plans']);
        foreach ([null, 3, ['sort' => 'date', 'panelhidden' => 'no', 'outlinewidth' => 5000]] as $section) {
            set_user_preference($name, json_encode(['plans' => $section]));
            $this->assertEquals($nobody, helper::get_central_prefs()['display']['plans'], json_encode($section));
        }
    }

    /**
     * Open the hub's page.
     *
     * @param array $query Its address.
     * @return array Keys: pane (the data of the tabs' panes) and prefs (what the page's store is given).
     */
    private function page(array $query): array {
        global $CFG, $DB, $OUTPUT, $PAGE, $SITE, $USER;

        $PAGE = new \moodle_page();
        $OUTPUT = new \bootstrap_renderer();
        $_GET = $query;
        $cwd = getcwd();
        chdir(__DIR__ . '/../..');
        ob_start();
        try {
            require(__DIR__ . '/../../central.php');
        } finally {
            $html = ob_get_clean();
            chdir($cwd);
            $_GET = [];
        }
        $this->assertSame(1, preg_match('/<div[^>]*data-tab-content="plans"[^>]*>/', $html, $tag));
        preg_match_all('/data-([a-z]+)="([^"]*)"/', $tag[0], $data);
        $calls = implode("\n", (new \ReflectionProperty($PAGE->requires, 'amdjscode'))->getValue($PAGE->requires));
        $this->assertSame(1, preg_match('/central\/preferences.*?init\((\{.*?\})\);/s', $calls, $state));
        return [
            'pane' => array_combine($data[1], $data[2]),
            'prefs' => json_decode($state[1], true, 512, JSON_THROW_ON_ERROR),
            'covered' => preg_match('/<div class="[^"]*d-none[^"]*"[^>]*data-region="contextbar"/', $html) === 1,
        ];
    }

    /**
     * The page opens on the whole site; an address of the tab that names a context and says nothing of the whole site means that
     * context, as the links of before do; one of the Competencies tab says nothing of it; and what it says outright goes.
     *
     * @return void
     */
    public function test_the_address_says_whether_it_is_the_whole_site(): void {
        $arts = $this->category('Arts');
        $id = $this->template('In arts', $arts);
        $place = ['contexttype' => 'coursecat', 'categoryid' => (int) $arts->instanceid];
        $whole = function (array $query): bool {
            $page = $this->page($query);
            $this->assertSame((string) (int) $page['prefs']['nav']['wholesite'], $page['pane']['wholesite']);
            $this->assertTrue($page['covered'], 'The workspace has a bar of its own');
            return $page['prefs']['nav']['wholesite'];
        };
        $this->assertTrue($whole([]));
        $this->assertTrue($whole(['tab' => 'plans']));
        $this->assertFalse($whole(['tab' => 'plans'] + $place));
        $this->assertTrue($whole(['tab' => 'plans', 'wholesite' => 1] + $place));
        $this->assertTrue($whole($place));
        $this->assertTrue($whole(['tab' => 'structure'] + $place));
        $this->assertFalse($whole(['tab' => 'plans', 'wholesite' => 0]));

        // The place somebody saved is another than the whole site.
        set_user_preference(constants::PREF_CENTRAL_NAV, json_encode(['tab' => 'plans', 'wholesite' => false] + $place));
        $this->assertFalse($whole([]));
        $this->assertTrue($whole(['tab' => 'plans', 'wholesite' => 1]));

        // The template of the address is told apart from the saved one.
        set_user_preference(constants::PREF_CENTRAL_NAV, json_encode(['templateid' => $id]));
        $pane = $this->page([])['pane'];
        $this->assertSame([(string) $id, '0'], [$pane['templateid'], $pane['linkedtemplateid']]);
        $pane = $this->page(['templateid' => 987654])['pane'];
        $this->assertSame(['987654', '987654'], [$pane['templateid'], $pane['linkedtemplateid']]);
    }

    /**
     * The category entry is never the whole site, whatever its address says, and hands its script what was saved before it, which
     * every write of the visit keeps.
     *
     * @return void
     */
    public function test_the_category_entry_is_never_the_whole_site(): void {
        $arts = $this->category('Arts');
        $this->template('In arts', $arts);
        foreach ([true, false] as $saved) {
            set_user_preference(constants::PREF_CENTRAL_NAV, json_encode(['wholesite' => $saved]));
            $page = $this->page(['pagecontextid' => $arts->id, 'tab' => 'plans', 'wholesite' => 1]);
            $this->assertSame(['0', '1', false], [
                $page['pane']['wholesite'], $page['pane']['locked'], $page['prefs']['nav']['wholesite'],
            ]);
            $this->assertSame(
                ['contexttype' => 'system', 'categoryid' => 0, 'wholesite' => $saved],
                $page['prefs']['storedcontext']
            );
        }
    }
}
