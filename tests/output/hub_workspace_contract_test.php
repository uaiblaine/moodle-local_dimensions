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

use local_dimensions\output\dynamictabs\structure;
use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * Pins what the Competencies tab's three sides must agree on for the workspace views, read out of
 * their files: the server (structure::VIEWS), the tab's AMD modules and the React workspace.
 *
 * Nothing runs either script under PHPUnit, so a name on one side only would pass every other gate
 * and break the page: a view the switch offers but the server refuses, a layout event the workspace
 * never hears, a width the stylesheet never reads.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class hub_workspace_contract_test extends \basic_testcase {
    /**
     * A file of the plugin.
     *
     * @param string $path The path from the plugin's root.
     * @return string The source.
     */
    private function source(string $path): string {
        $source = file_get_contents(__DIR__ . '/../../' . $path);
        $this->assertIsString($source, "{$path} was not read");
        return $source;
    }

    /**
     * The quoted strings of a constant's array literal.
     *
     * @param string $source The source.
     * @param string $name The constant's name.
     * @return string[] The values, in order.
     */
    private function list_of(string $source, string $name): array {
        $this->assertSame(
            1,
            preg_match('/const ' . $name . '(?::[^=]+)? = \[([^\]]*)\]/', $source, $match),
            "No {$name} list was found."
        );
        preg_match_all("/'([a-z]+)'/", $match[1], $values);
        return $values[1];
    }

    /**
     * The view switch, the saved preference and the workspace know the same views as the server.
     *
     * Change that must make it fail: drop 'both' from VIEWS in amd/src/central/structure.js.
     *
     * @return void
     */
    public function test_every_side_knows_the_same_views(): void {
        $this->assertSame(['list', 'outline', 'map', 'both'], structure::VIEWS);
        $this->assertSame(['outline', 'map', 'both'], structure::WORKSPACE_VIEWS);
        $this->assertSame([], array_values(array_diff(structure::WORKSPACE_VIEWS, structure::VIEWS)));

        $switch = $this->source('amd/src/central/structure.js');
        $this->assertSame(structure::VIEWS, $this->list_of($switch, 'VIEWS'));
        $this->assertSame(structure::WORKSPACE_VIEWS, $this->list_of($switch, 'WORKSPACE_VIEWS'));
        $this->assertSame(structure::VIEWS, $this->list_of($this->source('amd/src/central/preferences.js'), 'STRUCTURE_VIEWS'));
        $this->assertSame(structure::WORKSPACE_VIEWS, $this->list_of($this->source('js/esm/src/hubv2/selection.ts'), 'LAYOUTS'));
    }

    /**
     * The server, the saved preference and the workspace know the same lenses, and the page passes the address's
     * lens to the tab's pane.
     *
     * Change that must make it fail: drop 'relations' from STRUCTURE_LENSES in amd/src/central/preferences.js.
     *
     * @return void
     */
    public function test_every_side_knows_the_same_lenses(): void {
        $this->assertSame(['none', 'usage', 'rules', 'relations'], hub_map::LENSES);
        $this->assertSame(hub_map::LENSES, $this->list_of($this->source('js/esm/src/hubv2/insights.ts'), 'LENSES'));
        $this->assertSame(hub_map::LENSES, $this->list_of($this->source('amd/src/central/preferences.js'), 'STRUCTURE_LENSES'));
        $central = $this->source('central.php');
        $this->assertStringContainsString("optional_param('lens', '', PARAM_ALPHA)", $central);
        $this->assertStringContainsString("['name' => 'lens', 'value' => \$lens]", $central);
        $this->assertStringContainsString("'lens' => \$lens,", $central);
        // The workspace keeps the pane's data in step, so a reload of the pane opens the lens shown last.
        $this->assertStringContainsString('pane.dataset.lens = next;', $this->source('js/esm/src/hubv2/Hub.tsx'));
    }

    /**
     * The switch tells the workspace its layout by the event the workspace listens for.
     *
     * Change that must make it fail: rename LAYOUT_EVENT in js/esm/src/hubv2/selection.ts.
     *
     * @return void
     */
    public function test_the_switch_and_the_workspace_name_the_same_layout_event(): void {
        $pattern = "/const LAYOUT_EVENT = '([^']+)';/";
        $this->assertSame(1, preg_match($pattern, $this->source('amd/src/central/structure.js'), $switch));
        $this->assertSame(1, preg_match($pattern, $this->source('js/esm/src/hubv2/selection.ts'), $workspace));
        $this->assertSame($switch[1], $workspace[1]);
        // The switch sends it and the workspace listens for it, each by its constant.
        $this->assertStringContainsString('new CustomEvent(LAYOUT_EVENT', $this->source('amd/src/central/structure.js'));
        $this->assertStringContainsString('addEventListener(LAYOUT_EVENT', $this->source('js/esm/src/hubv2/Hub.tsx'));
    }

    /**
     * An outline row never overflows its pane, draws each part of its end whole or not at all, and cuts its name last.
     *
     * The list scrolls vertically only and each row clips. The name asks for its own width and the end for none, so the end
     * gets what the name leaves; it wraps, and a part that does not fit is on a second line, which is clipped. Without the
     * empty item in front the first part would never wrap, and a count of 24 would be drawn as a 2.
     *
     * A lens's and the checker's marks stand outside that end, since the person has just asked for them.
     *
     * Changes that must make it fail: let the parts of the end shrink; take its wrapping or the empty item away; draw the
     * lens's marks inside the end.
     *
     * @return void
     */
    public function test_an_outline_row_draws_its_end_whole_or_not_at_all(): void {
        $css = $this->source('styles.css');
        $rule = function (string $selector) use ($css): string {
            $this->assertSame(
                1,
                preg_match('/\n' . preg_quote($selector, '/') . ' \{([^}]*)\}/', $css, $m),
                "No {$selector} rule was found."
            );
            return $m[1];
        };
        $expected = [
            '.local-dimensions-hubv2-tree' => ['overflow-x: hidden;'],
            '.local-dimensions-hubv2-orow' => ['overflow: hidden;', 'min-width: 0;'],
            '.local-dimensions-hubv2-oname' => [
                'flex: 0 1 auto;', 'min-width: 0;', 'text-overflow: ellipsis;', 'white-space: nowrap;',
            ],
            '.local-dimensions-hubv2-oend' => [
                'flex: 1 1 0;', 'flex-flow: row-reverse wrap;', 'min-width: 0;', 'height: 1.25rem;', 'overflow: hidden;',
            ],
            '.local-dimensions-hubv2-ometa' => ['flex: none;', 'height: 1.25rem;'],
            '.local-dimensions-hubv2-findmark' => ['flex: none;'],
            ".local-dimensions-hubv2-oend::before,\n.local-dimensions-hubv2-oextra::before" => [
                'flex: none;', 'width: 0;', 'height: 1.25rem;', 'content: "";',
            ],
        ];
        foreach ($expected as $selector => $declarations) {
            foreach ($declarations as $declaration) {
                $this->assertStringContainsString($declaration, $rule($selector), $selector);
            }
        }
        $outline = $this->source('js/esm/src/hubv2/Outline.tsx');
        $pattern = '/const RowEnd = .*?\n(            <span className="local-dimensions-hubv2-oend".*?\n            <\/span>)/s';
        $this->assertSame(1, preg_match($pattern, $outline, $end));
        $this->assertStringContainsString('? null : shown}', $end[1]);
        $this->assertStringNotContainsString('LensMeta', $end[1]);
        $this->assertStringContainsString('<LensMeta mark={mark} findings={findings} />', $outline);
        // The rule is a mark in the row: its label is never drawn there, only said in the description.
        $this->assertDoesNotMatchRegularExpression('/ometa-rule[^\n]*\n?[^\n]*\{part\.label\}/', $outline);
    }

    /**
     * The width from which the first competencies carry three buttons is a number of its own, which a new first width of the
     * outline does not move: it is also what the panel's divider leaves the outline.
     *
     * Change that must make it fail: work WHOLE_TOOLBAR out from OUTLINE_WIDTH again.
     *
     * @return void
     */
    public function test_the_toolbars_width_does_not_follow_the_first_width(): void {
        $source = $this->source('js/esm/src/hubv2/outlinewidth.ts');
        $this->assertStringContainsString("\nexport const WHOLE_TOOLBAR = 240;\n", $source);
        $this->assertStringContainsString('initial: 360,', $source);
        $this->assertStringContainsString('Math.min(WHOLE_TOOLBAR, outline)', $this->source('js/esm/src/hubv2/panelwidth.ts'));
    }

    /**
     * The outline's display options write the members of the preference that the classic list reads, one for each, and the
     * rule is shown until it is turned off, as the server has it.
     *
     * Change that must make it fail: name another member in DISPLAY_MEMBERS, or read a rule never chosen as turned off.
     *
     * @return void
     */
    public function test_the_display_options_are_the_classic_lists(): void {
        $rows = $this->source('js/esm/src/hubv2/outlinerows.ts');
        $this->assertStringContainsString("{idnumber: 'id', taxonomy: 'tax', rule: 'rule'};", $rows);
        $this->assertStringContainsString('rule: kept.rule !== false', $rows);
        $this->assertStringContainsString(
            '{structure: {[DISPLAY_MEMBERS[option]]: next[option]}}',
            $this->source('js/esm/src/hubv2/Hub.tsx')
        );
        // The page's store holds the three, and has the rule on before anybody chooses; preferences_test holds the server's.
        $store = $this->source('amd/src/central/preferences.js');
        foreach (['id: false', 'tax: false', 'rule: true'] as $member) {
            $this->assertMatchesRegularExpression("/structure: \{[^}]*\b{$member}/", $store);
        }
    }

    /**
     * The width of each pane reaches the stylesheet through the one custom property both name.
     *
     * The transport has three ends: the stylesheet declares the property's default on the workspace's root,
     * `.local-dimensions-hubv2-layout`, at the pane's own first width (outlinewidth.ts, panelwidth.ts); the workspace
     * writes the width drawn inline on that same root, which wins over the sheet; and the pane's rule reads it. A name
     * or a default changed at one end only would leave the pane at a width nobody chose, and no other gate reads the
     * chain.
     *
     * Changes that must make it fail: rename a property in its pane's rule of styles.css; move the inline style off the
     * root's element in Hub.tsx; change a default at one end.
     *
     * @return void
     */
    public function test_the_widths_of_the_panes_reach_the_stylesheet(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $css = $this->source('styles.css');
        // The root's opening tag carries the style; other attributes it holds (its ref, the workspace's own
        // key handler) follow it on the same tag, so the style cannot move to another element.
        $this->assertMatchesRegularExpression(
            "/const rootclasses = \['local-dimensions-hubv2-layout',[^\n]*\n(?:[^\n]*\n){0,11}"
                . "\s*<div className=\{rootclasses\.join\(' '\)\} style=\{widthstyle\}(?: [a-zA-Z]+=\{[a-zA-Z]+\})*>/",
            $hub
        );
        $this->assertSame(1, preg_match('/const widthstyle = \{(.*?)\n    \} as CSSProperties;/s', $hub, $style));
        $this->assertSame(1, preg_match('/\n\.local-dimensions-hubv2-layout \{([^}]*)\}/', $css, $root));
        $panes = [
            'WIDTH_PROPERTY' => [
                'outline',
                'outlinewidth.ts',
                '\.local-dimensions-hubv2-layout-both \.local-dimensions-hubv2-outline',
            ],
            'PANEL_WIDTH_PROPERTY' => ['panel', 'panelwidth.ts', '\.local-dimensions-hubv2-panel'],
        ];
        foreach ($panes as $constant => [$pane, $module, $selector]) {
            $this->assertSame(1, preg_match("/const {$constant} = '(--local-dimensions-hubv2-[a-z-]+)';/", $hub, $m), $pane);
            $property = preg_quote($m[1], '/');
            // The inline style, on the root it renders (\x60 is the template literal's quote, which the coding standard
            // keeps out of PHP strings).
            $this->assertMatchesRegularExpression("/\[{$constant}\]: \x60\\$\{side\.{$pane}\.width\}px\x60/", $style[1]);
            $declared = preg_match("/{$property}: (\d+)px;/", $root[1], $default);
            $this->assertSame(1, $declared, "The root declares no {$pane} default.");
            $this->assertSame(1, preg_match('/initial: (\d+)/', $this->source("js/esm/src/hubv2/{$module}"), $initial));
            $this->assertSame($initial[1], $default[1], "The sheet's default and the divider's differ: {$pane}.");
            $this->assertMatchesRegularExpression("/\n{$selector} \{[^}]*width: var\({$property}\);/", $css);
        }
    }

    /**
     * The server saves the widths the dividers offer, and no other.
     *
     * Change that must make it fail: raise the panel's maximum in js/esm/src/hubv2/panelwidth.ts.
     *
     * @return void
     */
    public function test_the_server_and_the_dividers_know_the_same_bounds(): void {
        $modules = ['outlinewidth' => 'OUTLINE_WIDTH', 'panelwidth' => 'PANEL_WIDTH'];
        $this->assertSame(array_keys($modules), array_keys(hub_map::PANE_WIDTHS));
        foreach ($modules as $member => $constant) {
            $source = $this->source("js/esm/src/hubv2/{$member}.ts");
            $this->assertSame(1, preg_match("/const {$constant}: PaneSize = \{[^}]*minimum: (\d+), maximum: (\d+)/", $source, $m));
            $this->assertSame(hub_map::PANE_WIDTHS[$member], [(int) $m[1], (int) $m[2]], $member);
            // The page's store knows the member, and writes it only after its choice.
            $store = $this->source('amd/src/central/preferences.js');
            $this->assertMatchesRegularExpression("/structure: \{[^}]*\b{$member}: 0/", $store);
            $this->assertContains($member, $this->list_of($store, 'CHOSEN_ONLY'));
        }
    }

    /**
     * The panes stand one under the other by the workspace's own width, which a class says, and never by the window's:
     * the theme's drawers take their part of it.
     *
     * @return void
     */
    public function test_the_panes_stack_by_a_class(): void {
        $css = $this->source('styles.css');
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString("rootclasses.push('local-dimensions-hubv2-stacked')", $hub);
        $this->assertMatchesRegularExpression(
            '/\.local-dimensions-hubv2-stacked \.local-dimensions-hubv2-panes \{\s*flex-direction: column;/',
            $css
        );
        // The control: there are such blocks in the sheet, the classic list's among them.
        $blocks = preg_split('/\n(?=@media)/', $css);
        $wide = array_filter($blocks, static fn(string $block): bool => str_starts_with($block, '@media (max-width: 991.98px)'));
        $this->assertNotEmpty($wide);
        foreach ($wide as $block) {
            $this->assertStringNotContainsString('hubv2', substr($block, 0, (int) strpos($block, "\n}")));
        }
    }

    /**
     * What the viewer chose of the panes is read from the page's own store when it has it, since the tab may be drawn again
     * before the server hears of the last choice; but never over what they chose in this very workspace. The width an earlier
     * version kept in the browser is taken from it only once there is a store to keep it in.
     *
     * @return void
     */
    public function test_the_store_has_the_word_over_the_props(): void {
        $panes = $this->source('js/esm/src/hubv2/usepanes.ts');
        $guard = strpos($panes, 'if (!preferences.isInitialised()) {');
        $this->assertNotFalse($guard);
        $takes = [
            'const choice = {...preferences.getDisplay().structure, ...chosen.current};',
            'const kept = takeStoredWidth();',
            'setPanel(Number(choice.panelwidth));',
            'setHidden(choice.panelhidden === true);',
            'setOutline(outline || stored);',
        ];
        foreach ($takes as $taken) {
            $this->assertGreaterThan($guard, (int) strpos($panes, $taken), $taken);
        }
        $store = $this->source('amd/src/central/preferences.js');
        $this->assertStringContainsString('export const isInitialised = () => initialised;', $store);
        $this->assertSame(1, preg_match('/\nexport const init = .*?\n\};/s', $store, $init));
        $this->assertStringContainsString('initialised = true;', $init[0]);
        $this->assertSame(1, substr_count($store, 'initialised = true;'));
    }

    /**
     * Where a competency is used is asked for only while the panel, which alone shows it, is drawn and not filled by the
     * checker, whose walk selects one competency after another: the activities cost the server every course they are in. When
     * it is asked is held by useusage.test.tsx, and what the panel shows by panelstate.test.ts and usepanes.test.tsx; here,
     * that the workspace passes that on, and has no other way to ask.
     *
     * Change that must make it fail: pass true, or side.drawn, in place of side.describes in js/esm/src/hubv2/Hub.tsx.
     *
     * @return void
     */
    public function test_a_hidden_panel_asks_for_no_usage(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertSame(1, substr_count($hub, 'useUsage(props.usageaccess, side.describes);'));
        $this->assertStringNotContainsString('readUsage', $hub);
        // The sections other plugins add stand in the panel alone too.
        $this->assertSame(1, substr_count($hub, 'useSections(props.sections === true, side.describes);'));
        $this->assertStringNotContainsString('panelSections', $hub);
        $this->assertStringContainsString('panelSections(', $this->source('js/esm/src/hubv2/usesections.ts'));
        // The control: the hook is what asks.
        $this->assertStringContainsString('readUsage(', $this->source('js/esm/src/hubv2/useusage.ts'));
    }
}
