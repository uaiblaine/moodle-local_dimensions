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
 * and the ink of a button on a failure's red ground.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {DIVIDER} from '../../src/hubv2/panelwidth';

const css = readFileSync(join(__dirname, '../../../../styles.css'), 'utf8');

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

describe('the button in a failure\'s red box', () => {
    it('takes the ink of its text, and not the theme\'s grey', () => {
        const box = '.local-dimensions-hubv2-insights-failed';
        expect(rule(`${box} .btn`)['--bs-btn-color']).toBe(rule(box).color);
        expect(rule(box).color).toContain('danger-ink');
    });
});
