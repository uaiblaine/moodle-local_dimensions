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
 * Tests of what only the stylesheet decides of the window that adds competencies.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const P = '.local-dimensions-plans-';
const NAME = 'Learning plans: the window that adds competencies';
const css = readFileSync(join(__dirname, '../../../../styles.css'), 'utf8')
    .split(`/* ${NAME} */`)[1].split(`/* ${NAME} ends */`)[0].replace(/\/\*[^]*?\*\//g, '');

/** The rules of the part, each with the condition it stands under, empty for none. */
const rules = [...css.matchAll(/@media \(([^{]+)\) \{([^]*?)\n\}|([^{}@]+)\{([^{}]*)\}/g)]
    .flatMap(([, condition, inside, names, body]) => (condition
        ? [...inside.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((one) => ({condition, names: one[1].trim(), body: one[2]}))
        : [{condition: '', names: names.trim(), body}]));
const saying = (text: string, condition: string = ''): string =>
    rules.filter((rule) => rule.condition === condition && rule.names.includes(text)).map(({body}) => body).join('');

it('names nothing but its own classes, beside the other tab\'s', () => {
    expect(rules.length).toBeGreaterThan(30);
    expect(rules.flatMap(({names}) => names.split(',')).filter((one) => !one.includes(P))).toEqual([]);
});

it('has its rows scroll alone, and the window as a whole where it is low', () => {
    expect(saying(`${P}add `.trim())).toContain('position: absolute;');
    expect(saying(`${P}add--low > ${P}addlist`)).toMatch(/flex: none;[^]*overflow-y: visible;/);
    expect(rules.find(({names}) => names === `${P}add--low`)?.body).toContain('position: static;');
});

it('cuts no name: each is read whole, on as many lines as it takes', () => {
    expect(css).not.toContain('ellipsis');
    expect(saying(`${P}addwords`)).toContain('overflow-wrap: anywhere;');
});

it('rings the row that has the focus for the keyboard, over what core draws on an item of a tree', () => {
    expect(saying(`:root ${P}addtree ${P}addrow:focus-visible`)).toContain('outline: var(--local-dimensions-focus-width)');
    expect(saying(`:root ${P}addtree ${P}addrow[aria-expanded="true"]:focus > :first-child`)).toContain('box-shadow: none;');
});

it('leaves the press on a box to its row, which would be let go of by the same press', () => {
    expect(saying(`${P}addbox`)).toContain('pointer-events: none;');
});

it('gives a finger 44 pixels of each thing one presses', () => {
    expect(saying(`${P}addrow {`.slice(0, -2))).toContain('min-height: 2.75rem;');
    [`${P}addchosen`, `${P}addbar .form-select`, `${P}addlist .btn`, `${P}addsaid > .btn`].forEach((one) =>
        expect(saying(one, 'pointer: coarse')).toContain('min-height: 2.75rem;'));
    expect(saying(`${P}addpick > .local-dimensions-hubv2-iconbtn`, 'pointer: coarse')).toContain('height: 2.75rem;');
});
