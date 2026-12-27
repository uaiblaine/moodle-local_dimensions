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
 * Tests for the window that configures a scale: what is read, what is missing, what is warned of, and what the form is given.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {load} from '../../src/hubv2/amd';
import ScaleWindow from '../../src/hubv2/ScaleWindow';
import type {ScaleWindowProps} from '../../src/hubv2/ScaleWindow';
import type {Labels} from '../../src/hubv2/strings';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn(() => Promise.resolve())}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));

const labels = new Proxy({
    'hubv2_scale_title': 'Configure scale: {$a}', 'hubv2_scale_default_of': '{$a}: Default',
    'hubv2_scale_proficient_of': '{$a}: Proficient', 'hubv2_scale_nodefault': 'NO DEFAULT',
    'hubv2_scale_noproficient': 'NONE PROFICIENT', 'hubv2_scale_notproficient': 'NOT PROFICIENT', 'hubv2_scale_inuse': 'IN USE',
    'hubv2_scale_unread': 'UNREAD', 'core:apply': 'Apply', 'core:cancel': 'Cancel', 'hubv2_form_discard': 'Discard',
    'core:closebuttontitle': 'Close', 'hubv2_insights_retry': 'Try again', 'hubv2_form_unsaved_title': 'Unsaved?',
    'hubv2_scale_choose': 'CHOOSE', 'central_frameworks_scaleconfigured': 'Configured',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

/** What core's service answers: the values' names escaped. */
let answer: () => Promise<unknown>;
const call = jest.fn();
const calls = {onApply: jest.fn(), onClose: jest.fn(), onLostFocus: jest.fn()};
const MARKED = '[{"scaleid":5},{"id":1,"scaledefault":1,"proficient":0},{"id":2,"scaledefault":0,"proficient":1}]';

/**
 * Open the window from a button of the page, and wait for the values.
 *
 * @param {object} extra What is not as usual.
 * @returns {Promise} Resolves once they are there.
 */
const open = async(extra: Partial<ScaleWindowProps> = {}): Promise<void> => {
    document.body.innerHTML = '<button id="opener"></button><div id="root"></div>';
    document.getElementById('opener')?.focus();
    render(<ScaleWindow labels={labels} scaleid={5} name="Grades" config="" inuse={false} {...calls} {...extra} />,
        {container: document.getElementById('root') as HTMLElement});
    await act(async() => undefined);
};

/**
 * Press a button, and wait for what follows.
 *
 * @param {string} name The button.
 * @returns {Promise} Resolves then.
 */
const press = (name: string): Promise<void> => act(async() => {
    fireEvent.click(screen.getByRole('button', {name}));
});
const radio = (name: string): HTMLInputElement => screen.getByRole('radio', {name: `${name}: Default`});
const box = (name: string): HTMLInputElement => screen.getByRole('checkbox', {name: `${name}: Proficient`});
// The window's own line, beside the place of core's toasts.
const line = (): HTMLElement => screen.getAllByRole('status')[0];
const question = (): HTMLElement | null => screen.queryByRole('dialog', {name: 'Unsaved?'});

beforeEach(() => {
    [call, ...Object.values(calls)].forEach((mock) => mock.mockReset());
    answer = () => Promise.resolve([{id: 1, name: 'Not yet'}, {id: 2, name: 'Done'}]);
    call.mockImplementation(() => [answer()]);
    (load as unknown as jest.Mock).mockResolvedValue({call});
});

describe('what it shows', () => {
    it('has the marks the form holds, in a table whose controls say their value and column', async() => {
        await open({config: MARKED});
        expect(call.mock.calls).toEqual([[[{methodname: 'core_competency_get_scale_values', args: {scaleid: 5}}]]]);
        expect(screen.getByRole('dialog', {name: 'Configure scale: Grades'})).toBeInTheDocument();
        expect([radio('Not yet').checked, radio('Done').checked, box('Not yet').checked, box('Done').checked])
            .toEqual([true, false, false, true]);
        expect(screen.getAllByRole('columnheader')).toHaveLength(3);
        expect(screen.getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual(['Not yet', 'Done']);
    });

    it('has none of another scale\'s', async() => {
        await open({config: MARKED.replace('5', '6')});
        expect(screen.getAllByRole('radio').concat(screen.getAllByRole('checkbox'))
            .some((control) => (control as HTMLInputElement).checked)).toBe(false);
    });

    it('reads a name core escaped once', async() => {
        answer = () => Promise.resolve([{id: 1, name: 'A &amp; B'}, {id: 2, name: 'Typed &amp;amp; so'}]);
        await open();
        expect(screen.getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual(['A & B', 'Typed &amp; so']);
    });

    it('says that the values could not be read, and reads them again without losing the focus', async() => {
        answer = () => Promise.reject(new Error('Failed to fetch'));
        await open();
        expect(line()).toHaveTextContent('UNREAD');
        expect(screen.getByRole('button', {name: 'Apply'})).toHaveAttribute('aria-disabled', 'true');
        await press('Apply');
        expect(calls.onApply).not.toHaveBeenCalled();
        answer = () => Promise.resolve([{id: 1, name: 'Not yet'}]);
        // The press takes the button away, and the focus with it: it is on nothing for no moment.
        const again = screen.getByRole('button', {name: 'Try again'});
        again.focus();
        fireEvent.click(again);
        expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
        await act(async() => undefined);
        expect(radio('Not yet')).toBeInTheDocument();
        expect(screen.queryByText('UNREAD')).toBeNull();
        expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
    });
});

describe('"Apply"', () => {
    it('hands the marks on, with the scale\'s id as text, and leaves the closing to its owner', async() => {
        await open();
        fireEvent.click(radio('Not yet'));
        fireEvent.click(box('Done'));
        await press('Apply');
        expect(calls.onApply.mock.calls.map(([json]) => JSON.parse(json))).toEqual([[
            {scaleid: '5'}, {id: 1, scaledefault: 1, proficient: 0}, {id: 2, scaledefault: 0, proficient: 1},
        ]]);
        expect(calls.onClose).not.toHaveBeenCalled();
    });

    it('says what is missing, and the focus goes to it', async() => {
        await open();
        await press('Apply');
        expect([screen.getByText('NO DEFAULT'), screen.getByText('NONE PROFICIENT')]).toHaveLength(2);
        expect(radio('Not yet')).toHaveFocus();
        expect(radio('Not yet')).toHaveAccessibleDescription('NO DEFAULT');
        // In what scrolls it would lie over the control the keys are on.
        const scroller = radio('Not yet').closest('.local-dimensions-hubv2-window-body');
        expect(scroller).not.toBeNull();
        expect(scroller).not.toContainElement(screen.getByText('NO DEFAULT'));
        fireEvent.click(radio('Done'));
        expect(screen.queryByText('NO DEFAULT')).toBeNull();
        expect(screen.getByText('NONE PROFICIENT')).toBeInTheDocument();
        await press('Apply');
        expect(box('Not yet')).toHaveFocus();
        expect(box('Not yet')).toBeInvalid();
        expect(calls.onApply).not.toHaveBeenCalled();
        fireEvent.click(box('Done'));
        expect(screen.queryByText('NONE PROFICIENT')).toBeNull();
        await press('Apply');
        expect(calls.onApply).toHaveBeenCalledTimes(1);
    });

    it('changes nothing in the form when nothing was changed here', async() => {
        await open({config: MARKED});
        fireEvent.click(box('Not yet'));
        fireEvent.click(box('Not yet'));
        await press('Apply');
        expect([calls.onApply.mock.calls.length, calls.onClose.mock.calls.length]).toEqual([0, 1]);
    });
});

describe('what it warns of', () => {
    it('is a default that is not proficient, said as it comes, which it lets be', async() => {
        await open();
        fireEvent.click(radio('Not yet'));
        expect(screen.queryByText('NOT PROFICIENT')).toBeNull();
        fireEvent.click(box('Done'));
        expect(screen.getAllByText('NOT PROFICIENT')).toHaveLength(2);
        expect(line()).toHaveTextContent('NOT PROFICIENT');
        expect(screen.getByRole('button', {name: 'Apply'})).toHaveAccessibleDescription('NOT PROFICIENT');
        fireEvent.click(radio('Done'));
        expect(screen.queryByText('NOT PROFICIENT')).toBeNull();
        fireEvent.click(radio('Not yet'));
        await press('Apply');
        expect(calls.onApply).toHaveBeenCalledTimes(1);
    });

    it('is a scale that ratings were given on, and only then', async() => {
        await open({config: MARKED});
        expect(screen.queryByText('IN USE')).toBeNull();
        cleanup();
        await open({config: MARKED, inuse: true});
        expect(screen.getByText('IN USE')).toBeInTheDocument();
    });
});

describe('closing it', () => {
    it('asks first when a mark was changed, and only then', async() => {
        await open({config: MARKED});
        await press('Close');
        expect([question() === null, calls.onClose.mock.calls.length]).toEqual([true, 1]);
        fireEvent.click(box('Not yet'));
        fireEvent.keyDown(screen.getByRole('dialog', {name: /^Configure/}), {key: 'Escape'});
        expect(question() !== null).toBe(true);
        await act(async() => {
            fireEvent.click(within(question() as HTMLElement).getByRole('button', {name: 'Cancel'}));
        });
        expect([question() === null, calls.onClose.mock.calls.length]).toEqual([true, 1]);
        await press('Cancel');
        await press('Discard');
        expect([calls.onClose.mock.calls.length, calls.onApply.mock.calls.length]).toEqual([2, 0]);
    });
});
