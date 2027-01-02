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
 * Tests of the list of templates: its one Tab stop, its keys and its menus by what commands.ts offers, and what stands in the rows'
 * place.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen, within} from '@testing-library/react';
import {PAGE} from '../../src/plans/store';
import {amd, asked, give, hold, lose, resetServer, site, template} from './server';
import {click, describedBy, drawList, focused, key, list, nameOf, rowOf, shown, told} from './drawnlist';
import {placed, settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const more = (id: number): HTMLElement => within(rowOf(id)).getByRole('button', {name: /^actionsof/});
const items = (): string[] => screen.queryAllByRole('menuitem').map((item) => item.textContent ?? '');
const item = (name: string): HTMLElement =>
    screen.getAllByRole('menuitem').find((one) => one.textContent?.startsWith(name)) as HTMLElement;
const empty = (): HTMLElement | null => document.querySelector('[data-region="plans-empty"]');
const hover = (id: number): void => {
    fireEvent.mouseEnter(rowOf(id));
};

beforeEach(() => {
    resetServer();
    amd.notifyError.mockClear();
    site.templates = [
        template(1, {shortname: 'Nursing', contextid: 20, competencies: [501, 502], plans: {active: 7, complete: 0, other: 0}}),
        template(2, {shortname: 'Ethics'}), template(3, {shortname: 'Anatomy', contextid: 20}),
        template(4, {shortname: 'Hidden one', visible: false}),
    ];
});

describe('the tree', () => {
    it('has the templates under their contexts, each group called by its context and its number', async() => {
        await drawList();
        const tree = screen.getByRole('tree', {name: 'list'});
        expect(within(tree).getAllByRole('group').map((group) => [nameOf(group),
            ...within(group).getAllByRole('treeitem').map(nameOf)])).toEqual([
            ['context_system 1', 'Ethics'], ['Health 2', 'Anatomy', 'Nursing'],
        ]);
    });

    it('has one Tab stop, which the arrows take along in the order that is drawn, and opens nothing by it', async() => {
        await drawList();
        const stops = (): (string | undefined)[] => screen.getAllByRole('treeitem').filter((row) => row.tabIndex === 0)
            .map((row) => row.dataset.key);
        expect(stops()).toEqual(['2']);
        const before = asked('get').length;
        await key(2, {key: 'ArrowDown'});
        expect([focused(), stops()]).toEqual(['3', ['3']]);
        await key(3, {key: 'End'});
        expect([focused(), stops()]).toEqual(['1', ['1']]);
        expect(asked('get')).toHaveLength(before);
        // No button of a row is a stop beside it.
        screen.getAllByRole('treeitem').forEach((row) => within(row).queryAllByRole('button')
            .forEach((button) => expect(button.tabIndex).toBe(-1)));
    });

    it('says which one is open, and its place among all there are', async() => {
        await drawList();
        await click(rowOf(1));
        expect(screen.getAllByRole('treeitem').map((row) => ['aria-selected', 'aria-posinset', 'aria-setsize']
            .map((name) => row.getAttribute(name)))).toEqual([['false', '1', '3'], ['false', '2', '3'], ['true', '3', '3']]);
    });

    it('has no heading over one context alone, and has them for what is below the one it was entered from', async() => {
        site.places[2].parent = 20;
        site.templates.push(template(5, {shortname: 'Contracts', contextid: 30}));
        const {unmount} = await drawList({scope: placed(20)});
        expect([shown(), screen.queryAllByRole('group')]).toEqual([['Anatomy', 'Nursing'], []]);
        unmount();
        const scope = placed(20);
        await drawList({scope: {...scope, kind: 'locked'} as typeof scope});
        expect(screen.getAllByRole('group').map(nameOf)).toEqual(['Health 2', 'Law 1']);
    });

    it('names the context in each row once it is in the order of the dates, which has no headings', async() => {
        await drawList({sort: 'due'});
        expect(screen.queryAllByRole('group')).toEqual([]);
        expect([describedBy(rowOf(1)), describedBy(rowOf(2))]).toEqual(['Health, competencies 2, active 7',
            'context_system, competencies 0']);
    });
});

describe('a key on a row', () => {
    it.each([['Enter', 'Enter'], ['Space', ' ']])('opens the template by %s and leaves the focus', async(_, pressed) => {
        await drawList();
        expect(await key(1, {key: pressed})).toBe(true);
        expect([list.plans.now().detail.id, focused()]).toEqual([1, '1']);
    });

    it.each([
        ['Alt+Enter', {key: 'Enter', altKey: true}, 'edit 1 from 1'], ['Delete', {key: 'Delete'}, 'delete 1 from 1'],
        ['the arrow into it', {key: 'ArrowRight'}, 'into 1'], ['Ctrl+Z', {key: 'z', ctrlKey: true}, 'undo 1'],
        ['?', {key: '?', shiftKey: true}, 'keys 1'],
    ])('asks by %s for what commands.ts says', async(_, pressed, asks) => {
        await drawList();
        expect(await key(1, pressed)).toBe(true);
        expect(told).toEqual([asks]);
    });

    it('does nothing to a template that is not the viewer\'s, and goes into it all the same', async() => {
        site.places[1].manages = false;
        await drawList();
        await key(1, {key: 'Delete'});
        await key(1, {key: 'Enter', altKey: true});
        await key(1, {key: 'ArrowRight'});
        expect(told).toEqual(['into 1']);
    });

    it('goes into it by the other arrow on a page written right to left', async() => {
        await drawList({}, true);
        await key(1, {key: 'ArrowRight'});
        expect(told).toEqual([]);
        await key(1, {key: 'ArrowLeft'});
        expect(told).toEqual(['into 1']);
    });

    it.each([['Shift+F10', {key: 'F10', shiftKey: true}], ['the menu key', {key: 'ContextMenu'}]])(
        'opens its menu by %s, which gives the focus back', async(_, pressed) => {
            await drawList();
            await key(1, pressed);
            expect(screen.getByRole('menu').getAttribute('aria-label')).toBe('actionsof Nursing');
            fireEvent.keyDown(document.activeElement as HTMLElement, {key: 'Escape'});
            await settle();
            expect([screen.queryByRole('menu'), focused()]).toEqual([null, '1']);
        });

    it('leaves the keys of a control in the row to that', async() => {
        await drawList();
        await click(rowOf(1));
        fireEvent.keyDown(more(1), {key: 'Delete'});
        expect(told).toEqual([]);
    });
});

describe('a press on a row', () => {
    it('opens the template, and twice edits it, for whoever manages it alone', async() => {
        site.places[0].manages = false;
        await drawList();
        await click(rowOf(1));
        expect(list.plans.now().detail.id).toBe(1);
        fireEvent.doubleClick(rowOf(1));
        fireEvent.doubleClick(rowOf(2));
        expect(told).toEqual(['edit 1 from 1']);
    });

    it('opens the menu by the right button, where the pointer is, in the place of the browser\'s own', async() => {
        await drawList();
        await act(async() => {
            expect(fireEvent.contextMenu(rowOf(3), {clientX: 5, clientY: 6})).toBe(false);
        });
        expect([items().length > 0, list.menu]).toEqual([true, expect.objectContaining({id: 3, at: {x: 5, y: 6}})]);
    });

    it('has the toolbar under the pointer and on the open one, none of it taking the focus', async() => {
        await drawList();
        expect(within(rowOf(1)).queryByRole('toolbar')).toBeNull();
        await click(rowOf(3));
        expect(within(rowOf(3)).getByRole('toolbar')).toBeTruthy();
        hover(1);
        const names = within(rowOf(1)).getAllByRole('button').map((button) => button.getAttribute('aria-label'));
        expect(names).toEqual(['edit', 'people', 'actionsof Nursing']);
        await click(within(rowOf(1)).getByRole('button', {name: 'people'}));
        // It went to the row, and the press opened no template.
        expect([told, focused(), list.plans.now().detail.id]).toEqual([['people 1 from 1'], '1', 3]);
    });

    it('has every button of the toolbar in the menu, and every item of the menu do its work from the row', async() => {
        await drawList();
        for (const [name, action] of [['edit', 'edit'], ['addcompetencies', 'addcompetencies'], ['people', 'people'],
            ['courses', 'courses'], ['duplicate', 'duplicate'], ['exportone', 'export'], ['delete', 'delete']]) {
            hover(1);
            await click(more(1));
            expect(items().some((one) => one.startsWith(name))).toBe(true);
            await click(item(name));
            expect([told.at(-1), screen.queryByRole('menu')]).toEqual([`${action} 1 from 1`, null]);
        }
    });

    it('closes the menu by a second press on its button', async() => {
        await drawList();
        hover(1);
        await click(more(1));
        expect(screen.getByRole('menu')).toBeTruthy();
        await click(more(1));
        expect([screen.queryByRole('menu'), focused()]).toEqual([null, '1']);
    });

    it('closes the menu of a template that is not there any more', async() => {
        await drawList();
        await key(1, {key: 'ContextMenu'});
        expect(list.menu).toMatchObject({id: 1});
        site.templates = site.templates.filter(({id}) => id !== 1);
        await act(async() => list.plans.remove(1));
        await settle();
        expect([screen.queryByRole('menu'), list.menu]).toEqual([null, null]);
    });
});

it('gives a reader the menu with the export alone, and no toolbar before it', async() => {
    site.places.forEach((place) => Object.assign(place, {manages: false}));
    await drawList();
    hover(1);
    expect(within(rowOf(1)).getAllByRole('button')).toHaveLength(1);
    await click(more(1));
    expect(items()).toEqual(['exportone']);
    expect([screen.queryByRole('button', {name: 'new'}), shown()]).toEqual([null, ['Ethics', 'Anatomy', 'Nursing']]);
});

it('has a hidden one say so at once, busy until that is stored', async() => {
    await drawList();
    hold('visibility');
    await key(1, {key: 'ContextMenu'});
    await click(item('hide'));
    expect([describedBy(rowOf(1)), rowOf(1).getAttribute('aria-busy'), focused()])
        .toEqual(['fw_hidden, competencies 2, active 7', 'true', '1']);
    await act(async() => give('visibility'));
    await settle();
    expect([describedBy(rowOf(1)), rowOf(1).getAttribute('aria-busy')]).toEqual(['fw_hidden, competencies 2, active 7', null]);
});

describe('the next page', () => {
    beforeEach(() => {
        site.templates = Array.from({length: PAGE + 2}, (_, index) => template(index + 1,
            {shortname: `T${String(index + 1).padStart(3, '0')}`}));
    });
    const next = (): HTMLElement => screen.getByRole('button', {name: /^(loadmore|core:loading|insights_retry)/});

    it('is brought by a button after the tree, and the focus goes to the first that comes as the button goes', async() => {
        await drawList();
        expect([next().textContent, next().closest('[role="tree"]'), rowOf(1).getAttribute('aria-setsize')])
            .toEqual(['loadmore 2', null, String(PAGE + 2)]);
        act(() => next().focus());
        await click(next());
        expect([shown().length, screen.queryByRole('button', {name: /^loadmore/}), focused()])
            .toEqual([PAGE + 2, null, String(PAGE + 1)]);
    });

    it('takes the focus from nobody who went on meanwhile', async() => {
        await drawList();
        hold('list');
        act(() => next().focus());
        await click(next());
        act(() => screen.getByRole('button', {name: 'Elsewhere'}).focus());
        await act(async() => give('list'));
        await settle();
        expect([shown().length, document.activeElement?.textContent]).toEqual([PAGE + 2, 'Elsewhere']);
    });

    it('that is lost says so, keeps the rows and is asked for again', async() => {
        await drawList();
        hold('list');
        await click(next());
        await click(next());
        // A second press while it is on its way is none.
        expect(asked('list')).toHaveLength(2);
        await act(async() => lose('list'));
        await settle();
        expect([shown().length, screen.getByRole('alert').textContent, next().textContent])
            .toEqual([PAGE, 'more_failed', 'insights_retry']);
    });
});

describe('what stands in the rows\' place', () => {
    it('is grey while the first of them are read, with nothing said of a number', async() => {
        hold('list');
        await drawList();
        expect([document.querySelector('.local-dimensions-plans-grey[aria-busy]') !== null,
            empty(), screen.queryByRole('tree'), document.querySelector('.local-dimensions-plans-count')?.textContent])
            .toEqual([true, null, null, '']);
    });

    it('is that they could not be read, never that there are none, and its button leads to the rows that come', async() => {
        await drawList();
        hold('list');
        await act(async() => list.plans.again());
        await act(async() => lose('list'));
        await settle();
        expect([screen.getByRole('alert').textContent, screen.queryByRole('tree'), document.querySelector(
            '.local-dimensions-plans-count')?.textContent]).toEqual(['failedfailed_text', null, '']);
        const retry = screen.getByRole('button', {name: 'insights_retry'});
        act(() => retry.focus());
        await click(retry);
        // It stays, busy, until the list has come: the focus is on it.
        expect([retry.isConnected, retry.getAttribute('aria-disabled'), document.activeElement === retry])
            .toEqual([true, 'true', true]);
        await act(async() => give('list'));
        await settle();
        expect([empty(), shown().length, focused()]).toEqual([null, 3, '2']);
    });

    it('is that all are hidden, with the button that lists them', async() => {
        site.templates = [template(4, {shortname: 'Hidden one', visible: false})];
        await drawList();
        expect(empty()?.dataset.kind).toBe('hidden');
        const show = screen.getByRole('button', {name: 'showdisabled'});
        act(() => show.focus());
        await click(show);
        expect([shown(), focused()]).toEqual([['Hidden one'], '4']);
    });

    it('is that a context has none, with the way to all of them', async() => {
        await drawList({scope: placed(30)});
        expect([empty()?.dataset.kind, screen.getByText('none_here Law') !== null]).toEqual(['place', true]);
        await click(screen.getByRole('button', {name: 'allcontexts'}));
        expect(shown()).toEqual(['Ethics', 'Anatomy', 'Nursing']);
    });
});

it('tells a screen reader how many there are once something else was asked for, and nothing of what it opened with', async() => {
    await drawList();
    const said = (): string | null | undefined => document.querySelector('[data-region="plans-list"] > [aria-live]')?.textContent;
    expect(said()).toBe('');
    await act(async() => list.plans.filterBy({id: 501, name: 'C501'}));
    await settle();
    expect([said(), shown()]).toEqual(['count_one 1', ['Nursing']]);
});
