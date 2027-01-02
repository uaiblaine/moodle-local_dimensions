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
 * Tests of the list's head: the numbers, the options, and what the list is filtered by.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen} from '@testing-library/react';
import {asked, give, hold, resetServer, saved, site, template} from './server';
import {click, drawList, shown, told} from './drawnlist';
import {placed, settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const count = (): string | undefined => document.querySelector('.local-dimensions-plans-count')?.textContent?.trim();
const options = (): HTMLElement => screen.getByRole('button', {name: 'options'});
const has = (...ids: number[]): {id: number, name: string}[] => ids.map((id) => ({id, name: `C${id}`}));
const chips = (): (string | null)[] => screen.queryAllByRole('button', {name: /^removefilter/}).map((chip) => chip.textContent);

beforeEach(() => {
    resetServer();
    saved.length = 0;
    site.templates = [template(1, {shortname: 'Nursing', contextid: 20, competencies: [501, 502]}),
        template(2, {shortname: 'Ethics', competencies: [501]}), template(3, {shortname: 'Old', visible: false}),
        template(4, {shortname: 'Older', visible: false, competencies: [501]})];
});

describe('the numbers', () => {
    it('are of what is listed, and of the hidden ones that match, until those are listed too', async() => {
        const {unmount} = await drawList();
        expect(count()).toBe('count 2 counthidden 2');
        unmount();
        const filtered = await drawList({has: has(501)});
        expect(count()).toBe('count 2 counthidden_one 1');
        filtered.unmount();
        await drawList({withhidden: true});
        expect(count()).toBe('count 4');
    });

    it('tell a reader of no hidden one', async() => {
        site.places.forEach((place) => Object.assign(place, {manages: false}));
        await drawList();
        expect(count()).toBe('count 2');
        await click(options());
        expect(screen.queryByRole('menuitemcheckbox')).toBeNull();
    });
});

describe('the options', () => {
    it('put the list in another order, and keep the choice, with the focus on their button', async() => {
        await drawList();
        await click(options());
        expect(screen.getAllByRole('menuitemradio').map((item) => [item.textContent, item.getAttribute('aria-checked')]))
            .toEqual([['sort_name', 'true'], ['sort_due', 'false']]);
        await click(screen.getByRole('menuitemradio', {name: 'sort_due'}));
        expect([asked('list').at(-1)?.sort, saved, screen.queryByRole('menu'), document.activeElement])
            .toEqual(['due', [{plans: {sort: 'due'}}], null, options()]);
    });

    it('list the hidden ones with the menu open, its box filled from the press on', async() => {
        await drawList();
        await click(options());
        hold('list');
        const box = (): HTMLElement => screen.getByRole('menuitemcheckbox');
        await click(box());
        expect([box().getAttribute('aria-checked'), shown()]).toEqual(['true', ['Ethics', 'Nursing']]);
        // A second press before the answer takes it back, and is not the same one again.
        await click(box());
        expect([box().getAttribute('aria-checked'), asked('list').slice(-2).map(({showhidden}) => showhidden)])
            .toEqual(['false', [true, false]]);
        await click(box());
        await act(async() => give('list', 2));
        await settle();
        expect([box().getAttribute('aria-checked'), shown()]).toEqual(['true', ['Ethics', 'Old', 'Older', 'Nursing']]);
    });

    it('import and export, and close before that opens anything', async() => {
        await drawList();
        await click(options());
        await click(screen.getByRole('menuitem', {name: 'import'}));
        await click(options());
        await click(screen.getByRole('menuitem', {name: 'exportlist'}));
        expect([told, screen.queryByRole('menu'), document.activeElement]).toEqual([['import', 'export'], null, options()]);
    });

    it('close by Escape, and by a second press on their button', async() => {
        await drawList();
        await click(options());
        fireEvent.keyDown(document.activeElement as HTMLElement, {key: 'Escape'});
        expect([screen.queryByRole('menu'), document.activeElement]).toEqual([null, options()]);
        await click(options());
        await click(options());
        expect(screen.queryByRole('menu')).toBeNull();
    });
});

describe('what the list is filtered by', () => {
    it('is a button each, which takes it away and gives the focus on before it goes', async() => {
        await drawList({has: has(501, 502)});
        expect([chips(), shown()]).toEqual([['C501', 'C502'], ['Nursing']]);
        const [first, second] = screen.getAllByRole('button', {name: /^removefilter/});
        act(() => first.focus());
        await click(first);
        expect([chips(), document.activeElement]).toEqual([['C502'], second]);
        await click(second);
        expect([chips(), shown(), document.activeElement]).toEqual([[], ['Ethics', 'Nursing'], options()]);
    });

    it('can be looked for in every context from one alone, and the filter stays', async() => {
        const {unmount} = await drawList({has: has(501)});
        expect(screen.queryByRole('button', {name: 'allcontexts'})).toBeNull();
        unmount();
        await drawList({has: has(501), scope: placed(20)});
        expect(shown()).toEqual(['Nursing']);
        await click(screen.getByRole('button', {name: 'allcontexts'}));
        expect([shown(), chips()]).toEqual([['Ethics', 'Nursing'], ['C501']]);
    });

    it('may leave none, which is told of the filter and not of the site', async() => {
        await drawList({has: has(503), scope: placed(20)});
        expect(document.querySelector<HTMLElement>('[data-region="plans-empty"]')?.dataset.kind).toBe('has');
        expect(screen.getAllByRole('button', {name: 'allcontexts'})).toHaveLength(1);
    });
});
