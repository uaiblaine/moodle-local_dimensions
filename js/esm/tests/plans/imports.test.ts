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
 * What the Learning plans tab's workspace is made of: nothing of the map, nor the Competencies tab's own workspace, which would
 * come with it once the two are bundled apart. It imports from hubv2, and hubv2 nothing from it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';

const SRC = join(__dirname, '../../src');

/**
 * What a source imports for its values; a type alone brings nothing into the page.
 *
 * @param {string} file The source.
 * @returns {string[]} The modules, as they are named.
 */
const importsOf = (file: string): string[] => [...readFileSync(file, 'utf8')
    .matchAll(/^(?:import|export) (?!type\b)(?:[^;]*? from )?'([^']+)';/gm)].map(([, name]) => name);

/**
 * Every source that one brings with it.
 *
 * @param {string} entry The source, under js/esm/src.
 * @returns {string[]} Them, and the modules that are no source of the plugin's.
 */
const reached = (entry: string): string[] => {
    const seen = new Set<string>();
    const visit = (file: string): void => {
        if (seen.has(file)) {
            return;
        }
        seen.add(file);
        importsOf(file).filter((name) => name.startsWith('.')).forEach((name) => {
            const path = join(dirname(file), name);
            const source = ['.tsx', '.ts'].map((end) => path + end).find((each) => existsSync(each));
            if (source) {
                visit(source);
            } else {
                seen.add(path);
            }
        });
    };
    visit(join(SRC, entry));
    return [...seen].map((file) => relative(SRC, file));
};
const isMap = (file: string): boolean => file.includes('vendor/xyflow') || file === 'hubv2/Hub.tsx';

it('brings neither the map\'s library nor the Competencies tab\'s workspace', () => {
    const files = reached('plans/PlansHub.tsx');
    expect(files).toContain('hubv2/Bar.tsx');
    expect(files.filter(isMap)).toEqual([]);
    // Control: the other tab's brings both.
    expect(reached('hubv2/Hub.tsx').filter(isMap)).toHaveLength(2);
});

it('is imported by nothing of hubv2', () => {
    const names = readdirSync(join(SRC, 'hubv2')).filter((name) => /\.tsx?$/.test(name));
    expect(names.length).toBeGreaterThan(100);
    expect(names.filter((name) => importsOf(join(SRC, 'hubv2', name)).some((each) => each.includes('/plans/')))).toEqual([]);
});
