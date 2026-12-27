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
 * Gives the focus on as the workspace turns narrow or wide, or as a view waits no longer for what was typed in the one before it,
 * and closes what lost its button (turn.ts has the table).
 *
 * What had the focus is noted as the workspace is drawn, before what goes is taken from the page: the browser says nothing of a
 * focus that a drawing takes away. Where it stood is noted with it: a button may go alone from a pane that stays, and once it is
 * out of the page nothing tells whose it was. What a row's toolbar has room for is measured after the width, and followed as well.
 * A press on another view leaves the focus on the press, so nothing is asked of it here.
 *
 * @module     local_dimensions/hubv2/useturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef} from 'react';
import type {BarLayer} from './Bar';
import type {Layout} from './selection';
import {afterTurn, layerAfterTurn, menuAfterTurn, spotOf} from './turn';
import type {Spot, Target} from './turn';

/** What the hook needs of the workspace. */
export type TurnOptions = {
    stacked: boolean,
    layout: Layout,
    // What the outline's rows have room for, another object whenever that is measured: it comes after the width, and takes a button
    // of a row's toolbar with it.
    room: unknown,
    // What of the bar is open, and what closes it.
    barlayer: BarLayer | null,
    onLayer: (layer: null) => void,
    // The menu of an item that is open, by the item's key, whether its pane is drawn and whether it still holds anything; null
    // for none. And what closes it.
    menu: () => {key: string, drawn: boolean, holds: boolean} | null,
    closeMenu: () => void,
    // Give the focus to a place of the table. The item is the one that had it, by its key; null for the current one.
    focus: (target: Exclude<Target, null>, item: string | null) => void,
};

/** What had the focus, where that was, and the item it was on or about, by its key. */
type Had = {element: Element | null, spot: Spot, item: string | null};

/**
 * Whether an element is in the page and drawn: the stylesheet hides some on one side of the width, and those lose the focus a
 * moment after this is asked.
 *
 * @param {Element} element The element.
 * @returns {boolean} Whether it is.
 */
const drawn = (element: Element): boolean => element.isConnected && element.checkVisibility?.() !== false;

/**
 * What has the focus, while it is still in the page.
 *
 * @returns {object} It.
 */
const hadNow = (): Had => {
    const element = document.activeElement;
    const item = element?.closest<HTMLElement>('[data-key], .react-flow__node');
    return {element, spot: spotOf(element), item: item?.dataset.key ?? item?.dataset.id ?? null};
};

/**
 * Follow the workspace's width.
 *
 * @param {object} options What it needs.
 * @returns {void}
 */
export const useTurn = (options: TurnOptions): void => {
    const {stacked, layout, room} = options;
    const latest = useRef(options);
    latest.current = options;
    const had = useRef<Had | null>(null);
    had.current = hadNow();
    const before = useRef(stacked);
    useLayoutEffect(() => {
        const {barlayer, onLayer, menu, closeMenu, focus} = latest.current;
        const turned = before.current !== stacked;
        before.current = stacked;
        const menued = menuAfterTurn(menu());
        if (menued !== null) {
            closeMenu();
        }
        const layered = turned ? layerAfterTurn(barlayer, stacked) : 'stays';
        if (layered !== 'stays') {
            onLayer(null);
        }
        const active = document.activeElement;
        const {element: gone = null, spot = 'other', item = null} = had.current ?? {};
        if (menued !== null) {
            focus('item', menued);
        } else if (layered !== 'stays' && layered !== null) {
            focus(layered, null);
        } else if ((active === null || active === document.body || !drawn(active)) && gone && gone !== document.body) {
            if (drawn(gone)) {
                // It was only moved in the page.
                (gone as HTMLElement).focus({preventScroll: true});
                return;
            }
            const target = afterTurn(spot, stacked);
            if (target !== null) {
                focus(target, item);
            }
        }
    }, [stacked, layout, room]);
};
