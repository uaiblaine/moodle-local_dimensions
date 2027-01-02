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
 * The plugin's Mustache templates for the tests of the Learning plans tab, drawn by core's own Mustache: a page made by hand would
 * go on passing once the template has another attribute. A string is drawn as its key.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {PLUGIN, amdPage} from '../hubv2/amdpage';

/** What of Mustache is used here. */
type Mustache = {render: (template: string, context: unknown, partials: (name: string) => string) => string};

/** Core's Mustache. */
const mustache = amdPage({})('core/mustache').default as Mustache;

/**
 * A template's source.
 *
 * @param {string} name Its name, with the component.
 * @returns {string} The source.
 */
const sourceOf = (name: string): string =>
    readFileSync(join(PLUGIN, 'templates', `${name.replace('local_dimensions/', '')}.mustache`), 'utf8');

/**
 * A template drawn.
 *
 * @param {string} name Its name, with the component.
 * @param {object} context What it is given.
 * @returns {string} The markup.
 */
export const drawn = (name: string, context: object): string =>
    mustache.render(sourceOf(name), {...context, str: () => (text: string) => text.split(',')[0].trim()}, sourceOf);

/** What stands for core/templates: the real templates, put in the page as core puts them. */
export const templates = {
    renderForPromise: async(name: string, context: object): Promise<{html: string, js: string}> =>
        ({html: drawn(name, context), js: ''}),
    replaceNodeContents: async(node: HTMLElement, html: string): Promise<void> => {
        node.innerHTML = html;
    },
    appendNodeContents: async(node: HTMLElement, html: string): Promise<void> => {
        node.insertAdjacentHTML('beforeend', html);
    },
};

/** What stands for core/str: a string is its key, with what it is given after it. */
export const strings = {
    getString: async(key: string, component?: string, param?: unknown): Promise<string> =>
        (param === undefined ? key : `${key} ${typeof param === 'object' ? JSON.stringify(param) : param}`),
    getStrings: async(asked: {key: string, param?: unknown}[]): Promise<string[]> =>
        asked.map(({key, param}) => (param === undefined ? key : `${key} ${param}`)),
};
