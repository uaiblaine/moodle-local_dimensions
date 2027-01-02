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
 * Tests for the Competencies tab: which of the workspace's views shows, what the workspace receives, and the way out of one
 * that does not start.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use advanced_testcase;
use context_coursecat;
use local_dimensions\constants;
use local_dimensions\external\browse_structure;
use local_dimensions\output\hub_map;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The workspace in one of its three layouts, the URL's view, else the saved one, else Both, over the one structure the
 * tab resolves.
 */
#[CoversClass(structure::class)]
#[CoversClass(hub_map::class)]
final class structure_view_test extends advanced_testcase {
    /**
     * Export the tab as the current user.
     *
     * @param array $data The pane data.
     * @return array The template context, with the workspace's props decoded under 'decoded'.
     */
    private function export(array $data): array {
        global $PAGE;
        $tab = new structure($data + ['contexttype' => 'system', 'categoryid' => 0, 'locked' => 0]);
        $context = $tab->export_for_template($PAGE->get_renderer('core'));
        $context['decoded'] = json_decode($context['mapprops'], true);
        return $context;
    }

    /**
     * Save a view in the current user's display preference.
     *
     * @param mixed $view The stored value.
     * @return void
     */
    private function save_view($view): void {
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['structure' => ['view' => $view]]));
    }

    /**
     * Enable competencies and create one framework with a competency, as the administrator.
     *
     * @return \core_competency\competency_framework
     */
    private function one_framework(): \core_competency\competency_framework {
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['shortname' => 'Mapped']);
        $ccg->create_competency(['competencyframeworkid' => $framework->get('id'), 'shortname' => 'Only']);
        return $framework;
    }

    /**
     * The pane's view beats the saved one, which beats Both; the classic list's of before counts as none, as a mistyped one does.
     *
     * @return void
     */
    public function test_resolve_view_orders_the_url_the_saved_view_and_both(): void {
        $this->assertSame('both', structure::DEFAULT_VIEW);
        $this->assertSame('both', structure::resolve_view('', ''));
        foreach (structure::WORKSPACE_VIEWS as $view) {
            $this->assertSame($view, structure::resolve_view($view, 'map'));
            $this->assertSame($view, structure::resolve_view('', $view));
            foreach (['list', 'canvas', 'MAP', 'classic'] as $none) {
                $this->assertSame($view, structure::resolve_view($none, $view), $none);
                $this->assertSame($view, structure::resolve_view($view, $none), $none);
                $this->assertSame('both', structure::resolve_view($none, $none), $none);
            }
        }
    }

    /**
     * Through the tab: Both with nothing saved, the saved view beats it and the address's beats both; a link or a saved choice
     * that names the classic list opens the workspace, and so does whoever had the classic hub's mode on, or an address that
     * asks for it.
     *
     * @return void
     */
    public function test_by_default_the_tab_opens_the_workspace_in_both(): void {
        $this->resetAfterTest();
        $pane = ['frameworkid' => (int) $this->one_framework()->get('id')];

        $this->assertSame('both', $this->export($pane)['view']);
        $this->assertSame('both', $this->export($pane)['decoded']['layout']);
        $this->assertSame('both', $this->export($pane + ['view' => 'list'])['view']);
        $this->save_view('list');
        $this->assertSame('both', $this->export($pane)['view']);
        $this->save_view('outline');
        $this->assertSame('outline', $this->export($pane + ['view' => 'list'])['view']);
        $this->assertSame('map', $this->export($pane + ['view' => 'map'])['view']);

        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['classic' => true]));
        foreach ([[], ['classic' => 1], ['classic' => '1', 'view' => 'list']] as $asked) {
            $old = $this->export($pane + $asked);
            $this->assertSame('both', $old['view']);
            $this->assertSame($pane['frameworkid'], $old['decoded']['framework']['id']);
        }
    }

    /**
     * The workspace is told that the classic view is gone where the upgrade left the mark, and to nobody else.
     *
     * @return void
     */
    public function test_the_workspace_is_told_that_the_classic_view_is_gone(): void {
        $this->resetAfterTest();
        $this->one_framework();
        $this->assertFalse($this->export([])['decoded']['classicgone']);
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['classicgone' => true]));
        $this->assertTrue($this->export([])['decoded']['classicgone']);
        $this->setUser($this->getDataGenerator()->create_user());
        $this->assertFalse($this->export([])['decoded']['classicgone']);
    }

    /**
     * Outline, Map and Both are one workspace with the view as its first layout.
     *
     * @return void
     */
    public function test_the_three_workspace_views_draw_one_workspace_with_their_layout(): void {
        $this->resetAfterTest();
        $frameworkid = (int) $this->one_framework()->get('id');

        foreach (structure::WORKSPACE_VIEWS as $view) {
            $data = $this->export(['frameworkid' => $frameworkid, 'view' => $view]);
            $this->assertSame($view, $data['view']);
            $this->assertSame($view, $data['decoded']['layout']);
            $this->assertSame($frameworkid, $data['decoded']['framework']['id']);
        }
        // The saved view opens the workspace in it, as the URL's does.
        $this->save_view('both');
        $this->assertSame('both', $this->export(['frameworkid' => $frameworkid])['decoded']['layout']);
        $this->save_view('outline');
        $this->assertSame('outline', $this->export(['frameworkid' => $frameworkid])['decoded']['layout']);
    }

    /**
     * The map's props: the selected framework with its first page of roots, in the web service's node
     * shape, and nothing of the retired page (no list link).
     *
     * @return void
     */
    public function test_the_map_receives_the_framework_and_its_first_page_of_roots(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $ccg->create_framework(['shortname' => 'Alpha']);
        $beta = $ccg->create_framework(['shortname' => 'Beta', 'idnumber' => 'BETA']);
        $betaid = (int) $beta->get('id');
        $roots = [];
        for ($i = 0; $i < 27; $i++) {
            $roots[] = $ccg->create_competency(['competencyframeworkid' => $betaid, 'shortname' => sprintf('Root %02d', $i)]);
        }
        $ccg->create_competency(['competencyframeworkid' => $betaid, 'parentid' => $roots[0]->get('id')]);

        $data = $this->export(['frameworkid' => $betaid, 'view' => 'map']);

        $props = $data['decoded'];
        $this->assertSame(
            ['framework', 'context', 'wayout', 'frame', 'structures', 'rtl', 'linkgone', 'roots', 'pagesize', 'rulesmodules',
                'courseoutcomes', 'moduleoutcomes', 'reveal', 'layout', 'lens', 'arrangement', 'appearance', 'sections',
                'usageaccess', 'panes', 'classicgone'],
            array_keys($props)
        );
        $this->assertSame('none', $props['lens']);
        // Whether a plugin listens for the panel's sections depends on what the site has installed.
        $this->assertIsBool($props['sections']);
        // A manager's bulk dock gets the appearance selects' options, each list in its field's order.
        $this->assertSame(['tag1', 'tag2', 'type'], array_keys($props['appearance']));
        $this->assertSame(
            ['id', 'shortname', 'idnumber', 'description', 'competencycount', 'canmanage', 'visible', 'contextname', 'scale',
                'taxonomies', 'taxonomyfallback'],
            array_keys($props['framework'])
        );
        $this->assertSame($betaid, $props['framework']['id']);
        $this->assertSame('Beta', $props['framework']['shortname']);
        $this->assertSame('BETA', $props['framework']['idnumber']);
        $this->assertSame(28, $props['framework']['competencycount']);
        $this->assertTrue($props['framework']['canmanage']);
        $this->assertSame(
            [
                'contextid' => \context_system::instance()->id,
                'children' => false,
                'cancreate' => true,
                'canscalespage' => true,
                'scalesurl' => (new \moodle_url('/grade/edit/scale/index.php'))->out(false),
            ],
            $props['structures']
        );
        $this->assertSame(27, $props['roots']['total']);
        $this->assertCount(25, $props['roots']['items']);
        $this->assertSame(25, $props['pagesize']);
        $this->assertSame('Root 00', $props['roots']['items'][0]['shortname']);
        $this->assertTrue($props['roots']['items'][0]['haschildren']);
        $this->assertFalse($props['roots']['items'][1]['haschildren']);
        // A first-paint node and a lazily fetched one are the same shape.
        $this->assertSame(
            array_keys(browse_structure::node_structure()->keys),
            array_keys($props['roots']['items'][0])
        );
        $this->assertNotEmpty($props['rulesmodules']);
        $this->assertNotEmpty($props['courseoutcomes']);
        $this->assertNotEmpty($props['moduleoutcomes']);
        $this->assertFalse($props['rtl']);
        $this->assertNull($props['reveal']);
    }

    /**
     * The workspace opens with the pane's lens (the address's), else the viewer's saved one, else none; any value that
     * is not a lens counts as none named, in the pane as in the preference.
     *
     * @return void
     */
    public function test_the_workspace_opens_with_the_pane_lens_then_the_saved_one_then_none(): void {
        $this->resetAfterTest();
        $frameworkid = (int) $this->one_framework()->get('id');
        $lens = fn(array $pane): string =>
            $this->export(['frameworkid' => $frameworkid, 'view' => 'both'] + $pane)['decoded']['lens'];

        $this->assertSame('none', $lens([]));
        foreach (hub_map::LENSES as $value) {
            $this->assertSame($value, $lens(['lens' => $value]));
        }
        $this->assertSame('none', $lens(['lens' => 'heatmap']));

        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['structure' => ['lens' => 'rules']]));
        $this->assertSame('rules', $lens([]));
        $this->assertSame('rules', $lens(['lens' => 'RULES']));
        $this->assertSame('usage', $lens(['lens' => 'usage']));
        $this->assertSame('none', $lens(['lens' => 'none']));

        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['structure' => ['lens' => '<b>usage</b>']]));
        $this->assertSame('none', $lens([]));
        $this->assertSame('relations', $lens(['lens' => 'relations']));
    }

    /**
     * Admin text with markup reaches the props JSON with its angle brackets encoded, and decodes whole.
     *
     * @return void
     */
    public function test_the_props_keep_markup_inert_and_decode_whole(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        // A bare "<" followed by a space is not a tag, so format_string() keeps it.
        $framework = $ccg->create_framework(['shortname' => "A < B & 'C' > D"]);

        $data = $this->export(['frameworkid' => (int) $framework->get('id'), 'view' => 'map']);

        foreach (['<', '>', '&', "'"] as $character) {
            $this->assertStringNotContainsString($character, $data['mapprops']);
        }
        $this->assertSame("A < B & 'C' > D", $data['decoded']['framework']['shortname']);
    }

    /**
     * An unknown framework falls back to the first visible one.
     *
     * @return void
     */
    public function test_an_unknown_framework_falls_back_to_the_first_visible_one(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $ccg->create_framework(['shortname' => 'Aaa hidden', 'visible' => 0]);
        $visible = $ccg->create_framework(['shortname' => 'Bbb visible']);

        $data = $this->export(['frameworkid' => 999999, 'view' => 'map']);

        $this->assertSame((int) $visible->get('id'), $data['decoded']['framework']['id']);
        // The map draws a framework without competencies: its panel adds the first one.
        $this->assertSame(0, $data['decoded']['roots']['total']);
    }

    /**
     * A reader who may not manage gets the map without the rule modules, canmanage false, and nodes
     * that are not manageable; the administrator (the control) manages the same framework.
     *
     * @return void
     */
    public function test_a_reader_gets_no_management(): void {
        $this->resetAfterTest();
        $framework = $this->one_framework();
        $frameworkid = (int) $framework->get('id');
        $this->assertTrue($this->export(['frameworkid' => $frameworkid, 'view' => 'map'])['decoded']['framework']['canmanage']);

        // The authenticated user's role holds competencyview at the site, and not competencymanage.
        $this->setUser($this->getDataGenerator()->create_user());
        $data = $this->export(['frameworkid' => $frameworkid, 'view' => 'map']);

        $this->assertFalse($data['decoded']['framework']['canmanage']);
        $this->assertSame([], $data['decoded']['rulesmodules']);
        $this->assertFalse($data['decoded']['roots']['items'][0]['canmanage']);
        // Nothing to create, import or delete.
        $this->assertSame(
            [
                'contextid' => \context_system::instance()->id,
                'children' => false,
                'cancreate' => false,
                'canscalespage' => false,
                'scalesurl' => '',
            ],
            $data['decoded']['structures']
        );
    }

    /**
     * The locked category entry opens a framework of a descendant category; the
     * unlocked category mode does not, and falls back to the category's own framework.
     *
     * @return void
     */
    public function test_the_locked_entry_opens_a_descendant_framework(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');
        $parent = $generator->create_category(['name' => 'Parent']);
        $child = $generator->create_category(['name' => 'Child', 'parent' => $parent->id]);
        $inparent = $ccg->create_framework([
            'shortname' => 'Framework in parent',
            'contextid' => context_coursecat::instance((int) $parent->id)->id,
        ]);
        $inchild = $ccg->create_framework([
            'shortname' => 'Framework in child',
            'contextid' => context_coursecat::instance((int) $child->id)->id,
        ]);
        $pane = [
            'contexttype' => 'coursecat',
            'categoryid' => (int) $parent->id,
            'frameworkid' => (int) $inchild->get('id'),
            'view' => 'map',
        ];

        $locked = $this->export($pane + ['locked' => 1]);
        $this->assertSame((int) $inchild->get('id'), $locked['decoded']['framework']['id']);
        $unlocked = $this->export($pane + ['locked' => 0]);
        $this->assertSame((int) $inparent->get('id'), $unlocked['decoded']['framework']['id']);
    }

    /**
     * A viewer who may not read competencies gets no view: the tab is unavailable, the map asked
     * for by name included, as core's dynamic-tabs service and central.php both ask it first.
     *
     * @return void
     */
    public function test_a_viewer_without_competencyview_gets_no_view(): void {
        $this->resetAfterTest();
        $framework = $this->one_framework();
        $user = $this->getDataGenerator()->create_user();
        $pane = ['contexttype' => 'system', 'categoryid' => 0, 'frameworkid' => (int) $framework->get('id')];
        $this->setUser($user);
        // Control: the authenticated user reads competencies at the site.
        $this->assertTrue((new structure($pane + ['view' => 'map']))->is_available());

        $roleid = $this->getDataGenerator()->create_role();
        $systemid = \context_system::instance()->id;
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $roleid, $systemid);
        role_assign($roleid, (int) $user->id, $systemid);
        accesslib_clear_all_caches_for_unit_testing();

        $this->assertFalse((new structure($pane + ['view' => 'map']))->is_available());
        $this->assertFalse((new structure($pane))->is_available());
        $this->expectException(\moodle_exception::class);
        $this->expectExceptionMessage(get_string('nopermissiontoaccesspage', 'error'));
        (new structure($pane + ['view' => 'map']))->require_access();
    }

    /**
     * With no framework to show the workspace is told where it is and why it is empty, and nothing else: category mode
     * without a category, and a context that lists none.
     *
     * @return void
     */
    public function test_a_workspace_without_a_framework_is_told_only_where_it_is(): void {
        $this->resetAfterTest();
        $this->one_framework();
        $category = $this->getDataGenerator()->create_category(['name' => 'Arts & <b>Crafts</b>']);
        $this->assertNotNull($this->export(['view' => 'map'])['decoded']['framework'], 'Control: the site has one');

        $waiting = $this->export(['contexttype' => 'coursecat', 'categoryid' => 0, 'view' => 'map']);
        $this->assertSame(
            ['framework', 'context', 'wayout', 'frame', 'structures', 'rtl', 'linkgone'],
            array_keys($waiting['decoded'])
        );
        // The frame is of the one the workspace is told about.
        $this->assertTrue($waiting['frame']['none']);
        $this->assertSame($waiting['decoded']['frame'], $waiting['frame']);
        $this->assertNull($waiting['decoded']['framework']);
        $this->assertSame(
            ['type' => 'coursecat', 'id' => 0, 'name' => '', 'path' => '', 'hidden' => false, 'locked' => false,
                'needscategory' => true, 'cansystem' => true, 'offershidden' => false],
            $waiting['decoded']['context']
        );
        $this->assertFalse($waiting['decoded']['structures']['cancreate']);

        $pane = ['contexttype' => 'coursecat', 'categoryid' => (int) $category->id, 'view' => 'map'];
        $empty = $this->export($pane);
        $this->assertNull($empty['decoded']['framework']);
        $this->assertSame('Arts & Crafts', $empty['decoded']['context']['name']);
        $this->assertTrue($empty['decoded']['structures']['cancreate']);
        $this->assertSame(context_coursecat::instance((int) $category->id)->id, $empty['decoded']['structures']['contextid']);
    }

    /**
     * The bar is told the category by its own name and by its path, whether it is hidden, whether the page stays in it,
     * and where the viewer may go from there.
     *
     * @return void
     */
    public function test_the_workspace_is_told_where_it_is(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $parent = $generator->create_category(['name' => 'Arts & Crafts']);
        $child = $generator->create_category(['name' => 'Pottery', 'parent' => $parent->id, 'visible' => 0]);
        $context = context_coursecat::instance((int) $child->id);
        $generator->get_plugin_generator('core_competency')->create_framework(['contextid' => $context->id]);
        $pane = ['contexttype' => 'coursecat', 'categoryid' => (int) $child->id, 'view' => 'both'];
        $facts = fn(array $more): array => $this->export($more + $pane)['decoded']['context'];

        $free = ['type' => 'coursecat', 'id' => (int) $child->id, 'name' => 'Pottery', 'path' => 'Arts & Crafts / Pottery',
            'hidden' => true, 'locked' => false, 'needscategory' => false, 'cansystem' => true, 'offershidden' => true];
        $this->assertSame($free, $facts([]));
        // Entered from the category's menu, the page stays there: no other category is offered, and what is below is listed.
        $this->assertSame(array_replace($free, ['locked' => true, 'offershidden' => false]), $facts(['locked' => 1]));
        $this->assertSame([false, true], array_map(
            fn(int $locked): bool => $this->export(['locked' => $locked] + $pane)['decoded']['structures']['children'],
            [0, 1]
        ));

        // Somebody who reads competencies in that category alone may not go to the site.
        $user = $generator->create_user();
        $roleid = $generator->create_role();
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $context->id);
        role_assign($roleid, (int) $user->id, $context->id);
        $everybody = (int) get_config('core', 'defaultuserroleid');
        assign_capability('moodle/competency:competencyview', CAP_PREVENT, $everybody, \context_system::instance()->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        $told = $facts([]);
        $this->assertFalse($told['cansystem']);
        $this->assertFalse($told['offershidden']);
    }

    /**
     * Opening the workspace reads as much on a site with thirty structures as on one with three.
     *
     * @return void
     */
    public function test_the_workspace_reads_do_not_grow_with_the_structures(): void {
        global $DB;
        $this->resetAfterTest();
        $framework = $this->one_framework();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $pane = ['frameworkid' => (int) $framework->get('id')];
        foreach ($pane + ['none asked for' => 0] as $frameworkid) {
            $reads = function () use ($DB, $frameworkid): int {
                $before = $DB->perf_get_reads();
                $this->assertNotNull($this->export(['frameworkid' => $frameworkid])['decoded']['framework']);
                return $DB->perf_get_reads() - $before;
            };
            $reads();
            $few = $reads();
            for ($i = 0; $i < 27; $i++) {
                $ccg->create_framework(['shortname' => "More {$frameworkid} {$i}"]);
            }
            $this->assertSame($few, $reads());
        }
    }

    /**
     * A reader is shown a hidden structure they were led to, and opens on no hidden one by themselves; whoever manages it
     * opens on it when there is no other.
     *
     * @return void
     */
    public function test_a_reader_opens_a_hidden_structure_by_its_address_alone(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $hidden = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_framework(['shortname' => 'Tucked', 'visible' => 0]);
        $shown = fn(array $pane): ?string => $this->export($pane)['decoded']['framework']['shortname'] ?? null;
        $this->assertSame('Tucked', $shown([]), 'Control: the manager');

        $this->setUser($this->getDataGenerator()->create_user());
        $this->assertNull($shown([]));
        $this->assertSame('Tucked', $shown(['frameworkid' => (int) $hidden->get('id')]));
    }

    /**
     * The deep link reveals a competency of the framework shown, and only that: another framework's
     * competency, a missing one and none at all reveal nothing.
     *
     * @return void
     */
    public function test_the_deep_link_reveals_only_a_competency_of_the_framework_shown(): void {
        $this->resetAfterTest();
        $framework = $this->one_framework();
        $frameworkid = (int) $framework->get('id');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $parent = $ccg->create_competency(['competencyframeworkid' => $frameworkid, 'shortname' => 'Parent']);
        $leaf = $ccg->create_competency(['competencyframeworkid' => $frameworkid, 'parentid' => $parent->get('id')]);
        $other = $ccg->create_framework(['shortname' => 'Other']);
        $elsewhere = $ccg->create_competency(['competencyframeworkid' => $other->get('id')]);
        $pane = ['frameworkid' => $frameworkid, 'view' => 'map'];

        $this->assertSame(
            ['id' => (int) $leaf->get('id'), 'pathids' => [(int) $parent->get('id')]],
            $this->export($pane + ['competencyid' => (int) $leaf->get('id')])['decoded']['reveal']
        );
        $this->assertSame(
            ['id' => (int) $parent->get('id'), 'pathids' => []],
            $this->export($pane + ['competencyid' => (string) $parent->get('id')])['decoded']['reveal']
        );

        $this->assertNull($this->export($pane + ['competencyid' => (int) $elsewhere->get('id')])['decoded']['reveal']);
        $this->assertNull($this->export($pane + ['competencyid' => 999999])['decoded']['reveal']);
        $this->assertNull($this->export($pane + ['competencyid' => -5])['decoded']['reveal']);
        $this->assertNull($this->export($pane)['decoded']['reveal']);
        // Control: the other framework's map reveals its own competency.
        $this->assertSame(
            (int) $elsewhere->get('id'),
            $this->export(['frameworkid' => (int) $other->get('id'), 'view' => 'map',
                'competencyid' => (int) $elsewhere->get('id')])['decoded']['reveal']['id']
        );
    }

    /**
     * The tab hands the page the canvas's strings.
     *
     * @return void
     */
    public function test_the_tab_hands_the_canvas_strings_to_the_page(): void {
        global $PAGE;
        $this->resetAfterTest();
        $framework = $this->one_framework();
        // The strings handed so far, by component, as the requirements manager holds them for the footer.
        $handed = static function () use (&$PAGE): array {
            $property = new \ReflectionProperty($PAGE->requires, 'stringsforjs');
            return array_map('array_keys', $property->getValue($PAGE->requires));
        };

        $this->assertArrayNotHasKey('hubv2_moverule_oldparent', array_flip($handed()['local_dimensions'] ?? []), 'Control');

        $this->export(['frameworkid' => (int) $framework->get('id'), 'view' => 'outline']);
        $strings = $handed();
        $this->assertSame([], array_values(array_diff(hub_map::STRINGS, $strings['local_dimensions'] ?? [])));
        $this->assertSame([], array_values(array_diff(hub_map::OTHER_STRINGS['tool_lp'], $strings['tool_lp'] ?? [])));
        $this->assertSame([], array_values(array_diff(hub_map::OTHER_STRINGS['core'], $strings['core'] ?? [])));
    }

    /**
     * The root's facts: the framework's name, ID number, context, visibility, scale with the framework's default and
     * proficient values, the taxonomy term of each level it names with core's fallback past them, and whether core
     * would delete it.
     *
     * @return void
     */
    public function test_the_root_says_what_the_framework_is(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');
        $scale = $generator->create_scale(['name' => 'Three steps', 'scale' => 'Not yet,Nearly,Done']);
        $category = $generator->create_category(['name' => 'Engineering']);
        $framework = $ccg->create_framework([
            'shortname' => 'Rooted',
            'idnumber' => 'ROOT1',
            'visible' => 0,
            'contextid' => context_coursecat::instance((int) $category->id)->id,
            'scaleid' => $scale->id,
            'scaleconfiguration' => json_encode([
                ['scaleid' => (int) $scale->id],
                ['id' => 2, 'scaledefault' => 1, 'proficient' => 0],
                ['id' => 3, 'scaledefault' => 0, 'proficient' => 1],
            ]),
            'taxonomies' => 'domain,skill',
        ]);
        $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);

        $facts = $this->export([
            'contexttype' => 'coursecat',
            'categoryid' => (int) $category->id,
            'frameworkid' => (int) $framework->get('id'),
            'view' => 'map',
        ])['decoded']['framework'];

        $this->assertSame('Rooted', $facts['shortname']);
        $this->assertSame('ROOT1', $facts['idnumber']);
        $this->assertFalse($facts['visible']);
        $this->assertSame('Engineering', $facts['contextname']);
        $this->assertSame('Three steps', $facts['scale']['name']);
        $this->assertSame(['Not yet', 'Nearly', 'Done'], array_column($facts['scale']['values'], 'name'));
        $this->assertSame([1, 2, 3], array_column($facts['scale']['values'], 'id'));
        $this->assertSame([false, true, false], array_column($facts['scale']['values'], 'isdefault'));
        $this->assertSame([false, false, true], array_column($facts['scale']['values'], 'proficient'));
        $this->assertSame(
            [get_string('taxonomy_domain', 'core_competency'), get_string('taxonomy_skill', 'core_competency')],
            $facts['taxonomies']
        );
        $this->assertSame(get_string('taxonomy_competency', 'core_competency'), $facts['taxonomyfallback']);
        $this->assertTrue($facts['canmanage']);
    }

    /**
     * The tab exports no list of the structures: the workspace's bar reads them as they are asked for.
     *
     * @return void
     */
    public function test_the_workspace_exports_no_list_of_the_structures(): void {
        $this->resetAfterTest();
        $this->one_framework();
        $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_framework(['shortname' => 'Tucked', 'visible' => 0]);
        $listed = \local_dimensions\external\list_frameworks::execute(\context_system::instance()->id, false, '', true);
        $this->assertSame(['Mapped', 'Tucked'], array_column($listed['items'], 'shortname'), 'Control: there are two');

        $workspace = $this->export(['view' => 'both']);
        $this->assertSame('Mapped', $workspace['decoded']['framework']['shortname']);
        $this->assertStringNotContainsString('Tucked', json_encode($workspace));
    }

    /**
     * A name that looks like the tags of a helper core withholds loses nothing on its way to the mount.
     *
     * @return void
     */
    public function test_names_like_a_helpers_tags_lose_nothing(): void {
        global $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        $name = 'Aa #js one /js two';
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $frameworkid = (int) $ccg->create_framework(['shortname' => $name])->get('id');
        $renderer = $PAGE->get_renderer('core');
        $told = (new structure(['contexttype' => 'system', 'frameworkid' => $frameworkid]))->export_for_template($renderer);
        $html = $renderer->render_from_template('local_dimensions/central/structure', $told);
        $this->assertSame(1, preg_match("/data-react-props='([^']*)'/", $html, $attribute));
        $props = json_decode(html_entity_decode($attribute[1], ENT_QUOTES | ENT_HTML5), true, 512, JSON_THROW_ON_ERROR);
        $this->assertSame($name, $props['framework']['shortname']);
    }

    /**
     * The workspace's place on the page holds the mount and nothing else of the tab's, with a structure to show or without
     * one. What stands there until it starts leads to core's own page of the structures, for the context the tab resolved and
     * never the one the request names, and the workspace is handed the same address for the frames it draws itself.
     *
     * @return void
     */
    public function test_the_way_out_is_cores_page(): void {
        global $PAGE;
        $this->resetAfterTest();
        $framework = $this->one_framework();
        $generator = $this->getDataGenerator();
        $category = $generator->create_category();
        $categoryid = (int) $category->id;
        $renderer = $PAGE->get_renderer('core');
        $system = (int) \context_system::instance()->id;
        $own = (int) context_coursecat::instance($categoryid)->id;
        $way = function (array $pane) use ($renderer): array {
            $context = (new structure($pane))->export_for_template($renderer);
            $html = $renderer->render_from_template('local_dimensions/central/structure', $context);
            $this->assertStringContainsString('data-react-component', $html);
            foreach (['framework-select', 'switch-view', 'class="alert', 'structure-subheader'] as $server) {
                $this->assertStringNotContainsString($server, $html);
            }
            $anchor = '/<a class="local-dimensions-hubv2-frameway" href="([^"]+)"[^>]*>([^<]+)</';
            $this->assertSame(1, preg_match($anchor, $html, $link));
            $drawn = ['url' => html_entity_decode($link[1]), 'label' => $link[2]];
            $told = json_decode($context['mapprops'], true)['wayout'];
            $this->assertSame($drawn, array_intersect_key($told, $drawn));
            // What is said of the wait is in the page from the start, for the script that never comes.
            foreach (['wait' => 'waiting', 'slow' => 'slow', 'lost' => 'lost'] as $part => $word) {
                $this->assertStringContainsString(
                    "<span class=\"local-dimensions-hubv2-frame{$part}\">{$told[$word]}</span>",
                    $html
                );
            }
            $this->assertSame(
                [get_string('hubv2_frame_reload', 'local_dimensions'), get_string('hubv2_frame_refresh', 'local_dimensions')],
                [$told['reload'], $told['refresh']]
            );
            $this->assertSame(get_string('competencyframeworks', 'tool_lp'), $drawn['label']);
            $url = new \moodle_url($drawn['url']);
            $this->assertStringEndsWith('/admin/tool/lp/competencyframeworks.php', $url->out_omit_querystring());
            return array_map('intval', $url->params());
        };
        $place = ['contexttype' => 'coursecat', 'categoryid' => $categoryid];

        $this->assertSame(['pagecontextid' => $system], $way(['view' => 'both', 'frameworkid' => (int) $framework->get('id')]));
        $this->assertSame(['pagecontextid' => $own], $way(['view' => 'map'] + $place));
        $this->assertSame(['pagecontextid' => $own], $way(['view' => 'both', 'locked' => 1] + $place));
        $this->assertSame(['pagecontextid' => $system], $way(['contexttype' => 'coursecat']), 'No category chosen');

        // A category that somebody else keeps to themselves is not named: whoever may not read it is led to the site's page.
        $this->setUser($generator->create_user());
        $this->assertSame(['pagecontextid' => $own], $way($place), 'Control: a reader of it');
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, (int) get_config('core', 'defaultuserroleid'), $own);
        accesslib_clear_all_caches_for_unit_testing();
        $this->assertSame(['pagecontextid' => $system], $way($place));
    }

    /**
     * framework_facts() on the framework shapes the generators make: none, two and four named levels. Its taxonomy
     * list is read through core's getter, which returns an array; a PHP warning here fails the test (it took the
     * hub's page down under Behat while the one-level answer was right by accident).
     *
     * @return void
     */
    public function test_framework_facts_read_every_named_level_without_a_warning(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $term = static fn(string $constant): string => get_string('taxonomy_' . $constant, 'core_competency');
        $cases = [
            // The generators' default, which every Behat background of the hub creates.
            [[], [$term('competency')]],
            [['taxonomies' => 'domain,skill'], [$term('domain'), $term('skill')]],
            [
                ['taxonomies' => 'domain,competency,indicator,behaviour'],
                [$term('domain'), $term('competency'), $term('indicator'), $term('behaviour')],
            ],
        ];
        set_error_handler(static function (int $errno, string $message, string $file, int $line): bool {
            throw new \ErrorException($message, 0, $errno, $file, $line);
        });
        try {
            foreach ($cases as $index => [$record, $expected]) {
                $framework = $ccg->create_framework($record + ['shortname' => "Shape {$index}"]);
                $facts = hub_map::framework_facts($framework, 0, true);
                $this->assertSame($expected, $facts['taxonomies'], "Shape {$index}");
                $this->assertSame($term('competency'), $facts['taxonomyfallback']);
            }
        } finally {
            restore_error_handler();
        }
    }

    /**
     * With competencies switched off the workspace is refused, a structure asked for by its number included.
     *
     * The page of a hub left open goes on asking for the one it shows.
     *
     * @return void
     */
    public function test_nothing_is_shown_with_competencies_off(): void {
        $this->resetAfterTest();
        $id = (int) $this->one_framework()->get('id');
        $this->setUser($this->getDataGenerator()->create_user());
        $asked = [['view' => 'map', 'frameworkid' => $id], ['view' => 'both', 'frameworkid' => $id], ['view' => 'map']];
        foreach ($asked as $data) {
            $this->assertSame($id, (int) $this->export($data)['selectedframeworkid'], 'Control: while they are on');
        }

        set_config('enabled', 0, 'core_competency');
        foreach ($asked as $data) {
            $ending = 'answered';
            try {
                $this->export($data);
            } catch (\moodle_exception $e) {
                $ending = $e->errorcode;
            }
            $this->assertSame('competenciesarenotenabled', $ending, json_encode($data));
        }
    }
}
