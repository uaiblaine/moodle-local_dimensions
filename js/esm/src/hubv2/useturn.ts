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
 * focus that a drawing takes away. A press on another view leaves the focus on the press, so nothing is asked of it here.
 *
 * @module     local_dimensions/hubv2/useturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef} from 'react';
import type {BarLayer} from './Bar';
import type {Layout} from './selection';
import {afterTurn, layerAfterTurn, spotOf} from './turn';
import type {Target} from './turn';

/** What the hook needs of the workspace. */
export type TurnOptions = {
    stacked: boolean,
    layout: Layout,
    // What of the bar is open, and what closes it.
    barlayer: BarLayer | null,
    onLayer: (layer: null) => void,
    // Close the menu of an item whose pane is gone; answers the item's key, null when none was open there.
    closeMenu: () => string | null,
    // Give the focus to a place of the table. The item is the one that had it, by its key; null for the current one.
    focus: (target: Exclude<Target, null>, item: string | null) => void,
};

/**
 * Follow the workspace's width.
 *
 * @param {object} options What it needs.
 * @returns {void}
 */
export const useTurn = (options: TurnOptions): void => {
    const {stacked, layout} = options;
    const latest = useRef(options);
    latest.current = options;
    const had = useRef<Element | null>(null);
    had.current = document.activeElement;
    const before = useRef(stacked);
    useLayoutEffect(() => {
        const {barlayer, onLayer, closeMenu, focus} = latest.current;
        const turned = before.current !== stacked;
        before.current = stacked;
        const menued = closeMenu();
        const layered = turned ? layerAfterTurn(barlayer, stacked) : 'stays';
        if (layered !== 'stays') {
            onLayer(null);
        }
        const active = document.activeElement;
        const gone = had.current;
        if (menued !== null) {
            focus('item', menued);
        } else if (layered !== 'stays' && layered !== null) {
            focus(layered, null);
        } else if ((active === null || active === document.body) && gone && gone !== document.body) {
            if (gone.isConnected) {
                // It was only moved in the page.
                (gone as HTMLElement).focus({preventScroll: true});
                return;
            }
            const target = afterTurn(spotOf(gone), stacked);
            const item = gone.closest<HTMLElement>('[data-key], .react-flow__node');
            if (target !== null) {
                focus(target, item?.dataset.key ?? item?.dataset.id ?? null);
            }
        }
    }, [stacked, layout]);
};
