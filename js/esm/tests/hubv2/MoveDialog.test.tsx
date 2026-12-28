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
 * Tests for "Move to": where it opens, the position under the chosen parent as a list and as a number, what it hands over, and
 * the window as the question of a move asked for elsewhere.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import MoveDialog from '../../src/hubv2/MoveDialog';
import type {MoveDialogProps} from '../../src/hubv2/MoveDialog';
import type {ReadAsk} from '../../src/hubv2/moves';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {createTree, insertChildren} from '../../src/hubv2/tree';
import {NEIGHBOUR_WAIT} from '../../src/hubv2/useplaces';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));
jest.mock('../../src/hubv2/repository', () => ({
    search: async() => ({items: [{id: 30, shortname: 'Found', path: '', pathids: []}], total: 1}),
}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_move': 'Move', 'hubv2_moveto_commit': 'Move under {$a}', 'hubv2_moveto_commitroot': 'Move to the top',
    'hubv2_moveto_top': 'Top of {$a}', 'hubv2_moveto_title': 'Move {$a}', 'hubv2_bulk_move_title': 'Move {$a} of them',
    'hubv2_bulk_move_commit': 'Move {$a->count} under {$a->name}',
    'hubv2_moveto_first': '1: at the start', 'hubv2_moveto_after': '{$a->position}: after {$a->name}',
    'hubv2_moveto_end': 'At the end',
    'hubv2_moveto_position': 'Position', 'hubv2_moveto_of': 'of {$a}', 'hubv2_moveto_follows': 'After {$a}',
    'hubv2_moveto_followsnone': 'At the start', 'hubv2_moveto_lastposition': 'The last is {$a}.',
    'hubv2_moveto_firstposition': 'The first is 1.', 'hubv2_moverule_newparent': 'NEW {$a} LOSES.',
    'hubv2_bulk_move_minute': 'A MINUTE', 'hubv2_bulk_move_toofar': '{$a} IS TOO FAR', 'hubv2_bulk_move_noundo': 'NO UNDO.',
    'hubv2_bulk_move_tomove': '{$a} TO MOVE.', 'hubv2_bulk_move_tomove_one': '1 TO MOVE.', 'hubv2_bulk_move_along': '{$a} ALONG.',
    'hubv2_bulk_move_along_one': 'ONE ALONG.',
    'hubv2_moverule_oldparent': 'OLD {$a} LOSES.', 'hubv2_moverule_final': 'FOR GOOD.',
} as unknown as Labels;

let core: FakeCore;
let read: jest.Mock;

/**
 * Draw the dialogue over a framework: 1 with 11, 12 and 13, 2 with as many as asked.
 *
 * @param {object} options How many children 2 has, which parents have a rule, and what moves.
 * @param {object} props Props to override.
 * @returns {object} What it calls.
 */
const draw = async(
    options: {many?: number, rules?: number[], moving?: number[]} = {},
    props: Partial<MoveDialogProps> = {},
) => {
    const {many = 2, rules = [], moving = [12]} = options;
    core = fakeCore([
        {id: 1, rule: rules.includes(1)}, {id: 2, rule: rules.includes(2)}, {id: 11, parent: 1}, {id: 12, parent: 1},
        {id: 13, parent: 1}, ...Array.from({length: many}, (unused, index) => ({id: 1000 + index, parent: 2})),
    ]);
    const roots = createTree(core.browse(0, 0, 25));
    const tree = [1, 2].reduce((next, parent) => insertChildren(next, parent, core.browse(parent, 0, 25)), roots);
    read = jest.fn((ask: ReadAsk) => core.deps.read(ask));
    const calls = {onPick: jest.fn(), onCommit: jest.fn(), onClose: jest.fn(), onLostFocus: jest.fn(), onTarget: jest.fn()};
    render(<MoveDialog labels={labels} tree={tree} subjects={moving.map((id) => tree.nodes[id])} frameworkid={9} frameworkname="F"
        rtl={false} pagesize={25} canpick loadBranch={async() => undefined} read={read} {...calls} {...props} />);
    await settle();
    return calls;
};

/**
 * Let time pass, and the answers arrive.
 *
 * @param {number} time How long, in milliseconds.
 * @returns {Promise} Resolves after it.
 */
const settle = (time: number = 0): Promise<void> => act(async() => {
    await jest.advanceTimersByTimeAsync(time);
});

/**
 * Choose a parent in the tree.
 *
 * @param {string} name Its name.
 * @returns {Promise} Resolves once it was read.
 */
const choose = async(name: string): Promise<void> => {
    fireEvent.click(within(screen.getByRole('tree')).getByText(name));
    await settle();
};

/**
 * The button that moves.
 *
 * @returns {HTMLButtonElement} The button.
 */
const button = (): HTMLButtonElement => document.querySelector('.btn-primary') as HTMLButtonElement;

/**
 * The list of places.
 *
 * @returns {HTMLSelectElement} The list.
 */
const list = (): HTMLSelectElement => screen.getByRole('combobox', {name: 'Position'});

/**
 * The number's field, and the line that describes it.
 *
 * @returns {Array} The field and the line.
 */
const number = (): [HTMLInputElement, HTMLElement] => {
    const field = screen.getByRole<HTMLInputElement>('spinbutton', {name: 'Position'});
    const ids = field.getAttribute('aria-describedby')?.split(' ') ?? [];
    return [field, document.getElementById(ids[1]) as HTMLElement];
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('where it opens', () => {
    it('is on the parent and the place the competency has, with nothing to move yet', async() => {
        await draw();
        expect(document.activeElement).toBe(screen.getByRole('searchbox'));
        const chosen = screen.getByRole('treeitem', {selected: true});
        expect(chosen.dataset.key).toBe('c1');
        // Tab enters the tree there.
        expect(chosen.tabIndex).toBe(0);
        expect(list().value).toBe('2');
        expect([...list().options].map((option) => option.text)).toEqual(['1: at the start', '2: after C11', '3: after C13']);
        expect([button().textContent, button().disabled]).toEqual(['Move', true]);
    });

    it('reorders under the parent it has, and is off again on the place it has', async() => {
        const {onCommit} = await draw();
        fireEvent.change(list(), {target: {value: '1'}});
        expect(button().disabled).toBe(false);
        fireEvent.change(list(), {target: {value: '2'}});
        expect(button().disabled).toBe(true);
        fireEvent.change(list(), {target: {value: '3'}});
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 1, position: 2, after: 13, before: null}, []);
    });
});

describe('another parent', () => {
    it('sets the position to its end, names it on the button, and hands over the place with its neighbours', async() => {
        const {onCommit, onTarget} = await draw();
        expect(onTarget).toHaveBeenLastCalledWith(null);
        await choose('C2');
        expect(onTarget).toHaveBeenLastCalledWith(2);
        expect([list().value, button().textContent]).toEqual(['3', 'Move under C2']);
        fireEvent.change(list(), {target: {value: '2'}});
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 2, position: 1, after: 1000, before: 1001}, []);
    });

    it('names each rule that goes, that it is for good, and hands over the ones it named', async() => {
        const {onCommit} = await draw({rules: [1, 2]});
        // Under its own parent no rule goes.
        expect(screen.queryByText('FOR GOOD.')).toBeNull();
        await choose('C2');
        ['OLD C1 LOSES.', 'NEW C2 LOSES.', 'FOR GOOD.'].forEach((words) => expect(screen.getByText(words)).toBeTruthy());
        fireEvent.click(button());
        expect(onCommit.mock.calls[0][1]).toEqual([1, 2]);
        await choose('Top of F');
        expect(screen.queryByText('NEW C2 LOSES.')).toBeNull();
    });

    it('cannot be moved to while it is being read, nor by what was read of the one before', async() => {
        const {onCommit} = await draw();
        let answer: () => void = () => undefined;
        read.mockImplementationOnce((ask: ReadAsk) => new Promise((resolve) => {
            answer = () => resolve(core.deps.read(ask));
        }));
        await choose('C2');
        expect([list().disabled, list().getAttribute('aria-busy'), button().disabled]).toEqual([true, 'true', true]);
        fireEvent.click(button());
        expect(onCommit).not.toHaveBeenCalled();
        await act(async() => answer());
        await settle();
        expect([list().disabled, button().disabled]).toEqual([false, false]);
    });

    it('that cannot be read offers its end alone', async() => {
        const {onCommit} = await draw();
        read.mockRejectedValueOnce(new Error('lost'));
        await choose('C2');
        expect([list().disabled, list().options[0].text]).toEqual([true, 'At the end']);
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 2, position: 'last', after: null, before: null}, []);
    });
});

describe('many siblings', () => {
    it('are a list up to a hundred, each place named, and a number above', async() => {
        await draw({many: 100});
        await choose('C2');
        expect(list().options).toHaveLength(101);
        expect(list().options[100].text).toBe('101: after C1099');
    });

    it('have a number that says what stands before it, once that is read', async() => {
        const {onCommit} = await draw({many: 300});
        await choose('C2');
        await settle(NEIGHBOUR_WAIT);
        const [field, line] = number();
        expect([field.value, line.textContent, line.getAttribute('aria-live')]).toEqual(['301', 'After C1299', 'polite']);
        expect(document.getElementById(field.getAttribute('aria-describedby')?.split(' ')[0] ?? '')?.textContent).toBe('of 301');
        fireEvent.change(field, {target: {value: '200'}});
        // "Move" waits for the neighbour, which is asked for once the typing pauses.
        expect([line.textContent, button().disabled]).toEqual(['', true]);
        const asked = read.mock.calls.length;
        await settle(NEIGHBOUR_WAIT - 1);
        expect(read).toHaveBeenCalledTimes(asked);
        await settle(1);
        expect([line.textContent, button().disabled]).toEqual(['After C1198', false]);
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 2, position: 199, after: 1198, before: 1199}, []);
    });

    it('bring a number out of range back as the field is left, and say it', async() => {
        await draw({many: 300});
        await choose('C2');
        await settle(NEIGHBOUR_WAIT);
        const [field, line] = number();
        fireEvent.change(field, {target: {value: '900'}});
        fireEvent.blur(field);
        await settle(NEIGHBOUR_WAIT);
        expect([field.value, line.textContent]).toEqual(['301', 'The last is 301. After C1299']);
        fireEvent.change(field, {target: {value: '0'}});
        fireEvent.blur(field);
        expect([field.value, line.textContent]).toEqual(['1', 'The first is 1. At the start']);
        // Nothing in it is no place; left so, it is the number it opened with.
        fireEvent.change(field, {target: {value: ''}});
        expect(button().disabled).toBe(true);
        fireEvent.blur(field);
        expect(field.value).toBe('301');
    });

    it('give "Move" back when the neighbour cannot be read, and Enter in the field moves nothing', async() => {
        const {onCommit} = await draw({many: 300});
        await choose('C2');
        await settle(NEIGHBOUR_WAIT);
        const [field] = number();
        read.mockRejectedValueOnce(new Error('lost'));
        fireEvent.change(field, {target: {value: '150'}});
        await settle(NEIGHBOUR_WAIT);
        expect(button().disabled).toBe(false);
        fireEvent.keyDown(field, {key: 'Enter'});
        expect(onCommit).not.toHaveBeenCalled();
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 2, position: 149, after: null, before: null}, []);
    });
});

describe('the question of a move asked for elsewhere', () => {
    const place = {parent: 2, position: 1, after: 1000, before: 1001};
    const rules = [{id: 2, shortname: 'C2', side: 'new' as const}];

    it('opens filled in, on its title, with the note read after it', async() => {
        await draw({rules: [2]}, {question: {place, rules}});
        expect(document.activeElement).toBe(screen.getByRole('heading', {name: 'Move C12'}));
        const note = document.getElementById(screen.getByRole('dialog').getAttribute('aria-describedby') ?? '');
        expect(note?.textContent).toBe('NEW C2 LOSES.FOR GOOD.');
        expect([screen.getByRole('treeitem', {selected: true}).dataset.key, list().value]).toEqual(['c2', '2']);
    });

    it('stays open under a press beside it, which was meant for what lies there, and is closed by its own ways', async() => {
        const veil = (): HTMLElement => screen.getByRole('dialog').parentElement as HTMLElement;
        const asked = await draw({rules: [2]}, {question: {place, rules}});
        fireEvent.mouseDown(veil());
        expect(asked.onClose).not.toHaveBeenCalled();
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        fireEvent.click(document.querySelector('.local-dimensions-hubv2-dialog-foot .btn:not(.me-auto, .btn-primary)') as Element);
        expect(asked.onClose).toHaveBeenCalledTimes(2);
        // Control: the same dialogue, opened by the person, is closed by such a press.
        cleanup();
        const opened = await draw();
        fireEvent.mouseDown(veil());
        expect(opened.onClose).toHaveBeenCalledTimes(1);
    });

    it('hands the very place back when nothing is changed, so an Undo stays one, and another when it is', async() => {
        const {onCommit} = await draw({rules: [2]}, {question: {place, rules}});
        fireEvent.click(button());
        expect(onCommit.mock.calls[0][0]).toBe(place);
        expect(onCommit.mock.calls[0][1]).toEqual([2]);
        fireEvent.change(list(), {target: {value: '1'}});
        fireEvent.click(button());
        expect(onCommit.mock.calls[1][0]).toEqual({parent: 2, position: 0, after: null, before: 1000});
    });
});

describe('several, from the dock', () => {
    it('go to the end unless a place is chosen, once the rules were read', async() => {
        const {onCommit} = await draw({moving: [11, 12], rules: [1]});
        expect(screen.queryByText('Position')).toBeNull();
        expect(screen.queryByRole('treeitem', {selected: true})).toBeNull();
        expect(button().disabled).toBe(true);
        // Not before the rules were read, or they would go without a word.
        let answer: () => void = () => undefined;
        read.mockImplementationOnce((ask: ReadAsk) => new Promise((resolve) => {
            answer = () => resolve(core.deps.read(ask));
        }));
        await choose('C2');
        expect(button().disabled).toBe(true);
        await act(async() => answer());
        await settle();
        expect([button().textContent, button().disabled]).toEqual(['Move 2 under C2', false]);
        expect([...list().options].map((option) => option.text))
            .toEqual(['At the end', '1: at the start', '2: after C1000', '3: after C1001']);
        expect(list().selectedOptions[0].text).toBe('At the end');
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 2, position: 'last', after: null, before: null}, [1]);
        fireEvent.change(list(), {target: {value: '2'}});
        fireEvent.click(button());
        expect(onCommit).toHaveBeenLastCalledWith({parent: 2, position: 1, after: 1000, before: 1001}, [1]);
    });

    it('can be given a place under the parent they all have, whose end leaves them there and whose rule stays', async() => {
        const {onCommit} = await draw({moving: [11, 13], rules: [1]});
        await choose('C1');
        expect([list().selectedOptions[0].text, button().disabled, screen.queryByText('NEW C1 LOSES.')])
            .toEqual(['At the end', true, null]);
        // The places are counted without them.
        expect([...list().options].map((option) => option.text)).toEqual(['At the end', '1: at the start', '2: after C12']);
        fireEvent.change(list(), {target: {value: '2'}});
        expect(button().disabled).toBe(false);
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 1, position: 1, after: 12, before: null}, []);
    });

    it('are not moved to where they stand', async() => {
        await draw({moving: [11, 12]});
        await choose('C1');
        fireEvent.change(list(), {target: {value: '1'}});
        expect(button().disabled).toBe(true);
        fireEvent.change(list(), {target: {value: '2'}});
        expect(button().disabled).toBe(false);
    });

    it('have a number over a hundred siblings, and are not moved where that takes too many calls', async() => {
        const {onCommit} = await draw({many: 300, moving: [11, 12]});
        await choose('C2');
        await settle(NEIGHBOUR_WAIT);
        const [field] = number();
        const cost = (): string | null => document.getElementById(field.getAttribute('aria-describedby')?.split(' ')[2] ?? '')
            ?.textContent ?? null;
        expect([field.value, button().disabled, cost()]).toEqual(['301', false, null]);
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledWith({parent: 2, position: 'last', after: null, before: null}, []);
        // Two over 300: 2 x (1 + 300 - 51) is five hundred, the most there may be.
        fireEvent.change(field, {target: {value: '52'}});
        await settle(NEIGHBOUR_WAIT);
        expect([cost(), button().disabled]).toEqual(['A MINUTE', false]);
        fireEvent.change(field, {target: {value: '51'}});
        await settle(NEIGHBOUR_WAIT);
        expect([cost(), button().disabled]).toEqual(['502 IS TOO FAR', true]);
        fireEvent.click(button());
        expect(onCommit).toHaveBeenCalledTimes(1);
    });

    it('are named, with how many of the picks go along, and that it is not undone in one step', async() => {
        await draw({moving: [11, 12]}, {along: 3, outofsight: new Set([12])});
        const body = document.querySelector('.local-dimensions-hubv2-dialog-body');
        ['C12 · hubv2_bulk_outofsight', '2 TO MOVE. 3 ALONG. NO UNDO.']
            .forEach((words) => expect(body?.textContent).toContain(words));
    });

    it('have the list in sight as it opens, and then the parent chosen with its position, whatever is over them', async() => {
        const seen: Element[] = [];
        Element.prototype.scrollIntoView = function(this: Element) {
            seen.push(this);
        };
        try {
            await draw({moving: [11, 12], rules: [2]});
            expect(document.querySelector('.local-dimensions-hubv2-scrim--rises')).not.toBeNull();
            // The field last: it has the focus.
            const field = screen.getByRole('searchbox');
            expect([seen, document.activeElement]).toEqual([[screen.getByRole('tree'), field], field]);
            seen.length = 0;
            await choose('C2');
            // Again once the note about the rule is there, which takes some of the room.
            expect(screen.getByText('NEW C2 LOSES.')).not.toBeNull();
            const row = screen.getByRole('treeitem', {selected: true});
            expect(seen.length).toBeGreaterThanOrEqual(4);
            const [place, last] = seen.slice(-2);
            expect([place.contains(list()), last]).toEqual([true, row]);
            // Another place moves nothing: the person is at the field.
            seen.length = 0;
            fireEvent.change(list(), {target: {value: '1'}});
            await settle();
            expect(seen).toEqual([]);
            // What a search found, once it has.
            fireEvent.change(field, {target: {value: 'found'}});
            expect(seen).toEqual([]);
            await settle(400);
            expect(seen).toEqual([within(screen.getByRole('listbox')).getByRole('option'), field]);
        } finally {
            delete (Element.prototype as Partial<Element>).scrollIntoView;
        }
    });

    it('may be one that takes the others with it', async() => {
        await draw({moving: [12]}, {along: 1});
        expect(document.querySelector('.local-dimensions-hubv2-dialog-body')?.textContent).toContain('1 TO MOVE. ONE ALONG.');
        expect(screen.queryByText(/NO UNDO/)).toBeNull();
    });
});

it.each([true, false])('has the focus where no keyboard comes over the tree, on a touch screen: %s', async(touch) => {
    const {matchMedia} = window;
    window.matchMedia = ((query: string) => ({matches: touch && query === '(pointer: coarse)'})) as unknown as typeof matchMedia;
    await draw();
    expect(screen.getByRole(touch ? 'heading' : 'searchbox')).toHaveFocus();
    window.matchMedia = matchMedia;
});
