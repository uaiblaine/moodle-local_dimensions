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
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef} from 'react';

/** The property a layer has the window's height in, for the stylesheet. */
export const WINDOW = '--local-dimensions-hubv2-window';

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
