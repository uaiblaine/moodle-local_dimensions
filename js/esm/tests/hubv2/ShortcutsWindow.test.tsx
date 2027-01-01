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
 * Tests for the window with the keys: its groups and their rows, how a key is drawn and said, and the focus.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fireEvent, render, screen, within} from '@testing-library/react';
import type {Viewer} from '../../src/hubv2/shortcuts';
import ShortcutsWindow from '../../src/hubv2/ShortcutsWindow';

/** The strings the plugin ships, so that a row whose words are not there is seen. */
const labels: Record<string, string> = {'core:closebuttontitle': 'Close', ...Object.fromEntries(
    [...readFileSync(join(__dirname, '../../../../lang/en/local_dimensions.php'), 'utf8')
        .matchAll(/^\$string\['([^']+)'\] = '(.*)';$/gm)].map(([, key, words]) => [key, words]))};

const onClose = jest.fn();
const MANAGER: Viewer = {canmanage: true, mac: false, rtl: false, pointer: true};

/**
 * Open the window from a button.
 *
 * @param {object} viewer For whom.
 * @returns {object} What takes it away.
 */
const open = (viewer: Partial<Viewer> = {}): {unmount: () => void} => {
    document.body.innerHTML = '<button id="opener"></button>';
    document.getElementById('opener')?.focus();
    return render(<ShortcutsWindow labels={labels} viewer={{...MANAGER, ...viewer}} onClose={onClose} onLostFocus={jest.fn()} />);
};

/**
 * The cell of a row.
 *
 * @param {string} words What the row does.
 * @returns {HTMLElement} Its keys.
 */
const keysOf = (words: string): HTMLElement =>
    within(screen.getByRole('rowheader', {name: words}).closest('tr') as HTMLElement).getByRole('cell');

beforeEach(() => onClose.mockClear());

describe('the window of the keys', () => {
    it('is a dialogue by its title, which has the focus, and gives it back', () => {
        const {unmount} = open();
        const dialog = screen.getByRole('dialog', {name: 'Keyboard shortcuts'});
        expect(screen.getByRole('heading', {name: 'Keyboard shortcuts'})).toHaveFocus();
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        fireEvent.click(within(dialog).getByRole('button', {name: 'Close'}));
        expect(onClose).toHaveBeenCalledTimes(2);
        unmount();
        expect(document.getElementById('opener')).toHaveFocus();
    });

    it('has the groups in their order, each a table by its own name, with words in every row', () => {
        open();
        expect(screen.getAllByRole('table').map((table) => table.getAttribute('aria-labelledby'))
            .map((id) => document.getElementById(id as string)?.textContent))
            .toEqual(['Move around', 'On the item in focus', 'Pick several', 'Find and check', 'Map and panes',
                'Relate and change parent']);
        const words = screen.getAllByRole('rowheader').map((cell) => cell.textContent);
        expect(words).toContain('Rename (outline)');
        expect(words).toContain('Move it in the outline, as “Move to…” in its menu does');
        expect(words.filter((word) => !word || word.includes('{$a}'))).toEqual([]);
        expect(new Set(words).size).toBe(words.length);
    });

    it('has no group with nothing in it, for whoever only reads', () => {
        open({canmanage: false});
        expect(screen.getAllByRole('heading', {level: 3}).map((heading) => heading.textContent))
            .toEqual(['Move around', 'Find and check', 'Map and panes']);
        expect(screen.queryByRole('rowheader', {name: /Rename/})).toBeNull();
        expect(keysOf('Show its details')).toHaveTextContent('Enter');
    });

    it('draws the caps left to right and says them in words, with a word between two ways', () => {
        open();
        const cell = keysOf('Open its menu');
        const caps = [...cell.querySelectorAll('.local-dimensions-hubv2-keys')];
        expect(caps.map((part) => [part.getAttribute('dir'), part.getAttribute('aria-hidden')]))
            .toEqual([['ltr', 'true'], ['ltr', 'true'], ['ltr', 'true']]);
        expect(caps.map((part) => [...part.children].map((cap) => cap.textContent)))
            .toEqual([['Shift', 'F10'], ['☰'], ['Right click']]);
        caps.forEach((part) => part.remove());
        expect(cell.textContent).toBe('Shift+F10orMenuorRight click');
    });

    it('is written for a Mac on one, with where its keys are on a laptop', () => {
        const {unmount} = open();
        expect(screen.queryByText(/hold fn/)).toBeNull();
        unmount();
        open({mac: true});
        expect(screen.getByText(/hold fn/)).toBeInTheDocument();
        const cell = keysOf('New first child (outline)');
        expect([...cell.querySelectorAll('kbd')].map((cap) => cap.textContent)).toEqual(['⇧', '⌘', 'Enter']);
        expect(cell).toHaveTextContent('Shift+Command+Enter');
        expect(keysOf('Pick it, or let it go')).toHaveTextContent('Space');
    });

    it('has a body the keyboard can scroll', () => {
        open();
        const body = screen.getByRole('group', {name: 'Keyboard shortcuts'});
        expect(body).toHaveAttribute('tabindex', '0');
        expect(body.contains(screen.getAllByRole('table')[0])).toBe(true);
        // It is the last stop, from which Tab goes round.
        body.focus();
        fireEvent.keyDown(body, {key: 'Tab'});
        expect(screen.getByRole('button', {name: 'Close'})).toHaveFocus();
    });
});
