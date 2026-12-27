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
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window. How low the window is for
 * a dialogue is measured here too, and not by a media query: that one reads the layout's window, which a keyboard leaves as tall.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useRef} from 'react';

/** The property a layer has the window's height in, for the stylesheet. */
export const WINDOW = '--local-dimensions-hubv2-window';

/** The class of a veil in a low window: a page at 200 per cent, a phone lying down, or what a keyboard leaves of a tall one. */
export const LOW = 'local-dimensions-hubv2-scrim--low';

/** The class of one with so little in sight that a title and a row of buttons leave a field no room between them. */
export const LEAST = 'local-dimensions-hubv2-scrim--least';

/** The most that is in sight for each, in rem, which is what the stylesheet's sizes are in. */
const UP_TO: [string, number][] = [[LOW, 30], [LEAST, 15]];

/**
 * Say on a dialogue's veil how low the window is, for the stylesheet and for listscroll.ts.
 *
 * @param {HTMLElement} veil The veil.
 * @param {number} height How much of the window is in sight, in pixels.
 * @returns {boolean} Whether it is another thing than before, so that something else in it scrolls now.
 */
export const markLow = (veil: HTMLElement, height: number): boolean => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return UP_TO.filter(([name, most]) => {
        const before = veil.classList.contains(name);
        return veil.classList.toggle(name, height <= most * rem) !== before;
    }).length > 0;
};

/** What of the window is in sight: how tall it is, and how far down in the page's window it begins; both in pixels. */
export type Sight = {height: number, top: number};

/**
 * What of the window is in sight now. While the page is pinched the layers stay where they are, as the page does.
 *
 * @returns {object} It; the whole window for a browser that does not say.
 */
export const inSight = (): Sight => {
    const view = window.visualViewport;
    if (!view) {
        return {height: window.innerHeight, top: 0};
    }
    // A browser's own rounding of a scale leaves it a hair from 1.
    const pinched = Math.abs(view.scale - 1) > 0.01;
    return {
        height: Math.round(Math.min(window.innerHeight, view.height * view.scale)),
        top: pinched ? 0 : Math.round(view.offsetTop),
    };
};

/**
 * Follow what of the window is in sight while a layer is open, before its first paint and then once a frame at most. A browser that
 * does not say tells nothing.
 *
 * @param {Function} told Takes it.
 * @returns {void}
 */
export const useInSight = (told: (sight: Sight) => void): void => {
    const latest = useRef(told);
    latest.current = told;
    useLayoutEffect(() => {
        const view = window.visualViewport;
        if (!view) {
            return undefined;
        }
        let frame = 0;
        /**
         * Tell it, in the next frame.
         *
         * @returns {void}
         */
        const onChange = (): void => {
            if (frame === 0) {
                frame = window.requestAnimationFrame(() => {
                    frame = 0;
                    latest.current(inSight());
                });
            }
        };
        latest.current(inSight());
        view.addEventListener('resize', onChange);
        view.addEventListener('scroll', onChange);
        return () => {
            window.cancelAnimationFrame(frame);
            view.removeEventListener('resize', onChange);
            view.removeEventListener('scroll', onChange);
        };
    }, []);
};

/** How long what is in sight stays as it is before the keyboard is taken to be at rest, in milliseconds. */
export const REST = 250;

/**
 * Bring something into sight as a keyboard takes the room it was in: once what got shorter has been drawn so, and once more when
 * the keyboard is at rest. Safari on a phone was seen to show nothing of a scroll made as the box that scrolls got shorter, and it
 * places the page itself for the field that was pressed while the keyboard comes. A press ends it: from then on the person scrolls.
 *
 * @param {Function} bring Brings it, by no more than it must: the second time it is there already.
 * @param {boolean} patient Whether only the rest is waited for: what the page scrolls for, the browser scrolls it for too as the
 *     keyboard comes, and the two would add up.
 * @returns {object} What asks for it, and what is told of every other change of what is in sight.
 */
export const useBroughtBack = (bring: () => void, patient: boolean = false): {ask: () => void, moved: () => void} => {
    const latest = useRef(bring);
    latest.current = bring;
    const waits = useRef({frame: 0, rest: 0});
    /**
     * Ask no more.
     *
     * @returns {void}
     */
    const leave = useCallback((): void => {
        window.cancelAnimationFrame(waits.current.frame);
        window.clearTimeout(waits.current.rest);
        waits.current = {frame: 0, rest: 0};
    }, []);
    /**
     * Wait for the rest from now on.
     *
     * @returns {void}
     */
    const wait = useCallback((): void => {
        window.clearTimeout(waits.current.rest);
        waits.current.rest = window.setTimeout(() => {
            waits.current.rest = 0;
            latest.current();
        }, REST);
    }, []);
    useEffect(() => {
        document.addEventListener('pointerdown', leave, true);
        return () => {
            document.removeEventListener('pointerdown', leave, true);
            leave();
        };
    }, [leave]);
    return {
        ask: useCallback(() => {
            wait();
            if (!patient) {
                window.cancelAnimationFrame(waits.current.frame);
                waits.current.frame = window.requestAnimationFrame(() => {
                    waits.current.frame = 0;
                    latest.current();
                });
            }
        }, [wait, patient]),
        moved: useCallback(() => {
            if (waits.current.rest !== 0) {
                wait();
            }
        }, [wait]),
    };
};

/**
 * Bring something the page scrolls back into sight each time a keyboard has taken room from the window.
 *
 * @param {Function} bring Brings it, by no more than it must, or does nothing where there is nothing to bring.
 * @returns {void}
 */
export const useBackOverKeyboard = (bring: () => void): void => {
    const {ask, moved} = useBroughtBack(bring, true);
    const tall = useRef(0);
    useInSight(({height}) => {
        if (height < tall.current) {
            ask();
        } else {
            moved();
        }
        tall.current = height;
    });
};
