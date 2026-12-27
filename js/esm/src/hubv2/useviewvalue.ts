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
 * What a part of the workspace has to know of the map's view, told again only when that changes: the view itself changes at every
 * frame of a pan, and whoever took it whole would be drawn at each.
 *
 * @module     local_dimensions/hubv2/useviewvalue
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {Viewport} from './keynav';
import type {ViewportFeed} from './viewportfeed';

/** An answer, with what was asked for it. */
type Held<Value> = {of: (viewport: Viewport) => Value, value: Value};

/**
 * Follow something of the view: a number, a word or a yes.
 *
 * @param {Function} read The view now.
 * @param {Function} subscribe Hear every later one.
 * @param {Function} of What is to be known of a view; the same function for as long as it says the same.
 * @returns {number|string|boolean} It.
 */
export const useViewValue = <Value extends number | string | boolean>(
    read: () => Viewport,
    subscribe: ViewportFeed['subscribe'],
    of: (viewport: Viewport) => Value,
): Value => {
    const [held, setHeld] = useState<Held<Value>>(() => ({of, value: of(read())}));
    useEffect(() => {
        /**
         * Take a view.
         *
         * @param {object} viewport The view.
         * @returns {void}
         */
        const take = (viewport: Viewport): void => {
            const value = of(viewport);
            setHeld((before) => (before.of === of && before.value === value ? before : {of, value}));
        };
        take(read());
        return subscribe(take);
    }, [read, subscribe, of]);
    // Another question is answered as it is asked: what it takes from the page goes with what else the same drawing takes.
    return held.of === of ? held.value : of(read());
};
