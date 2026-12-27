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
 * Tests for the line that says that the classic view is gone: for whoever is still to be told, until it is closed.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import ClassicGone, {forgetClosed} from '../../src/hubv2/ClassicGone';
import type {Labels} from '../../src/hubv2/strings';

const saveDisplay = jest.fn();
const notified = jest.fn();
let loads: () => Promise<unknown>;
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: async(told: unknown) => notified(told),
    load: () => loads(),
}));

const labels = {
    'hubv2_classicgone': 'The classic view is gone.', 'hubv2_classicgone_reader': 'Gone, for a reader.',
    'hubv2_classicgone_touch': 'Gone, for a finger.',
    'core:closebuttontitle': 'Close',
} as unknown as Labels;
const onClosed = jest.fn();
const line = (): HTMLElement | null => screen.queryByText('The classic view is gone.');

/**
 * Draw it.
 *
 * @param {boolean} told Whether the person is still to be told.
 * @param {boolean} canmanage Whether they manage the structure shown.
 * @param {boolean} touch Whether a finger points.
 * @returns {object} What takes it away.
 */
const draw = (told: boolean, canmanage = true, touch = false) => render(
    <ClassicGone labels={labels} told={told} canmanage={canmanage} touch={touch} onClosed={onClosed} />
);

/**
 * Close it, and let the page's store come.
 *
 * @returns {Promise<void>}
 */
const close = (): Promise<void> => act(async() => {
    fireEvent.click(screen.getByRole('button', {name: 'Close'}));
    await Promise.resolve();
    await Promise.resolve();
});

beforeEach(() => {
    [saveDisplay, notified, onClosed].forEach((mock) => mock.mockClear());
    loads = () => Promise.resolve({saveDisplay});
    forgetClosed();
});

describe('the line about the classic view', () => {
    it('tells a finger of no right button, and a reader of no menu', () => {
        draw(true, true, true).unmount();
        const {container, unmount} = draw(true, true, true);
        expect(container).toHaveTextContent('Gone, for a finger.');
        unmount();
        expect(draw(true, false, true).container).toHaveTextContent('Gone, for a reader.');
    });

    it('is there for whoever is still to be told alone', () => {
        const {unmount} = draw(false);
        expect(line()).toBeNull();
        unmount();
        draw(true);
        expect(line()).toBeInTheDocument();
        expect(saveDisplay).not.toHaveBeenCalled();
    });

    it('names the way to a competency\'s actions to whoever manages the structure alone', () => {
        const {unmount} = draw(true);
        expect(screen.getByRole('status')).toHaveTextContent('The classic view is gone.');
        unmount();
        draw(true, false);
        expect(screen.getByRole('status')).toHaveTextContent('Gone, for a reader.');
    });

    it('is closed for good: the mark is taken away, the focus given on, and a drawing before the answer does not bring it back',
        async() => {
            const {unmount} = draw(true);
            await close();
            expect(line()).toBeNull();
            expect(saveDisplay.mock.calls).toEqual([[{classicgone: false}]]);
            expect(onClosed).toHaveBeenCalledTimes(1);
            unmount();
            draw(true);
            expect(line()).toBeNull();
        });

    it('says so when the page\'s store does not come', async() => {
        const lost = new Error('Failed to fetch');
        loads = () => Promise.reject(lost);
        draw(true);
        await close();
        expect(notified).toHaveBeenCalledWith(lost);
    });
});
