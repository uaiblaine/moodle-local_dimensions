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
 * Keeps the focus in a part of the workspace whose controls go as it is drawn again: a button that leaves with its own
 * press, a row that a new list replaces. The browser gives their focus to the page's body, where no key of the part is
 * heard, a dialogue's Escape among them.
 *
 * One rule, asked after every draw: a focus that was in the part and is on the body now goes back in, to the control that
 * had it when it is still there, and else where the caller says.
 *
 * React says nothing of a focus that its own draw takes away, so what `onFocus` noted last is what had it. A part of the
 * page also hands `onBlur` over, which forgets a focus the person took elsewhere.
 *
 * A dialogue does not, since nothing outside it is theirs to go to, but there the person can still leave a control for the
 * body: a phone's "Done" closes the keyboard, and WebKit gives a pressed button no focus and takes it from the field that
 * had it. So a dialogue gives a pressed control the focus itself, as the other browsers do, and a text field that was let
 * go of never has it back by a draw, which would open the keyboard over what was pressed.
 *
 * @module     local_dimensions/hubv2/heldfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef} from 'react';
import type {FocusEvent, MouseEvent, RefObject} from 'react';

/** What notes the focus, for the element around a part of the page. */
export type HeldFocus = {onFocus: (event: FocusEvent) => void, onBlur: (event: FocusEvent) => void};

/** What notes the focus in a dialogue, and gives it to what is pressed, for the dialogue's box. */
export type HeldDialogue = {onFocus: (event: FocusEvent) => void, onClickCapture: (event: MouseEvent) => void};

/**
 * Where the focus goes from a control that is gone, null for nowhere. The control is out of the page, with what was around
 * it as far as the part itself; in a dialogue it can also be a text field, still there, that the person let go of.
 */
type Place = (gone: HTMLElement) => HTMLElement | null | undefined;

/** The controls WebKit gives no focus when they are pressed. */
const PRESSED = 'button, a[href]';

/** What opens a phone's keyboard. */
const TEXT = 'input, textarea';

/**
 * Whether nothing of the page has the focus.
 *
 * @returns {boolean} Whether it is on the body.
 */
const isLoose = (): boolean => document.activeElement === null || document.activeElement === document.body;

/**
 * Bring a loose focus back after every draw.
 *
 * @param {Function} place Where it goes from a control that is gone.
 * @returns {object} What had the focus last.
 */
const useReturn = (place: Place): RefObject<HTMLElement | null> => {
    const held = useRef<HTMLElement | null>(null);

    useLayoutEffect(() => {
        const had = held.current;
        if (!had || !isLoose()) {
            return;
        }
        if (had.isConnected && !had.matches(TEXT)) {
            // The page stays where the person has scrolled it.
            had.focus({preventScroll: true});
            return;
        }
        held.current = null;
        place(had)?.focus({preventScroll: had.isConnected});
    });
    return held;
};

/**
 * Keep the focus in a part of the page.
 *
 * @param {Function} place Where the focus goes from a control that is gone.
 * @returns {object} What notes the focus.
 */
export const useHeldFocus = (place: Place): HeldFocus => {
    const held = useReturn(place);
    return {
        /**
         * Note what has the focus.
         *
         * @param {object} event The focus event.
         * @returns {void}
         */
        onFocus: (event) => {
            held.current = event.target as HTMLElement;
        },
        /**
         * Forget it once the focus left by itself. The page losing the browser's own focus is not that: the element is the
         * page's active one still.
         *
         * @param {object} event The blur event.
         * @returns {void}
         */
        onBlur: (event) => {
            if (document.activeElement !== event.target) {
                held.current = null;
            }
        },
    };
};

/**
 * Keep the focus in a dialogue.
 *
 * @param {Function} place Where the focus goes from a control that is gone, or a text field let go of.
 * @returns {object} What notes the focus and gives it to what is pressed.
 */
export const useHeldDialogue = (place: Place): HeldDialogue => {
    const held = useReturn(place);
    return {
        /**
         * Note what has the focus.
         *
         * @param {object} event The focus event.
         * @returns {void}
         */
        onFocus: (event) => {
            held.current = event.target as HTMLElement;
        },
        /**
         * Give a pressed control the focus that the press left on the body, before what the press does.
         *
         * @param {object} event The click.
         * @returns {void}
         */
        onClickCapture: (event) => {
            if (isLoose()) {
                (event.target as Element).closest<HTMLElement>(PRESSED)?.focus({preventScroll: true});
            }
        },
    };
};
