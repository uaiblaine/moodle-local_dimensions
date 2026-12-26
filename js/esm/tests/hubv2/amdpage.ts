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
 * The AMD modules of the page for Jest, which reads TypeScript alone here: each is turned from its source by the compiler and
 * given what it imports.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'fs';
import {join} from 'path';
import {ModuleKind, ScriptTarget, transpileModule} from 'typescript';

/** What a module exports. */
export type AmdModule = Record<string, unknown>;

/** The plugin's own directory, and the public directory of the Moodle it is in. */
export const PLUGIN = join(__dirname, '../../../..');
const PUBLIC = join(PLUGIN, '../..');

/**
 * Where a module's source is: the plugin's own, or core's.
 *
 * @param {string} name Its RequireJS name.
 * @returns {string} The file.
 */
const sourceOf = (name: string): string => {
    const [component, ...rest] = name.split('/');
    return join(component === 'core' ? join(PUBLIC, 'lib') : PLUGIN, 'amd/src', `${rest.join('/')}.js`);
};

/** The modules turned so far: a test that opens the page again runs them again, and turns none. */
const turned = new Map<string, string>();

/**
 * A module as Node runs it.
 *
 * @param {string} name Its RequireJS name.
 * @returns {string} The code.
 */
const codeOf = (name: string): string => {
    const code = turned.get(name) ?? transpileModule(readFileSync(sourceOf(name), 'utf8'), {
        compilerOptions: {module: ModuleKind.CommonJS, target: ScriptTarget.ES2022, esModuleInterop: true},
    }).outputText;
    turned.set(name, code);
    return code;
};

/**
 * What runs a module from its source, once, with the modules it imports.
 *
 * @param {object} given The modules that are not run, by name: what stands for core and for the parts a test leaves out.
 * @returns {Function} It, which takes a RequireJS name and answers what the module exports.
 */
export const amdPage = (given: Record<string, AmdModule>): ((name: string) => AmdModule) => {
    const modules = {...given};
    const load = (name: string): AmdModule => {
        if (!modules[name]) {
            const exported: AmdModule = {};
            modules[name] = exported;
            // eslint-disable-next-line no-new-func
            new Function('require', 'exports', codeOf(name))(load, exported);
        }
        return modules[name];
    };
    return load;
};
