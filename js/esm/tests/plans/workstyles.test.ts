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
 * Tests of the stylesheet of the plans tab's middle and panel.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const P = '.local-dimensions-plans-';
const NAME = 'Learning plans: the middle and the panel';
const css = readFileSync(join(__dirname, '../../../../styles.css'), 'utf8')
    .split(`/* ${NAME} */`)[1].split(`/* ${NAME} end */`)[0].replace(/\/\*[^]*?\*\//g, '');

/**
 * The rules of the part, each with the condition it stands under, empty for none.
 *
 * @returns {Array} They.
 */
const rules = [...css.matchAll(/@media \(([^{]+)\) \{([^]*?)\n\}|([^{}@]+)\{([^{}]*)\}/g)]
    .flatMap(([, condition, inside, names, body]) => (condition
        ? [...inside.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((one) => ({condition, names: one[1].trim(), body: one[2]}))
        : [{condition: '', names: names.trim(), body}]));
const saying = (text: string, condition: string = ''): string =>
    rules.filter((rule) => rule.condition === condition && rule.names.includes(text)).map(({body}) => body).join('');

it('names nothing but its own classes at the end of a selector, beside the other tab\'s', () => {
    expect(rules.length).toBeGreaterThan(40);
    expect(rules.flatMap(({names}) => names.split(',')).filter((one) => !one.includes(P))).toEqual([]);
});

it('cuts a text at its own end, whatever language the page is in', () => {
    const cut = rules.filter(({body}) => body.includes('text-overflow: ellipsis'));
    expect(cut.length).toBeGreaterThan(0);
    cut.forEach(({body}) => expect([body.includes('text-align: left'), body.includes('unicode-bidi: plaintext')])
        .toEqual([true, true]));
});

it('rings the row that has the focus for the keyboard, over what core draws, and tells the chosen one under forced colours', () => {
    expect(saying(':root .local-dimensions-plans-rows .local-dimensions-plans-crow:focus-visible')).toContain('outline: var(');
    expect(saying(':root .local-dimensions-plans-rows .local-dimensions-plans-crow:focus')).toContain('box-shadow: none');
    // Of an open one core rings the number.
    expect(saying('crow[aria-expanded="true"]:focus > :first-child')).toContain('box-shadow: none');
    expect(saying('crow--selected', 'forced-colors: active')).toContain('outline: 2px solid highlight');
});

it('gives a finger 44 pixels of each button, and brings no row under the foot', () => {
    ['title .btn', 'adds .btn', 'hubv2-oempty .btn', 'hubv2-quiet'].forEach((button) =>
        expect(saying(button, 'pointer: coarse')).toContain('min-height: 2.75rem'));
    expect(saying('stacked .local-dimensions-plans-crow')).toContain('--local-dimensions-hubv2-coverroom');
    expect(saying('plans-cend', 'pointer: coarse')).toContain('min-height: 2.75rem');
});

it('brings no row under the message that stands on the foot, and has room for the last one over it', () => {
    expect(saying('stacked .local-dimensions-plans-crow')).toContain('(var(--local-dimensions-hubv2-coverroom) + 5rem)');
    expect(saying('stacked .local-dimensions-plans-rows::after')).toContain('block-size: 4.5rem');
});
