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
 * The form and the place of the toolbar of a relation's line, from the room the map leaves it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lineform
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {MapMeasure} from './useframing';
import type {Rect} from './keynav';
import type {Point} from './layout';

/** How far the toolbar stays from the map's edges and from what stands on the map, in pixels. */
export const GAP = 8;

/** How much of a toolbar beside a line's middle lies over the line, in pixels: enough to be seen to belong to it. */
const ON_LINE = 16;

/** Under this zoom an item's own toolbar has no room by its card on a narrow page, and neither has a line's. */
export const FAR = 0.75;

/**
 * The room the toolbar takes on one line, in pixels, as measured in Portuguese: two cut names with undoing (486) or the button of
 * several (224), and what the way to the branches (140, 40 as an icon) and going on to the next line (72) add. Under 24 rem the way
 * to the branches is an icon.
 */
const ROW = {pair: 496, several: 236, branches: 144, icon: 48, next: 80};
const ICONS = 384;

/** The form: whether the names stand over the buttons, and whether the second action is an icon alone. */
export type ToolsForm = {stacked: boolean, icons: boolean};

/**
 * The form the toolbar takes.
 *
 * @param {number} room How wide it may be, in pixels.
 * @param {object} holds Whether its line stands for several relations, and whether it holds the way to the branches and that to the
 *     next line.
 * @returns {object} The form.
 */
export const toolsForm = (room: number, {several = false, branches, next}: {several?: boolean, branches: boolean, next: boolean}):
ToolsForm => {
    const icons = room < ICONS;
    const away = icons ? ROW.icon : ROW.branches;
    return {stacked: room < (several ? ROW.several : ROW.pair) + (branches ? away : 0) + (next ? ROW.next : 0), icons};
};

/**
 * Whether the toolbar stands at the map's foot: on a narrow page whose map is far out, where a line may be a few pixels long.
 *
 * @param {number} zoom The map's zoom.
 * @param {boolean} narrow Whether the panes stand one under the other.
 * @returns {boolean} Whether it does.
 */
export const atFoot = (zoom: number, narrow: boolean): boolean => narrow && zoom < FAR;

/** What stands on the map, for the toolbar: how far down its headings go, and where its foot begins. */
export type ToolsRoom = {width: number, from: number, to: number, head: number, foot: number};

/**
 * The room there is on the map for the toolbar.
 *
 * @param {object} measure The map's size, what of it is in sight and what stands on it (useframing.measureMap()).
 * @returns {object} The room.
 */
export const roomOf = ({view, obstacles}: MapMeasure): ToolsRoom => {
    const [from, to] = [view.from ?? 0, view.to ?? view.height];
    /**
     * Whether it is the headings, which reach across the map along its top edge; the rest stands at its foot.
     *
     * @param {object} box Its box.
     * @returns {boolean} Whether it is.
     */
    const isHead = ({x, y, width, height}: Rect): boolean => x <= 0 && y <= 0 && width >= view.width && height < view.height / 2;
    return {
        width: view.width, from, to,
        head: Math.max(from, ...obstacles.filter(isHead).map(({y, height}) => y + height)),
        foot: Math.min(to, ...obstacles.filter((one) => !isHead(one) && one.height > 0).map(({y}) => y)),
    };
};

/**
 * Whether two boxes lie over each other.
 *
 * @param {object} a One.
 * @param {object} b The other.
 * @returns {boolean} Whether they do.
 */
const meets = (a: Rect, b: Rect): boolean =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/**
 * Where the toolbar stands: on the line's middle, held inside what is seen of the map, under its headings and over its foot. In a
 * map too low for that it lies over the foot, and never over the headings. Centred on it, else to one side of it, where it covers
 * neither card the line joins; where it covers one either way, centred.
 *
 * @param {object} middle The line's middle, in pixels from the map's top left corner.
 * @param {object} size The toolbar's size.
 * @param {object} room The room.
 * @param {Array} cards The boxes of the cards the line joins, in the same pixels.
 * @returns {object} Its top left corner.
 */
export const toolsPlace = (middle: Point, {width, height}: {width: number, height: number}, room: ToolsRoom,
    cards: Rect[] = []): Point => {
    const roof = room.head + GAP;
    const floor = room.foot - GAP - height;
    const least = Math.max(roof, floor >= roof ? floor : room.to - GAP - height);
    const y = Math.round(Math.max(roof, Math.min(middle.y - height / 2, least)));
    const places = [middle.x - width / 2, middle.x - ON_LINE, middle.x + ON_LINE - width]
        .map((x) => Math.round(Math.max(GAP, Math.min(x, room.width - GAP - width))));
    const x = places.find((left) => !cards.some((card) => meets({x: left, y, width, height}, card))) ?? places[0];
    return {x, y};
};
