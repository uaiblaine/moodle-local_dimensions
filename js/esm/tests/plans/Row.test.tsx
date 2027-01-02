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
 * Tests of a template's row: what it says of its template, and what of that stays where the room ends.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import {createElement} from 'react';
import Row, {factsOf} from '../../src/plans/Row';
import type {RowProps} from '../../src/plans/Row';
import type {DrawnRow} from '../../src/plans/store';
import {LABELS, describedBy, nameOf} from './drawnlist';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const PLAIN: DrawnRow = {id: 1, shortname: 'Nursing', idnumber: '', contextid: 1, visible: true, canmanage: true,
    competencycount: 9, activeplans: 7, duedate: 5, duedatetext: '14 Jun', past: false, bgcolor: '#a61e3d', busy: false};
const draw = (row: Partial<DrawnRow>, props: Partial<RowProps> = {}): HTMLElement => {
    const actions = {select: jest.fn(), doubleClick: jest.fn(), rightClick: jest.fn(), press: jest.fn(), keyDown: jest.fn()};
    const {container} = render(createElement(Row, {labels: LABELS, row: {...PLAIN, ...row}, place: '', open: false,
        canread: undefined, active: true, at: 1, of: 1, touch: false, narrow: false, menuopen: false, rtl: false, actions,
        ...props}));
    return container.firstElementChild as HTMLElement;
};
const band = (row: HTMLElement): HTMLElement => row.querySelector('.local-dimensions-plans-band') as HTMLElement;

it.each([
    ['one with time left', {}, 'competencies 9, active 7, until 14 Jun'],
    ['one that ended', {past: true, activeplans: 0}, 'competencies 9, ended 14 Jun'],
    ['one that is late', {past: true}, 'competencies 9, active 7, late 14 Jun'],
    ['a hidden one', {visible: false, duedate: 0}, 'fw_hidden, competencies 9, active 7'],
    ['one with no plan and no date', {activeplans: 0, duedate: 0, competencycount: 1}, 'competencies_one 1'],
])('is called by its template and described by its facts: %s', (_, facts, said) => {
    const row = draw(facts);
    expect([nameOf(row), describedBy(row)]).toEqual(['Nursing', said]);
});

it('warns of the late one alone, by a sign that stands apart from the words, which may find no room', () => {
    const sign = (row: HTMLElement): Element | null => row.querySelector('.fa-clock');
    expect([sign(draw({past: true, activeplans: 0})), sign(draw({}))]).toEqual([null, null]);
    const late = sign(draw({past: true}));
    expect([late !== null, late?.closest('.local-dimensions-plans-facts')]).toEqual([true, null]);
});

it('has the whole of what may be cut or left out in a tooltip', () => {
    const name = 'N'.repeat(100);
    const row = draw({shortname: name, visible: false});
    expect([row.querySelector('.local-dimensions-plans-name')?.getAttribute('title'),
        row.querySelector('.local-dimensions-plans-line')?.getAttribute('title')]).toEqual([name, describedBy(row)]);
});

it('draws the facts with the last one first, which is the last to give way', () => {
    const drawn = [...draw({}, {place: 'Health'}).querySelectorAll('.local-dimensions-plans-fact')].map((fact) => fact.textContent);
    const read = factsOf(LABELS, PLAIN, 'Health').map(({text}) => text);
    expect([read, drawn]).toEqual([['Health', 'competencies 9', 'active 7', 'until 14 Jun'], [...read].reverse()]);
});

it('has a band in the colour somebody chose, and its room alone for none or for what is no colour', () => {
    expect(band(draw({})).style.backgroundColor).toBe('rgb(166, 30, 61)');
    ['', 'red;background:url(x)'].forEach((bgcolor) => {
        const none = band(draw({bgcolor}));
        expect([none.getAttribute('style'), none.className]).toEqual([null, 'local-dimensions-plans-band']);
    });
});

it.each([['where nothing hovers, on every row', {touch: true}], ['in a narrow list, on the open one', {narrow: true, open: true}]])(
    'has the button of its menu alone %s', (_, props) => {
        const buttons = [...draw({}, props).querySelectorAll('button')].map((button) => button.getAttribute('aria-label'));
        expect(buttons).toEqual(['actionsof Nursing']);
    });

it('has no button for who may do nothing', () => {
    expect(draw({canmanage: false}, {touch: true, canread: false}).querySelector('button')).toBeNull();
});
