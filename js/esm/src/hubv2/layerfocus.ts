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
 * Gives the focus back when the layer that had it goes and takes it along.
 *
 * Over a window that holds a form of core's, core draws dialogues of its own on the page's body. Most return the focus
 * as they close; the one that configures a competency's scale (tool_lp/dialogue) is destroyed with the focus inside, and
 * it falls on the page's body, where no key reaches the window. So each layer's last focused element is remembered, and
 * when the last of them all is gone the focus goes to the latest that is still there: the layer under it, or the window.
 *
 * Only then. An element that lost the focus and is still there lost it to a press, and nothing is pulled back.
 *
 * @module     local_dimensions/hubv2/layerfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * The child of the page's body an element is in, which is one layer.
 *
 * @param {Node} element The element.
 * @returns {Node} The child.
 */
const layerOf = (element: Node): Node => {
    let layer = element;
    while (layer.parentNode && layer.parentNode !== document.body) {
        layer = layer.parentNode;
    }
    return layer;
};

/**
 * Whether an element can still take the focus: in the page, and drawn where the browser can tell.
 *
 * @param {HTMLElement} element The element.
 * @returns {boolean} Whether it can.
 */
export const stands = (element: HTMLElement): boolean => element.isConnected && (element.checkVisibility?.() ?? true);

/**
 * Where the focus goes now that it is on nothing.
 *
 * @param {Array} trail The last focused element of each layer, the latest at the end.
 * @returns {HTMLElement|null|undefined} The element; null when none stands, undefined when the focus was not taken away.
 */
export const nextInTrail = (trail: HTMLElement[]): HTMLElement | null | undefined => {
    const last = trail[trail.length - 1];
    if (!last || stands(last)) {
        return undefined;
    }
    return [...trail].reverse().find(stands) ?? null;
};

/**
 * Watch the focus while a window is open.
 *
 * @param {Function} home The element of the window that takes the focus when nothing else can.
 * @returns {Function} Stops watching.
 */
export const watchFocus = (home: () => HTMLElement | null): (() => void) => {
    let trail: {layer: Node, element: HTMLElement}[] = [];
    let frame = 0;

    /**
     * Note an element as its layer's last focused one.
     *
     * @param {Element|null} element The element.
     * @returns {void}
     */
    const note = (element: Element | null): void => {
        if (element instanceof HTMLElement && element !== document.body) {
            const layer = layerOf(element);
            trail = [...trail.filter((entry) => entry.layer !== layer && entry.layer.isConnected), {layer, element}];
        }
    };

    /**
     * Take the focus from the page's body when what had it is gone.
     *
     * @returns {void}
     */
    const recover = (): void => {
        if (document.activeElement !== null && document.activeElement !== document.body) {
            return;
        }
        const target = nextInTrail(trail.map(({element}) => element));
        if (target !== undefined) {
            (target ?? home())?.focus({preventScroll: true});
        }
    };

    /**
     * Take note of where the focus goes.
     *
     * @param {FocusEvent} event The event.
     * @returns {void}
     */
    const onFocus = (event: FocusEvent): void => note(event.target as Element | null);

    // A frame later: whoever took the layer away may still be about to place the focus.
    const observer = new MutationObserver(() => {
        if (document.activeElement === null || document.activeElement === document.body) {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(recover);
        }
    });
    note(document.activeElement);
    document.addEventListener('focusin', onFocus);
    observer.observe(document.body, {childList: true, subtree: true});
    return () => {
        document.removeEventListener('focusin', onFocus);
        observer.disconnect();
        window.cancelAnimationFrame(frame);
    };
};
