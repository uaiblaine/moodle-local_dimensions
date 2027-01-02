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
 * Tests for the Competency hub view-state user preferences.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

use advanced_testcase;
use PHPUnit\Framework\Attributes\CoversMethod;

/**
 * Unit tests for the preference callback, helper reader and uninstall purge.
 */
#[CoversMethod(\local_dimensions\helper::class, 'get_central_prefs')]
#[CoversMethod(\local_dimensions\helper::class, 'purge_user_preferences')]
final class preferences_test extends advanced_testcase {
    /**
     * The lib callback declares every preference with the expected type and owner gate.
     *
     * @return void
     */
    public function test_user_preferences_callback_declares_every_preference(): void {
        global $CFG;
        require_once($CFG->dirroot . '/local/dimensions/lib.php');
        $prefs = local_dimensions_user_preferences();
        $expected = [
            constants::PREF_CENTRAL_NAV,
            constants::PREF_CENTRAL_DISPLAY,
            constants::PREF_LEARNER_VIEW,
            constants::PREF_LEARNER_FAV,
            constants::PREF_LEARNER_HERO,
        ];
        foreach ($expected as $name) {
            $this->assertArrayHasKey($name, $prefs);
            $this->assertSame(PARAM_RAW, $prefs[$name]['type']);
            $this->assertSame(
                [\core_user::class, 'is_current_user'],
                $prefs[$name]['permissioncallback']
            );
        }
    }

    /**
     * With nothing stored, defaults are returned (Competencies / system, rule on).
     *
     * @return void
     */
    public function test_get_central_prefs_returns_defaults_when_unset(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $prefs = helper::get_central_prefs();
        $this->assertSame('structure', $prefs['nav']['tab']);
        $this->assertSame('system', $prefs['nav']['contexttype']);
        $this->assertSame(0, $prefs['nav']['categoryid']);
        $this->assertTrue($prefs['display']['structure']['rule']);
        $this->assertFalse($prefs['display']['structure']['tax']);
        $this->assertFalse($prefs['display']['modalexpanded']);
        $this->assertFalse($prefs['display']['classicgone']);
        $this->assertSame('', $prefs['display']['structure']['view']);
        $this->assertSame('', $prefs['display']['structure']['lens']);
        // The Learning plans tab opens on the whole site, and nothing of it was chosen.
        $this->assertTrue($prefs['nav']['wholesite']);
        $nobody = ['sort' => '', 'outlinewidth' => 0, 'panelwidth' => 0, 'panelhidden' => null];
        $this->assertSame($nobody, $prefs['display']['plans']);
    }

    /**
     * Stored values are read and coerced to the right types; unset keys keep defaults.
     *
     * @return void
     */
    public function test_get_central_prefs_reads_and_sanitises_stored_values(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_user_preference(constants::PREF_CENTRAL_NAV, json_encode([
            'tab' => 'plans', 'contexttype' => 'coursecat', 'categoryid' => '7',
            'frameworkid' => '3', 'templateid' => '9', 'wholesite' => false,
        ]), $USER->id);
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode([
            'structure' => ['tax' => true, 'rule' => false],
            'plansshowdisabled' => true,
            'modalexpanded' => true,
        ]), $USER->id);
        $prefs = helper::get_central_prefs();
        $this->assertSame('plans', $prefs['nav']['tab']);
        $this->assertSame('coursecat', $prefs['nav']['contexttype']);
        $this->assertSame(7, $prefs['nav']['categoryid']);
        $this->assertSame(3, $prefs['nav']['frameworkid']);
        $this->assertSame(9, $prefs['nav']['templateid']);
        $this->assertFalse($prefs['nav']['wholesite']);
        $this->assertTrue($prefs['display']['structure']['tax']);
        $this->assertFalse($prefs['display']['structure']['rule']);
        $this->assertFalse($prefs['display']['structure']['id']);
        $this->assertTrue($prefs['display']['plansshowdisabled']);
        $this->assertTrue($prefs['display']['modalexpanded']);
    }

    /**
     * Corrupt JSON and wrong-shaped sections fall back to defaults without error.
     *
     * @return void
     */
    public function test_get_central_prefs_falls_back_on_corrupt_data(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_user_preference(constants::PREF_CENTRAL_NAV, 'not-json', $USER->id);
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode([
            'structure' => 'wrong-shape',
        ]), $USER->id);
        $prefs = helper::get_central_prefs();
        $this->assertSame('structure', $prefs['nav']['tab']);
        $this->assertTrue($prefs['display']['structure']['rule']);
    }

    /**
     * An unknown tab value is rejected in favour of the default, and the Structures tab of before opens Competencies.
     *
     * @return void
     */
    public function test_get_central_prefs_rejects_unknown_tab(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        foreach (['bogus', 'frameworks'] as $tab) {
            set_user_preference(constants::PREF_CENTRAL_NAV, json_encode(['tab' => $tab]), $USER->id);
            $this->assertSame('structure', helper::get_central_prefs()['nav']['tab']);
        }
    }

    /**
     * The Competencies tab's saved view is none ('') by default, any of the three views when stored, and
     * none for anything else stored, whatever its type, the classic list included: the tab's default then applies.
     *
     * @return void
     */
    public function test_get_central_prefs_sanitises_the_saved_view(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->assertSame('', helper::get_central_prefs()['display']['structure']['view']);

        $stored = static function ($view) use ($USER): string {
            set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['structure' => ['view' => $view]]), $USER->id);
            return helper::get_central_prefs()['display']['structure']['view'];
        };
        foreach (['outline', 'map', 'both'] as $view) {
            $this->assertSame($view, $stored($view));
        }
        foreach (['list', 'MAP', 'canvas', '', '<b>map</b>', 'Both', 'classic', 1, true, null, ['map'], ['both']] as $value) {
            $this->assertSame('', $stored($value), 'Stored ' . json_encode($value));
        }
        // The other structure toggles are read beside it, untouched.
        set_user_preference(
            constants::PREF_CENTRAL_DISPLAY,
            json_encode(['structure' => ['view' => 'map', 'tax' => true]]),
            $USER->id
        );
        $structure = helper::get_central_prefs()['display']['structure'];
        $this->assertSame('map', $structure['view']);
        $this->assertTrue($structure['tax']);
        $this->assertTrue($structure['rule']);
    }

    /**
     * The workspace's saved lens is none ('') by default, any of the four lenses when stored, and none for anything
     * else stored, whatever its type; the toggles beside it are read untouched.
     *
     * @return void
     */
    public function test_get_central_prefs_sanitises_the_saved_lens(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        $stored = static function ($lens) use ($USER): string {
            set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['structure' => ['lens' => $lens]]), $USER->id);
            return helper::get_central_prefs()['display']['structure']['lens'];
        };
        foreach (['none', 'usage', 'rules', 'relations'] as $lens) {
            $this->assertSame($lens, $stored($lens));
        }
        foreach (['Usage', 'heatmap', '', '<b>usage</b>', 1, true, null, ['rules'], 'usage '] as $value) {
            $this->assertSame('', $stored($value), 'Stored ' . json_encode($value));
        }
        set_user_preference(
            constants::PREF_CENTRAL_DISPLAY,
            json_encode(['structure' => ['lens' => 'rules', 'view' => 'map', 'tax' => true]]),
            $USER->id
        );
        $structure = helper::get_central_prefs()['display']['structure'];
        $this->assertSame('rules', $structure['lens']);
        $this->assertSame('map', $structure['view']);
        $this->assertTrue($structure['tax']);
    }

    /**
     * The widths of the workspace's panes are whole numbers within their bounds, or 0 for the first one, and its panel is
     * drawn unless a true was stored; the toggles beside them are read untouched.
     *
     * @return void
     */
    public function test_get_central_prefs_sanitises_the_panes(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        $stored = static function (string $member, $value) use ($USER) {
            $structure = [$member => $value, 'tax' => true];
            set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['structure' => $structure]), $USER->id);
            $read = helper::get_central_prefs()['display']['structure'];
            self::assertTrue($read['tax']);
            return $read[$member];
        };
        foreach (['outlinewidth' => [200, 560], 'panelwidth' => [280, 640]] as $member => [$least, $most]) {
            foreach ([0, $least, 400, $most] as $width) {
                $this->assertSame($width, $stored($member, $width), $member);
            }
            foreach ([$least - 1, $most + 1, -300, 100000, '400', 400.5, true, null, [400]] as $value) {
                $this->assertSame(0, $stored($member, $value), "$member: " . json_encode($value));
            }
        }
        $this->assertTrue($stored('panelhidden', true));
        foreach ([false, 'true', 1, null, [true]] as $value) {
            $this->assertFalse($stored('panelhidden', $value), json_encode($value));
        }
        // With nothing stored.
        unset_user_preference(constants::PREF_CENTRAL_DISPLAY, $USER->id);
        $structure = helper::get_central_prefs()['display']['structure'];
        $this->assertSame([0, 0, false], [$structure['outlinewidth'], $structure['panelwidth'], $structure['panelhidden']]);
    }

    /**
     * What the classic hub alone read is told to nobody, nor what the Learning plans tab read before its workspace, and the
     * mark that it is gone only when the upgrade made it: a mark is true and nothing else.
     *
     * @return void
     */
    public function test_get_central_prefs_tells_nothing_of_the_classic_hub_but_that_it_is_gone(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        $read = static function (array $stored) use ($USER): array {
            set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode($stored), $USER->id);
            return helper::get_central_prefs()['display'];
        };
        $display = $read([
            'classic' => true,
            'frameworksshowhidden' => true,
            'structure' => ['showhidden' => true, 'view' => 'list', 'tax' => true],
            'panels' => ['structure' => true, 'planslist' => false],
            'planslist' => ['id' => true],
            'plansdetail' => ['path' => true],
        ]);
        $this->assertSame('', $display['structure']['view']);
        $this->assertTrue($display['structure']['tax'], 'Control: what is still read');
        $this->assertTrue($display['structure']['showhidden'], 'Control: the workspace\'s list of structures reads it');
        $this->assertFalse($display['classicgone']);
        foreach (['classic', 'frameworksshowhidden', 'panels', 'planslist', 'plansdetail'] as $name) {
            $this->assertArrayNotHasKey($name, $display);
        }

        $this->assertTrue($read(['classicgone' => true])['classicgone']);
        foreach ([false, 1, 'true', null, [true]] as $value) {
            $this->assertFalse($read(['classicgone' => $value])['classicgone'], json_encode($value));
        }
    }

    /**
     * An address or a saved visit names one of the hub's two tabs: the Structures tab of before is Competencies, as is a
     * name of none.
     *
     * @return void
     */
    public function test_a_request_for_the_structures_tab_is_competencies(): void {
        $this->assertSame('plans', helper::central_tab('plans'));
        foreach (['structure', 'frameworks', '', 'bogus', 'Plans'] as $named) {
            $this->assertSame('structure', helper::central_tab($named), $named);
        }
    }

    /**
     * The uninstall purge removes only this plugin's preference rows.
     *
     * @return void
     */
    public function test_purge_user_preferences_removes_only_plugin_rows(): void {
        global $DB, $USER;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_user_preference(constants::PREF_CENTRAL_NAV, json_encode(['tab' => 'plans']), $USER->id);
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode([]), $USER->id);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode(['sort' => 'name']), $USER->id);
        set_user_preference(constants::PREF_LEARNER_FAV, json_encode(['7' => [1, 2]]), $USER->id);
        set_user_preference('somethingelse_pref', 'keep', $USER->id);
        helper::purge_user_preferences();
        $remaining = $DB->count_records_select(
            'user_preferences',
            $DB->sql_like('name', ':p'),
            ['p' => $DB->sql_like_escape('local_dimensions_') . '%']
        );
        $this->assertEquals(0, $remaining);
        $this->assertEquals('keep', get_user_preferences('somethingelse_pref', null, $USER->id));
    }
}
