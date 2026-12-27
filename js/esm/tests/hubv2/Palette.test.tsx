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

/**
 * Tests for the commands' list: what it draws of an action beside its name, and what it says while a search is out.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import Palette from '../../src/hubv2/Palette';
import type {PaletteEntry} from '../../src/hubv2/paletteitems';
import {search} from '../../src/hubv2/repository';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn()}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({search: jest.fn()}));

const labels: Record<string, string> = {'hubv2_palette_goto': 'Go to', 'hubv2_palette_commands': 'Structure and view',
    'hubv2_palette_keys_move': 'move', 'hubv2_palette_keys_run': 'run', 'hubv2_palette_keys_close': 'close',
    'hubv2_search_waiting': 'SEARCHING', 'hubv2_search_failed': 'FAILED', 'hubv2_insights_retry': 'AGAIN',
    'hubv2_palette_none': 'NO MATCH', 'hubv2_searchresults': '{$a} results', 'hubv2_searchresults_one': '1 result'};
const commands: PaletteEntry[] = [
    {id: 'backfindings', label: 'Back to the findings', icon: 'fa-arrow-left', turns: true},
    {id: 'edit', label: 'Edit', icon: 'fa-pen', shortcut: {key: 'Enter', alt: true}},
];

beforeEach(() => {
    render(<Palette labels={labels} mac={false} frameworkid={1} actionstitle="On it" actions={[]} commands={commands}
        onRun={jest.fn()} onClose={jest.fn()} onLostFocus={jest.fn()} />);
});

describe('an entry of the commands', () => {
    it('has an icon that turns with the page when its action says so', () => {
        expect(screen.getAllByRole('option').map((entry) => entry.querySelector('.local-dimensions-hubv2-chevron') !== null))
            .toEqual([true, false]);
    });

    it('has its caps read left to right, as those at the foot are', () => {
        const caps = [...document.querySelectorAll('kbd')].map((cap) => [cap.textContent, cap.parentElement?.getAttribute('dir')]);
        expect(caps).toEqual([['Alt', 'ltr'], ['Enter', 'ltr'], ['↑', 'ltr'], ['↓', 'ltr'], ['Enter', 'ltr'], ['Esc', 'ltr']]);
    });
});

describe('a text no command has', () => {
    const asked = search as unknown as jest.Mock;
    const none = (): string => document.querySelector('.local-dimensions-hubv2-palette-none')?.textContent ?? '';
    const live = (): string => document.querySelector('[aria-live]')?.textContent ?? '';
    const type = (text: string): void => {
        fireEvent.change(screen.getByRole('combobox'), {target: {value: text}});
    };
    const settle = (): Promise<void> => act(async() => {
        jest.advanceTimersByTime(400);
        await Promise.resolve();
    });

    beforeEach(() => {
        jest.useFakeTimers();
        asked.mockReset();
    });
    afterEach(() => jest.useRealTimers());

    it('is not said to have no match before the competencies were searched, and is once they were', async() => {
        let come: (value: unknown) => void = () => undefined;
        asked.mockReturnValue(new Promise((resolve) => {
            come = resolve;
        }));
        type('zzz');
        expect(none()).toBe('SEARCHING');
        await settle();
        // It is seen and not told: the letters are still being typed.
        expect([none(), live()]).toEqual(['SEARCHING', '']);
        await act(async() => come({items: [], total: 0}));
        expect([none(), live()]).toEqual(['NO MATCH', '0 results']);
        // One letter asks nobody: what there is of the commands is all.
        type('z');
        expect(none()).toBe('NO MATCH');
    });

    it('drops the answer to a text that was changed, at once', async() => {
        let come: (value: unknown) => void = () => undefined;
        asked.mockReturnValueOnce(new Promise((resolve) => {
            come = resolve;
        }));
        type('zzz');
        await settle();
        type('zzzz');
        await act(async() => come({items: [{id: 5, shortname: 'zzz', idnumber: '', path: ''}], total: 1}));
        expect(screen.queryByRole('option')).toBeNull();
        expect(none()).toBe('SEARCHING');
    });

    it('says that the search was not made, beside the commands that match too, and makes it again', async() => {
        asked.mockRejectedValueOnce(new Error('Failed to fetch'));
        type('ed');
        await settle();
        expect(screen.getAllByRole('option')).toHaveLength(1);
        expect(live()).toBe('FAILED');
        asked.mockResolvedValueOnce({items: [{id: 5, shortname: 'Educate', idnumber: '', path: ''}], total: 1});
        fireEvent.click(screen.getByRole('button', {name: 'AGAIN'}));
        expect(screen.getByRole('combobox')).toHaveFocus();
        await settle();
        expect(screen.getAllByRole('option')).toHaveLength(2);
        expect(screen.queryByText(/FAILED/)).toBeNull();
    });
});
