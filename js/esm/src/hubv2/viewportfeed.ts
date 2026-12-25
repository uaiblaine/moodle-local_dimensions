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
 * Who hears the map's view: React Flow tells each move once, and any number of parts of the workspace listen.
 *
 * And the zoom as the stylesheet takes it (--local-dimensions-hubv2-zoom), by which it divides what must keep its width on the
 * screen however far the map is: a card's focus ring and the current card's edge.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/viewportfeed
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Viewport} from './keynav';

/** What takes the view. */
export type ViewportListener = (viewport: Viewport) => void;

/** The feed: tell every listener, and listen; the function that comes back stops it. */
export type ViewportFeed = {publish: ViewportListener, subscribe: (listener: ViewportListener) => () => void};

/**
 * A feed of the map's view.
 *
 * @returns {object} The feed.
 */
export const viewportFeed = (): ViewportFeed => {
    const listeners = new Set<ViewportListener>();
    return {
        /**
         * Tell every listener.
         *
         * @param {object} viewport The view.
         * @returns {void}
         */
        publish: (viewport) => listeners.forEach((listener) => listener(viewport)),
        /**
         * Listen.
         *
         * @param {Function} listener What takes the view.
         * @returns {Function} What stops it.
         */
        subscribe: (listener) => {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
    };
};

/**
 * The zoom as the stylesheet takes it. In whole per cent, so a pan changes nothing; rounded down, so what is divided by it is
 * never thinner than at 100 %, and never over 1, for the same reason. A hundredth of a per cent is let go: the library fits a
 * view at 0.99999.
 *
 * @param {number} zoom The map's zoom.
 * @returns {string} The value.
 */
export const zoomValue = (zoom: number): string => String(Math.min(100, Math.max(1, Math.floor(zoom * 100 + 0.01))) / 100);
