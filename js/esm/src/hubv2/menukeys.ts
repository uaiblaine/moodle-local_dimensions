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
 * A menu's keyboard and its place on the screen, for Menu.tsx, and the place of a popover, for Popover.tsx.
 *
 * The keys are the APG Menu pattern's and the fleet Design System's (menu.md): Up and Down move through
 * every item and wrap, Home and End go to the ends, a printable character moves to the next label it
 * starts (keynav.typeAhead), Enter and Space run the item, Escape and Tab close the menu. A disabled
 * item is reached like the others and runs nothing. An item that opens a page of the menu does so with the arrow towards the
 * line's end too, and on a page the one towards its start goes back.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/menukeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {typeAhead} from './keynav';
import type {KeyPress} from './keynav';

/** One item as the keyboard sees it. */
export type MenuKeyItem = {label: string, disabled: boolean, checked?: boolean, opens?: boolean};

/** What a key does to an open menu. */
export type MenuStep = {
    // The item that holds the focus after the key.
    active: number,
    // The item to run, or null.
    run: number | null,
    close: boolean,
    // Whether to go back to the page of the menu this one was opened from.
    out: boolean,
    // Whether the key was the menu's: the caller then stops the browser's default.
    handled: boolean,
};

/**
 * The item a menu opens on: the choice in force, else the first that can run, else the first.
 *
 * @param {Array} items The items.
 * @returns {number} Its place, -1 for an empty menu.
 */
export const firstActive = (items: MenuKeyItem[]): number => {
    if (items.length === 0) {
        return -1;
    }
    const chosen = items.findIndex((item) => item.checked && !item.disabled);
    const index = chosen < 0 ? items.findIndex((item) => !item.disabled) : chosen;
    return index < 0 ? 0 : index;
};

/**
 * What an arrow along the line does: into what the item opens, or out of the page of the menu.
 *
 * @param {object|undefined} item The item that holds the focus.
 * @param {string} key The key.
 * @param {object} page Whether the page is written right to left, and whether this is a page of a menu, with a way back.
 * @returns {string|null} Which way, null for neither.
 */
const sideways = (item: MenuKeyItem | undefined, key: string, page: {rtl: boolean, inner: boolean}): 'into' | 'out' | null => {
    const [into, out] = page.rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    if (key === into) {
        return item?.opens && !item.disabled ? 'into' : null;
    }
    return key === out && page.inner ? 'out' : null;
};

/**
 * What a key does to an open menu.
 *
 * @param {Array} items The items, in order.
 * @param {number} active The item that holds the focus.
 * @param {object} key The key and its modifiers.
 * @param {string} query What was typed since the last pause, this key included, for a printable key.
 * @param {object} page Whether the page is written right to left, and whether this is a page of a menu, with a way back.
 * @returns {object} The step.
 */
export const menuKey = (items: MenuKeyItem[], active: number, key: KeyPress, query: string = '',
    page: {rtl: boolean, inner: boolean} = {rtl: false, inner: false}): MenuStep => {
    const stay = {active, run: null, close: false, out: false, handled: true};
    const count = items.length;
    if (key.key === 'Escape' || key.key === 'Tab') {
        return {...stay, close: true};
    }
    if (count === 0 || key.altKey || key.ctrlKey || key.metaKey) {
        return {...stay, handled: false};
    }
    switch (key.key) {
        case 'ArrowDown':
            return {...stay, active: (active + 1) % count};
        case 'ArrowUp':
            return {...stay, active: (active - 1 + count) % count};
        case 'Home':
            return {...stay, active: 0};
        case 'End':
            return {...stay, active: count - 1};
        case 'Enter':
        case ' ':
            return items[active] && !items[active].disabled ? {...stay, run: active} : stay;
        default:
            break;
    }
    const aside = sideways(items[active], key.key, page);
    if (aside !== null) {
        return aside === 'into' ? {...stay, run: active} : {...stay, out: true};
    }
    if (key.key.length === 1 && query !== '') {
        const names = items.map((item, index) => ({key: String(index), name: item.label}));
        const found = typeAhead(names, String(active), query);
        return found === null ? stay : {...stay, active: Number(found)};
    }
    return {...stay, handled: false};
};

/** A box on the screen, in viewport pixels. */
export type Box = {left: number, top: number, right: number, bottom: number};

/** Where a menu is drawn, in viewport pixels, and whether it went above its anchor. */
export type Placement = {left: number, top: number, above: boolean};

/**
 * Where a menu opened by a right click goes: its corner at the pointer, on the pointer's other side where the
 * viewport ends, and held inside the viewport either way.
 *
 * @param {object} point The pointer, in viewport pixels.
 * @param {object} size The menu's size.
 * @param {object} view The viewport's size.
 * @param {boolean} rtl Whether the page is written right to left: the menu then opens to the left.
 * @param {number} margin How far from the viewport's edges the menu stays.
 * @returns {object} The placement.
 */
export const placeAtPoint = (
    point: {x: number, y: number},
    size: {width: number, height: number},
    view: {width: number, height: number},
    rtl: boolean,
    margin: number = 8,
): Placement => {
    const after = point.x;
    const before = point.x - size.width;
    const fitsafter = after + size.width <= view.width - margin;
    const flip = rtl ? before >= margin : !fitsafter;
    const above = point.y + size.height > view.height - margin && point.y - size.height >= margin;
    const top = above ? point.y - size.height : point.y;
    return {
        left: Math.max(margin, Math.min(flip ? before : after, view.width - margin - size.width)),
        top: Math.max(margin, Math.min(top, view.height - margin - size.height)),
        above,
    };
};

/**
 * How far from the window's left a layer starts: its edge on the same edge of its anchor, held inside the window.
 *
 * @param {object} anchor The anchor's box.
 * @param {number} width The layer's width.
 * @param {number} view The window's width.
 * @param {boolean} onleft Whether the edge they share is the left one.
 * @param {number} margin How far from the window's edges the layer stays.
 * @returns {number} The place, in viewport pixels.
 */
const beside = (anchor: Box, width: number, view: number, onleft: boolean, margin: number): number =>
    Math.max(margin, Math.min(onleft ? anchor.left : anchor.right - width, view - margin - width));

/**
 * Where a menu goes: under its anchor's real bottom with its end on the anchor's end (the start, right
 * to left), above the anchor when below would leave the viewport or the anchor's pane, and held inside
 * the viewport either way. The menu is drawn in a layer of its own, so the pane never clips it; the
 * pane's box only decides the side.
 *
 * @param {object} anchor The anchor's box.
 * @param {object} size The menu's size.
 * @param {object} view The viewport's size.
 * @param {object|null} pane The anchor's pane's box, or null.
 * @param {boolean} rtl Whether the page is written right to left.
 * @param {number} gap The space between the anchor and the menu.
 * @param {number} margin How far from the viewport's edges the menu stays.
 * @returns {object} The placement.
 */
export const placeMenu = (
    anchor: Box,
    size: {width: number, height: number},
    view: {width: number, height: number},
    pane: Box | null,
    rtl: boolean,
    gap: number = 6,
    margin: number = 8,
): Placement => {
    const left = beside(anchor, size.width, view.width, rtl, margin);
    const floor = Math.min(view.height, pane ? pane.bottom : view.height) - margin;
    const ceiling = Math.max(0, pane ? pane.top : 0) + margin;
    const below = anchor.bottom + gap;
    const above = anchor.top - gap - size.height;
    if (below + size.height <= floor) {
        return {left, top: below, above: false};
    }
    if (above >= ceiling) {
        return {left, top: above, above: true};
    }
    // Neither side fits: the roomier one, kept on the screen.
    const roomBelow = view.height - below;
    const roomAbove = anchor.top - gap;
    const top = roomBelow >= roomAbove ? below : above;
    return {left, top: Math.max(margin, Math.min(top, view.height - margin - size.height)), above: roomBelow < roomAbove};
};

/**
 * Where a popover is drawn, in viewport pixels, and how tall it may be. It is held by its top: its head has the search. `foot` is
 * where it ends when it is as tall as that over its anchor, null anywhere else.
 */
export type PopoverPlace = {left: number, top: number, width: number, maxheight: number, foot: number | null};

/**
 * Where a popover goes: its start edge on its anchor's, under it where the least of it fits, else over it, and where neither
 * side has that much room it rises from the window's foot by what is missing, over the anchor itself. A window that is shorter
 * still is all of it taken.
 *
 * The place is decided by the least the popover needs and not by what it holds: a list that comes later, or that a search
 * shortens, moves nothing under the pointer. And it covers no more of its anchor than it must: a second press there, to close
 * it, would land on a row.
 *
 * @param {object} anchor The anchor's box.
 * @param {object} size The width asked for, and the least height it is of use at.
 * @param {object} view The viewport's size.
 * @param {boolean} rtl Whether the page is written right to left.
 * @param {number} gap The space between the anchor and the popover.
 * @param {number} margin How far from the viewport's edges the popover stays.
 * @returns {object} The placement.
 */
export const placePopover = (
    anchor: Box,
    size: {width: number, least: number},
    view: {width: number, height: number},
    rtl: boolean,
    gap: number = 6,
    margin: number = 8,
): PopoverPlace => {
    const width = Math.min(size.width, view.width - 2 * margin);
    const left = beside(anchor, width, view.width, !rtl, margin);
    const below = view.height - margin - (anchor.bottom + gap);
    const above = anchor.top - gap - margin;
    if (below >= size.least) {
        return {left, top: anchor.bottom + gap, width, maxheight: below, foot: null};
    }
    if (above >= size.least) {
        return {left, top: anchor.top - gap - size.least, width, maxheight: size.least, foot: anchor.top - gap};
    }
    const top = Math.max(margin, view.height - margin - size.least);
    return {left, top, width, maxheight: view.height - margin - top, foot: null};
};
