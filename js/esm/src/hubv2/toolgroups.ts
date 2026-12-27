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
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {FitViewOptions} from '../../vendor/xyflow/xyflow.js';
import type {ActionState} from './commands';
import {fill} from './strings';
import type {Labels} from './strings';

/** How far the map can be zoomed out and in. */
export const ZOOM = {min: 0.2, max: 1.5};

/** A tool of the toolbar. */
export type ToolId = 'zoomout' | 'percent' | 'zoomin' | 'fit' | 'minimap' | 'pickarea' | 'expandall' | 'collapseall';

/** One button. */
export type Tool = {
    id: ToolId,
    // A Font Awesome class, or the words drawn in its place.
    icon?: string,
    text?: string,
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
    // Whether the tree is not drawn beside the map.
    alone: boolean,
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
    const {percent, minimap, area, alone, expand, collapse} = facts;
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
    const view: Tool[] = [
        {id: 'fit', icon: 'fa-maximize', name: labels.hubv2_fitview, tip: labels.hubv2_fitview, disabled: false},
        {id: 'minimap', icon: 'fa-map', name: labels.hubv2_minimap, tip: labels.hubv2_minimap, disabled: false,
            pressed: minimap},
        ...(area ? [{id: 'pickarea' as const, icon: 'fa-object-group', name: labels.hubv2_area, tip: labels.hubv2_area,
            disabled: !area.usable, pressed: area.on}] : []),
    ];
    return [zoom, view, whole].filter((group) => group.length > 0);
};

/** How far the cards stand from the map's sides as the whole tree is framed, and at least a relation's line, in pixels. */
const SIDE = 32;
const LINE_SIDE = 8;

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
 * @returns {object} The options.
 */
export const fitOptions = (foot: number, beside: Beside | null = null): FitViewOptions => {
    // The zoom at which the cards and the line past them fill the width; a map framed by its height stands further out.
    const zoom = beside ? Math.max(0, Math.min(1, (beside.width - SIDE - LINE_SIDE) / Math.max(1, beside.cards + beside.over))) : 0;
    const end = `${Math.max(SIDE, Math.ceil((beside?.over ?? 0) * zoom) + LINE_SIDE)}px` as const;
    const start = `${SIDE}px` as const;
    return {
        padding: {top: '56px', right: beside?.rtl ? start : end, bottom: `${foot + SIDE}px`, left: beside?.rtl ? end : start},
        maxZoom: 1,
    };
};
