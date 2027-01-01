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
 * Tests for what says that a press marks in a simulation: whom it holds for, what it says and in the place of what, and its
 * buttons.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, renderHook, screen} from '@testing-library/react';
import SimCapsule from '../../src/hubv2/SimCapsule';
import type {SimCapsuleProps} from '../../src/hubv2/SimCapsule';
import type {Simulating} from '../../src/hubv2/simmode';
import {useLastInput} from '../../src/hubv2/uselastinput';
import {lookupIn, simulate} from '../../src/hubv2/simulation';
import {shipped} from './shipped';
import {every, planted, scaleOf} from './simplant';

const labels = shipped('en');
const [onClear, onDone] = [jest.fn(), jest.fn()];
const NONE: Simulating = {kind: 'simulate', marks: [], last: null};
const SOME: Simulating = {kind: 'simulate', marks: [1], last: {id: 1, on: true}};
const SAYS: SimCapsuleProps['says'] = [[{text: 'Stops at ', name: false}, {text: '<i>P</i>', name: true, quotes: ['“', '”']},
    {text: '.', name: false}], [{text: 'Completes ', name: false}, {text: 'Q', name: true, quotes: ['“', '”']}]];
const ALL = 'Stops at <i>P</i>. Completes Q';

/**
 * What its list needs, for some marks under a rule of every child.
 *
 * @param {Array} marks The marks.
 * @returns {object} It.
 */
const listOf = (marks: number[]): SimCapsuleProps['list'] => ({rtl: false, nameOf: (id) => `C${id}`, parentOf: () => null,
    unreadOf: () => 0, isOpen: () => false, mayset: () => false,
    onGo: () => undefined, onMark: () => undefined, onRule: () => undefined,
    sim: simulate(marks, lookupIn(planted({'2': every()}), null, scaleOf()))});

/**
 * Draw it.
 *
 * @param {object} props What differs from one that was just begun, over the map.
 * @returns {Function} Draws it again with others.
 */
const draw = (props: Partial<SimCapsuleProps> = {}): ((next: Partial<SimCapsuleProps>) => void) => {
    const {result} = renderHook(() => useLastInput());
    const all: SimCapsuleProps = {labels, place: 'map', mode: NONE, says: null, brief: null, whole: '', refused: null, of: null,
        waits: false, low: false, input: result.current, onClear, onDone, onRoom: () => undefined, list: listOf([]), ...props};
    const {rerender} = render(<SimCapsule {...all} />);
    return (next) => rerender(<SimCapsule {...all} {...next} />);
};
const region = (name: string): HTMLElement => document.querySelector(`[data-region="${name}"]`) as HTMLElement;
const says = (): string | undefined => region('sim-says').textContent?.trim();

beforeEach(() => [onClear, onDone].forEach((mock) => mock.mockClear()));

describe('its first line', () => {
    it('is there whatever else is said, and says first for whom it is; in fewer words where it has less room', () => {
        const again = draw();
        ([{}, {mode: SOME, says: SAYS}, {refused: 'NO'}, {waits: true}, {place: 'foot'}, {place: 'strip'}] as const)
            .forEach((props) => {
                again(props);
                expect(region('sim-about').textContent).toBe('Simulation for a person not rated yet · marks not saved');
            });
        (['map', 'foot', 'strip'] as const).forEach((place) => {
            again({low: true, place});
            expect(region('sim-about').textContent).toBe('Marks not saved · person not rated yet');
        });
    });
});

describe('its sentence', () => {
    it('is what to do until something is marked, by the keys for who uses them', () => {
        draw({of: 'P'});
        expect(says()).toBe('Press the children of P to mark them as proficient');
        expect(region('sim-says').title).toBe('Press the children of “P” to mark them as proficient');
        fireEvent.keyDown(document.body, {key: 'ArrowDown'});
        expect(says()).toBe('Choose a child of P with the arrows; Enter marks it. Esc leaves.');
    });

    it('is what follows, each name apart and as text, without quotes, with all of it in the tooltip', () => {
        draw({mode: SOME, says: SAYS, whole: 'THE CHAIN'});
        expect([says(), region('sim-says').title]).toEqual([ALL, 'THE CHAIN']);
        // The parts stand in the order of the words, whichever way the page is read.
        expect(['sim-says', 'sim-about'].map((name) => region(name).dir)).toEqual(['auto', 'auto']);
        expect([...region('sim-says').querySelectorAll('bdi')].map((name) => name.textContent)).toEqual(['<i>P</i>', 'Q']);
        // A place that has no room for the second drops it whole.
        expect([...region('sim-says').children].map((part) => part.textContent)).toEqual(['Stops at <i>P</i>.', 'Completes Q']);
    });

    it('is what came of it alone where there is little room, and what a press does before that', () => {
        const again = draw({low: true, mode: SOME, says: SAYS, brief: [{text: 'Asks', name: false},
            {text: 'P', name: true, quotes: ['“', '”'], before: ' · '}],
            whole: 'THE CHAIN'});
        expect([says(), region('sim-says').title]).toEqual(['Asks · P', 'THE CHAIN']);
        // The name and what stands before it are one box, which goes whole.
        expect([...region('sim-says').querySelector('.local-dimensions-hubv2-capsule-sentence')?.children ?? []]
            .map((part) => part.textContent)).toEqual(['Asks', ' · P']);
        again({low: true, of: 'P', whole: '', brief: null});
        expect(says()).toBe('Press to mark as proficient');
        fireEvent.keyDown(document.body, {key: 'ArrowDown'});
        expect(says()).toBe('The arrows choose and Enter marks as proficient. Esc leaves.');
    });

    it('gives its place to why a press marked nobody', () => {
        const again = draw({mode: SOME, says: SAYS, refused: 'NO'});
        expect(says()).toBe('NO');
        again({refused: null});
        expect(says()).toBe(ALL);
    });

    it('tells that the page waits from when it does until something is marked again, and not after that', () => {
        const again = draw({mode: SOME, says: SAYS});
        again({mode: SOME, says: SAYS, waits: true});
        expect(says()).toBe('There is something new to show once you leave the simulation.');
        const next = {...SOME, last: {id: 1, on: true}};
        again({mode: next, says: SAYS, waits: true});
        expect(says()).toBe(ALL);
        again({mode: {...SOME, last: {id: 2, on: true}}, says: SAYS, waits: true});
        expect(says()).toBe(ALL);
    });
});

describe('its buttons', () => {
    it('leave it by a name that completes nothing, and take the marks off', () => {
        draw({mode: SOME, says: SAYS});
        expect(screen.getByRole('group', {name: 'Simulate a rule'})).toBe(region('sim-capsule'));
        fireEvent.click(screen.getByRole('button', {name: 'Start again'}));
        fireEvent.click(screen.getByRole('button', {name: 'Leave the simulation'}));
        expect([onClear.mock.calls.length, onDone.mock.calls.length]).toEqual([1, 1]);
        expect(shipped('pt_br').hubv2_sim_leave).toBe('Sair da simulação');
    });

    it('stay with nothing to take off, and the focus on them', () => {
        const again = draw({mode: SOME, says: SAYS});
        const button = screen.getByRole('button', {name: 'Start again'});
        button.focus();
        again({mode: NONE});
        expect(screen.getByRole('button', {name: 'Start again'})).toBe(button);
        expect([button.getAttribute('aria-disabled'), button.hasAttribute('disabled'), document.activeElement]).toEqual(
            ['true', false, button]);
    });

    it('are told to do without words where the letters are large', () => {
        const again = draw({slim: true});
        const slim = (): boolean => region('sim-capsule').classList.contains('local-dimensions-hubv2-capsule--slim');
        expect(slim()).toBe(true);
        again({slim: false});
        expect(slim()).toBe(false);
    });

    it('have the list of what follows before them, whose focus goes to the way out as the last mark goes', () => {
        const again = draw({mode: SOME, says: SAYS, list: listOf([11])});
        const buttons = (): (string | null)[] => screen.getAllByRole('button').map((one) => one.getAttribute('data-action'));
        expect(buttons()).toEqual(['sim-list', 'sim-clear', 'link-done']);
        screen.getByRole('button', {name: 'What follows (1)'}).focus();
        again({mode: NONE, list: listOf([])});
        expect([buttons(), document.activeElement?.getAttribute('data-action')]).toEqual([['sim-clear', 'link-done'], 'link-done']);
    });

    it('are pressed once by a key that is held', () => {
        draw({mode: SOME, says: SAYS});
        const button = screen.getByRole('button', {name: 'Start again'});
        expect(fireEvent.keyDown(button, {key: 'Enter', repeat: true})).toBe(false);
        expect(fireEvent.keyDown(button, {key: 'Enter'})).toBe(true);
    });
});
