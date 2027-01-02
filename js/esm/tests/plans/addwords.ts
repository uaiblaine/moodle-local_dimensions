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
 * The words of the window that adds competencies, for its tests: those of the English language file, of what the tab hands. One
 * that it does not hand throws.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Labels} from '../../src/hubv2/strings';
import {KEYS, OTHER} from '../../src/plans/strings';

/** Core's own, by their key where nothing is said here. */
const CORE: Record<string, string> = {'core:add': 'Add', 'core:cancel': 'Cancel'};

const source = readFileSync(join(__dirname, '../../../../lang/en/local_dimensions.php'), 'utf8');

/**
 * A string of the English language file.
 *
 * @param {string} key Its key.
 * @returns {string} Its words.
 */
const english = (key: string): string => {
    const [, words] = new RegExp(`^\\$string\\['${key}'\\] = '((?:[^'\\\\]|\\\\.)*)';`, 'm').exec(source) ?? [];
    if (words === undefined) {
        throw new Error(`No string ${key}`);
    }
    return words.replace(/\\'/g, '\'');
};

/** The labels. A `_one` that is not there is none, as fillCount() asks. */
export const WINDOW_LABELS: Labels = new Proxy({} as Labels, {
    get: (target, name) => {
        const key = String(name);
        if (key.endsWith('_one') && !KEYS.includes(key)) {
            return undefined;
        }
        if (OTHER.some(([component, one]) => key === `${component}:${one}`)) {
            return CORE[key] ?? key.split(':')[1];
        }
        if (!KEYS.includes(key)) {
            throw new Error(`No string ${key}`);
        }
        return english(key);
    },
});
