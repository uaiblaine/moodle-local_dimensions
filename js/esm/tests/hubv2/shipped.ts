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
 * The strings the plugin ships, for the tests of what is made of several of them: a sentence is what somebody reads, and a string
 * that is missing or lost a placeholder is seen in it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Labels} from '../../src/hubv2/strings';

/**
 * The strings of a language.
 *
 * @param {string} lang Its directory.
 * @returns {object} The strings, by key.
 */
export const shipped = (lang: 'en' | 'pt_br'): Labels => Object.fromEntries(
    [...readFileSync(join(__dirname, `../../../../lang/${lang}/local_dimensions.php`), 'utf8')
        .matchAll(/^\$string\['([^']+)'\] = '(.*)';$/gm)].map(([, key, words]) => [key, words.replaceAll('\\\'', '\'')])) as Labels;
