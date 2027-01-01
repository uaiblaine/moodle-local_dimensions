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
 * Tests for the map view's strings, its deep link and the retired hubv2.php address.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output;

use advanced_testcase;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * What the map view hands the canvas besides its props, and where a kept link to the old page lands.
 */
#[CoversClass(hub_map::class)]
final class hub_map_test extends advanced_testcase {
    /** @var array What of the site's context the props are built from (hub_map::context_facts()). */
    private const array SITE = ['type' => 'system', 'name' => '', 'needscategory' => false];

    /**
     * A list of quoted strings in a TypeScript array literal.
     *
     * @param string $source The source.
     * @param string $name The constant's name.
     * @return string The array literal's body.
     */
    private function ts_array(string $source, string $name): string {
        $this->assertSame(
            1,
            preg_match('/export const ' . $name . '(?::[^=]+)? = \[(.*?)\n\];/s', $source, $m),
            "strings.ts declares no {$name} list"
        );
        return $m[1];
    }

    /**
     * The canvas reads exactly the strings the tab hands over, and every one of them exists.
     *
     * The map view passes hub_map::STRINGS and OTHER_STRINGS to strings_for_js(), and the canvas
     * reads KEYS and OTHER of js/esm/src/hubv2/strings.ts from that cache in one call; a key on one
     * side only is a string fetched by a request, or one handed over for nothing.
     *
     * @return void
     */
    public function test_the_canvas_reads_the_strings_the_tab_hands_over(): void {
        $source = (string) file_get_contents(__DIR__ . '/../../js/esm/src/hubv2/strings.ts');

        preg_match_all("/'([a-z0-9_]+)'/", $this->ts_array($source, 'KEYS'), $keys);
        $this->assertSame(hub_map::STRINGS, $keys[1]);

        preg_match_all("/\['([a-z_]+)', '([a-z0-9_]+)'\]/", $this->ts_array($source, 'OTHER'), $pairs, PREG_SET_ORDER);
        $other = [];
        foreach ($pairs as [, $component, $key]) {
            $other[$component][] = $key;
        }
        $this->assertSame(hub_map::OTHER_STRINGS, $other);

        foreach (['en', 'pt_br'] as $lang) {
            $string = [];
            include(__DIR__ . "/../../lang/{$lang}/local_dimensions.php");
            $missing = array_values(array_diff(hub_map::STRINGS, array_keys($string)));
            $this->assertSame([], $missing, "lang/{$lang} lacks strings the canvas reads");
            // The tab's own strings for the view switch and the mount's placeholder.
            $tabkeys = [
                'managecompetencies_view',
                'managecompetencies_view_outline',
                'managecompetencies_view_map',
                'managecompetencies_view_both',
                'hubv2_loading',
                'hubv2_frame_lost',
                'hubv2_frame_refresh',
                'hubv2_frame_reload',
                'hubv2_frame_slow',
                // The foot of the structures' list.
                'central_frameworks_tab',
                'hubv2_structures_import',
                'hubv2_structures_scales',
            ];
            foreach ($tabkeys as $key) {
                $this->assertArrayHasKey($key, $string, "lang/{$lang} lacks {$key}");
            }
            // The retired page's own strings are gone with it, and the panel lists every relation (H10).
            $gone = ['hubv2', 'hubv2_apply', 'hubv2_listview', 'hubv2_related_offcanvas'];
            // And those of the panel that listed the uses under a disclosure and counted what the browser had loaded.
            array_push($gone, 'hubv2_seeusage', 'hubv2_usage_none', 'hubv2_assessment', 'hubv2_noselection');
            foreach (['total', 'loaded', 'opened', 'levels_loaded', 'rules', 'rules_loaded', 'relations', 'findings'] as $line) {
                $gone[] = "hubv2_summary_{$line}";
            }
            // The map's card names no course of a leaf, and says in its line what is off the map.
            array_push($gone, 'hubv2_courses', 'hubv2_courses_one', 'hubv2_lens_elsewhere');
            // A lens's list reads: the rule's own facts are on its card and in the panel.
            array_push($gone, 'hubv2_lens_usage_desc', 'hubv2_lens_rules_desc', 'hubv2_lens_relations_desc');
            $gone[] = 'hubv2_lens_unused_empty';
            foreach (['type', 'asks', 'asks_all', 'available', 'requiredchildren'] as $fact) {
                $gone[] = "hubv2_lens_rule_{$fact}";
            }
            // How the wheel zooms is in the zoom buttons' tooltips.
            $gone[] = 'hubv2_zoomhint';
            foreach ($gone as $key) {
                $this->assertArrayNotHasKey($key, $string, "lang/{$lang} still carries {$key}");
            }
        }
        $manager = get_string_manager();
        foreach (hub_map::OTHER_STRINGS as $component => $componentkeys) {
            foreach ($componentkeys as $key) {
                $this->assertTrue($manager->string_exists($key, $component), "{$component}:{$key} does not exist");
            }
        }
    }

    /**
     * The deep link's target is decided by the competency's own framework, never by the link.
     *
     * @return void
     */
    public function test_reveal_target_reads_the_competency_s_own_framework(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $shown = $ccg->create_framework();
        $other = $ccg->create_framework();
        $root = $ccg->create_competency(['competencyframeworkid' => $shown->get('id')]);
        $child = $ccg->create_competency(['competencyframeworkid' => $shown->get('id'), 'parentid' => $root->get('id')]);
        $grandchild = $ccg->create_competency(['competencyframeworkid' => $shown->get('id'), 'parentid' => $child->get('id')]);
        $foreign = $ccg->create_competency(['competencyframeworkid' => $other->get('id')]);

        $this->assertSame(
            ['id' => (int) $grandchild->get('id'), 'pathids' => [(int) $root->get('id'), (int) $child->get('id')]],
            hub_map::reveal_target($shown, (int) $grandchild->get('id'))
        );
        $this->assertSame(
            ['id' => (int) $root->get('id'), 'pathids' => []],
            hub_map::reveal_target($shown, (int) $root->get('id'))
        );
        $this->assertNull(hub_map::reveal_target($shown, (int) $foreign->get('id')));
        $this->assertNull(hub_map::reveal_target($shown, 0));
        $this->assertNull(hub_map::reveal_target($shown, -1));
        $this->assertNull(hub_map::reveal_target($shown, (int) $foreign->get('id') + 1000));
        // Control: in its own framework the foreign competency is revealed.
        $this->assertSame((int) $foreign->get('id'), hub_map::reveal_target($other, (int) $foreign->get('id'))['id']);
    }

    /**
     * A link to a competency that is not here says one thing, whatever the reason: that it is of a structure one may read, or of
     * one in a category that is not one's own, that it was deleted, or that there never was one.
     *
     * The whole of what the page is told is compared, by the address alone as the difference: anything that told the cases apart
     * would tell that a competency exists. The viewer reads the site's structures and not the category's.
     *
     * Changes that must make it fail: say why; tell it for one that is here, or where the address names none; leave it unsaid, or
     * unsaid where there is no structure; tell it while a category is still to be chosen.
     *
     * @return void
     */
    public function test_a_link_to_what_is_not_here_says_one_thing(): void {
        global $DB, $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');
        $category = \context_coursecat::instance((int) $generator->create_category()->id);
        $shown = $ccg->create_framework(['shortname' => 'Shown']);
        $here = $ccg->create_competency(['competencyframeworkid' => $shown->get('id')]);
        $other = $ccg->create_competency(['competencyframeworkid' => $ccg->create_framework()->get('id')]);
        $theirs = $ccg->create_competency(
            ['competencyframeworkid' => $ccg->create_framework(['contextid' => $category->id])->get('id')]
        );
        $deleted = $ccg->create_competency(['competencyframeworkid' => $shown->get('id')]);
        $deletedid = (int) $deleted->get('id');
        \core_competency\api::delete_competency($deletedid);

        $viewer = $generator->create_user();
        $role = (int) get_config('core', 'defaultuserroleid');
        assign_capability('moodle/competency:competencyview', CAP_PROHIBIT, $role, $category->id);
        $this->setUser($viewer);
        $this->assertFalse(has_capability('moodle/competency:competencyview', $category), 'The viewer may read the category');
        $told = function (int $competencyid) use ($PAGE, $shown): string {
            $tab = new \local_dimensions\output\dynamictabs\structure(['contexttype' => 'system', 'categoryid' => 0, 'locked' => 0,
                'frameworkid' => (int) $shown->get('id'), 'competencyid' => $competencyid]);
            return $tab->export_for_template($PAGE->get_renderer('core'))['mapprops'];
        };

        $missing = $told(1 + (int) $DB->get_field_sql('SELECT MAX(id) FROM {competency}'));
        $this->assertSame(
            ['linkgone' => true, 'reveal' => null],
            array_intersect_key(json_decode($missing, true), ['reveal' => 0, 'linkgone' => 0])
        );
        $gone = [
            'another structure' => (int) $other->get('id'),
            'out of reach' => (int) $theirs->get('id'),
            'deleted' => $deletedid,
        ];
        foreach ($gone as $why => $competencyid) {
            $this->assertSame($missing, $told($competencyid), $why);
        }

        // Where there is no structure to show, the hub with none tells the same.
        $empty = \context_coursecat::instance((int) $generator->create_category()->id);
        $elsewhere = function (int $competencyid, int $categoryid) use ($PAGE): string {
            $tab = new \local_dimensions\output\dynamictabs\structure(['contexttype' => 'coursecat', 'categoryid' => $categoryid,
                'locked' => 0, 'frameworkid' => 0, 'competencyid' => $competencyid]);
            return $tab->export_for_template($PAGE->get_renderer('core'))['mapprops'];
        };
        $props = json_decode($elsewhere($deletedid, (int) $empty->instanceid), true);
        $this->assertSame([null, true], [$props['framework'], $props['linkgone']]);
        $this->assertArrayNotHasKey('reveal', $props);
        foreach ($gone + ['of a structure shown elsewhere' => (int) $here->get('id')] as $why => $competencyid) {
            $this->assertSame(
                $elsewhere($deletedid, (int) $empty->instanceid),
                $elsewhere($competencyid, (int) $empty->instanceid),
                $why
            );
        }
        $this->assertFalse(json_decode($elsewhere(0, (int) $empty->instanceid), true)['linkgone']);
        // While a category is still to be chosen nothing was looked for, so nothing is told.
        $waiting = json_decode($elsewhere($deletedid, 0), true);
        $this->assertSame([true, false], [$waiting['context']['needscategory'], $waiting['linkgone']]);

        // Controls: one that is here, and an address that names none.
        $found = json_decode($told((int) $here->get('id')), true);
        $this->assertSame([(int) $here->get('id'), false], [$found['reveal']['id'], $found['linkgone']]);
        foreach ([0, -5] as $none) {
            $nothing = json_decode($told($none), true);
            $this->assertSame([null, false], [$nothing['reveal'], $nothing['linkgone']]);
        }
    }

    /**
     * What the frame shows until the workspace starts: the names the server knows, the panes of the view and their saved widths.
     *
     * Changes that must make it fail: leave a name out; draw a pane the view has not, or the panel while it is hidden; have a
     * narrow page show both panes' name, where it draws the outline.
     *
     * @return void
     */
    public function test_the_frame_shows_what_the_server_knows(): void {
        $framework = ['shortname' => 'Teaching'];
        $drawn = static fn(array $frame): array => array_keys(array_filter(
            array_intersect_key($frame, array_flip(['outline', 'map', 'panel', 'rail', 'none']))
        ));

        $both = hub_map::frame($framework, self::SITE, 'both', ['outlinewidth' => 300]);
        $this->assertSame(['System', 'fa-globe', 'Teaching'], [$both['context'], $both['contexticon'], $both['structure']]);
        $this->assertSame(['outline', 'map', 'panel'], $drawn($both));
        $this->assertSame([300, 0], [$both['outlinewidth'], $both['panelwidth']]);
        $names = [];
        foreach (['outline', 'map', 'both'] as $view) {
            $names[$view] = get_string("managecompetencies_view_{$view}", 'local_dimensions');
            $frame = hub_map::frame($framework, self::SITE, $view, []);
            $narrow = $names[$view === 'both' ? 'outline' : $view];
            $this->assertSame([$names[$view], $narrow], [$frame['view'], $frame['narrowview']]);
        }
        $this->assertSame(['map', 'rail'], $drawn(hub_map::frame($framework, self::SITE, 'map', ['panelhidden' => true])));

        $category = ['type' => 'coursecat', 'name' => 'Arts & Crafts', 'needscategory' => false];
        $none = hub_map::frame(null, $category, 'both', ['panelhidden' => true]);
        $this->assertSame(['none'], $drawn($none));
        $this->assertSame(['Arts & Crafts', 'fa-folder', '', '', '', 'none'], [$none['context'], $none['contexticon'],
            $none['structure'], $none['view'], $none['narrowview'], $none['layout']]);
        $this->assertSame(
            get_string('hubv2_context_choose', 'local_dimensions'),
            hub_map::frame(null, ['needscategory' => true, 'name' => ''] + $category, 'both', [])['context']
        );
    }

    /**
     * The lens is the pane's when it names a lens, else the saved one when that is a lens, else none: each value is
     * only a word, matched exactly against the allowlist.
     *
     * @return void
     */
    public function test_resolve_lens_orders_the_pane_the_saved_lens_and_none(): void {
        $this->assertSame(['none', 'usage', 'rules', 'relations'], hub_map::LENSES);
        $this->assertSame('none', hub_map::DEFAULT_LENS);
        foreach (hub_map::LENSES as $lens) {
            $this->assertSame($lens, hub_map::resolve_lens($lens, 'relations'));
            $this->assertSame($lens, hub_map::resolve_lens('', $lens));
            $this->assertSame($lens, hub_map::resolve_lens('garbage', $lens));
        }
        $this->assertSame('none', hub_map::resolve_lens('', ''));
        foreach (['Usage', 'RULES', ' usage', 'usage ', 'checker', '<b>rules</b>', '0'] as $unknown) {
            $this->assertSame('none', hub_map::resolve_lens($unknown, ''), "Pane value {$unknown}");
            $this->assertSame('none', hub_map::resolve_lens('', $unknown), "Saved value {$unknown}");
            // The control: a known saved lens still answers past the unknown pane value.
            $this->assertSame('rules', hub_map::resolve_lens($unknown, 'rules'));
        }
    }

    /**
     * A client write of the display preference keeps the stored lens unless it carries a lens of its own, so a page
     * left open writes its other choices without taking back a lens chosen since.
     *
     * Change that must make it fail: in hub_map::clean_display(), drop the branch that copies the stored lens.
     *
     * @return void
     */
    public function test_a_display_write_without_a_lens_keeps_the_stored_one(): void {
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user();
        $this->setUser($user);
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        set_user_preference($name, json_encode(['structure' => ['lens' => 'rules', 'tax' => false]]));

        // A stale page saves another choice: no lens in the write, the stored one stays.
        $write = json_encode(['structure' => ['tax' => true, 'view' => 'map']]);
        $stale = json_decode(\core_user::clean_preference($write, $name), true);
        $this->assertSame(['tax' => true, 'view' => 'map', 'lens' => 'rules'], $stale['structure']);

        // The control: the write that follows a choice carries the lens, and it is taken.
        $chosen = json_decode(\core_user::clean_preference(json_encode(['structure' => ['lens' => 'usage']]), $name), true);
        $this->assertSame('usage', $chosen['structure']['lens']);

        // A lens that is not one is no choice: the stored lens stays.
        $bogus = json_decode(\core_user::clean_preference(json_encode(['structure' => ['lens' => 'heatmap']]), $name), true);
        $this->assertSame('rules', $bogus['structure']['lens']);

        // With no lens stored, a write without one stores none.
        set_user_preference($name, json_encode(['structure' => ['tax' => true]]));
        $none = json_decode(\core_user::clean_preference(json_encode(['structure' => ['id' => true]]), $name), true);
        $this->assertSame(['id' => true], $none['structure']);
        $this->assertArrayNotHasKey('structure', json_decode(\core_user::clean_preference(json_encode([]), $name), true));
    }

    /**
     * The hub's script saves the display through core's preference service, which stores what the callback cleans: the
     * choices as they were sent, and nothing of the classic hub's mode.
     *
     * @return void
     */
    public function test_a_display_save_goes_through_cores_service_and_is_stored(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        $save = static function (array $display) use ($name): array {
            $_POST['sesskey'] = sesskey();
            $result = \core_external\external_api::call_external_function('core_user_set_user_preferences', [
                'preferences' => [['name' => $name, 'value' => json_encode($display), 'userid' => 0]],
            ]);
            self::assertFalse($result['error'], 'The hub\'s own display save is accepted');
            return json_decode((string) get_user_preferences($name), true);
        };

        $this->assertSame(['structure' => ['tax' => true]], $save(['structure' => ['tax' => true]]));
        $this->assertSame(['structure' => ['tax' => false]], $save(['classic' => true, 'structure' => ['tax' => false]]));
    }

    /**
     * No write brings back what the classic hub alone read, whatever is stored: a page left open over the upgrade sends all of
     * it. The rest of the write is stored as it came.
     *
     * @return void
     */
    public function test_a_display_write_brings_nothing_of_the_classic_hub_back(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        $kept = ['structure' => ['tax' => true, 'showhidden' => true], 'panels' => ['planslist' => true],
            'plansshowdisabled' => true];
        $old = [
            'classic' => true,
            'frameworksshowhidden' => true,
            'structure' => ['tax' => true, 'showhidden' => true],
            'panels' => ['structure' => false, 'planslist' => true],
            'plansshowdisabled' => true,
        ];
        foreach ([null, $old] as $stored) {
            if ($stored) {
                set_user_preference($name, json_encode($stored));
            }
            $this->assertEquals($kept, json_decode(\core_user::clean_preference(json_encode($old), $name), true));
        }
        // A section that is none is left as it came.
        $this->assertSame(['panels' => 3], hub_map::without_retired(['classic' => true, 'panels' => 3]));
    }

    /**
     * The mark that the classic view is gone outlives every write but the one that closes the line, and no write makes it.
     *
     * @return void
     */
    public function test_the_mark_of_the_classic_view_goes_only_when_the_line_is_closed(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        $write = static fn(array $display): array =>
            json_decode(\core_user::clean_preference(json_encode($display), $name), true);

        $this->assertSame([], $write(['classicgone' => true]), 'The upgrade alone makes it');

        set_user_preference($name, json_encode(['classicgone' => true]));
        foreach ([[], ['classicgone' => true], ['classicgone' => 0], ['classicgone' => null]] as $display) {
            $kept = $write(['plansshowdisabled' => true] + $display);
            $this->assertSame(['plansshowdisabled' => true, 'classicgone' => true], $kept);
        }
        // The control: the line is closed.
        $this->assertSame(['plansshowdisabled' => true], $write(['plansshowdisabled' => true, 'classicgone' => false]));
    }

    /**
     * A client write keeps the stored width of each pane and whether the panel is hidden, unless it carries a valid one.
     *
     * @return void
     */
    public function test_a_display_write_keeps_the_panes_it_does_not_choose(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        $stored = ['lens' => 'rules', 'outlinewidth' => 300, 'panelwidth' => 500, 'panelhidden' => true];
        set_user_preference($name, json_encode(['structure' => $stored]));
        $write = static function (array $structure) use ($name): array {
            return json_decode(\core_user::clean_preference(json_encode(['structure' => $structure]), $name), true)['structure'];
        };

        // A page left open saves another choice.
        $this->assertEquals(['tax' => true] + $stored, $write(['tax' => true]));

        // The control: each is taken when it is chosen, 0 and false included, and the others stay.
        $chosen = ['lens' => 'none', 'outlinewidth' => 0, 'panelwidth' => 640, 'panelhidden' => false];
        foreach ($chosen as $member => $value) {
            $this->assertEquals([$member => $value] + $stored, $write([$member => $value]), $member);
        }

        // What is no width and no answer is no choice.
        $invalid = [
            'outlinewidth' => [199, 561, '300', 300.5, [300], true, null],
            'panelwidth' => [279, 641, 'wide', 100000, -1, [400], null],
            'panelhidden' => ['false', 0, null, []],
        ];
        foreach ($invalid as $member => $values) {
            foreach ($values as $value) {
                $this->assertEquals($stored, $write([$member => $value]), $member . ': ' . json_encode($value));
            }
        }

        // With nothing stored, nothing is written down.
        unset_user_preference($name);
        $this->assertSame(['id' => true], $write(['id' => true]));
    }

    /**
     * A known arrangement of the map is kept and an unknown one leaves what is stored, through the service the hub writes with.
     *
     * What is stored is the board and not Columns, which is what nothing stored comes to as well.
     *
     * Change that must make it fail: in hub_map::clean_display(), keep the arrangement the write names whatever it is.
     *
     * @return void
     */
    public function test_a_known_arrangement_is_kept_and_an_unknown_one_leaves_the_stored(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        $save = static function (array $structure) use ($name): array {
            $_POST['sesskey'] = sesskey();
            $result = \core_external\external_api::call_external_function('core_user_set_user_preferences', [
                'preferences' => [['name' => $name, 'value' => json_encode(['structure' => $structure]), 'userid' => 0]],
            ]);
            self::assertFalse($result['error']);
            return json_decode((string) get_user_preferences($name), true)['structure'];
        };

        $this->assertSame(['arrangement' => 'board'], $save(['arrangement' => 'board']));
        foreach (['network', 'Board', ' board', '', '<b>board</b>', 0, true, null, ['board']] as $unknown) {
            $this->assertSame(['arrangement' => 'board'], $save(['arrangement' => $unknown]), json_encode($unknown));
        }
        $this->assertSame('board', \local_dimensions\helper::get_central_prefs()['display']['structure']['arrangement']);

        // The control: another one that is known is taken.
        $this->assertSame(['arrangement' => 'columns'], $save(['arrangement' => 'columns']));

        // An unknown one that is stored all the same, as by another version, is read as none.
        set_user_preference($name, json_encode(['structure' => ['arrangement' => 'network']]));
        $this->assertSame('', \local_dimensions\helper::get_central_prefs()['display']['structure']['arrangement']);
    }

    /**
     * A write that names no arrangement leaves the stored one: a page left open never puts its own back.
     *
     * Change that must make it fail: in hub_map::clean_display(), take 'arrangement' out of the members kept from what is stored.
     *
     * @return void
     */
    public function test_a_write_that_names_no_arrangement_leaves_the_stored_one(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $name = \local_dimensions\constants::PREF_CENTRAL_DISPLAY;
        set_user_preference($name, json_encode(['structure' => ['arrangement' => 'board', 'lens' => 'rules']]));
        $write = static fn(array $structure): array =>
            json_decode(\core_user::clean_preference(json_encode(['structure' => $structure]), $name), true)['structure'];

        $this->assertEquals(['tax' => true, 'arrangement' => 'board', 'lens' => 'rules'], $write(['tax' => true]));
        // The control: one that names it.
        $this->assertEquals(
            ['tax' => true, 'arrangement' => 'columns', 'lens' => 'rules'],
            $write(['tax' => true, 'arrangement' => 'columns'])
        );
        // With none stored, none is written down.
        unset_user_preference($name);
        $this->assertSame(['tax' => true], $write(['tax' => true]));
    }

    /**
     * The props carry a known arrangement only: anything else, and nothing saved, is Columns.
     *
     * @return void
     */
    public function test_the_props_carry_a_known_arrangement_only(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $structures = ['contextid' => 1, 'cancreate' => false, 'canscalespage' => false];
        $props = static fn(array $display): array =>
            hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [], 'none', $display);
        $this->assertSame('board', $props(['arrangement' => 'board'])['arrangement']);
        foreach ([[], ['arrangement' => ''], ['arrangement' => 'network'], ['arrangement' => ['board']]] as $display) {
            $this->assertSame('columns', $props($display)['arrangement'], json_encode($display));
        }
    }

    /**
     * The props carry what the panes were saved at, each only when it is valid, and nobody's choice as none.
     *
     * @return void
     */
    public function test_the_props_carry_the_panes(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $structures = ['contextid' => 1, 'cancreate' => false, 'canscalespage' => false];
        $panes = static fn(array $display): array =>
            hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [], 'none', $display)['panes'];
        $none = ['outline' => 0, 'panel' => 0, 'panelhidden' => false];
        $this->assertSame($none, hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [])['panes']);
        $this->assertSame($none, $panes(['outlinewidth' => 20, 'panelwidth' => 'x', 'panelhidden' => 1, 'lens' => 'rules']));
        $this->assertSame(
            ['outline' => 300, 'panel' => 500, 'panelhidden' => true],
            $panes(['outlinewidth' => 300, 'panelwidth' => 500, 'panelhidden' => true])
        );
    }

    /**
     * The props say how much of the usage the viewer may be told, so a reader's panel asks nothing.
     *
     * @return void
     */
    public function test_the_props_say_the_viewers_access_to_the_usage(): void {
        $this->resetAfterTest();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $structures = ['contextid' => 1, 'cancreate' => false, 'canscalespage' => false];
        $words = static fn(): array =>
            hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [])['usageaccess'];
        $this->setUser($this->getDataGenerator()->create_user());
        $this->assertSame(['courses' => 'none', 'activities' => 'none', 'templates' => 'none'], $words());
        // The control.
        $this->setAdminUser();
        $this->assertSame(['courses' => 'all', 'activities' => 'all', 'templates' => 'all'], $words());
    }

    /**
     * The framework's description reaches the panel formatted, without what could run, and as nothing when it says nothing.
     *
     * @return void
     */
    public function test_the_framework_describes_itself_in_trusted_markup(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $described = static function (string $text, int $format = FORMAT_HTML) use ($generator): string {
            $framework = $generator->create_framework(['description' => $text, 'descriptionformat' => $format]);
            return hub_map::framework_facts($framework, 0, true)['description'];
        };
        $html = $described('<p>Reviewed <em>every</em> year.</p><script>alert(1)</script><img src="x" onerror="alert(2)">');
        $this->assertStringContainsString('<em>every</em>', $html);
        $this->assertStringNotContainsString('alert(', $html);
        // The format is the stored one.
        $this->assertStringContainsString('<strong>every</strong>', $described('Reviewed **every** year.', FORMAT_MARKDOWN));
        $this->assertSame('', $described('<p> </p><p><br></p>'));
        $this->assertSame('', $described(''));
    }

    /**
     * The props carry the lens only from the allowlist: anything else the caller passes is none.
     *
     * @return void
     */
    public function test_the_props_carry_a_known_lens_only(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $structures = ['contextid' => 1, 'cancreate' => false, 'canscalespage' => false];
        $props = static fn(string $lens): array =>
            hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [], $lens);
        $this->assertSame('rules', $props('rules')['lens']);
        $this->assertSame('none', $props('everything')['lens']);
        $this->assertSame('none', hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [])['lens']);
    }

    /**
     * The props say whether a plugin listens for the panel's companion sections: not with no listener, yes with one,
     * so a site without a companion never asks for them.
     *
     * @return void
     */
    public function test_the_props_say_whether_a_plugin_adds_panel_sections(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $structures = ['contextid' => 1, 'cancreate' => false, 'canscalespage' => false];
        require_once(__DIR__ . '/../fixtures/hook/panel_sections_listener.php');

        \core\di::set(\core\hook\manager::class, \core\hook\manager::phpunit_get_instance([]));
        $this->assertFalse(hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [])['sections']);
        \core\di::set(\core\hook\manager::class, \core\hook\manager::phpunit_get_instance([
            'local_dimensions' => __DIR__ . '/../fixtures/hook/panel_sections_hooks.php',
        ]));
        $this->assertTrue(hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [])['sections']);
    }

    /**
     * The bulk dock's appearance choices reach a manager only, each select's options in its own order and plain, so
     * position + 1 is what the bulk service takes; a reader, who has no dock, gets none.
     *
     * @return void
     */
    public function test_the_props_carry_the_appearance_options_to_a_manager_only(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        \local_dimensions\helper::ensure_custom_fields_exist(\local_dimensions\helper::AREA_COMPETENCY);
        \local_dimensions\customfield\competency_handler::create()->reset_configuration_cache();
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();
        $structures = ['contextid' => 1, 'cancreate' => false, 'canscalespage' => false];

        $this->assertNull(hub_map::props($framework, 0, [], 0, false, null, 'both', $structures, self::SITE, [])['appearance']);
        $options = hub_map::props($framework, 0, [], 0, true, null, 'both', $structures, self::SITE, [])['appearance'];
        $this->assertSame(['tag1', 'tag2', 'type'], array_keys($options));
        $this->assertSame(['Edit me 1', 'Edit me 2', 'Edit me 3'], $options['tag1']);
        $this->assertSame('Activities', $options['type'][0]);
    }

    /**
     * A kept link to hubv2.php lands on the hub's map view, carrying only what it gave.
     *
     * @return void
     */
    public function test_the_retired_address_lands_on_the_map_with_what_it_carried(): void {
        $this->resetAfterTest();
        $bare = hub_map::legacy_url('', 0, 0);
        $this->assertStringEndsWith('/local/dimensions/central.php', $bare->out_omit_querystring());
        $this->assertSame(['tab' => 'structure', 'view' => 'map'], $bare->params());

        $this->assertSame(
            ['tab' => 'structure', 'view' => 'map', 'contexttype' => 'coursecat', 'categoryid' => '7', 'frameworkid' => '23'],
            hub_map::legacy_url('coursecat', 7, 23)->params()
        );
        $this->assertSame(
            ['tab' => 'structure', 'view' => 'map', 'contexttype' => 'system'],
            hub_map::legacy_url('system', 0, -4)->params()
        );
        // An unknown context type is not carried: the hub would read it as the site anyway.
        $this->assertArrayNotHasKey('contexttype', hub_map::legacy_url('module', 0, 0)->params());
    }

    /**
     * hubv2.php passes the hub's own gate before it redirects, so whoever the old page refused is
     * refused the same way and is never told where the redirect would go.
     *
     * A page that redirects cannot be run under PHPUnit (redirect() throws there), so this reads the
     * script: the gate and the competencies check come first, and nothing is written before them.
     * settings_registration_test holds who passes the gate.
     *
     * @return void
     */
    public function test_the_retired_page_passes_the_hub_gate_before_it_redirects(): void {
        $source = (string) file_get_contents(__DIR__ . '/../../hubv2.php');

        $gate = strpos($source, "admin_externalpage_setup('local_dimensions_central');");
        $enabled = strpos($source, 'api::require_enabled();');
        $redirect = strpos($source, 'redirect(');
        $this->assertNotFalse($gate, 'hubv2.php does not set up the hub\'s Site administration page');
        $this->assertNotFalse($enabled, 'hubv2.php does not require competencies to be enabled');
        $this->assertNotFalse($redirect, 'hubv2.php does not redirect');
        $this->assertLessThan($enabled, $gate);
        $this->assertLessThan($redirect, $enabled);
        // Nothing before the gate reads a parameter or writes output.
        $before = substr($source, 0, $gate);
        foreach (['optional_param', 'required_param', 'echo', '$OUTPUT', 'print'] as $call) {
            $this->assertStringNotContainsString($call, $before, "hubv2.php calls {$call} before its gate");
        }
        $this->assertStringNotContainsString('local_dimensions_centralv2', $source);
    }

    /**
     * The hub's page writes nothing: an address opens a tab, a view or a structure, and what a viewer keeps is written by the
     * page's script alone. The classic hub's address saved its mode as it was opened.
     *
     * @return void
     */
    public function test_the_hub_page_writes_nothing_as_it_is_opened(): void {
        $source = (string) file_get_contents(__DIR__ . '/../../central.php');
        $this->assertStringContainsString("optional_param('tab', '', PARAM_ALPHA)", $source, 'Control: the page was read');
        foreach (['set_user_preference', 'unset_user_preference', 'sesskey', 'redirect(', 'set_config', '$DB'] as $write) {
            $this->assertStringNotContainsString($write, $source);
        }
    }
}
