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
 * The map's canvas carries its zoom for the stylesheet, written past React: a move of the view draws no card again. As a number to
 * divide by, and as an attribute for what is another shape at one step than at the next (cardstep.ts).
 *
 * @module     local_dimensions/hubv2/usezoom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect} from 'react';
import type {RefObject} from 'react';
import type {Viewport} from './keynav';
import {zoomValue} from './viewportfeed';
import type {ViewportFeed} from './viewportfeed';

/** The property; the stylesheet declares it on the workspace's root as 1. */
const ZOOM_PROPERTY = '--local-dimensions-hubv2-zoom';

/** The attribute, with the same value. */
const ZOOM_ATTRIBUTE = 'data-zoomstep';

/**
 * Write the zoom on the canvas while the map is drawn, only when what the stylesheet takes of it changes.
 *
 * @param {object} canvas The canvas's ref.
 * @param {boolean} drawn Whether the map is drawn.
 * @param {Function} read The view now.
 * @param {Function} subscribe Hear every later one.
 * @returns {void}
 */
export const useZoom = (
    canvas: RefObject<HTMLElement | null>,
    drawn: boolean,
    read: () => Viewport,
    subscribe: ViewportFeed['subscribe'],
): void => {
    useEffect(() => {
        const element = canvas.current;
        if (!drawn || !element) {
            return undefined;
        }
        let written = '';
        /**
         * Take a view.
         *
         * @param {object} viewport The view.
         * @returns {void}
         */
        const take = (viewport: Viewport): void => {
            const value = zoomValue(viewport.zoom);
            if (value !== written) {
                written = value;
                element.style.setProperty(ZOOM_PROPERTY, value);
                element.setAttribute(ZOOM_ATTRIBUTE, value);
            }
        };
        take(read());
        const stop = subscribe(take);
        // The view is fitted before anything could listen, and told to nobody.
        const frame = window.requestAnimationFrame(() => take(read()));
        return () => {
            stop();
            window.cancelAnimationFrame(frame);
        };
    }, [canvas, drawn, read, subscribe]);
};
