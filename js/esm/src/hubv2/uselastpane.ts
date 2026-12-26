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
 * Which pane the person last acted in, and which one the selected item's toolbar is pinned in.
 *
 * The first is where the focus goes when what had it is gone, and where a finding is shown. The tree, the map and the dock follow
 * each other in the Tab order, so Tab crosses the map on its way from the tree to the dock: a pane that Tab brings the focus to has
 * the toolbar, but was not acted in until a key or a press does something there.
 *
 * @module     local_dimensions/hubv2/uselastpane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {Pane} from './focusreturn';

/** The keys that do nothing in a pane by themselves. */
const PASSING = ['Tab', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta'];

/** The panes, as the person uses them. */
export type LastPane = {
    // The pane last acted in, null for none yet; and the one the toolbar is pinned in.
    last: RefObject<Pane | null>,
    acted: Pane | null,
    // The person acted in a pane.
    act: (pane: Pane) => void,
    // The focus came to a pane, or moved in it.
    arrive: (pane: Pane) => void,
    // A key was pressed in a pane.
    press: (pane: Pane, key: string) => void,
};

/**
 * The panes.
 *
 * @returns {object} The panes, and what notes them.
 */
export const useLastPane = (): LastPane => {
    const last = useRef<Pane | null>(null);
    const [acted, setActed] = useState<Pane | null>(null);
    // Whether the key that is down is Tab: what gives the focus then is the browser.
    const tabbing = useRef(false);

    useEffect(() => {
        /**
         * Note a key that goes down.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const onDown = (event: KeyboardEvent): void => {
            tabbing.current = event.key === 'Tab';
        };
        /**
         * Note that no key is down, or that it is a press that moves the focus.
         *
         * @returns {void}
         */
        const onUp = (): void => {
            tabbing.current = false;
        };
        document.addEventListener('keydown', onDown, true);
        document.addEventListener('keyup', onUp, true);
        document.addEventListener('pointerdown', onUp, true);
        return () => {
            document.removeEventListener('keydown', onDown, true);
            document.removeEventListener('keyup', onUp, true);
            document.removeEventListener('pointerdown', onUp, true);
        };
    }, []);

    const act = useCallback((pane: Pane): void => {
        last.current = pane;
        setActed(pane);
    }, []);
    const arrive = useCallback((pane: Pane): void => {
        if (tabbing.current) {
            setActed(pane);
        } else {
            act(pane);
        }
    }, [act]);
    const press = useCallback((pane: Pane, key: string): void => {
        if (!PASSING.includes(key)) {
            last.current = pane;
        }
    }, []);
    return {last, acted, act, arrive, press};
};
