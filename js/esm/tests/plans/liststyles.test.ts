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
 * Tests of what only the stylesheet decides of the list of templates.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const P = '.local-dimensions-plans-';
const css = readFileSync(join(__dirname, '../../../../styles.css'), 'utf8');
const block = css.slice(css.indexOf('/* Learning plans: the list */'), css.indexOf('/* Learning plans: the list ends */'))
    .replace(/\/\*[^]*?\*\//g, '');

/** The rules of the block, those under a condition with it. */
const rules = [...block.matchAll(/@media ([^{]+)\{((?:[^{}]+\{[^{}]*\})+)\s*\}|([^{}]+)\{([^{}]*)\}/g)].flatMap(
    ([, media, inner, names, body]) => (media ? [...inner.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .map(([, one, says]) => ({media: media.trim(), names: one.split(',').map((name) => name.trim()), body: says}))
        : [{media: '', names: names.split(',').map((name) => name.trim()), body}]));
const says = (selector: string, media: string = ''): string => rules.filter((rule) => rule.media === media
    && rule.names.includes(selector)).map(({body}) => body).join('\n');

it('reads the block', () => {
    expect(rules.length).toBeGreaterThan(50);
    expect(rules.filter(({names}) => names.some((name) => !name.includes(P)))).toEqual([]);
});

it('draws each fact whole or not at all, the first of them being the last to go, and cuts the name at its own end', () => {
    expect(says(`${P}facts`)).toMatch(/flex-flow: row-reverse wrap;[^]*height: 1\.125rem;[^]*overflow: hidden;/);
    expect(says(`${P}facts::before`)).toMatch(/width: 0;[^]*height: 1\.125rem;[^]*content: "";/);
    expect(says(`${P}fact`)).toMatch(/flex: none;[^]*white-space: nowrap;/);
    const cut = rules.filter(({body}) => body.includes('text-overflow: ellipsis'));
    expect(cut.flatMap(({names}) => names)).toEqual([`${P}name`]);
    cut.forEach(({body}) => expect(body).toMatch(/text-align: left;[^]*unicode-bidi: plaintext;/));
});

it('tells the open one by a ground and an edge that outweigh core\'s, and by an outline where no ground is painted', () => {
    const weight = (selector: string): number => (selector.match(/[.[]|:(?!:)/g) ?? []).length;
    const [open] = rules.filter(({names, body}) => names[0].endsWith(`${P}row-open`) && body.includes('box-shadow'));
    expect([weight(open.names[0]) >= 4, open.body.includes('brand-tint'), open.body.includes('brand-edge')])
        .toEqual([true, true, true]);
    const forced = rules.find(({media, names}) => media === '(forced-colors: active)' && names[0].endsWith(`${P}row-open`));
    expect(forced?.body).toContain('outline: 2px solid highlight;');
    // Less than the ring of the focus, which takes its place.
    expect(weight(forced?.names[0] ?? '')).toBe(3);
});

it.each([
    ['what makes a template', `.local-dimensions-hubv2-barbtn${P}new`], ['a filter', `${P}chip`],
    ['the way to every context', `${P}chips > .local-dimensions-hubv2-quiet`],
    ['the next page', `${P}more > .local-dimensions-hubv2-quiet`],
    ['a result of the search', `.local-dimensions-hubv2-search-hit${P}hit`], ['the way to core\'s page', `${P}empty > a`],
    ['what an empty list offers', `${P}empty .btn`],
])('gives a finger 44 pixels: %s', (_, selector) => {
    expect(says(selector, '(pointer: coarse)')).toContain('min-height: 2.75rem;');
});
