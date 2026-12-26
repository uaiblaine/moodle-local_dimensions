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
 * Tests for the parts of the bar that are drawn from what they are given: the views, and the structure with its menu.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import type {BarButtons} from '../../src/hubv2/barfocus';
import StructureButton from '../../src/hubv2/StructureButton';
import type {StructureButtonProps} from '../../src/hubv2/StructureButton';
import type {Labels} from '../../src/hubv2/strings';
import ViewSwitch from '../../src/hubv2/ViewSwitch';

const labels = new Proxy({
    'hubv2_fw_button': 'Structure: {$a}. Change', 'hubv2_fw_hidden': 'Hidden', 'hubv2_competencies': '{$a} competencies',
    'hubv2_competencies_one': '1 competency', 'hubv2_actionsof': 'Actions of {$a}',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

describe('the views', () => {
    const onView = jest.fn();
    const draw = (classic: boolean): HTMLElement[] => {
        render(<ViewSwitch labels={labels} layout="map" classic={classic} onView={onView} />);
        return screen.getAllByRole('button');
    };

    it('are three, and in classic mode the classic list before them', () => {
        expect(draw(false).map((cell) => cell.dataset.view)).toEqual(['outline', 'map', 'both']);
        document.body.innerHTML = '';
        expect(draw(true).map((cell) => cell.dataset.view)).toEqual(['list', 'outline', 'map', 'both']);
    });

    it('press the one shown, which does nothing, and ask for another once', () => {
        const cells = draw(false);
        expect(cells.map((cell) => cell.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
        cells.forEach((cell) => fireEvent.click(cell));
        expect(onView.mock.calls).toEqual([['outline'], ['both']]);
        // The page's script binds every button with this action, and the press would act twice.
        cells.forEach((cell) => expect(cell).not.toHaveAttribute('data-action'));
    });
});

describe('the structure in the bar', () => {
    const calls = {onPicker: jest.fn(), onMenu: jest.fn(), onEdit: jest.fn()};
    let buttons: BarButtons;

    /**
     * The buttons.
     *
     * @param {object} extra Props to override.
     * @returns {object} The buttons.
     */
    const buttonsOf = (extra: Partial<StructureButtonProps> = {}): ReactNode => (
        <StructureButton labels={labels} structure={{shortname: 'Core skills', idnumber: 'CORE', visible: true, count: 43}}
            canmanage moving={false} layer={null} pickerid="picker" buttons={buttons} {...calls} {...extra} />
    );

    beforeEach(() => {
        Object.values(calls).forEach((call) => call.mockClear());
        buttons = {structure: createRef(), menu: createRef(), context: createRef(), commands: createRef()};
    });

    it('is named with its size, and that it is hidden when it is', () => {
        const {rerender, container} = render(buttonsOf());
        expect(screen.getByRole('button', {name: 'Structure: Core skills, 43 competencies. Change'}))
            .toHaveAttribute('data-dim-tip', 'Core skills · CORE');
        rerender(buttonsOf({structure: {shortname: 'Old', idnumber: '', visible: false, count: 1}}));
        expect(screen.getByRole('button', {name: 'Structure: Old, hidden, 1 competency. Change'}))
            .toHaveAttribute('data-dim-tip', 'Old\nhubv2_fw_hiddentip');
        expect(container).toHaveTextContent('Hidden');
    });

    it('has a menu for whoever manages it alone, and none to open while a parent is picked', () => {
        const {rerender} = render(buttonsOf());
        fireEvent.click(screen.getByRole('button', {name: 'Actions of Core skills'}));
        expect(calls.onMenu).toHaveBeenCalledTimes(1);
        rerender(buttonsOf({moving: true}));
        const more = screen.getByRole('button', {name: 'Actions of Core skills'});
        expect(more).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(more);
        fireEvent.keyDown(more, {key: 'F10', shiftKey: true});
        fireEvent.keyDown(more, {key: 'Enter', altKey: true});
        expect([calls.onMenu.mock.calls.length, calls.onEdit.mock.calls.length]).toEqual([1, 0]);
        rerender(buttonsOf({canmanage: false}));
        expect(screen.getAllByRole('button')).toHaveLength(1);
    });

    it('takes the keys of a row on either button: Alt+Enter edits, Shift+F10 opens the menu', () => {
        const {rerender} = render(buttonsOf());
        const [name, more] = screen.getAllByRole('button');
        [name, more].forEach((button) => {
            expect(fireEvent.keyDown(button, {key: 'Enter', altKey: true})).toBe(false);
            expect(fireEvent.keyDown(button, {key: 'F10', shiftKey: true})).toBe(false);
        });
        expect([calls.onEdit.mock.calls.length, calls.onMenu.mock.calls.length]).toEqual([2, 2]);
        // Enter alone is the button's, and a reader has nothing to edit.
        expect(fireEvent.keyDown(name, {key: 'Enter'})).toBe(true);
        rerender(buttonsOf({canmanage: false}));
        fireEvent.keyDown(name, {key: 'Enter', altKey: true});
        expect(calls.onEdit).toHaveBeenCalledTimes(2);
    });
});
