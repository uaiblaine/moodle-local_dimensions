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
 * The structures' list: what it shows while it waits, what its keys and buttons do, and what it opens with again.
 *
 * @module     local_dimensions/tests/StructurePicker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import {menuActionsFor} from '../../src/hubv2/commands';
import {leaveImport} from '../../src/hubv2/importing';
import {listStructures} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';
import StructurePicker, {forgetPicker} from '../../src/hubv2/StructurePicker';
import type {StructurePickerHandle} from '../../src/hubv2/StructurePicker';
import type {StructureItem, StructurePage, StructureRequest, Structures} from '../../src/hubv2/types';

let showhidden = false;
const saveDisplay = jest.fn();
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: () => Promise.resolve({getDisplay: () => ({structure: {showhidden}}), saveDisplay}),
}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({listStructures: jest.fn()}));

// A hundred rows and more: on a CI host with other runs on it a case once passed Jest's five seconds.
jest.setTimeout(30000);

const asked = listStructures as unknown as jest.Mock;
const labels = new Proxy({
    'hubv2_fw_search': 'Search structures', 'hubv2_fw_hidden': 'Hidden', 'hubv2_fw_none': 'None in {$a}.', 'core:show': 'Show',
    'hubv2_competencies': '{$a} competencies', 'hubv2_fw_hiddenmatch_one': '1 hidden matches.', 'hubv2_fw_hiddenmatch': '{$a}',
    'hubv2_fw_count': '{$a} structures', 'hubv2_fw_count_one': '1 structure', 'hubv2_showmore': 'Show {$a} more',
    'central_frameworks_edit': 'Edit', 'hubv2_fw_hide': 'Hide', 'hubv2_fw_show': 'Unhide',
    'hubv2_moreactions': 'More', 'hubv2_fw_loading': 'Loading', 'hubv2_fw_failed': 'Not read', 'hubv2_insights_retry': 'Again',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

const item = (id: number, shortname: string, extra: Partial<StructureItem> = {}): StructureItem =>
    ({id, shortname, idnumber: `N${id}`, competencycount: 3, visible: true, canmanage: true, ...extra});

let server: StructureItem[] = [];
const calls = {
    onClose: jest.fn(), onChoose: jest.fn(), onAct: jest.fn(), onShown: jest.fn(), onGone: jest.fn(), onNew: jest.fn(),
    onImport: jest.fn(),
};

/**
 * What the service answers (classes/local/framework_list.php): the one shown first when nothing is looked for, the hidden ones
 * only when they are asked for.
 *
 * @param {object} request What is asked.
 * @returns {object} The page.
 */
const answer = (request: StructureRequest): StructurePage => {
    const {query = '', currentid = 0, limitfrom = 0, limitnum = 50} = request;
    const matching = server.filter((one) => one.shortname.toLowerCase().includes(query.toLowerCase()));
    const listed = matching.filter((one) => one.visible || request.showhidden || one.id === currentid);
    const sorted = query === '' ? [...listed].sort((one, other) => Number(other.id === currentid) - Number(one.id === currentid))
        : listed;
    return {
        items: sorted.slice(limitfrom, limitfrom + limitnum), total: listed.length,
        hidden: server.filter((one) => !one.visible).length, hiddenmatching: matching.filter((one) => !one.visible).length,
    };
};

/**
 * Let the wait after the last key pass, and the answers already given arrive.
 *
 * @returns {Promise<void>}
 */
const settle = async(): Promise<void> => {
    for (let round = 0; round < 3; round++) {
        await act(async() => {
            jest.advanceTimersByTime(400);
            await Promise.resolve();
        });
    }
};

/**
 * Open the list over a structure, the first one when it is not said.
 *
 * @param {object} shown The structure shown.
 * @param {object} rights What may be done in the place, where it is not what a manager may.
 * @returns {object} The handle the workspace has, and what takes the list away.
 */
const open = async(shown: StructureItem = server[0], rights: Partial<Structures> = {}) => {
    const handle = createRef<StructurePickerHandle>();
    if (!document.getElementById('anchor')) {
        document.body.insertAdjacentHTML('beforeend', '<button id="anchor"></button>');
    }
    const {unmount} = render(<StructurePicker labels={labels} place="System" shown={shown} id="list" rtl={false}
        structures={{contextid: 1, children: false, cancreate: true, canscalespage: false, scalesurl: '', ...rights}} mac={false}
        anchor={document.getElementById('anchor') as HTMLElement} pickerRef={handle} {...calls}
        menuOf={(one) => menuActionsFor({
            node: null, frameworkcanmanage: one.canmanage, linking: null, first: true, last: true, layout: 'both', empty: false,
            expanding: false, frameworkvisible: one.visible, elsewhere: one.id !== shown.id,
        }).map(({spec}) => ({id: spec.id, label: spec.id}))} />);
    await settle();
    return {handle, unmount};
};
const field = (): HTMLInputElement => screen.getByRole('searchbox', {name: 'Search structures'});
// Read from the markup: over a hundred rows, a query by role takes seconds on a loaded machine.
const names = (): string[] => [...document.querySelectorAll('[role="row"]')]
    .map((row) => row.querySelector<HTMLElement>('[title]')?.title || row.textContent || '');
const lastly = (words: string): HTMLElement => {
    const found = [...document.querySelectorAll('button')].filter((button) => button.textContent === words);
    expect(found).toHaveLength(1);
    return found[0];
};
// The row whose name has the focus.
const onRow = (): string | undefined => document.activeElement?.querySelector<HTMLElement>('[title]')?.title;
// What a search is said to have found.
const said = (): string | null | undefined => document.querySelector('[aria-live="polite"]')?.textContent;
const named = (name: string): HTMLElement => screen.getByRole('button', {name});
const press = (key: string, extra: object = {}): boolean => fireEvent.keyDown(document.activeElement as Element, {key, ...extra});
const type = (value: string): boolean => fireEvent.change(field(), {target: {value}});

beforeEach(() => {
    jest.useFakeTimers();
    window.matchMedia = jest.fn().mockReturnValue({matches: false});
    document.body.innerHTML = '';
    forgetPicker();
    showhidden = false;
    server = [item(5, 'Maths'), item(2, 'Arts'), item(3, 'Letters'), item(4, 'Old letters', {visible: false})];
    [...Object.values(calls), asked, saveDisplay].forEach((mock) => mock.mockReset());
    asked.mockImplementation((request: StructureRequest) => Promise.resolve(answer(request)));
});
afterEach(() => jest.useRealTimers());

describe('the list', () => {
    it('shows the open one at once, then all, and tells the workspace what the open one is now', async() => {
        let give: (page: StructurePage) => void = () => undefined;
        asked.mockReturnValue(new Promise((resolve) => {
            give = resolve;
        }));
        const old = server[0];
        await open(old);
        expect([names(), screen.getByRole('status').textContent]).toEqual([['Maths'], 'Loading']);
        server[0] = item(5, 'Mathematics', {visible: false});
        await act(async() => give(answer(asked.mock.calls[0][0])));
        expect(names()).toEqual(['Mathematics', 'Arts', 'Letters']);
        expect(calls.onShown).toHaveBeenCalledWith(server[0]);
        expect(screen.queryByRole('status')).toBeNull();
        expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', '3');
    });

    it('says that the open one is gone, and not when a text left it out', async() => {
        const gone = item(77, 'Gone');
        await open(gone);
        expect(calls.onGone).toHaveBeenCalledTimes(1);
        calls.onGone.mockClear();
        type('arts');
        await settle();
        expect(calls.onGone).not.toHaveBeenCalled();
    });

    it('takes on Enter a row that answers the text typed, and waits for it', async() => {
        await open();
        type('let');
        fireEvent.keyDown(field(), {key: 'Enter'});
        expect(calls.onChoose).not.toHaveBeenCalled();
        await settle();
        expect(calls.onChoose.mock.calls).toEqual([[3]]);
    });

    it('throws away the answer to an older text', async() => {
        await open();
        let give: (page: StructurePage) => void = () => undefined;
        asked.mockReturnValueOnce(new Promise((resolve) => {
            give = resolve;
        }));
        type('a');
        await settle();
        type('letters');
        await settle();
        await act(async() => give(answer({contextid: 1, query: 'a'})));
        expect(names()).toEqual(['Letters']);
    });

    it('says when it could not be read, and reads again', async() => {
        asked.mockRejectedValueOnce(new Error('Failed to fetch'));
        await open();
        expect([screen.getByRole('alert').textContent, names()]).toEqual(['Not readAgain', ['Maths']]);
        fireEvent.click(named('Again'));
        await settle();
        expect([screen.queryByRole('alert'), names().length, document.activeElement]).toEqual([null, 3, field()]);
    });

    it('says where nothing matches, and that a hidden one does, which its button lists', async() => {
        await open();
        type('old');
        await settle();
        expect(screen.getByText('None in System.')).toBeInTheDocument();
        expect(screen.getByText('1 hidden matches.', {selector: 'p'})).toHaveTextContent('1 hidden matches.Show');
        // Somebody who does not see the list is told both.
        expect(said()).toBe('0 structures. 1 hidden matches.');
        fireEvent.click(screen.getByText('Show'));
        await settle();
        expect(names()).toEqual(['Old letters']);
        expect(said()).toBe('1 structure');
        expect(saveDisplay).toHaveBeenCalledWith({structure: {showhidden: true}});
        expect(field()).toHaveFocus();
    });
});

describe('the foot', () => {
    it('keeps the room of its line about hidden ones until it is known whether there are any', async() => {
        const room = (): Element | null => document.querySelector('.local-dimensions-hubv2-poproom');
        const box = (): HTMLElement | null => screen.queryByRole('checkbox');
        let give: (page: StructurePage) => void = () => undefined;
        asked.mockReturnValueOnce(new Promise((resolve) => {
            give = resolve;
        }));
        await open();
        expect([room() !== null, box()]).toEqual([true, null]);
        await act(async() => give(answer({contextid: 1, currentid: 5})));
        expect([room(), box() !== null]).toEqual([null, true]);
    });

    it('is not drawn where it has nothing: a reader makes nothing, sees to no scale and manages no hidden one', async() => {
        const foot = (): Element | null => document.querySelector('.local-dimensions-hubv2-popover-foot');
        const reader = {cancreate: false, canscalespage: false};
        server = server.filter((one) => one.visible);
        const {unmount} = await open(server[0], reader);
        expect(foot()).toBeNull();
        unmount();
        // Control: whoever manages a hidden one below has the line that shows it.
        server.push(item(9, 'Tucked', {visible: false}));
        await open(server[0], reader);
        expect(foot()).toContainElement(screen.getByRole('checkbox'));
    });
});

describe('what is done to a row', () => {
    it('is read once: no button has a description beside its name, and each keeps its tooltip', async() => {
        showhidden = true;
        await open();
        const row = screen.getAllByRole('row')[3];
        const buttons = within(row).getAllByRole('button');
        expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(
            [null, 'Edit: Old letters', 'Unhide: Old letters', 'More: Old letters']);
        buttons.forEach((button) => expect(button).not.toHaveAccessibleDescription());
        ['Old letters', 'Edit', 'Unhide', 'More'].forEach((tip, index) =>
            expect(buttons[index]).toContainElement(within(row).getByTitle(tip)));
    });

    it('says the same number after a row found by a search is hidden, since it is still there', async() => {
        const {handle} = await open();
        type('t');
        await settle();
        expect([names(), said()]).toEqual([['Maths', 'Arts', 'Letters'], '3 structures. 1 hidden matches.']);
        act(() => handle.current?.changed(2, false));
        expect([names().length, said()]).toEqual([3, '3 structures. 1 hidden matches.']);
    });

    it('is offered to whoever manages that structure, by its own buttons and keys', async() => {
        server[2] = item(3, 'Letters', {canmanage: false});
        await open();
        const rows = screen.getAllByRole('row');
        expect(rows.map((row) => within(row).getAllByRole('gridcell').length)).toEqual([4, 4, 1]);
        fireEvent.click(named('Edit: Arts'));
        expect(calls.onAct).toHaveBeenLastCalledWith('fwedit', server[1]);
        act(() => named('Edit: Arts').focus());
        press('Enter', {altKey: true});
        expect(calls.onAct).toHaveBeenCalledTimes(2);
        press('ArrowDown');
        expect(onRow()).toBe('Letters');
        // The key is no press of the name either: that would show the structure.
        expect(press('Enter', {altKey: true})).toBe(false);
        press('F10', {shiftKey: true});
        expect(calls.onAct).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole('menu')).toBeNull();
        press('ArrowUp');
        press('F10', {shiftKey: true});
        expect(screen.getAllByRole('menuitem').map((entry) => entry.textContent))
            .toEqual(['fwedit', 'fwlevels', 'fwscale', 'fwhide', 'fwduplicate', 'fwdelete']);
        press('Escape');
        expect(screen.queryByRole('menu')).toBeNull();
        expect(onRow()).toBe('Arts');
        expect(calls.onClose).not.toHaveBeenCalled();
    });

    it('keeps the row and the focus when it is hidden, though hidden ones are not listed', async() => {
        const {handle} = await open();
        act(() => named('Hide: Arts').focus());
        fireEvent.click(named('Hide: Arts'));
        expect(calls.onAct).toHaveBeenCalledWith('fwhide', server[1]);
        server[1] = {...server[1], visible: false};
        act(() => handle.current?.changed(2, false));
        expect(names()).toEqual(['Maths', 'Arts', 'Letters']);
        expect(named('Unhide: Arts')).toHaveFocus();
        expect(within(screen.getAllByRole('row')[1]).getByText('Hidden')).toBeInTheDocument();
        act(() => field().focus());
        act(() => expect(handle.current?.focusRow(2)).toBe(true));
        expect(named('Unhide: Arts')).toHaveFocus();
        expect(handle.current?.focusRow(44)).toBe(false);
    });

    it('is not taken back by an answer that was on its way', async() => {
        const {handle} = await open();
        const before = answer({contextid: 1, currentid: 5});
        let give: (page: StructurePage) => void = () => undefined;
        asked.mockReturnValueOnce(new Promise((resolve) => {
            give = resolve;
        }));
        act(() => handle.current?.readAgain());
        await settle();
        server[0] = {...server[0], visible: false};
        act(() => handle.current?.changed(5, false));
        await act(async() => give(before));
        await settle();
        expect(named('Unhide: Maths')).toBeInTheDocument();
        expect(calls.onShown).toHaveBeenLastCalledWith(server[0]);
    });

    it('gives the focus of a row that is gone to the one in its place', async() => {
        const {handle} = await open();
        act(() => named('Hide: Arts').focus());
        server.splice(1, 1);
        act(() => handle.current?.readAgain());
        await settle();
        expect(names()).toEqual(['Maths', 'Letters']);
        expect(onRow()).toBe('Letters');
    });
});

describe('more of them', () => {
    beforeEach(() => {
        server = Array.from({length: 120}, (unused, index) => item(index + 1, `S${index + 1}`));
    });

    it('come fifty at a time, the focus on the first of them', async() => {
        await open();
        expect(names()).toHaveLength(51);
        const more = lastly('Show 50 more');
        act(() => more.focus());
        fireEvent.click(more);
        await settle();
        expect(names()).toHaveLength(101);
        expect(onRow()).toBe('S51');
        fireEvent.click(lastly('Show 20 more'));
        await settle();
        expect(names()).toHaveLength(120);
        // Nobody was on the button this time.
        expect(onRow()).toBe('S51');
    });

    it('are read from the first again when somebody else changed the list, with those asked for', async() => {
        await open();
        server.splice(10, 1);
        fireEvent.click(lastly('Show 50 more'));
        await settle();
        expect(asked.mock.calls.slice(-2).map(([{limitfrom, limitnum}]) => [limitfrom, limitnum])).toEqual([[50, 50], [0, 100]]);
        expect(new Set(names()).size).toBe(101);
    });
});

describe('opened again', () => {
    it('has the text, selected, and the first Down goes to the row visited last', async() => {
        const {unmount} = await open();
        type('t');
        await settle();
        press('ArrowDown');
        press('ArrowDown');
        press('ArrowDown');
        expect(onRow()).toBe('Letters');
        unmount();
        await open();
        expect([field().value, field().selectionStart, field().selectionEnd]).toEqual(['t', 0, 1]);
        press('ArrowDown');
        expect(onRow()).toBe('Letters');
        act(() => field().focus());
        press('ArrowDown');
        expect(onRow()).toBe('Maths');
    });

    it('starts from the first row once something else is typed', async() => {
        const {unmount} = await open();
        press('ArrowDown');
        press('ArrowDown');
        unmount();
        await open();
        type('t');
        await settle();
        press('ArrowDown');
        expect(onRow()).toBe('Maths');
    });
});

describe('an import whose window was closed', () => {
    it('is said to go on at the list\'s foot until it ends, and its structure is in the list then', async() => {
        jest.useFakeTimers();
        server = [item(1, 'Maths')];
        asked.mockImplementation((request: StructureRequest) => Promise.resolve(answer(request)));
        await open();
        expect(screen.queryByText('central_frameworks_importing')).toBeNull();
        let ended: () => void = () => undefined;
        act(() => {
            ended = leaveImport(jest.fn());
        });
        expect(screen.getByText('central_frameworks_importing')).toHaveAttribute('role', 'status');
        const before = asked.mock.calls.length;
        server = [item(1, 'Maths'), item(2, 'Imported')];
        act(() => ended());
        expect(screen.queryByText('central_frameworks_importing')).toBeNull();
        await act(async() => {
            await jest.advanceTimersByTimeAsync(1);
        });
        expect(asked).toHaveBeenCalledTimes(before + 1);
        expect(screen.getByText('Imported')).toBeInTheDocument();
        jest.useRealTimers();
    });
});
