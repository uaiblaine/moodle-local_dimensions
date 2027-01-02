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
 * The words of the Learning plans tab for its tests: those the page hands it and no others, so that a part that asks for one the
 * page does not bring fails where it is drawn.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {KEYS, OTHER} from '../../src/plans/strings';

/** Every string the page hands the tab. */
const HANDED = [...KEYS, ...OTHER.map(([component, key]) => `${component}:${key}`)];

/** Labels that are each what a test makes of its key; one that is no string of the tab's throws. */
export const strictLabels = (word: (key: string) => string): Record<string, string> => new Proxy({} as Record<string, string>, {
    get: (target, key) => {
        if (!HANDED.includes(String(key))) {
            throw new Error(`No string ${String(key)}`);
        }
        return word(String(key));
    },
});
