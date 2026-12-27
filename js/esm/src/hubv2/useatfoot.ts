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
 * Whether the toolbar of a relation's line stands at the map's foot (lineform.atFoot()), told only as that changes: the map's zoom
 * is told at every step of the wheel.
 *
 * @module     local_dimensions/hubv2/useatfoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {Viewport} from './keynav';
import {atFoot} from './lineform';
import type {ViewportFeed} from './viewportfeed';

/**
 * Follow the map's zoom.
 *
 * @param {boolean} narrow Whether the panes stand one under the other.
 * @param {Function} read The view now.
 * @param {Function} subscribe Hear every later one.
 * @returns {boolean} Whether it stands there.
 */
export const useAtFoot = (narrow: boolean, read: () => Viewport, subscribe: ViewportFeed['subscribe']): boolean => {
    const [foot, setFoot] = useState(false);
    useEffect(() => {
        /**
         * Take a view.
         *
         * @param {object} view The view.
         * @returns {void}
         */
        const take = (view: Viewport): void => setFoot(atFoot(view.zoom, narrow));
        take(read());
        return subscribe(take);
    }, [narrow, read, subscribe]);
    return foot;
};
