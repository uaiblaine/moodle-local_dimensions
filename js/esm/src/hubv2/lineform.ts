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

/** How tall a toolbar of each form is at most, in pixels, as measured with a mouse. */
const TALL = {row: 48, stacked: 92};

/** The form: whether the names stand over the buttons, and whether the second action is an icon alone. */
export type ToolsForm = {stacked: boolean, icons: boolean};

/** What decides it: whether the line stands for several relations, and whether it has a way to the branches and to a next line. */
export type ToolsHold = {several?: boolean, branches: boolean, next: boolean};

/**
 * How wide the toolbar is on one line, at most.
 *
 * @param {object} holds What it holds.
 * @param {boolean} icons Whether the way to the branches is an icon alone.
 * @returns {number} The width, in pixels.
 */
const rowWidth = ({several = false, branches, next}: ToolsHold, icons: boolean): number =>
    (several ? ROW.several : ROW.pair) + (branches ? ROW[icons ? 'icon' : 'branches'] : 0) + (next ? ROW.next : 0);

/**
 * The form the toolbar takes.
 *
 * @param {number} room How wide it may be, in pixels.
 * @param {object} holds What it holds.
 * @returns {object} The form.
 */
export const toolsForm = (room: number, holds: ToolsHold): ToolsForm => {
    const icons = room < ICONS;
    return {stacked: room < rowWidth(holds, icons), icons};
};

/**
 * The most that the toolbars of several lines take, one after the other: with the names over the buttons, the whole room.
 *
 * @param {number} room How wide they may be, in pixels.
 * @param {Array} all What each holds.
 * @returns {object} The size.
 */
export const largestTools = (room: number, all: ToolsHold[]): Size => {
    const stacked = all.some((holds) => toolsForm(room, holds).stacked);
    return {
        width: stacked ? room : Math.max(0, ...all.map((holds) => rowWidth(holds, room < ICONS))),
        height: stacked ? TALL.stacked : TALL.row,
    };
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

/** A size, in pixels. */
export type Size = {width: number, height: number};

/** What the toolbars of the lines a person goes on to need, the largest of them, and whether the page is written right to left. */
export type ToolsNeed = {largest: Size, rtl: boolean};

const ALONE: ToolsNeed = {largest: {width: 0, height: 0}, rtl: false};

/**
 * How much of a card a box covers.
 *
 * @param {object} a The box.
 * @param {object} b The card.
 * @returns {number} The area, 0 for nothing.
 */
const covered = (a: Rect, b: Rect): number =>
    Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
        * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

/**
 * Hold the toolbar inside what is seen of the map, under its headings and over its foot. In a map too low for that it lies over the
 * foot, and never over the headings.
 *
 * @param {object} at Its top left corner.
 * @param {object} size Its size.
 * @param {object} room The room.
 * @returns {object} The corner.
 */
const held = ({x, y}: Point, {width, height}: Size, room: ToolsRoom): Point => {
    const roof = room.head + GAP;
    const floor = room.foot - GAP - height;
    const least = Math.max(roof, floor >= roof ? floor : room.to - GAP - height);
    return {
        x: Math.round(Math.max(GAP, Math.min(x, room.width - GAP - width))),
        y: Math.round(Math.max(roof, Math.min(y, least))),
    };
};

/**
 * Where the toolbar stands: at the line's middle, centred on it, else to one side of it, where it covers neither card the line
 * joins; between two neighbours of a column there is no such place, and it stands over the upper one or under the lower. Where it
 * covers them anywhere, where it covers the least.
 *
 * Where there are more lines to go on to, it leaves at its start and over it what the largest of their toolbars takes: the button
 * that goes on is at its end, and stays under the pointer (toolsStay()).
 *
 * @param {object} middle The line's middle, in pixels from the map's top left corner.
 * @param {object} size The toolbar's size.
 * @param {object} room The room.
 * @param {Array} cards The boxes of the cards the line joins, in the same pixels.
 * @param {object} need What the other toolbars need.
 * @returns {object} Its top left corner.
 */
export const toolsPlace = (middle: Point, size: Size, room: ToolsRoom, cards: Rect[] = [], {largest, rtl}: ToolsNeed = ALONE):
Point => {
    const {width, height} = size;
    const wide = Math.max(0, Math.min(largest.width, room.width - 2 * GAP) - width);
    const tall = Math.max(0, largest.height - height);
    const beside = [middle.x - width / 2, middle.x - ON_LINE, middle.x + ON_LINE - width];
    const [left, right, top, end] = [Math.min(...cards.map(({x}) => x)), Math.max(...cards.map(({x, width: w}) => x + w)),
        Math.min(...cards.map(({y}) => y)), Math.max(...cards.map(({y, height: h}) => y + h))];
    const places: [number[], number][] = [
        [cards.length > 0 ? [...beside, right + GAP, left - GAP - width] : beside, middle.y - height / 2],
        ...[top - GAP - height, end + GAP].map((y): [number[], number] => [beside, y]),
    ];
    const all = places.flatMap(([xs, y]) => xs.map((x) => {
        const at = held({
            x: rtl ? Math.min(x, room.width - GAP - width - wide) : Math.max(x, GAP + wide),
            y: Math.max(y, room.head + GAP + tall),
        }, size, room);
        return {at, over: cards.reduce((sum, card) => sum + covered({...at, ...size}, card), 0)};
    }));
    return all.reduce((best, one) => (one.over < best.over ? one : best)).at;
};

/**
 * The corner of the toolbar that stays where it is as a person goes from line to line: the lower one at its end, where the button
 * that goes on is.
 *
 * @param {object} at Its top left corner.
 * @param {object} size Its size.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {object} The corner.
 */
export const cornerOf = ({x, y}: Point, {width, height}: Size, rtl: boolean): Point => ({x: rtl ? x : x + width, y: y + height});

/**
 * Where the toolbar of the next line stands for that corner to stay: the pointer that pressed the button is on it still.
 *
 * @param {object} end The corner.
 * @param {object} size The toolbar's size.
 * @param {object} room The room.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {object} Its top left corner.
 */
export const toolsStay = (end: Point, size: Size, room: ToolsRoom, rtl: boolean): Point =>
    held({x: rtl ? end.x : end.x - size.width, y: end.y - size.height}, size, room);
