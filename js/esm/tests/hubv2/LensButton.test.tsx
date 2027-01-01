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
 * Tests for the lens's button and its menu: its name on and off, where the menu opens, what it offers while it is open, and
 * what a choice does.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import {LENSES} from '../../src/hubv2/insights';
import type {Lens} from '../../src/hubv2/insights';
import LensButton from '../../src/hubv2/LensButton';
import type {LensButtonProps} from '../../src/hubv2/LensButton';
import type {Labels} from '../../src/hubv2/strings';

const labels = new Proxy({
    'hubv2_lens': 'Lens', 'hubv2_cmd_lensusage': 'Lens: usage', 'hubv2_lens_none': 'None', 'hubv2_lens_usage': 'Usage',
    'hubv2_lens_rules': 'Rules', 'hubv2_lens_relations': 'Relations', 'hubv2_lens_measure': 'Count usage by',
    'hubv2_lens_measure_courses': 'Courses', 'hubv2_lens_measure_modules': 'Activities',
    'hubv2_lens_measure_templates': 'Plan templates', 'hubv2_lens_measure_plans': 'Learning plans',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});
const onLens = jest.fn();
const onMeasure = jest.fn();
const buttonRef = createRef<HTMLButtonElement>();

/**
 * The button.
 *
 * @param {object} extra Props to override.
 * @returns {object} The button.
 */
const lensbutton = (extra: Partial<LensButtonProps> = {}): ReactNode => (
    <LensButton labels={labels} lens="none" measure="courses" offered={[...LENSES]} asked={false} rtl={false} mac={false}
        buttonRef={buttonRef} onLens={onLens} onMeasure={onMeasure} {...extra} />
);

/**
 * The menu's choices, those in force marked.
 *
 * @returns {Array} Their words.
 */
const choices = (): string[] => screen.getAllByRole('menuitemradio').map((item) =>
    `${item.getAttribute('aria-checked') === 'true' ? '*' : ''}${item.textContent}`);

/**
 * Open the menu by its key.
 *
 * @param {string} key The key.
 * @returns {HTMLElement} The button.
 */
const open = (key: string = 'ArrowDown'): HTMLElement => {
    const button = buttonRef.current as HTMLButtonElement;
    act(() => button.focus());
    fireEvent.keyDown(button, {key});
    return button;
};

beforeEach(() => {
    onLens.mockClear();
    onMeasure.mockClear();
});

describe('simulating a rule, in the lens\'s menu', () => {
    const onSimulate = jest.fn();
    const item = (): HTMLElement => screen.getByRole('menuitemcheckbox', {name: 'hubv2_sim'});

    it('is a box of its own among the lenses, ticked while it is on, and turns no lens on', () => {
        const {rerender} = render(lensbutton({simulate: {on: false, usable: true}, onSimulate}));
        open();
        expect([item().getAttribute('aria-checked'), choices()[0]]).toEqual(['false', '*None']);
        fireEvent.click(item());
        expect([onSimulate.mock.calls.length, onLens.mock.calls.length, onMeasure.mock.calls.length]).toEqual([1, 0, 0]);
        rerender(lensbutton({lens: 'rules', simulate: {on: true, usable: false}, onSimulate}));
        open();
        expect([item().getAttribute('aria-checked'), item().getAttribute('aria-disabled')]).toEqual(['true', null]);
    });

    it('is there and cannot be pressed in a structure without a rule', () => {
        onSimulate.mockClear();
        render(lensbutton({simulate: {on: false, usable: false}, onSimulate}));
        open();
        expect(item()).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(item());
        expect(onSimulate).not.toHaveBeenCalled();
    });
});

describe('the lens\'s button', () => {
    it('is called after the lens, and once one is on after that one', () => {
        const {rerender, container} = render(lensbutton());
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveAttribute('aria-haspopup', 'menu');
        expect(container.querySelector('svg')).toBeInTheDocument();
        rerender(lensbutton({lens: 'usage'}));
        expect(screen.getByRole('button', {name: 'Lens: usage'}).querySelector('.fa-chart-column')).toBeInTheDocument();
        expect(container.querySelector('svg')).toBeNull();
    });
});

describe('its menu', () => {
    it.each(['ArrowDown', 'ArrowUp'])('opens with %s on the lens in force', (key) => {
        render(lensbutton({lens: 'rules'}));
        expect(open(key)).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('menuitemradio', {name: 'Rules'})).toHaveFocus();
    });

    it('holds two named groups, and ticks a measure only while usage is on', () => {
        const {rerender} = render(lensbutton({lens: 'rules'}));
        open();
        expect(screen.getByRole('menu', {name: 'Lens'})).toBeInTheDocument();
        expect(screen.getAllByRole('group').map((group) => group.getAttribute('aria-label'))).toEqual(['Lens', 'Count usage by']);
        expect(choices()).toEqual(['None', 'Usage', '*Rules', 'Relations', 'Courses', 'Activities', 'Plan templates',
            'Learning plans']);
        expect(screen.getAllByRole('menuitemradio').some((item) => item.hasAttribute('aria-disabled'))).toBe(false);
        rerender(lensbutton({lens: 'usage', measure: 'modules'}));
        expect(choices().filter((words) => words.startsWith('*'))).toEqual(['*Usage', '*Activities']);
    });

    it('offers no measure to who is offered no usage', () => {
        render(lensbutton({offered: ['none', 'rules', 'relations']}));
        open();
        expect(choices()).toEqual(['*None', 'Rules', 'Relations']);
    });

    it('keeps what it offered as it opened, though the answer comes meanwhile', () => {
        const few: Lens[] = ['none', 'rules', 'relations'];
        const {rerender} = render(lensbutton({offered: few}));
        open();
        fireEvent.keyDown(document.activeElement as Element, {key: 'ArrowDown'});
        rerender(lensbutton());
        expect(choices()).toHaveLength(3);
        fireEvent.keyDown(document.activeElement as Element, {key: 'Enter'});
        expect(onLens).toHaveBeenCalledWith('rules');
        open();
        expect(choices()).toHaveLength(8);
    });

    it.each([['Usage', onLens, 'usage'], ['Activities', onMeasure, 'modules']])(
        'closes on %s, by key and by mouse, and gives the button the focus',
        (name, told, value) => {
            render(lensbutton());
            open();
            fireEvent.click(screen.getByRole('menuitemradio', {name}));
            expect(told).toHaveBeenLastCalledWith(value);
            expect(screen.queryByRole('menu')).toBeNull();
            expect(buttonRef.current).toHaveFocus();
            open();
            act(() => screen.getByRole('menuitemradio', {name}).focus());
            fireEvent.keyDown(document.activeElement as Element, {key: name[0].toLowerCase()});
            fireEvent.keyDown(document.activeElement as Element, {key: ' '});
            expect(told).toHaveBeenCalledTimes(2);
            expect(screen.queryByRole('menu')).toBeNull();
        });

    it.each(['Escape', 'Tab'])('closes on %s, and gives the button the focus', (key) => {
        render(lensbutton());
        open();
        fireEvent.keyDown(document.activeElement as Element, {key});
        expect(screen.queryByRole('menu')).toBeNull();
        expect(buttonRef.current).toHaveFocus();
    });

    it('leaves the focus where a press outside put it, and closes for a move\'s question', () => {
        const {rerender} = render(lensbutton());
        open();
        const item = document.activeElement;
        fireEvent(document.body, new Event('pointerdown', {bubbles: true}));
        expect(screen.queryByRole('menu')).toBeNull();
        expect(item).not.toBe(buttonRef.current);
        expect(buttonRef.current).not.toHaveFocus();
        open();
        rerender(lensbutton({asked: true}));
        expect(screen.queryByRole('menu')).toBeNull();
    });
});
