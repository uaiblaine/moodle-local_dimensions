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
 * A group with nothing to offer is left out, and nobody draws a separator for it. What acts on the tree is here only while the
 * tree, whose head has the same buttons, is not drawn.
 *
 * On a narrow workspace it is three buttons a finger can press, and the area's where there is a mouse: a pinch alone would shut out
 * who has one finger. What else a wide one has is in the view options, or has no room there.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {FitViewOptions} from '../../vendor/xyflow/xyflow.js';
import type {ActionState} from './commands';
import type {Rect, Viewport} from './keynav';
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
 * opens it (cardstep.opensOnCard()), which stands in that toolbar from then on. On a board they are at any zoom: its rows are six
 * pixels apart, and a toolbar over one would cover those above it.
 *
 * @param {number} zoom The map's zoom.
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @param {boolean} board Whether the map is a board.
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
 * @param {boolean} board Whether the map is a board.
 * @returns {number} The room.
 */
export const toolbarRoom = (zoom: number, stacked: boolean, coarse: boolean, board: boolean = false): number =>
    (toolsAway(zoom, stacked, coarse, board) ? 0 : (coarse ? 48 : 32) / zoom);

/** A tool of the toolbar. */
export type ToolId = 'zoomout' | 'percent' | 'zoomin' | 'fit' | 'minimap' | 'pickarea' | 'expandall' | 'collapseall' | 'relate';

/** One button. */
export type Tool = {
    id: ToolId,
    // A Font Awesome class, or the words drawn in its place.
    icon?: string,
    text?: string,
    // The word beside the icon, part of the name, where there is room for it.
    word?: string,
    name: string,
    tip: string,
    // It stays in the walk and does nothing: a button that went would drop the focus.
    disabled: boolean,
    // On or off, for one that stays pressed.
    pressed?: boolean,
};

/** What the toolbar is drawn from. */
export type ToolFacts = {
    // The zoom, in whole per cent.
    percent: number,
    // Whether the overview map is drawn.
    minimap: boolean,
    // Picking by area: whether it is on, and whether it can be used now; absent for a reader, and where only a finger points.
    area?: {on: boolean, usable: boolean} | null,
    // Relating by pressing two: whether it is on, whether there is anything to relate, and whether its word has room; absent for a
    // reader.
    relate?: {on: boolean, usable: boolean, worded: boolean} | null,
    // Whether the tree is not drawn beside the map.
    alone: boolean,
    // Whether the workspace is narrow, and whether the map stands over the whole tree there; neither when not said.
    stacked?: boolean,
    whole?: boolean,
    // The registry's decision on the two actions on the whole tree.
    expand: ActionState,
    collapse: ActionState,
};

/**
 * The toolbar's groups, each with something in it.
 *
 * @param {object} labels The labels.
 * @param {object} facts What it is drawn from.
 * @returns {Array} The groups.
 */
export const mapTools = (labels: Labels, facts: ToolFacts): Tool[][] => {
    const {percent, minimap, area, relate, alone, stacked, whole: framed, expand, collapse} = facts;
    const whole: Tool[] = ([
        {id: 'expandall', icon: 'fa-angles-down', name: labels.managecompetencies_expandall, state: expand},
        {id: 'collapseall', icon: 'fa-angles-up', name: labels.managecompetencies_collapseall, state: collapse},
    ] as const).filter(({state}) => alone && state !== 'hidden')
        .map(({state, ...tool}) => ({...tool, tip: tool.name, disabled: state === 'disabled'}));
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
        word: relate.worded && !stacked ? labels.hubv2_relate_short : undefined, disabled: !relate.usable,
        pressed: relate.on}] : [];
    if (stacked) {
        // The same button there and back: from the whole tree a name is seven presses of "+" away.
        const name = framed ? labels.hubv2_fitback : labels.hubv2_fitview;
        return [[...zoom.filter(({id}) => id !== 'percent'),
            {id: 'fit', icon: framed ? 'fa-crosshairs' : 'fa-maximize', name, tip: name, disabled: false}, ...picks, ...links]];
    }
    const view: Tool[] = [
        {id: 'fit', icon: 'fa-maximize', name: labels.hubv2_fitview, tip: labels.hubv2_fitview, disabled: false},
        {id: 'minimap', icon: 'fa-map', name: labels.hubv2_minimap, tip: labels.hubv2_minimap, disabled: false,
            pressed: minimap},
        ...picks,
    ];
    return [zoom, view, whole, links].filter((group) => group.length > 0);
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
    // One by one: a map may have thousands, and a call takes only so many arguments.
    const all = boxes.reduce((sum, box) => ({
        left: Math.min(sum.left, box.x), top: Math.min(sum.top, box.y),
        right: Math.max(sum.right, box.x + box.width), bottom: Math.max(sum.bottom, box.y + box.height),
    }), {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity});
    const pad = Object.fromEntries(Object.entries(options.padding as Record<string, string>)
        .map(([side, value]) => [side, Math.floor(parseFloat(value))])) as Sides;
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
