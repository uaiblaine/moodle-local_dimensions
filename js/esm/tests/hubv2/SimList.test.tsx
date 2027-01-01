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
 * Tests for the list of what follows from the marks of a simulation: its rows, what each leads to, and where the focus is.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen, within} from '@testing-library/react';
import SimList, {PAGE} from '../../src/hubv2/SimList';
import type {SimListHost} from '../../src/hubv2/SimList';
import {lookupIn, simulate} from '../../src/hubv2/simulation';
import type {Simulation} from '../../src/hubv2/simulation';
import type {StructureNode} from '../../src/hubv2/types';
import {shipped} from './shipped';
import {OUTCOME, every, planted, scaleOf} from './simplant';

const labels = shipped('en');
const [onGo, onMark, onRule] = [jest.fn(), jest.fn(), jest.fn()];
const RULES = {'1': every(), '2': every(OUTCOME.recommend)};

const simOf = (marks: number[], rules: Record<number, Partial<StructureNode>> = RULES): Simulation =>
    simulate(marks, lookupIn(planted(rules), null, scaleOf()));

/**
 * Draw it, closed.
 *
 * @param {object} props What differs from a manager's with the three leaves marked.
 * @returns {Function} Draws it again with others.
 */
const draw = (props: Partial<SimListHost> = {}): ((next: Partial<SimListHost>) => void) => {
    const tree = planted(RULES);
    const host: SimListHost = {rtl: false, sim: simOf([11, 12, 13]), nameOf: (id) => tree.nodes[id]?.shortname ?? '',
        parentOf: (id) => tree.nodes[id]?.parentid || null, unreadOf: () => 0, isOpen: () => false,
        mayset: () => true, onGo, onMark, onRule, ...props};
    const {rerender} = render(<SimList labels={labels} {...host} />);
    return (next) => rerender(<SimList labels={labels} {...host} {...next} />);
};
const button = (): HTMLElement => screen.getByRole('button', {name: /^What follows/});
const open = (): HTMLElement => {
    button().focus();
    fireEvent.click(button());
    return screen.getByRole('dialog', {name: 'What follows from the marks'});
};
const row = (id: number): HTMLElement => document.querySelector(`[data-item="${id}"]`) as HTMLElement;
const says = (id: number): (string | null)[] => [...row(id).querySelectorAll('p')].map((line) => line.textContent);

beforeEach(() => {
    window.matchMedia = jest.fn(() => ({matches: false})) as never;
    [onGo, onMark, onRule].forEach((mock) => mock.mockReset());
});

describe('its button', () => {
    it('is there once a rule counts something that is done, and has the number of the rows', () => {
        const again = draw({sim: simOf([])});
        expect(screen.queryByRole('button')).toBeNull();
        again({sim: simOf([11])});
        expect(button()).toHaveAccessibleName('What follows (1)');
        again({sim: simOf([2, 11])});
        expect(button()).toHaveAccessibleName('What follows (2)');
    });

    it('takes the list along, and opens none by itself when it is back', () => {
        const again = draw();
        open();
        again({sim: simOf([])});
        expect(screen.queryByRole('dialog')).toBeNull();
        const elsewhere = document.body.appendChild(document.createElement('button'));
        elsewhere.focus();
        again({});
        expect([screen.queryByRole('dialog'), button().getAttribute('aria-expanded')]).toEqual([null, 'false']);
        // Nor does it take the focus from where the person is.
        expect(document.activeElement).toBe(elsewhere);
        elsewhere.remove();
    });
});

describe('a row', () => {
    it('tells of a parent by its rule, under whom it is, and reads down as the chain climbs', () => {
        const again = draw({sim: simOf([2, 11]), unreadOf: (id) => (id === 2 ? 2 : 0)});
        const list = within(open()).getAllByRole('listitem');
        expect(list.map((item) => item.getAttribute('data-item'))).toEqual(['2', '1']);
        expect([says(2), says(1)]).toEqual([['Marked by you. Its rule has 1 of 3 children.',
            '2 of its children are not loaded: open its branch to mark them.'], ['Its rule has 1 of 2 children.']]);
        // A branch that is open has what loads more of it, and not what opens it.
        again({sim: simOf([2, 11]), unreadOf: (id) => (id === 2 ? 2 : 0), isOpen: (id) => id === 2});
        expect(says(2)[1]).toBe('2 of its children are not loaded: load more of them to mark them.');
        again({sim: simOf([2, 11]), unreadOf: (id) => (id === 2 ? 1 : 0), isOpen: (id) => id === 2});
        expect(says(2)[1]).toBe('1 of its children is not loaded: load it to mark it.');
        expect(row(2)).toHaveTextContent(/^PG/);
        expect(row(1)).toHaveTextContent(/^GTop level/);
        expect([2, 1].map((id) => row(id).querySelector('[data-sign]')?.getAttribute('data-sign'))).toEqual(['marked', 'open']);
    });

    it('says where the chain stops what gets past it, with the button that does, and nowhere else', () => {
        // P is completed, and G above it stops.
        const rules = {'1': every(OUTCOME.recommend), '2': every()};
        const again = draw({sim: simOf([3, 11, 12, 13], rules)});
        open();
        expect([says(2), says(1)]).toEqual([['Its rule completes it (3 of 3 children).'],
            ['Its rule asks for a review (2 of 2 children).',
                'The chain stops here. Mark it to see what follows once a person rates it proficient.']]);
        const mark = screen.getByRole('button', {name: 'Mark as rated proficient G'});
        mark.focus();
        fireEvent.click(mark);
        expect(onMark).toHaveBeenCalledWith(1);
        // The same button takes the mark off, and keeps the focus from the one to the other.
        again({sim: simOf([1, 3, 11, 12, 13], rules)});
        expect([mark.isConnected, document.activeElement, screen.queryByRole('button', {name: /rated proficient/})])
            .toEqual([true, mark, null]);
        expect(mark).toHaveAccessibleName('Take the mark off G');
        fireEvent.click(mark);
        expect(onMark.mock.calls).toEqual([[1], [1]]);
        again({sim: simOf([3, 11, 12, 13], rules)});
        expect([mark, document.activeElement]).toEqual([screen.getByRole('button', {name: 'Mark as rated proficient G'}), mark]);
        // Once the rule itself completes it there is no mark to put or to take: the focus stays with whom it was on, not the first.
        again({sim: simOf([3, 11, 12, 13], {'1': every(), '2': every()})});
        expect([mark.isConnected, document.activeElement]).toEqual([false, screen.getByRole('button', {name: 'G'})]);
    });

    it('sets no rule for who may not', () => {
        const again = draw({mayset: () => false});
        open();
        expect(screen.queryByRole('button', {name: /^Set the rule/})).toBeNull();
        again({mayset: () => true});
        expect(screen.getByRole('button', {name: 'Set the rule of “P”'})).toBeInTheDocument();
    });
});

describe('what is pressed in it', () => {
    it('has the focus first on the first name, and gives it back to the button by Escape', () => {
        draw();
        const dialog = open();
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'P'}));
        fireEvent.keyDown(dialog, {key: 'Escape'});
        expect([screen.queryByRole('dialog'), document.activeElement]).toEqual([null, button()]);
    });

    it('goes to who is named, and closes', () => {
        draw();
        open();
        fireEvent.click(screen.getByRole('button', {name: 'P'}));
        expect([onGo.mock.calls, screen.queryByRole('dialog')]).toEqual([[[2]], null]);
    });

    it('opens the window of a rule with the focus on the button, which has it back after that', () => {
        draw();
        open();
        let had: Element | null = null;
        onRule.mockImplementation(() => {
            had = document.activeElement;
        });
        const set = screen.getByRole('button', {name: 'Set the rule of “P”'});
        set.focus();
        fireEvent.click(set);
        expect([onRule.mock.calls, had, screen.queryByRole('dialog')]).toEqual([[[2]], button(), null]);
    });

    it('shows a page at a time, and goes on from the first row of the next one', () => {
        const ids = Array.from({length: PAGE + 2}, (unused, at) => at + 1);
        const standing = simOf([11]).standingOf(2);
        draw({nameOf: (id) => `C${id}`, parentOf: () => null,
            sim: {marked: new Set(), byrule: new Set(), touched: ids, isDone: () => false, partOf: () => null,
                standingOf: () => standing}});
        open();
        expect(screen.getAllByRole('listitem')).toHaveLength(PAGE);
        const more = screen.getByRole('button', {name: 'Load 2 more'});
        more.focus();
        fireEvent.click(more);
        expect(screen.getAllByRole('listitem')).toHaveLength(PAGE + 2);
        expect(document.activeElement).toBe(screen.getByRole('button', {name: `C${PAGE + 1}`}));
    });
});
