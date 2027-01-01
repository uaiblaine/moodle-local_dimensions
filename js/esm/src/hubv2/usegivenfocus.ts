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
 * Which card of the map has the focus because a mode gave it as it began, and not because the person went there: why it cannot be
 * pressed is then told of nobody's doing. It is over once the focus is on another card, a press is refused, or the mode ends.
 *
 * @module     local_dimensions/hubv2/usegivenfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useState} from 'react';

/** The card, and what tells of it. */
export type GivenFocus = {
    // Its key, null for none.
    given: string | null,
    give: (key: string) => void,
    // A card has the focus.
    came: (key: string) => void,
};

/**
 * The card.
 *
 * @param {boolean} over Whether it is over: no mode is on, or a press was refused.
 * @returns {object} It.
 */
export const useGivenFocus = (over: boolean): GivenFocus => {
    const [given, setGiven] = useState<string | null>(null);
    useEffect(() => {
        if (over) {
            setGiven(null);
        }
    }, [over]);
    const came = useCallback((key: string): void => setGiven((now) => (now === key ? now : null)), []);
    return {given: over ? null : given, give: setGiven, came};
};
