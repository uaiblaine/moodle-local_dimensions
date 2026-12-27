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
 * Where the focus goes in the bar once the tab is drawn again: to the button that asked for it.
 *
 * Another structure or another context reloads the tab, and the bar with the button that was pressed goes. What asks for the
 * reload notes the button here, and the next workspace on the page takes the note, whatever it shows: another structure, or
 * none (EmptyHub.tsx). A reload that fails leaves the bar where it was and empties the note, or a later one would take it.
 *
 * What the reload keeps of the tree is carry.ts's.
 *
 * @module     local_dimensions/hubv2/barfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {RefObject} from 'react';
import {focusIsFree} from './carry';

/** The buttons of the bar that may ask: the structure's name and its menu, the context's, the commands', and the view options'. */
export type BarPlace = 'structure' | 'menu' | 'context' | 'commands' | 'view';

/** The buttons, those that are drawn. */
export type BarButtons = Record<BarPlace, RefObject<HTMLButtonElement | null>>;

/** The one noted, until the next workspace takes it. */
let noted: BarPlace | null = null;

/**
 * Note the button that asks for a reload.
 *
 * @param {string} place The button.
 * @returns {void}
 */
export const noteFocus = (place: BarPlace): void => {
    noted = place;
};

/**
 * Take the note, once: nothing is noted after.
 *
 * @returns {string|null} The button, or null.
 */
export const takeFocus = (): BarPlace | null => {
    const place = noted;
    noted = null;
    return place;
};

/**
 * The button of the bar that has the focus.
 *
 * @param {object} buttons The buttons.
 * @returns {string|null} The button, null for none of them.
 */
export const placeInBar = (buttons: BarButtons): BarPlace | null =>
    (Object.keys(buttons) as BarPlace[]).find((place) => buttons[place].current !== null
        && buttons[place].current === document.activeElement) ?? null;

/**
 * Give the focus to the button noted, as the workspace mounts, unless the person has gone on to something else.
 *
 * @param {object} root The workspace.
 * @param {Function} target What takes the focus for a button, which may not be drawn; it is asked at the mount alone.
 * @returns {boolean} Whether the bar asked for this workspace: what else gives the focus as it mounts then leaves it alone.
 */
export const useBarFocus = (root: RefObject<HTMLElement | null>, target: (place: BarPlace) => HTMLElement | null): boolean => {
    // As it mounts and at no other time: the workspace that is about to go is drawn once more after the note.
    const [asked] = useState(() => ({place: takeFocus(), done: false}));
    useEffect(() => {
        const {place, done} = asked;
        asked.done = true;
        if (!done && place !== null && focusIsFree(document.activeElement, root.current)) {
            target(place)?.focus({preventScroll: true});
        }
    }, [asked, root]);
    return asked.place !== null;
};
