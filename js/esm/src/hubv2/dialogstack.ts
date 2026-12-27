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
 * The dialogues that are open, in the order they opened, and the page they hold still.
 *
 * One over another is drawn beside it, never inside it: React hands the keys of what is drawn elsewhere to the component it is
 * written in, so an Escape or a Tab of the one over would be the other's too. Only the last one opened can be used: those under it
 * are made inert, which keeps the pointer, the focus and a screen reader out of them.
 *
 * The page is held for as long as one that holds a form is open, whichever closes first, and is let go of with the last of them.
 *
 * Dialog.tsx opens and closes them here, and nothing else does; untold.ts hears of the last one closed.
 *
 * @module     local_dimensions/hubv2/dialogstack
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The class of the page's body while a window holds it still, and the property with the room its scroll bar took. */
const HELD = 'local-dimensions-hubv2-held';
const SCROLLBAR = '--local-dimensions-hubv2-scrollbar';

/** The open dialogues' veils, the last one opened at the end. */
let open: HTMLElement[] = [];

/** Who is told once none is open any more. */
const listeners = new Set<() => void>();

/** The pages held, one entry for each window that holds one; null for a window with none around it. */
let held: (HTMLElement | null)[] = [];

/** The pages made inert here: one that was so already is not let go of. */
const stilled = new Set<HTMLElement>();

/**
 * Leave the last dialogue alone within reach.
 *
 * @returns {void}
 */
const arrange = (): void => {
    open.forEach((veil, index) => veil.toggleAttribute('inert', index < open.length - 1));
};

/**
 * Keep the page behind a window from the focus, the pointer and the scrolling. A class and not a style of the body's:
 * core's modals write that one, and clear it as they close.
 *
 * @param {HTMLElement|null} page The page, null for none.
 * @returns {void}
 */
const hold = (page: HTMLElement | null): void => {
    const {body, documentElement} = document;
    if (held.length === 0) {
        body.style.setProperty(SCROLLBAR, `${Math.max(0, window.innerWidth - documentElement.clientWidth)}px`);
        body.classList.add(HELD);
    }
    held.push(page);
    if (page && !page.hasAttribute('inert')) {
        page.setAttribute('inert', '');
        stilled.add(page);
    }
};

/**
 * Let go of a page for one of the windows that held it.
 *
 * @param {HTMLElement|null} page The page, null for none.
 * @returns {void}
 */
const release = (page: HTMLElement | null): void => {
    held.splice(held.indexOf(page), 1);
    if (page && !held.includes(page) && stilled.delete(page)) {
        page.removeAttribute('inert');
    }
    if (held.length === 0) {
        document.body.classList.remove(HELD);
        document.body.style.removeProperty(SCROLLBAR);
    }
};

/**
 * Take a dialogue that opens. The focus is in it already: made inert first, the one under it would drop the focus on the page's
 * body.
 *
 * @param {HTMLElement} veil The dialogue with the veil around it.
 * @param {HTMLElement|null} page The page it holds still, null when there is none around it; left out when it holds none.
 * @returns {Function} Lets go of it. Called before the focus goes back: nothing in what is inert takes it.
 */
export const enter = (veil: HTMLElement, page?: HTMLElement | null): (() => void) => {
    open.push(veil);
    arrange();
    if (page !== undefined) {
        hold(page);
    }
    return () => {
        open = open.filter((other) => other !== veil);
        veil.removeAttribute('inert');
        arrange();
        if (page !== undefined) {
            release(page);
        }
        if (open.length === 0) {
            listeners.forEach((listener) => listener());
        }
    };
};

/**
 * Whether a dialogue is open.
 *
 * @returns {boolean} Whether one is.
 */
export const isAnyOpen = (): boolean => open.length > 0;

/**
 * Hear of the last dialogue closed.
 *
 * @param {Function} listener Told each time none is open any more, once the page is let go of.
 * @returns {void}
 */
export const onLastClosed = (listener: () => void): void => {
    listeners.add(listener);
};
