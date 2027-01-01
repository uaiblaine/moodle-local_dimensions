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
import {createRef, useState} from 'react';
import type {ReactNode} from 'react';
import Bar from '../../src/hubv2/Bar';
import type {BarLayer} from '../../src/hubv2/Bar';
import type {BarButtons} from '../../src/hubv2/barfocus';
import StructureButton from '../../src/hubv2/StructureButton';
import type {StructureButtonProps} from '../../src/hubv2/StructureButton';
import type {Labels} from '../../src/hubv2/strings';
import type {HubContext} from '../../src/hubv2/types';
import ViewSwitch from '../../src/hubv2/ViewSwitch';

jest.mock('../../src/hubv2/amd', () => ({load: () => new Promise(() => undefined), notifyError: jest.fn()}));

const labels = new Proxy({
    'hubv2_fw_button': 'Structure: {$a}. Change', 'hubv2_fw_hidden': 'Hidden', 'hubv2_competencies': '{$a} competencies',
    'hubv2_competencies_one': '1 competency', 'hubv2_actionsof': 'Actions of {$a}',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

describe('the views', () => {
    const onView = jest.fn();
    it('are three; the one shown is pressed and does nothing, and another is asked for', () => {
        render(<ViewSwitch labels={labels} layout="map" onView={onView} />);
        const cells = screen.getAllByRole('button');
        expect(cells.map((cell) => cell.dataset.view)).toEqual(['outline', 'map', 'both']);
        expect(cells.map((cell) => cell.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
        cells.forEach((cell) => fireEvent.click(cell));
        expect(onView.mock.calls).toEqual([['outline'], ['both']]);
    });

    it('tell of a press on the one that is shown too, which may be out of the window', () => {
        const again = jest.fn();
        onView.mockClear();
        render(<ViewSwitch labels={labels} layout="map" onView={onView} onAgain={again} />);
        fireEvent.click(screen.getByRole('button', {pressed: true}));
        expect([again.mock.calls, onView.mock.calls]).toEqual([[['map']], []]);
    });

    it('are two on a narrow workspace, which has room for one pane, in their words alone', () => {
        const {container} = render(<ViewSwitch labels={labels} layout="outline" stacked onView={onView} />);
        expect(screen.getAllByRole('button').map((cell) => cell.textContent))
            .toEqual(['managecompetencies_view_outline', 'managecompetencies_view_map']);
        expect(container.querySelector('i, [data-dim-tip]')).toBeNull();
    });
});

describe('the bar', () => {
    const context = {type: 'system', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false} as unknown as
        HubContext;

    /**
     * The bar of a workspace, whose width a test changes.
     *
     * @param {object} props Whether it is narrow, and what of the bar is open.
     * @returns {ReactNode} The bar.
     */
    const Holder = ({stacked, open = null}: {stacked: boolean, open?: BarLayer | null}): ReactNode => {
        const [layer, setLayer] = useState<BarLayer | null>(open);
        const [buttons] = useState((): BarButtons =>
            ({structure: createRef(), menu: createRef(), context: createRef(), commands: createRef(), view: createRef()}));
        return (
            <Bar labels={labels} context={context} rtl={false} stacked={stacked} buttons={buttons} layer={layer} onLayer={setLayer}
                onContext={jest.fn()} search={{frameworkid: 1, onChoose: jest.fn()}}
                structure={<button type="button">Structure</button>}
                views={<button type="button">Views</button>}
                options={stacked ? <button ref={buttons.view} type="button">Options</button> : null}>
                <button type="button">Tools</button>
            </Bar>
        );
    };
    const order = (): (string | null)[] => screen.getAllByRole('button').map((button) =>
        button.getAttribute('aria-label') ?? button.textContent);

    it('has the context and the tools of its own where there is room, and elsewhere the view options in their place', () => {
        const {rerender} = render(<Holder stacked={false} />);
        expect(order()).toEqual(['hubv2_context_button', 'Structure', 'hubv2_search', 'Views', 'Tools']);
        rerender(<Holder stacked />);
        expect(order()).toEqual(['Structure', 'Views', 'hubv2_search', 'Options']);
    });

    it('keeps what is typed in the search as it changes', () => {
        const {rerender} = render(<Holder stacked={false} />);
        fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'domain'}});
        rerender(<Holder stacked />);
        rerender(<Holder stacked={false} />);
        expect(screen.getByRole('searchbox')).toHaveValue('domain');
    });

    it('hangs the context\'s list from the view options, which have the focus again after it', async() => {
        const {rerender} = render(<Holder stacked />);
        rerender(<Holder key="open" stacked open="context" />);
        const list = await screen.findByRole('dialog');
        fireEvent.keyDown(list, {key: 'Escape'});
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByRole('button', {name: 'Options'})).toHaveFocus();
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
            canmanage linking={false} layer={null} pickerid="picker" buttons={buttons} {...calls} {...extra} />
    );

    beforeEach(() => {
        Object.values(calls).forEach((call) => call.mockClear());
        buttons = {structure: createRef(), menu: createRef(), context: createRef(), commands: createRef(), view: createRef()};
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

    it('has a menu for whoever manages it alone, and none to open while a press links two', () => {
        const {rerender} = render(buttonsOf());
        fireEvent.click(screen.getByRole('button', {name: 'Actions of Core skills'}));
        expect(calls.onMenu).toHaveBeenCalledTimes(1);
        rerender(buttonsOf({linking: true}));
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
