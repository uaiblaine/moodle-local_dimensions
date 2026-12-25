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
 * Tests for what only the stylesheet decides: the room the panes' dividers give a pointer, over nothing that takes a press,
 * what an outline's row takes before its name, how its end gives way, and the ink of a button on a failure's red ground.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {BAND_FRAME, ROW_FRAME, WHOLE_TOOLBAR, toolsWidth} from '../../src/hubv2/outlinewidth';
import {DIVIDER} from '../../src/hubv2/panelwidth';

const css = readFileSync(join(__dirname, '../../../../styles.css'), 'utf8');
const outline = readFileSync(join(__dirname, '../../src/hubv2/Outline.tsx'), 'utf8');
const hub = readFileSync(join(__dirname, '../../src/hubv2/Hub.tsx'), 'utf8');

/**
 * What the stylesheet declares for a selector that stands alone.
 *
 * @param {string} selector The selector.
 * @returns {object} The declarations.
 */
const rule = (selector: string): Record<string, string> => {
    const start = css.indexOf(`\n${selector} {`);
    const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).replace(/\/\*[^]*?\*\//g, '');
    return start < 0 ? {} : Object.fromEntries(body.split(';').filter((line) => line.includes(':'))
        .map((line) => line.split(/:(.*)/s).slice(0, 2).map((part) => part.trim())));
};

const SPLITTER = '.local-dimensions-hubv2-splitter';

describe('the panes\' dividers', () => {
    it('take eight pixels of the layout and give the pointer twenty-four', () => {
        expect(rule(SPLITTER)).toMatchObject({width: `${DIVIDER / 16}rem`, position: 'relative'});
        expect(rule(`${SPLITTER}::after`)).toMatchObject({'position': 'absolute', 'width': '1.5rem', 'inset-inline-start': '0'});
        expect(rule(`${SPLITTER}-grip`)).toMatchObject({width: '5px', height: '2.25rem'});
    });

    it('leave the presses to the buttons that reach the panel\'s edge', () => {
        const over = Number(rule('.local-dimensions-hubv2-fold-row')['z-index']);
        expect(over).toBeGreaterThan(Number(rule(SPLITTER)['z-index']));
    });

    it('reach no further over the map than where its own controls begin', () => {
        const reach = parseFloat(rule(`${SPLITTER}::after`).width) - parseFloat(rule(SPLITTER).width);
        expect(parseFloat(rule('.local-dimensions-hubv2 .react-flow__panel').margin)).toBeGreaterThanOrEqual(reach);
    });
});

describe('an outline\'s row', () => {
    const P = '.local-dimensions-hubv2-';
    /**
     * A length of a rule, in pixels at the usual text size.
     *
     * @param {string} selector The rule.
     * @param {string} property The property.
     * @returns {number} The length.
     */
    const px = (selector: string, property: string): number => {
        const value = rule(selector)[property];
        return parseFloat(value) * (value.endsWith('rem') ? 16 : 1);
    };

    it('takes before its name and at its end what the room for the name is counted from', () => {
        const band = px(`${P}mark`, 'width') + px(`${P}mark`, 'margin-inline-end');
        // The margin of the box and of the chevron is one rule for the two.
        const margin = px(`${P}orow > ${P}pickwrap`, 'margin-inline-end');
        const start = 4 + px(`${P}pickwrap`, 'width') + margin + px(`${P}otoggle`, 'width') + margin + band;
        expect(band).toBe(BAND_FRAME);
        expect(2 * px(`${P}tree`, 'padding') + start + px(`${P}orow`, 'padding-inline-end')).toBe(ROW_FRAME);
        expect(rule(`${P}orow`).gap).toBeUndefined();
    });

    it('has a toolbar as wide as the room is counted from', () => {
        const button = px(`${P}tools ${P}iconbtn`, 'min-width');
        const margin = px(`${P}orow > ${P}findmark`, 'margin-inline-start');
        expect(3 * button + 2 * px(`${P}tools`, 'gap') + margin).toBe(toolsWidth('three', false));
        expect(WHOLE_TOOLBAR - ROW_FRAME - toolsWidth('three', false)).toBe(64);
    });

    it('draws each part of its end whole or not at all, the first to go being the last one written', () => {
        expect(rule(`${P}oname`)).toMatchObject({'flex': '0 1 auto', 'min-width': '0', 'text-overflow': 'ellipsis'});
        expect(rule(`${P}oend`)).toMatchObject({'flex': '1 1 0', 'flex-flow': 'row-reverse wrap', 'min-width': '0',
            'height': '1.25rem', 'overflow': 'hidden'});
        expect(rule(`${P}oextra`)).toMatchObject({'flex': '1 1 0', 'flex-flow': 'row wrap', 'height': '1.25rem',
            'overflow': 'hidden'});
        expect(rule(`${P}ometa`)).toMatchObject({flex: 'none', height: '1.25rem'});
        expect(rule(`${P}findmark`)).toMatchObject({flex: 'none'});
        expect(css).toContain(`\n${P}oend::before,\n${P}oextra::before {\n    flex: none;\n    width: 0;`);
    });
});

describe('a row under the pointer, or with the focus', () => {
    const P = '.local-dimensions-hubv2-';
    const ROW = `${P}tree ${P}orow`;

    it('changes its ground to the family\'s hover, which is never the pane\'s own colour', () => {
        expect(rule(`${P}orow:hover`)).toEqual({'background-color': 'var(--local-dimensions-hover)'});
    });

    it('has one ring, its own and for the keyboard, a leaf and an open parent alike', () => {
        expect(css).toContain(`\n${ROW}:focus,\n${ROW}[aria-expanded="true"]:focus > :first-child {\n    box-shadow: none;\n}`);
        // As heavy as the rule above, or core's, which comes after the plugin's sheet, takes the outline away.
        expect(rule(`${ROW}:focus-visible`)).toEqual(
            {'outline': '2px solid var(--local-dimensions-focus-ring)', 'outline-offset': '-2px'});
        // The current row keeps its edge.
        expect(css).toContain(`,\n${ROW}${P}orow-selected:focus {\n    background-color: var(--local-dimensions-brand-tint);`);
    });
});

describe('the message about a move', () => {
    const P = '.local-dimensions-hubv2-';

    it('cuts the name and never the position after it', () => {
        expect(rule(`${P}movetoast ${P}movetoast-split`)).toMatchObject({'display': 'flex', 'flex-wrap': 'wrap'});
        expect(rule(`${P}movetoast-where`)).toMatchObject(
            {'max-width': '100%', 'text-overflow': 'ellipsis', 'white-space': 'nowrap'});
        expect(rule(`${P}movetoast-tail`)).toMatchObject({flex: 'none'});
    });

    it('stands no further off the foot of the tree than the room it is given counts', () => {
        const stands = parseFloat(rule(`${P}messageslot > ${P}movetoast`).bottom) * 16;
        const counted = Number((/const MESSAGE_STANDS = (\d+);/).exec(outline)?.[1]);
        expect(counted).toBeGreaterThan(stands);
        expect(rule(`${P}tree`)).toMatchObject({'padding-block-end': 'var(--local-dimensions-hubv2-treefoot)',
            'scroll-padding-block-end': 'var(--local-dimensions-hubv2-treecover)'});
        // Where the page scrolls for a row, it is told the same.
        expect(rule(`${P}stacked ${P}orow`)['scroll-margin-block'])
            .toBe('4.5rem calc(var(--local-dimensions-hubv2-treecover) + var(--local-dimensions-hubv2-messagefoot))');
        // The dock is over everything at the window's foot, and the message above it.
        expect(rule(`${P}messageslot`).bottom).toBe('var(--local-dimensions-hubv2-messagefoot)');
        expect(parseFloat(rule(`${P}main ${P}dock`).bottom) * 16).toBe(Number((/const DOCK_STANDS = (\d+);/).exec(hub)?.[1]));
    });
});

describe('the button in a failure\'s red box', () => {
    it('takes the ink of its text, and not the theme\'s grey', () => {
        const box = '.local-dimensions-hubv2-insights-failed';
        expect(rule(`${box} .btn`)['--bs-btn-color']).toBe(rule(box).color);
        expect(rule(box).color).toContain('danger-ink');
    });
});
