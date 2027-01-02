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

use local_dimensions\local\template_list;
use local_dimensions\output\dynamictabs\structure;
use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * Pins what the Competencies tab's three sides must agree on for the workspace views, read out of
 * their files: the server (structure::WORKSPACE_VIEWS), the tab's AMD modules and the React workspace.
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
     * An element and what is in it as tests/fixtures/hub_frames.json writes them: a line for each, with its depth, its name, its
     * classes in order, its other attributes and its own words (Skeleton.test.tsx linesOf()).
     *
     * @param \DOMElement $element The element.
     * @param int $depth How deep it is.
     * @return string[] The lines.
     */
    private function lines_of(\DOMElement $element, int $depth = 0): array {
        $classes = preg_split('/\s+/', $element->getAttribute('class'), -1, PREG_SPLIT_NO_EMPTY);
        sort($classes);
        $attributes = [];
        foreach ($element->attributes as $attribute) {
            $value = trim(preg_replace('/\s+/', ' ', $attribute->value));
            if ($attribute->name !== 'class' && $value !== '') {
                $attributes[] = "[{$attribute->name}={$value}]";
            }
        }
        sort($attributes);
        $words = '';
        $children = [];
        foreach ($element->childNodes as $child) {
            if ($child instanceof \DOMElement) {
                array_push($children, ...$this->lines_of($child, $depth + 1));
            } else if ($child instanceof \DOMText) {
                $words .= trim($child->data);
            }
        }
        $line = $depth . ' ' . $element->nodeName . implode('', array_map(static fn(string $name): string => ".{$name}", $classes))
            . implode('', $attributes) . ($words === '' ? '' : " {$words}");
        return [$line, ...$children];
    }

    /**
     * The frame the page draws in the workspace's place is the one the workspace's script draws there while it reads its words,
     * element by element and class by class: the page would move as the one takes the other's place. Both are compared with the
     * same fixture, this one here and the other in js/esm/tests/hubv2/Skeleton.test.tsx.
     *
     * Changes that must make it fail: add a row, a class or a word to one of the two; draw a pane the page is not told of.
     *
     * @return void
     */
    public function test_both_frames_are_one(): void {
        global $PAGE;
        ['wayout' => $wayout, 'pages' => $pages] = json_decode($this->source('tests/fixtures/hub_frames.json'), true);
        $this->assertCount(5, $pages);
        $renderer = $PAGE->get_renderer('core');
        $site = ['type' => 'system', 'name' => '', 'needscategory' => false];
        $facts = array_keys(hub_map::frame(null, $site, 'both', []));
        $this->assertSame(array_keys(hub_map::way_out(\context_system::instance())), array_keys($wayout));
        foreach ($pages as ['name' => $name, 'frame' => $frame, 'tree' => $tree]) {
            // The fixture is what the server tells, and nothing that it does not.
            $told = array_keys($frame);
            sort($told);
            $sorted = $facts;
            sort($sorted);
            $this->assertSame($sorted, $told, $name);
            $html = $renderer->render_from_template(
                'local_dimensions/central/workspace_skeleton',
                ['wayout' => $wayout, 'frame' => $frame]
            );
            $document = new \DOMDocument();
            $document->loadHTML('<?xml encoding="utf-8"?><body>' . $html . '</body>', LIBXML_NOERROR);
            $root = $document->getElementsByTagName('body')->item(0)->getElementsByTagName('div')->item(0);
            $this->assertSame($tree, $this->lines_of($root), $name);
        }
        foreach (['structure', 'plans'] as $tab) {
            $template = $this->source("templates/central/{$tab}.mustache");
            $this->assertStringContainsString('{{> local_dimensions/central/workspace_skeleton}}', $template);
        }
    }

    /**
     * The words of a wait that lasts, or that is over in vain, are shown by the marks the page's script makes, and where no script
     * runs: the stylesheet and the script name the same ones, on the element that the template draws.
     *
     * Changes that must make it fail: rename a mark on one side; leave the grey blocks once the wait is over; show the words from
     * the start.
     *
     * @return void
     */
    public function test_the_wait_is_ended_by_marks_the_stylesheet_reads(): void {
        $css = $this->source('styles.css');
        $context = $this->source('amd/src/central/context.js');
        // Each tab's region has the class, and the name by which the script finds it.
        foreach (['structure', 'plans'] as $tab) {
            $region = '/<div class="local-dimensions-central-structure[^"]*" data-region="' . $tab . '"/';
            $this->assertMatchesRegularExpression($region, $this->source("templates/central/{$tab}.mustache"));
        }
        $regions = '[data-region="structure"], [data-region="plans"]';
        $this->assertStringContainsString("tabRegion: '{$regions}',", $context);
        $this->assertStringContainsString("TAB_REGION = '{$regions}';", $this->source('js/esm/src/hubv2/tabregion.ts'));
        $this->assertStringContainsString("region.dataset.slow = '1';", $context);
        $this->assertStringContainsString("region.dataset.stalled = '1';", $context);
        $marked = '.local-dimensions-central-structure[data-stalled] .local-dimensions-hubv2-';
        $unscripted = 'body:not(.jsenabled) .local-dimensions-hubv2-';
        $this->assertStringContainsString(
            "\n{$marked}framewait,\n{$marked}frameblocks,\n{$unscripted}framewait,\n{$unscripted}frameblocks {\n"
                . "    display: none;\n}",
            $css
        );
        $this->assertStringContainsString("\n{$marked}framelost,\n{$unscripted}framelost {\n    display: inline;", $css);
        $this->assertStringContainsString(
            "\n.local-dimensions-central-structure[data-slow]:not([data-stalled]) .local-dimensions-hubv2-frameslow {\n"
                . '    display: block;',
            $css
        );
        $this->assertMatchesRegularExpression(
            '/\n\.local-dimensions-hubv2-frameslow,\n\.local-dimensions-hubv2-framelost \{\n    display: none;\n\}/',
            $css
        );
    }

    /**
     * What says that a tab is read again is on the page, beside the tabs and in none of them, under the name the script looks for.
     *
     * Changes that must make it fail: rename it on one side; print it nowhere, or before the tabs, where the first one would be
     * the page's own line.
     *
     * @return void
     */
    public function test_the_page_has_the_line_that_says_a_tab_is_read(): void {
        $central = $this->source('central.php');
        $this->assertGreaterThan(
            (int) strpos($central, "render_from_template('core/dynamic_tabs'"),
            (int) strpos($central, "render_from_template('local_dimensions/central/tab_status'")
        );
        $template = $this->source('templates/central/tab_status.mustache');
        $this->assertStringContainsString('role="status" data-region="tab-status" data-loading="', $template);
        $tabs = $this->source('amd/src/central/tabs.js');
        $this->assertStringContainsString("const STATUS = '[data-region=\"tab-status\"]';", $tabs);
        $css = $this->source('styles.css');
        $this->assertSame(1, preg_match("/const LOADING_AT = '([^']+)';/", $tabs, $property));
        $this->assertStringContainsString("    {$property[1]}: 50%;\n", $css);
        $this->assertStringContainsString("    top: var({$property[1]});\n", $css);
        // The cover lies over all that sticks in a narrow workspace.
        $this->assertSame(1, preg_match('/\n\.local-dimensions-central-tab-loading::before \{[^}]*z-index: (\d+);/', $css, $veil));
        $this->assertSame(
            1,
            preg_match('/-hubv2-bar\.local-dimensions-hubv2-bar-stacked \{\s+position: sticky;[^}]*z-index: (\d+);/', $css, $bar)
        );
        $this->assertGreaterThan((int) $bar[1], (int) $veil[1]);
    }

    /**
     * The workspace says what is waited for and what was lost, for both panes, and hands on what the page tells of its link.
     *
     * Changes that must make it fail: draw neither region, or as a part of a pane; never read `linkgone`; let a second press on a
     * card whose children are on their way take the first one's wait, after which the map brings nothing into view; have a reload
     * bring back what was open without saying what was lost of it; tell each branch "Expand all" lost by itself; bring the card of
     * a lost branch into view as if it were its children; let the frame go without noting who had the focus in it.
     *
     * @return void
     */
    public function test_the_workspace_says_what_its_modules_decide(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString('<div className="visually-hidden" role="status">{branches.said}</div>', $hub);
        $this->assertStringContainsString('<div className="visually-hidden" role="alert">{branches.lost}</div>', $hub);
        $this->assertStringContainsString('useLinkGone(rootRef, props.linkgone, labels);', $hub);
        $this->assertStringContainsString('meetLink(target.id);', $hub);
        $this->assertSame(1, preg_match('/\n    const openBranch = .*?\n    \}, \[/s', $hub, $opens));
        $this->assertMatchesRegularExpression('/\|\| asked\(id\)\) \{\s+return;.*revealing\.current = id;/s', $opens[0]);
        $this->assertStringNotContainsString('role="status"', $this->source('js/esm/src/hubv2/Outline.tsx'));
        $this->assertSame(1, preg_match('/await openAgain\(carry, \{.*?\n            \}\);/s', $hub, $again));
        $this->assertMatchesRegularExpression('/\n\s+miss,\n/', $again[0]);
        $this->assertStringContainsString('miss([...lost]', $hub);
        $this->assertStringContainsString('hasBranch(treeRef.current, id) ? branchTarget : lostTarget;', $hub);
        // As the words come, and as they are lost.
        $this->assertSame(1, preg_match('/\nconst Hub = .*/s', $hub, $mount));
        $this->assertMatchesRegularExpression('/noteFocus\(\);[^}]*setLabels\(words\);/', $mount[0]);
        $this->assertMatchesRegularExpression('/noteFocus\(\);\s+setLost\(true\);/', $mount[0]);
    }

    /**
     * The view switch, the saved preference and the workspace know the same views as the server.
     *
     * Change that must make it fail: drop 'both' from WORKSPACE_VIEWS in amd/src/central/structure.js.
     *
     * @return void
     */
    public function test_every_side_knows_the_same_views(): void {
        $this->assertSame(['outline', 'map', 'both'], structure::WORKSPACE_VIEWS);
        $sides = [
            'amd/src/central/structure.js' => 'WORKSPACE_VIEWS',
            'amd/src/central/preferences.js' => 'STRUCTURE_VIEWS',
            'js/esm/src/hubv2/selection.ts' => 'LAYOUTS',
        ];
        foreach ($sides as $file => $name) {
            $this->assertSame(structure::WORKSPACE_VIEWS, $this->list_of($this->source($file), $name), $file);
        }
        // The switch has a cell for each, in that order.
        preg_match_all("/\{view: '([a-z]+)', label: /", $this->source('js/esm/src/hubv2/ViewSwitch.tsx'), $cells);
        $this->assertSame(structure::WORKSPACE_VIEWS, $cells[1]);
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
        // The orders of the templates' list are the server's too.
        $this->assertSame(template_list::SORTS, $this->list_of($this->source('amd/src/central/preferences.js'), 'PLANS_SORTS'));
        // The workspace keeps the pane's data in step, so a reload of the pane opens the lens shown last.
        $this->assertStringContainsString('pane.dataset.lens = next;', $this->source('js/esm/src/hubv2/Hub.tsx'));
    }

    /**
     * The page notes on the tab's pane that an old address of the Structures tab was opened, in the words the workspace reads.
     *
     * Changes that must make it fail: name the note otherwise on one side; read it nowhere, or leave it where there is no list.
     *
     * @return void
     */
    public function test_the_page_and_the_workspace_name_the_old_tab_alike(): void {
        $this->assertStringContainsString(
            "['name' => 'openlist', 'value' => \$tabparam === 'frameworks' ? 1 : '']",
            $this->source('central.php')
        );
        $this->assertStringContainsString('[data-openlist="1"]', $this->source('js/esm/src/hubv2/openlist.ts'));
        $this->assertStringContainsString("const STRUCTURES_TAB = 'frameworks';", $this->source('js/esm/src/hubv2/deeplink.ts'));
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString("useAskedList(rootRef, barlayer === 'structure', ", $hub);
        $this->assertStringContainsString('useNoList(root);', $this->source('js/esm/src/hubv2/EmptyHub.tsx'));
    }

    /**
     * The line about the classic view is drawn for whoever the page says is still to be told.
     *
     * Change that must make it fail: leave the line out of the workspace, draw it for everybody, or have it say to a reader what
     * it says to whoever manages the structure.
     *
     * @return void
     */
    public function test_the_workspace_draws_the_line_about_the_classic_view(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString('<ClassicGone ', $hub);
        $line = substr($hub, (int) strpos($hub, '<ClassicGone '), 250);
        $this->assertStringContainsString('told={props.classicgone}', $line);
        $this->assertStringContainsString('canmanage={framework.canmanage}', $line);
    }

    /**
     * The page settles which tab is open once the tabs are there: the script reads their strip, and core starts at the end of
     * the page. What it settles is in js/esm/tests/hubv2/pagetabs.test.ts.
     *
     * Change that must make it fail: print the script before the tabs, or nowhere.
     *
     * @return void
     */
    public function test_the_tab_is_settled_after_the_strip_is_drawn(): void {
        $central = $this->source('central.php');
        $strip = strpos($central, "render_from_template('core/dynamic_tabs'");
        $this->assertNotFalse($strip);
        $this->assertGreaterThan($strip, (int) strpos($central, "render_from_template('local_dimensions/central/tab_hash'"));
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
        $this->assertStringContainsString('addEventListener(LAYOUT_EVENT', $this->source('js/esm/src/hubv2/useview.ts'));
    }

    /**
     * A card of the map is drawn at the size its layout counts on, with room round it for the lines and for its toolbar.
     *
     * Every pan, the headings and the overview map read CARD; a card drawn at another size has its lines end in the air.
     *
     * Changes that must make it fail: another width in the stylesheet, or in CARD alone; a tighter grid.
     *
     * @return void
     */
    public function test_a_card_is_the_size_the_layout_counts_on(): void {
        $this->assertSame(1, preg_match(
            '/export const CARD = \{width: (\d+), height: (\d+)\};/',
            $this->source('js/esm/src/hubv2/layout.ts'),
            $card
        ));
        $this->assertSame(1, preg_match(
            '/export const GRID: LayoutOptions = \{columnWidth: (\d+), rowHeight: (\d+), groupGap: \d+\};/',
            $this->source('js/esm/src/hubv2/layout.ts'),
            $grid
        ));
        $this->assertSame(
            1,
            preg_match('/\n\.local-dimensions-hubv2-card \{([^}]*)\}/', $this->source('styles.css'), $rule)
        );
        $this->assertStringContainsString("\n    width: {$card[1]}px;\n    height: {$card[2]}px;\n", $rule[1]);
        $this->assertStringContainsString("\n    box-sizing: border-box;\n", $rule[1]);
        // The Design System's room between two cards (node-card.md).
        $this->assertSame([68, 28], [$grid[1] - $card[1], $grid[2] - $card[2]]);
    }

    /**
     * What must be seen far away keeps its width there: the map's canvas carries its zoom, and a card's focus ring and the
     * current card's edge are divided by it.
     *
     * Changes that must make it fail: stop writing the zoom; draw either at a width of its own.
     *
     * @return void
     */
    public function test_the_ring_and_the_current_edge_keep_their_width_at_any_zoom(): void {
        $css = $this->source('styles.css');
        $zoom = 'var(--local-dimensions-hubv2-zoom)';
        $this->assertStringContainsString("\n    --local-dimensions-hubv2-zoom: 1;\n", $css);
        $width = "round(up, calc(var(--local-dimensions-focus-width) / {$zoom}), 1px)";
        $this->assertStringContainsString(
            ".react-flow__node:focus-visible {\n    outline-width: {$width};\n    outline-style: solid;\n"
                . "    outline-color: var(--local-dimensions-focus-ring);\n    outline-offset: calc(2px / {$zoom});\n}",
            $css
        );
        $this->assertStringContainsString(
            "\n.local-dimensions-hubv2-card.local-dimensions-hubv2-selected {\n"
                . "    --local-dimensions-hubv2-card-edge: round(up, calc(2px / {$zoom}), 1px);",
            $css
        );
        $this->assertStringContainsString(
            "const ZOOM_PROPERTY = '--local-dimensions-hubv2-zoom';",
            $this->source('js/esm/src/hubv2/usezoom.ts')
        );
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString('useZoom(canvasRef, panes.map, readViewport, viewfeed.subscribe);', $hub);
        $this->assertStringContainsString('publish={viewfeed.publish}', $hub);
        $this->assertStringContainsString('onMove={onMove}', $this->source('js/esm/src/hubv2/MapCanvas.tsx'));
    }

    /**
     * The map is told of every card that has to stay in the page while it is out of sight, and goes straight to where it is led.
     *
     * keepdrawn.test.ts and MapCanvas.test.tsx hold what comes of it; that the workspace says it is held here alone.
     *
     * Changes that must make it fail: say null for one of them in Hub.tsx; take the map somewhere by a duration of its own and not
     * as the framing says, which on a map of thousands is a flight that has every card made halfway.
     *
     * @return void
     */
    public function test_a_large_map_is_told_what_stays(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertSame(1, preg_match('/<MapCanvas\s([^>]*)\/>/', $hub, $map));
        $facts = ['stop={mapStop.active}', 'current={selected}', 'menu={mapMenu}', 'first={link.chosen}'];
        foreach ($facts as $told) {
            $this->assertStringContainsString($told, $map[1]);
        }
        $this->assertStringContainsString('cards: graph.nodes.length', $hub);
        foreach (glob(dirname(__DIR__, 2) . '/js/esm/src/hubv2/*.ts*') as $file) {
            $calls = '/\.(setCenter|fitView|setViewport)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/';
            preg_match_all($calls, file_get_contents($file), $moves, PREG_SET_ORDER);
            foreach ($moves as [$move, $by]) {
                $this->assertStringNotContainsString('duration', $move, basename($file));
                if ($by !== 'setViewport') {
                    $this->assertStringContainsString('...motion', $move, basename($file));
                }
            }
        }
    }

    /**
     * What the zoom leaves of a card is one answer, given to the cards, to the map and to the legend; and the map is framed over
     * the room of the toolbar that comes to its foot.
     *
     * cardstep.test.ts, Nodes.test.tsx, Legend.test.tsx and footroom.test.ts hold what comes of it; that the workspace hands it on
     * is held here alone.
     *
     * Changes that must make it fail: give one of the three a step of its own, or none; frame the map with no room for the toolbar,
     * or as if every card had children to open.
     *
     * @return void
     */
    public function test_the_zoom_reaches_everything_that_changes_with_it(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString('const step = useViewValue(readViewport, viewfeed.subscribe, stepAt);', $hub);
        $given = '/const canvasActions: CanvasActions = useMemo\(\s*\(\) => \(\{([^}]*)\}\)/';
        $this->assertSame(1, preg_match($given, $hub, $cards));
        $this->assertMatchesRegularExpression('/\bstep, coarse: rowroom\.coarse,/', $cards[1]);
        $this->assertSame(1, preg_match('/<MapCanvas\s([^>]*)\/>/', $hub, $map));
        $this->assertStringContainsString('step={step}', $map[1]);
        $this->assertStringContainsString('view: legend, step,', $hub);
        $this->assertStringContainsString('reserve: comingTools,', $hub);
        $this->assertStringContainsString('opens: !!tree.nodes[selected ?? ROOT]?.haschildren,', $hub);
    }

    /**
     * The library that ships makes a card that is out of sight when it is said to be dragged, and takes from a card's own
     * `handles` where its lines end: a large map has only the cards in sight in the page, and what stays leans on both
     * (mapnodes.ts).
     *
     * They are details of the version vendored in js/esm/vendor/xyflow, and nothing the library promises.
     *
     * Changes that must make it fail: vendor a version that decides on what is in sight in another way.
     *
     * @return void
     */
    public function test_the_library_keeps_a_card_that_is_said_to_be_dragged(): void {
        $library = $this->source('js/esm/vendor/xyflow/xyflow.js');
        // The function that says which cards are in sight: one never measured, one in sight, or one that is dragged.
        $this->assertSame(1, preg_match_all(
            '/\(!(\w+)\.internals\.handleBounds\|\|\w+\|\|\w+>=\w+\|\|\1\.dragging\)&&\w+\.push\(\1\)/',
            $library
        ));
        $this->assertSame(1, preg_match_all(
            '/if\(!(\w+)\.handles\)return \1\.measured\?\w+\?\.internals\.handleBounds:void 0;/',
            $library
        ));
    }

    /**
     * Whatever stands on the map is one of its overlays, which a card that takes the focus is moved clear of (WCAG 2.4.11).
     *
     * Changes that must make it fail: leave one out of OVERLAYS; draw the library's own controls again, which nothing here
     * moves a card clear of; look for them inside React Flow, where the foot is not; draw the cards under the column headings,
     * which have no ground of their own.
     *
     * @return void
     */
    public function test_the_maps_tools_are_kept_clear_of_the_focused_card(): void {
        $framing = $this->source('js/esm/src/hubv2/useframing.ts');
        $this->assertSame(1, preg_match('/export const OVERLAYS =([^;]+);/', $framing, $overlays));
        preg_match_all("/'([^']+)'/", $overlays[1], $written);
        $components = [
            '.local-dimensions-hubv2-colheads' => ['ColumnHeads.tsx', 'className="local-dimensions-hubv2-colheads"'],
            '.local-dimensions-hubv2-capsule--map' => ['Capsule.tsx', "local-dimensions-hubv2-capsule--map'"],
            '.local-dimensions-hubv2-branchcapsule' => ['BranchCapsule.tsx', "'local-dimensions-hubv2-branchcapsule'"],
            '.local-dimensions-hubv2-fartools' => ['MapFoot.tsx', "'local-dimensions-hubv2-fartools'"],
            '.local-dimensions-hubv2-maptools' => ['MapTools.tsx', 'className="local-dimensions-hubv2-maptools"'],
            '.local-dimensions-hubv2-mapnote' => ['MapNote.tsx', 'className="local-dimensions-hubv2-mapnote"'],
            '.local-dimensions-hubv2-legend' => ['Legend.tsx', "'local-dimensions-hubv2-legend'"],
            '.react-flow__minimap' => ['MapFoot.tsx', '<MiniMap '],
            '.local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast' => [
                'MoveToast.tsx',
                "'local-dimensions-hubv2-movetoast'",
            ],
            '.local-dimensions-hubv2-linetools' => ['LineTools.tsx', "'local-dimensions-hubv2-linetools'"],
        ];
        $this->assertSame(array_keys($components), explode(', ', implode('', $written[1])));
        foreach ($components as [$file, $markup]) {
            $this->assertStringContainsString($markup, $this->source("js/esm/src/hubv2/{$file}"), $file);
        }
        $this->assertStringContainsString('canvas.querySelectorAll<HTMLElement>(OVERLAYS)', $framing);
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString("        onEnter: panTo,\n", $hub);
        foreach (['<Controls', '<MiniMap', '<Panel position'] as $library) {
            $this->assertStringNotContainsString($library, $hub);
            $this->assertStringNotContainsString($library, $this->source('js/esm/src/hubv2/MapCanvas.tsx'));
        }
        $css = $this->source('styles.css');
        $this->assertSame(1, preg_match('/\n\.local-dimensions-hubv2-colheads \{[^}]*\n    height: ([\d.]+rem);/', $css, $strip));
        $this->assertStringContainsString(
            "\n.local-dimensions-hubv2-colheads ~ .react-flow .react-flow__pane {\n    clip-path: inset({$strip[1]} 0 0);\n}",
            $css
        );
    }

    /**
     * What the tree and the legend draw small reads as what it stands for: a name is cut at its own end whatever way the page is
     * written, as a card's is, and a dashed swatch has a line thin enough to show its dashes.
     *
     * Changes that must make it fail: leave a cut name to the page's direction; draw the swatch with the card's own edge.
     *
     * @return void
     */
    public function test_what_is_drawn_small_can_be_read(): void {
        $css = $this->source('styles.css');
        // A selector written alone or last in its list.
        foreach (['.local-dimensions-hubv2-oname', '.local-dimensions-hubv2-card-words'] as $cut) {
            $this->assertGreaterThan(0, preg_match_all('/\n' . preg_quote($cut, '/') . ' \{([^}]*)\}/', $css, $found), $cut);
            $this->assertStringContainsString("\n    unicode-bidi: plaintext;\n", implode('', $found[1]), $cut);
        }
        $swatch = '.local-dimensions-hubv2-swatchbox.local-dimensions-hubv2-lens-';
        $this->assertStringContainsString("\n{$swatch}unused,\n{$swatch}cannotfire {\n    border-width: 1px;\n}", $css);
    }

    /**
     * A competency reached by its name alone is selected only once the tree has it, and one that is gone is said to be
     * (goto.test.ts): the workspace has no other way to go to one.
     *
     * On a narrow workspace the sheet goes down with that selection, and not with the press: until the answer comes the focus is
     * in it, and one that is gone leaves it as it was.
     *
     * Changes that must make it fail: select it in reveal() without asking goTo(); leave the sheet up; put it down before goTo().
     *
     * @return void
     */
    public function test_a_competency_that_is_gone_is_not_selected(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertSame(1, preg_match('/\n    const reveal = useCallback\(.*?\n        \}\), \[/s', $hub, $reveal));
        $this->assertStringContainsString('goTo(id, pathids, {', $reveal[0]);
        $this->assertStringContainsString('tellGone(labels);', $reveal[0]);
        $this->assertMatchesRegularExpression('/choose\(found, cause\);\s*lowerSheet\(\'led\'\);\s*\},/', $reveal[0]);
        $this->assertSame(1, substr_count($reveal[0], 'lowerSheet('));
        $this->assertMatchesRegularExpression('/path\.then\(\(pathids\) => reveal\(id, pathids\b/', $hub);
    }

    /**
     * The map's foot is measured where it is drawn, and what must stand clear of it reads the measure: the first view, and the
     * message about a move.
     *
     * Changes that must make it fail: measure it from the workspace, which mounts once; frame the map by a constant again;
     * take the foot out of the slot that sticks above the bulk dock.
     *
     * @return void
     */
    public function test_nothing_stands_under_the_maps_foot(): void {
        $this->assertStringContainsString('    useRoom(box, onRoom);', $this->source('js/esm/src/hubv2/MapFoot.tsx'));
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertStringContainsString('onRoom={setFootroom}', $hub);
        $this->assertStringContainsString("const FOOT_PROPERTY = '--local-dimensions-hubv2-mapfoot';", $hub);
        $this->assertMatchesRegularExpression('/\[FOOT_PROPERTY\]: \W\$\{footroom\}px/', $hub);
        $this->assertMatchesRegularExpression('/useFraming\(\{\s+flow, canvas: canvasRef, foot: footroom, dock: coverroom,/', $hub);
        $map = $this->source('js/esm/src/hubv2/MapCanvas.tsx');
        $this->assertStringContainsString('<ReactFlow<', $map);
        $this->assertDoesNotMatchRegularExpression('/\n\s+fitView(Options)?[\s=]/', $map, 'React Flow would frame it unmeasured.');
        $slot = strstr($hub, '<div className="local-dimensions-hubv2-mapslot">');
        $this->assertNotFalse($slot);
        $this->assertLessThan(strpos($slot, '</div>'), strpos($slot, '<MapFoot'));
        $this->assertLessThan(strpos($slot, '</div>'), strpos($slot, "{message('map')}"));

        $css = $this->source('styles.css');
        $this->assertMatchesRegularExpression('/\n    --local-dimensions-hubv2-mapfoot: [\d.]+rem;\n/', $css);
        $this->assertStringContainsString(
            "\n.local-dimensions-hubv2-mapslot {\n    position: sticky;\n"
                . '    bottom: calc(var(--local-dimensions-hubv2-messagefoot) - 0.5rem);',
            $css
        );
        $this->assertStringContainsString('bottom: calc(1.5rem + var(--local-dimensions-hubv2-mapfoot));', $css);
    }

    /**
     * A lens has its legend in every view, and in one place: on the map while it is drawn, else at the tree's foot.
     *
     * Changes that must make it fail: hand no legend to the outline, or one whatever is drawn; none to the map's foot.
     *
     * @return void
     */
    public function test_the_legend_stands_in_each_view(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertMatchesRegularExpression(
            '/\(legendprops && !panes\.map\s+\? <TreeLegend \{\.\.\.legendprops\}[^:]*: null\)/',
            $hub
        );
        $this->assertStringContainsString('legend={treeLegend()}', $hub);
        $this->assertStringContainsString('legend={legendprops}', $hub);
        $foot = $this->source('js/esm/src/hubv2/MapFoot.tsx');
        $this->assertStringContainsString('{legend ? <Legend {...legend} place="map"', $foot);
        // After the message about a move, which lies over the rows and not over the legend.
        $this->assertMatchesRegularExpression(
            '/<div className="local-dimensions-hubv2-messageslot">\{message\}<\/div>\s+(?:\{line\}\s+)?\{legend\}/',
            $this->source('js/esm/src/hubv2/Outline.tsx')
        );
    }

    /**
     * Moodle's right-to-left flip leaves React Flow's own rules alone.
     *
     * The library places every card from the left, and graph.ts mirrors the tree. Flipped, the canvas's direction and the
     * origins its zoom is drawn from put the cards outside it.
     *
     * Changes that must make it fail: take the marker away; write such a rule after the marked block.
     *
     * @return void
     */
    public function test_the_librarys_rules_are_not_flipped(): void {
        $css = $this->source('styles.css');
        $this->assertSame(1, substr_count($css, "\n/* rtl:begin:ignore */\n"));
        [$before, $rest] = explode("\n/* rtl:begin:ignore */\n", $css);
        [$kept, $after] = explode("\n/* rtl:end:ignore */\n", $rest);
        $placed = '/\.react-flow[^{}]*\{[^}]*(?<![\w-])(?:direction|transform-origin):/';
        $this->assertSame(4, preg_match_all($placed, $kept), 'the canvas, its zoomed layer, the nodes and a node');
        $this->assertDoesNotMatchRegularExpression($placed, $before . $after);
        $this->assertStringContainsString('.react-flow__handle-right {', $kept);
        // What stands on the map mirrors with the page.
        $this->assertStringNotContainsString('.react-flow__minimap', $kept);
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
     * The outline's display options write the members of the preference that the page's store and the server have, one for
     * each, and the rule is shown until it is turned off, as the server has it.
     *
     * Change that must make it fail: name another member in DISPLAY_MEMBERS, or read a rule never chosen as turned off.
     *
     * @return void
     */
    public function test_the_display_options_are_the_stores(): void {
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
     * The server, the page's store and the workspace know the same arrangements of the map, and the store writes one only after
     * its choice.
     *
     * Change that must make it fail: drop 'board' from STRUCTURE_ARRANGEMENTS in amd/src/central/preferences.js.
     *
     * @return void
     */
    public function test_the_arrangements_are_one_list(): void {
        $store = $this->source('amd/src/central/preferences.js');
        $this->assertSame(['columns', 'board'], hub_map::ARRANGEMENTS);
        $this->assertSame(hub_map::ARRANGEMENTS, $this->list_of($this->source('js/esm/src/hubv2/mapview.ts'), 'ARRANGEMENTS'));
        $this->assertSame(hub_map::ARRANGEMENTS, $this->list_of($store, 'STRUCTURE_ARRANGEMENTS'));
        $this->assertContains('arrangement', $this->list_of($store, 'CHOSEN_ONLY'));
    }

    /**
     * The workspace hands on to each part of the map whether that is a board, which every one of them does another thing for. What
     * comes of it is held where it is done: keynav.test.ts, relationlines.test.ts, toolgroups.test.ts, useframing.test.tsx,
     * useboardreads.test.tsx, carry.test.ts, commands.test.ts, usearea.test.tsx, useconnector.test.tsx, usearrangesaid.test.tsx and
     * useshownmap.test.tsx.
     *
     * Change that must make it fail: hand 'false' on in place of any of these in js/esm/src/hubv2/Hub.tsx.
     *
     * @return void
     */
    public function test_the_workspace_tells_the_map_that_it_is_a_board(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $told = [
            'the walk of the map is its own' => '/useRoving\(\{\s*order: maporder,/',
            'a key goes by the walk of the pane it is pressed in' => '/keyAction\(stopsOf\(from\),/',
            'no card carries a toolbar' => '/toolsAway\([^)]*, footed\)/',
            'nor has the room of one over it' => '/toolbarRoom\([^)]*, footed\)/',
            'the lines are those of the current one' => '/drawsAll\([^;]*, mapway\);/',
            'they lead to what the map draws' => '/useMapLines\(\{[^}]*\bdrawn: mapdrawn,/',
            'its first view is owed while it is read' => '/settled: isAnswered\(legend, reads, network\.waits\)/',
            'it is framed as a board' => '/board: apartFraming\(plan,/',
            'each shape has its own view' => '/settled: [^\n]*\bshape: mapshape\b/',
            'what it shows is carried over' => '/carryOf\([^;]*arranged\.chosen\)/',
            'who is led to one has a card to go to' => '/centreOn\.current = lead\(found\) \?/',
            'it is read while it is drawn alone' => '/useBoardReads\(\{\s*active: board,/',
            'what a press opens there is read' => '/\(under \? readUnder : openRead\)\(id\)/',
            'nothing is done to a tree that nothing shows' => '/arrangement: drawnNow\(\) \?\?/',
            'a rectangle over it is given up as it comes' => '/useArea\([^;]*?\blaid: [^\n]*\bmapshape\b/',
            'and begun only where the person may pick' => '/useArea\([^;]*?\bmay: [^\n]*\bpicksNow\b/',
            'a view of it is kept only where somebody has the map' => '/useMapLeft\(\{[^;]*?\brests: [^\n]*\bframing\.rests\b/',
            'and with whether that is the whole of it' => '/useMapLeft\(\{[^;]*?\bisWhole: [^\n]*\bframing\.isWhole\b/',
            'it is left for a competency made current since' =>
                '/\bwas: \(\) => shapeLeft\([^;)]*, mapStop\.activeRef\.current, mapOf\(\)\)/',
            'it is still being put back while it is read' => '/restores\.current = [^;]*\breads\.reading\b/',
            'so is a line that is drawn' => '/laid: \x60[^\x60]*\$\{mapshape\}\x60/',
            'it is said once it is chosen' => '/useArrangeSaid\(labels, \{\s*chosen: arranged\.chosen\.arrangement,/',
            'a low window goes to it' => '/useShownMap\(canvasRef, arranged\.drawn, low,/',
            'and for a key' => '/showForKey\(canvasRef\.current, low, input\.keys\(\)\);/',
            'the folded sheet takes none of a low map' => '/setCoverroom\(peekRoom\(height, low, panes\.map\)\)/',
        ];
        foreach ($told as $what => $token) {
            $this->assertMatchesRegularExpression($token, $hub, $what);
        }
    }

    /**
     * The clock the cards glide by is told what was pressed, which it holds under the pointer, and lets go of what was refused; and
     * nothing glides on a map that is being put back. What comes of it is held in useglide.test.tsx and useframing.test.tsx.
     *
     * Change that must make it fail: take any of these out of js/esm/src/hubv2/Hub.tsx.
     *
     * @return void
     */
    public function test_the_clock_of_the_glide_is_told_what_was_pressed(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $told = [
            'a map that is put back stands still' => '/restores: \(\) => restores\.current,/',
            'what opens is held where it was pressed' => '/glide\.press\(\{key: competencyKey\(id\), done: isOpen\}\);/',
            'what was refused holds nothing' => '/if \(!isOpen\(\)\) \{\s*glide\.forget\(competencyKey\(id\)\);/',
        ];
        foreach ($told as $what => $token) {
            $this->assertMatchesRegularExpression($token, $hub, $what);
        }
    }

    /**
     * Nothing a hand begins on the map is refused for the cards that are on their way: a rectangle, a line drawn from a card and a
     * press on a line end that, and go on. What each does with it is held by usearea.test.tsx, uselinkpress.test.tsx and
     * usemaplines.test.tsx, and where the cards and the map are then by useglide.test.tsx.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: take 'lands' from any of the three, or ask glide.runs().
     *
     * @return void
     */
    public function test_no_gesture_is_lost_to_the_cards_on_their_way(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $ends = [
            'a rectangle' => '/\buseArea\([^;]*?\blands: [^\n]*\bglide\.land\b/',
            'a line that is drawn' => '/\buseLinkPress\(canvasRef,(?:(?!\n    \}\);).)*?\blands: [^\n]*\bglide\.land\(/s',
            'a press on a line' => '/\bmaplinesHost\.current = \{(?:(?!\n    \};).)*?\blands: [^\n]*\bglide\.land\(/s',
        ];
        foreach ($ends as $what => $pattern) {
            $this->assertMatchesRegularExpression($pattern, $hub, $what);
        }
        $this->assertStringNotContainsString('glide.runs(', $hub);
    }

    /**
     * A choice of the arrangement closes what goes by where the cards were, and reaches the map by one way, whoever makes it: the
     * menu of the map's toolbar, a command or the view options. And what is said to be there is never less than the tree tells of.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: leave the open line, or the search of one drawn, as it is; have
     * the menu call arranged.arrange() by itself; take the server's number alone.
     *
     * @return void
     */
    public function test_an_arrangement_is_chosen_by_one_way(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertSame(1, preg_match('/const arrangeMap = \(next: Drawn\): void => \{(.*?)\n    \};/s', $hub, $body));
        foreach (['linesRef.current?.close();', 'link.closed();', 'arranged.arrange(next);'] as $act) {
            $this->assertStringContainsString($act, $body[1]);
        }
        $this->assertSame(1, substr_count($hub, 'arranged.arrange('));
        $this->assertMatchesRegularExpression('/const way = arrangementOf\(id\);\s*if \(way\) \{\s*arrangeMap\(way\);/', $hub);
        $this->assertMatchesRegularExpression('/const known = useMemo\(\(\) => knownCount\(tree\)/', $hub);
        $this->assertMatchesRegularExpression('/const count = Math\.max\(told, known\);/', $hub);
    }

    /**
     * What takes the map somewhere on a board is the board's, and what is late or asked for again is told: Jest holds what each of
     * these decides, and only the workspace says when it is asked.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: have a branch opened on a board aimed as in columns; send
     * Page Down to the middle; leave out the first view that comes late, the press on the view in force, or what the note has to
     * know of the zoom; lead somebody to a card by cardAim().
     *
     * @return void
     */
    public function test_the_map_goes_by_how_it_is_arranged(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $told = [
            'a branch of a board' => '/board \? underTarget : beside;/',
            'a block by its key' => '/\[\'PageDown\', \'PageUp\'\]\.includes\(event\.key\) \|\| !headOf\(action\.key\)/',
            'a first view that comes late' => '/later: \(map\) => lateView\(/',
            'the view in force pressed' => '/onAgain=\{\(view\) => showForPress\(/',
            'rows too small for their button, and a board past the map' => '/boardNote\([^;]*small: !onrow, cut: iscut/',
            'who is led to a card' => '/framing\.go\(leadAim\(/',
        ];
        foreach ($told as $what => $token) {
            $this->assertMatchesRegularExpression($token, $hub, $what);
        }
    }

    /**
     * One branch alone on the map: the workspace hands on to each part what stands there, and every way out of it, and into it, is
     * the one that tells of it. What comes of each is held where it is done: usebranchalone.test.tsx, usemapview.test.tsx,
     * mapview.test.ts, graph.test.ts, columns.test.ts, boardreads.test.ts, expandall.test.ts, escape.test.ts and carry.test.ts.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: take any of these out, or have who is led somewhere, or a
     * competency that is gone, change what the map shows by itself.
     *
     * @return void
     */
    public function test_one_branch_alone_reaches_every_part_of_the_map(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $told = [
            'who is led out of it is told' => '/useMapView\(\{[^}]*\bshow: alone\.led\b/',
            'so is who is led to the structure' => '/if \(id === ROOT\) \{\s*lead\(ROOT\);/',
            'and who is brought into sight' => '/centreOn\.current = lead\(id\) \? key : null;/',
            'a competency moved out of it takes the map along' => '/if \(!lead\(id\)\) \{\s*centreOn\.current = null;/',
            'nobody waits for a card the map was left without' => '/centreOn\.current = latestHas\.current\(chosen\.id\) \?/',
            'an Escape ends it' => '/branch: \(\) => alone\.leave\(/',
            'once the map is there for it' => '/useEscape\(\[[^\]]*\balone\.on\]/',
            'its turn is known' => '/branch: panesRef\.current\.map && aloneRef\.current !== null/',
            'the cards are of what the map holds' => '/buildGraph\(\{\s*tree: maptree,[^}]*\bonly,/',
            'the headings are of its levels' => '/columnHeads\([^;]*, top\)/',
            'a board reads it and no more' => '/useBoardReads\(\{[^;]*?\bonly: mapview\.only\b/',
            'Expand all opens it and no more' => '/expandStep\([^;]*, from\);/',
            'its view is its own' => '/useMapLeft\(\{[^}]*\bshape: mapshape\b/',
            'and is gone back to' => '/shapeLeft\(framework\.id, mapshape,/',
            'its current card stands clear of what is told once it ended' =>
                '/clears: \(\) => \{[^}]*overMap\(BRANCH_LEFT, RING\)[^}]*clearAim\(/',
            'the map is framed under what says it' => '/head: Math\.max\(linkview\.head, headroom\)/',
            'another arrangement ends what leads back' => '/alone\.close\(\);[^}]*\barranged\.arrange\(next\);/',
            'its findings are walked first' => '/stepInBranch\(/',
            'selecting in it opens the way in the tree' => '/\(apart\(\) \|\| aloneRef\.current !== null\)/',
            'the way is open as it ends' => '/\breach: reachCurrent\b/',
            'a card given the focus then moves nothing' => '/owing\.current = true;\s*mapStop\.focusKey\(key\);/',
            'an arrangement says how many it has' => '/\bcount: countOn\(tree, only, count\)/',
            'a board of it opens over its card' => '/apartFraming\([^;]*?current: selected, only,/',
            'Expand all opens it in the tree too' => '/commit\(\(current\) => rootOpened\(current, from\)\);/',
            'who stands in for a card under a closed parent has the focus' =>
                '/\bmapview\.only === null \|\| [^;?]* \? nearest\(competencyOf\(key\)\)/',
            'relations that all lead out of it lead out' => '/leadOut: \(ids\) =>/',
        ];
        foreach ($told as $what => $token) {
            $this->assertMatchesRegularExpression($token, $hub, $what);
        }
        // Each that takes a competency out of the tree, since the server has it no more, says so first.
        $this->assertSame(
            substr_count($hub, 'removeNode(current, ') + substr_count($hub, 'reduce(removeNode, '),
            substr_count($hub, 'branchGone([') + substr_count($hub, 'branchGone(ids)')
        );
    }

    /**
     * The network of relations: the workspace hands on to each part what stands there, and does by it what differs there. What
     * comes of each is held where it is done: usenetworkmap.test.tsx, usenetworkways.test.tsx, networkview.test.ts,
     * usemapview.test.tsx, usebranchalone.test.tsx, graph.test.ts, uselines.test.tsx and firstview.test.ts.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: take any of these out; arrange the network instead of showing
     * it, which would write it in the viewer's saved display.
     *
     * @return void
     */
    public function test_the_network_reaches_every_part_of_the_map(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $told = [
            'it is shown and not written, round who is current as it is entered' =>
                '/arranged\.show\(\{\.\.\.arranged\.chosen, arrangement: next, centre: selectedRef\.current\}\);/',
            'another one is arranged, and only another' =>
                '/if \(next !== \'network\'\) \{\s*arranged\.arrange\(next\);\s*return;/',
            'and the relations are asked for at once' => '/centre: selectedRef\.current\}\);\s*ensureInsights\(\)/',
            'whoever gives another parent leaves it' => '/useNoParents\(\[reparents, network\.on\]/',
            'for the arrangement there was' => '/useNoParents\([^;]*arranged\.kept, leaveNetwork\);/',
            'and whoever enters it gives nobody one' => '/if \(link\.kindNow\(\) === \'parent\'\) \{\s*link\.end\(\);/',
            'the map goes back to what was kept' => '/useMapView\(\{[^}]*\bkept: arranged\.kept\b/',
            'the cards are its own' => '/buildGraph\(\{[^}]*\bnetwork: network\.graph,/',
            'so are the lines' => '/useMapLines\(\{[^;]*?\bnetwork: network\.pairs,/',
            'a card the tree lacks waits for it: a press' => '/if \(isUnread\(id, from\)\) \{\s*onceThere\(id, \(\) => activate\(/',
            'a key' => '/if \(isUnread\(id, from\)\) \{\s*onceThere\(id, \(\) => keyCommand\([^;]*, \'here\'\);/',
            'a double click' => '/onceThere\(id, \(\) => doubled\(id\), \'here\'\);/',
            'its menu' => '/unread \? \(\) => onceThere\(id, open, \'here\'\) : open/',
            'a click with a key held picks nothing there' => '/\(pane === \'map\' && network\.on\) \|\| !picksNow\(\)/',
            'nor does a key' => '/!picksNow\(\) \|\| \(stop === mapStop && network\.on\)/',
            'nor is there a box' => '/const boxes = \[mayPick\(multiselect, linking\), !network\.on\]/',
            'the sides follow a relation' => '/return stop === mapStop && alongRelation\(event\);/',
            'its first view is owed until it is read' => '/isAnswered\(legend, reads, network\.waits\)/',
            'who was led there meanwhile is led again once it is' => '/useLedOnceRead\(centreOn, [^;]*\btellUnread\);/',
            'who cannot be is told' => '/useMapView\(\{[^}]*\buntold: tellUnread\}/',
            'who is gone is gone on it' => '/const branchGone = [^;]*;\s*networkLoses\(ids\);/',
            'and leaves the focus to one of it' =>
                '/pane\.stop === mapStop && network\.on\) \{[^}]*network\.after\(on, id\)/',
            'what closes gives the focus to one that is there' =>
                '/stopsOf\(target\.pane\)\.some\(\(stop\) => stop\.key === asked\) \? asked : nearest\(/',
            'picking by area ends as one enters it' => '/area\.turn\(false\);\s*arranged\.show\(/',
            'a view of it is known by what it was drawn of' => '/const mapOf = [^;]*;\s*return [^;]*\bnetwork\.of\b/',
            'who has no card there has no toolbar at its foot' => '/\(!network\.on \|\| mapdrawn\.has\(id\)\)/',
            'selecting opens the way in the tree' => '/if \(id !== null && \(apart\(\) \|\|/',
            'who is current keeps a card as another is chosen in its place' => '/if \(network\.on\) \{\s*reachCurrent\(\);\s*\}/',
            'whoever is related there is brought into sight' => '/useNewcomer\(drawing, made\./',
            'or who is current, where that made one group of two' => '/= came \?\? nearest\(selected\)/',
            'the button that leads there gives it the focus' =>
                '/runAction\(\'arrangenetwork\', null\);\s*alone\.owed\.current = STOP;/',
            'what opens the ends of a line goes by what the map draws' => '/shown: \(\) => new Set\(stopsOf\(/',
        ];
        foreach ($told as $what => $token) {
            $this->assertMatchesRegularExpression($token, $hub, $what);
        }
        // What the server keeps has no word for it.
        $this->assertNotContains('network', hub_map::ARRANGEMENTS);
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
     * The workspace shows one pane at a time by its own width, which a class says, and never by the window's:
     * the theme's drawers take their part of it.
     *
     * @return void
     */
    public function test_the_panes_stack_by_a_class(): void {
        $css = $this->source('styles.css');
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertMatchesRegularExpression("/\bside\.stacked\b[^\n]*'local-dimensions-hubv2-stacked'/", $hub);
        $this->assertMatchesRegularExpression(
            '/\.local-dimensions-hubv2-stacked \.local-dimensions-hubv2-panes \{\s*flex-direction: column;/',
            $css
        );
        // It is drawn at that width from the first, by the frame that stood in its place: no map is made for one frame alone.
        $this->assertStringContainsString('setRoom(place.current?.clientWidth ?? 0);', $hub);
        $this->assertStringContainsString('useStackedRoom(rootRef, props.room);', $hub);
        // No block of the window's width holds a rule of the workspace.
        $wide = static fn(string $sheet): array => array_values(array_filter(array_map(
            static fn(string $block): string => substr($block, 0, (int) strpos($block, "\n}")),
            preg_split('/\n(?=@media)/', $sheet)
        ), static fn(string $block): bool => str_starts_with($block, '@media (max-width: 991.98px)')
            && str_contains($block, 'hubv2')));
        $this->assertSame([], $wide($css));
        // The control: such a block would be found.
        $made = "\n@media (max-width: 991.98px) {\n    .local-dimensions-hubv2-panes {\n        display: block;\n    }\n}\n";
        $this->assertCount(1, $wide($css . $made));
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
     * A lens paints the map and the tree, and leaves the panel to what is selected: its list opens when it is asked for.
     *
     * Until stage S4 a lens showed a hidden panel for the visit and stood over the selection in it. What ends a list is held
     * by panelstate.test.ts and usefilling.test.tsx; here, that the workspace asks for one in two places alone.
     *
     * Changes that must make it fail: open the list in changeLens(), or keep it there; pass the panes something that is not
     * what fills the panel; close nothing in it when something is selected.
     *
     * @return void
     */
    public function test_a_lens_leaves_the_panel_as_it_is(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertSame(1, preg_match('/\n    const changeLens = .*?\n    \};\n/s', $hub, $change));
        $this->assertStringContainsString('filling.dropList();', $change[0], 'Another lens ends the list of the one before.');
        $this->assertStringNotContainsString('side.', $change[0]);
        $this->assertStringNotContainsString('filling.open(', $change[0]);
        // A number of the framework's summary, and the legend's button.
        $this->assertSame(1, substr_count($hub, "filling.open('list'"));
        $this->assertStringContainsString('onList: filling.toggleList,', $hub);
        $this->assertStringContainsString('content: filling.content,', $hub);
        // Every selection says how it came to be, which decides what becomes of what fills the panel.
        $this->assertSame(1, preg_match('/\n    const choose = .*?\n    \}, \[/s', $hub, $choose));
        $this->assertStringContainsString('endFilling(cause);', $choose[0]);
    }

    /**
     * Where a competency is used is asked for only while the panel shows it, drawn and with nothing else in it, or the peek, which
     * has the same numbers at the foot of a narrow workspace:
     * the checker's walk selects one competency after another, and the activities cost the server every course they are in. When
     * it is asked is held by useusage.test.tsx, and what the panel shows by panelstate.test.ts and usepanes.test.tsx; here,
     * that the workspace passes that on, and has no other way to ask.
     *
     * Changes that must make it fail: pass true, or side.drawn, in place of side.describes in js/esm/src/hubv2/Hub.tsx; have the
     * sections, which the peek does not show, asked for with it.
     *
     * @return void
     */
    public function test_a_hidden_panel_asks_for_no_usage(): void {
        $hub = $this->source('js/esm/src/hubv2/Hub.tsx');
        $this->assertSame(1, substr_count($hub, 'useUsage(props.usageaccess, side.describes || peeks);'));
        $this->assertStringContainsString('const peeks = peekDrawn(stacked, ', $hub);
        $this->assertStringNotContainsString('readUsage', $hub);
        // The sections other plugins add stand in the panel alone too.
        $this->assertSame(1, substr_count($hub, 'useSections(props.sections === true, side.describes);'));
        $this->assertStringNotContainsString('panelSections', $hub);
        $this->assertStringContainsString('panelSections(', $this->source('js/esm/src/hubv2/usesections.ts'));
        // The control: the hook is what asks.
        $this->assertStringContainsString('readUsage(', $this->source('js/esm/src/hubv2/useusage.ts'));
    }

    /**
     * The appearance window leads to the whole form at the first of its two colours: the name core gives that field's element.
     *
     * Changes that must make it fail: rename the custom field at one end; open the form at its beginning.
     *
     * @return void
     */
    public function test_the_whole_form_opens_at_the_colours(): void {
        $this->assertStringContainsString(
            "export const FORM_SECTION = 'customfield_" . \local_dimensions\constants::CFIELD_CUSTOMBGCOLOR . "';",
            $this->source('js/esm/src/hubv2/appearance.ts')
        );
        $this->assertStringContainsString('openForm(whole, null, FORM_SECTION);', $this->source('js/esm/src/hubv2/Hub.tsx'));
    }

    /**
     * The window takes no more competencies than the service does.
     *
     * Change that must make it fail: change the number at one end.
     *
     * @return void
     */
    public function test_the_appearance_window_has_the_services_limit(): void {
        $this->assertStringContainsString(
            'export const BULK_MAX = ' . \local_dimensions\external\set_competencies_appearance::MAX_COMPETENCIES . ';',
            $this->source('js/esm/src/hubv2/bulk.ts')
        );
    }

    /**
     * A call asks for no more competencies by their ids than the service answers.
     *
     * Change that must make it fail: change the number at one end.
     *
     * @return void
     */
    public function test_a_call_for_competencies_has_the_services_limit(): void {
        $this->assertStringContainsString(
            'export const NODES_MAX = ' . \local_dimensions\external\get_structure_nodes::MAX_COMPETENCIES . ';',
            $this->source('js/esm/src/hubv2/repository.ts')
        );
    }
}
