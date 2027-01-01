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
 * What the map's toolbar holds, in groups, and how the map is framed over what stands at its foot.
 *
 * A group with nothing to offer is left out, and nobody draws a separator for it. How the map is arranged is a menu's
 * (ArrangeButton.tsx), which has what is done to the whole tree too.
 *
 * On a narrow workspace it is three buttons a finger can press, and the area's where there is a mouse: a pinch alone would shut out
 * who has one finger. What else a wide one has is in the view options, or has no room there. In a low window that is not much wider
 * than high it is one line with the current item's toolbar, and goes without the per cent and the overview map for it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {FitViewOptions} from '../../vendor/xyflow/xyflow.js';
import {arrangeAction, specOf} from './commands';
import type {Rect, Viewport} from './keynav';
import type {Drawn} from './mapview';
import {fill} from './strings';
import type {Labels} from './strings';

/** How far the map can be zoomed out and in. */
export const ZOOM = {min: 0.2, max: 1.5};

/**
 * The least zoom at which a card carries its toolbar on a narrow workspace, and for a finger on any. A toolbar keeps its size
 * whatever the zoom: 52 px of a finger's, which comes 4 over its card, covers the middle of the card above once a gap of the grid
 * and half a card are less than the rest of it. stylesheet.test.ts works it out from the card and the grid.
 */
export const TOOLS_ZOOM = 0.75;

/** The same for a mouse on a wide one, whose toolbar is 36 px tall. */
export const TOOLS_ZOOM_WIDE = 0.5;

/**
 * A window in which the workspace's own foot is lower: the peek and the dock are one line, and the item's toolbar stands beside the
 * map's own. The stylesheet has the same for them. They hold no field, so it is the page's window that is asked; a dialogue goes by
 * what is in sight of it (visibleheight.ts).
 */
export const LOW_PAGE = '(max-height: 30rem)';

/** Under this width of a map in a low window, in pixels, two toolbars a finger can press fit one line only once both give way. */
export const TIGHT = 750;

/**
 * Whether the map's toolbar and the current item's give way to stand on one line, in a window with no height for two.
 *
 * @param {boolean} low Whether the window is a low one.
 * @param {number} width The map's width, in pixels.
 * @returns {boolean} Whether they do.
 */
export const isTight = (low: boolean, width: number): boolean => low && width < TIGHT;

/** Under this width of a map, in pixels, a manager's toolbar would leave it with all of its buttons as narrow as they get. */
export const CRAMPED = 330;

/**
 * Whether the current item's toolbar stands at the map's foot at all once no card has one. The structure's does not on a narrow
 * board: it would take a line of the little there is of the map, for what the bar's menu has.
 *
 * @param {boolean} structure Whether the current item is the structure.
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {boolean} board Whether the map is a board.
 * @returns {boolean} Whether it does.
 */
export const hasFarTools = (structure: boolean, stacked: boolean, board: boolean): boolean => !(structure && stacked && board);

/** How tall that toolbar is, a finger's and a mouse's, with the gap under it, in pixels. */
const FAR_ROOM = {coarse: 60, fine: 42};

/**
 * How much of the foot the current card's toolbar will take once it stands there, with the gap under it, by which the whole tree is
 * framed before it comes.
 *
 * @param {boolean} comes Whether one is to come.
 * @param {boolean} beside Whether it stands beside the map's own, as in a low window and on a map as wide as both.
 * @param {boolean} coarse Whether the pointer is a finger, for which it is taller.
 * @returns {number} The height, in pixels.
 */
export const farRoom = (comes: boolean, beside: boolean, coarse: boolean = true): number => {
    if (!comes || beside) {
        return 0;
    }
    return coarse ? FAR_ROOM.coarse : FAR_ROOM.fine;
};

/**
 * The least zoom at which a card carries its toolbar.
 *
 * @param {boolean} stacked Whether the workspace is narrow, where it is a finger's as a rule.
 * @param {boolean} coarse Whether the pointer is a finger, on a wide one too.
 * @returns {number} The zoom.
 */
export const toolsZoom = (stacked: boolean, coarse: boolean): number => (stacked || coarse ? TOOLS_ZOOM : TOOLS_ZOOM_WIDE);

/**
 * Whether the cards are too small for their toolbars, which the current one's then leaves for the map's foot, as does that of a
 * relation's line that is open: a line may be a few pixels long there. For a finger they are before a card loses the button that
 * opens it (cardstep.opensOnCard()), which stands in that toolbar from then on. On a board and on the network they are at any zoom:
 * the rows of the one are six pixels apart and those of the other twelve, and a toolbar over one would cover those above it.
 *
 * @param {number} zoom The map's zoom.
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @param {boolean} board Whether the map is a board, or the network.
 * @returns {boolean} Whether they are.
 */
export const toolsAway = (zoom: number, stacked: boolean, coarse: boolean, board: boolean = false): boolean =>
    board || zoom < toolsZoom(stacked, coarse);

/**
 * How much room a card's toolbar takes over it, in the map's coordinates: it keeps its size, so that grows as the map is zoomed
 * out. None while it stands at the map's foot.
 *
 * @param {number} zoom The map's zoom.
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {boolean} coarse Whether the pointer is a finger, for which it is taller.
 * @param {boolean} board Whether the map is a board, or the network.
 * @returns {number} The room.
 */
export const toolbarRoom = (zoom: number, stacked: boolean, coarse: boolean, board: boolean = false): number =>
    (toolsAway(zoom, stacked, coarse, board) ? 0 : (coarse ? 48 : 32) / zoom);

/** A tool of the toolbar. */
export type ToolId = 'zoomout' | 'percent' | 'zoomin' | 'fit' | 'minimap' | 'pickarea' | 'arrange' | 'relate';

/** One button. */
export type Tool = {
    id: ToolId,
    // A Font Awesome class, or the words drawn in its place.
    icon?: string,
    // Whether the icon points to a side, which is the other one in a page written right to left.
    turns?: boolean,
    text?: string,
    // The word beside the icon, part of the name, where there is room for it.
    word?: string,
    name: string,
    tip: string,
    // It stays in the walk and does nothing: a button that went would drop the focus.
    disabled: boolean,
    // On or off, for one that stays pressed.
    pressed?: boolean,
    // It opens a menu (ArrangeButton.tsx).
    opens?: 'menu',
};

/** What each arrangement is called. */
export const ARRANGE_LABELS: Record<Drawn, keyof Labels> = {
    columns: 'hubv2_arrange_columns', board: 'hubv2_arrange_board', network: 'hubv2_arrange_network',
};

/** What the toolbar is drawn from. */
export type ToolFacts = {
    // The zoom, in whole per cent.
    percent: number,
    // Whether the overview map is drawn.
    minimap: boolean,
    // Picking by area: whether it is on, and whether it can be used now; absent for a reader, and where only a finger points.
    area?: {on: boolean, usable: boolean} | null,
    // How the map is arranged, and whether there is anything to arrange; absent where nothing is said of it.
    arrange?: {now: Drawn, usable: boolean} | null,
    // Relating by pressing two: whether it is on, and whether there is anything to relate; absent for a reader.
    relate?: {on: boolean, usable: boolean} | null,
    // Whether the words of those two have room, whether the toolbar gives way to share its line (isTight()), and whether the map is
    // hardly wide enough for it (CRAMPED); not when not said.
    worded?: boolean,
    tight?: boolean,
    cramped?: boolean,
    // Whether the workspace is narrow, and whether the map stands over the whole tree there; neither when not said.
    stacked?: boolean,
    whole?: boolean,
};

/**
 * The button of how the map is arranged: the one in force, by its icon and its name.
 *
 * @param {object} labels The labels.
 * @param {object} arrange It, and whether there is anything to arrange.
 * @param {boolean} worded Whether its word has room.
 * @returns {object} The button.
 */
const arrangeTool = (labels: Labels, {now, usable}: {now: Drawn, usable: boolean}, worded: boolean): Tool => {
    const [{icon, turns}, word] = [specOf(arrangeAction(now)), labels[ARRANGE_LABELS[now]]];
    const name = fill(labels.hubv2_arrange_now, word);
    return {id: 'arrange', icon, turns, name, tip: name, word: worded ? word : undefined, disabled: !usable, opens: 'menu'};
};

/**
 * The toolbar's groups, each with something in it.
 *
 * @param {object} labels The labels.
 * @param {object} facts What it is drawn from.
 * @returns {Array} The groups.
 */
export const mapTools = (labels: Labels, facts: ToolFacts): Tool[][] => {
    const {percent, minimap, area, arrange, relate, worded = false, tight = false, cramped = false, stacked, whole: framed} = facts;
    const zoom: Tool[] = [
        {id: 'zoomout', icon: 'fa-minus', name: labels.hubv2_zoomout, tip: fill(labels.hubv2_zoomtip, labels.hubv2_zoomout),
            disabled: percent <= ZOOM.min * 100},
        {id: 'percent', text: `${percent}%`, name: fill(labels.hubv2_zoomnow, String(percent)), tip: labels.hubv2_zoomreset,
            disabled: false},
        {id: 'zoomin', icon: 'fa-plus', name: labels.hubv2_zoomin, tip: fill(labels.hubv2_zoomtip, labels.hubv2_zoomin),
            disabled: percent >= ZOOM.max * 100},
    ];
    const picks: Tool[] = area ? [{id: 'pickarea', icon: 'fa-object-group', name: labels.hubv2_area, tip: labels.hubv2_area,
        disabled: !area.usable, pressed: area.on}] : [];
    const links: Tool[] = relate ? [{id: 'relate', icon: 'fa-share-nodes', name: labels.hubv2_relate, tip: labels.hubv2_relate,
        word: worded && !stacked ? labels.hubv2_relate_short : undefined, disabled: !relate.usable,
        pressed: relate.on}] : [];
    if (stacked) {
        // The same button there and back: from the whole tree a name is seven presses of "+" away.
        const name = framed ? labels.hubv2_fitback : labels.hubv2_fitview;
        return [[...zoom.filter(({id}) => id !== 'percent'),
            {id: 'fit', icon: framed ? 'fa-crosshairs' : 'fa-maximize', name, tip: name, disabled: false}, ...picks, ...links]];
    }
    const ways: Tool[] = arrange ? [arrangeTool(labels, arrange, worded)] : [];
    const view: Tool[] = [
        {id: 'fit', icon: 'fa-maximize', name: labels.hubv2_fitview, tip: labels.hubv2_fitview, disabled: false},
        {id: 'minimap', icon: 'fa-map', name: labels.hubv2_minimap, tip: labels.hubv2_minimap, disabled: false,
            pressed: minimap},
        ...picks,
    ];
    // The per cent only tells, but for the way back to 100 %, and the overview map would cover a low one.
    const gone = [...(tight || cramped ? ['percent'] : []), ...(tight ? ['minimap'] : [])];
    return [zoom, view, [...ways, ...links]].map((group) => group.filter(({id}) => !gone.includes(id)))
        .filter((group) => group.length > 0);
};

/** How far the cards stand from the map's sides as the whole tree is framed, and at least a relation's line, in pixels. */
const SIDE = 32;
const LINE_SIDE = 8;

/** What the column headings take of the map's head besides the margin, in pixels. */
const HEADS = 24;

/**
 * What the lines of the relations take beside the cards, which the library does not count: how wide the map and all its cards are,
 * how far the widest line goes past the last column, in the map's own measure, and whether that is the left one.
 */
export type Beside = {width: number, cards: number, over: number, rtl: boolean};

/**
 * How the whole tree is framed: a margin all round, above it the room of the column headings, and below it what stands at the
 * map's foot, so that no card is under any of them. Past the last column the margin holds the relations' lines as well.
 *
 * @param {number} foot How much of the map's foot is covered, in pixels.
 * @param {object|null} beside What the lines take beside the cards, null for none.
 * @param {number} margin The margin, in pixels: a narrow workspace has less to give.
 * @param {number} head How much stands on the map under its headings, in pixels.
 * @param {boolean} heads Whether the map has headings, which a board has not.
 * @returns {object} The options.
 */
export const fitOptions = (foot: number, beside: Beside | null = null, margin: number = SIDE, head: number = 0,
    heads: boolean = true): FitViewOptions => {
    const {width, cards, over, rtl} = beside ?? {width: 0, cards: 0, over: 0, rtl: false};
    // The zoom at which the cards and the line past them fill the width; a map framed by its height stands further out.
    const zoom = Math.max(0, Math.min(1, (width - margin - LINE_SIDE) / Math.max(1, cards + over)));
    const end = `${Math.max(margin, Math.ceil(over * zoom) + LINE_SIDE)}px` as const;
    const start = `${margin}px` as const;
    return {
        padding: {
            top: `${margin + (heads ? HEADS : 0) + head}px`, right: rtl ? start : end, bottom: `${foot + margin}px`,
            left: rtl ? end : start,
        },
        maxZoom: 1,
    };
};

/** The sides of a map, in pixels. */
type Sides = Record<'top' | 'right' | 'bottom' | 'left', number>;

/**
 * Where all the cards end, on each side.
 *
 * @param {Array} boxes The cards' boxes.
 * @returns {object} The sides, in the map's coordinates.
 */
const boundsOf = (boxes: Rect[]): Sides => boxes.reduce((sum, box) => ({
    // One by one: a map may have thousands, and a call takes only so many arguments.
    left: Math.min(sum.left, box.x), top: Math.min(sum.top, box.y),
    right: Math.max(sum.right, box.x + box.width), bottom: Math.max(sum.bottom, box.y + box.height),
}), {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity});

/**
 * The room left round the cards, in whole pixels.
 *
 * @param {object} options How they are framed (fitOptions()).
 * @returns {object} The room, by side.
 */
const roomRound = (options: FitViewOptions): Sides => Object.fromEntries(Object.entries(options.padding as Record<string, string>)
    .map(([side, value]) => [side, Math.floor(parseFloat(value))])) as Sides;

/**
 * The view React Flow frames cards in, for the places they are going to: it answers only for where they are. The same as its own
 * getViewportForBounds() (@xyflow/system), down to the whole pixels it takes back what is too near an edge by.
 *
 * @param {Array} boxes Where they will be.
 * @param {object} map The map's size.
 * @param {object} options How they are framed (fitOptions()).
 * @returns {object} The view.
 */
export const wholeView = (boxes: Rect[], map: {width: number, height: number}, options: FitViewOptions): Viewport => {
    const [width, height] = [Math.round(map.width), Math.round(map.height)];
    const [all, pad] = [boundsOf(boxes), roomRound(options)];
    const zoom = Math.min(options.maxZoom ?? ZOOM.max, Math.max(ZOOM.min, Math.min(
        (width - pad.left - pad.right) / (all.right - all.left), (height - pad.top - pad.bottom) / (all.bottom - all.top))));
    const x = width / 2 - (all.left + all.right) / 2 * zoom;
    const y = height / 2 - (all.top + all.bottom) / 2 * zoom;
    const near = {
        left: Math.min(0, Math.floor(all.left * zoom + x) - pad.left), top: Math.min(0, Math.floor(all.top * zoom + y) - pad.top),
        right: Math.min(0, Math.floor(width - all.right * zoom - x) - pad.right),
        bottom: Math.min(0, Math.floor(height - all.bottom * zoom - y) - pad.bottom),
    };
    return {x: x - near.left + near.right, y: y - near.top + near.bottom, zoom};
};

/**
 * The view of a whole board that the least zoom cannot hold: its beginning, the top and the side it is read from, along each way
 * it is too long. In the middle, where React Flow has it, the first line of domains loses its heads.
 *
 * @param {Array} boxes Where the cards are, or will be.
 * @param {object} map The map's size.
 * @param {object} options How they are framed (fitOptions()).
 * @param {boolean} rtl Whether the page is written from right to left.
 * @returns {object|null} The view, null for a board that is whole.
 */
export const beginningView = (boxes: Rect[], map: {width: number, height: number}, options: FitViewOptions, rtl: boolean
): Viewport | null => {
    const view = wholeView(boxes, map, options);
    const [all, pad] = [boundsOf(boxes), roomRound(options)];
    // A pixel, which a zoom that holds it may be over by.
    const wide = (all.right - all.left) * view.zoom > map.width - pad.left - pad.right + 1;
    const tall = (all.bottom - all.top) * view.zoom > map.height - pad.top - pad.bottom + 1;
    if (!wide && !tall) {
        return null;
    }
    const start = rtl ? map.width - pad.right - all.right * view.zoom : pad.left - all.left * view.zoom;
    return {x: wide ? start : view.x, y: tall ? pad.top - all.top * view.zoom : view.y, zoom: view.zoom};
};
