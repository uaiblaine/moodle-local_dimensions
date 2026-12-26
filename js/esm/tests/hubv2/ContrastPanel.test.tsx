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
 * Tests for the contrast panel over several: the lowest ratio and whose it is, how many pass, each in its own colours, and what is
 * suggested. Over one pair it is drawn in ColourFields.test.tsx.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen, within} from '@testing-library/react';
import type {ColourPair, ColourPart} from '../../src/hubv2/contrast';
import ContrastPanel from '../../src/hubv2/ContrastPanel';
import type {ContrastLabels, SeveralLabels} from '../../src/hubv2/ContrastPanel';

const labels = new Proxy({decsep: '.', min: 'min {$a}', suggest: 'ONE TO {$a}'} as Record<string, string>, {
    get: (known, key: string) => known[key] ?? key,
}) as unknown as ContrastLabels;
const several: SeveralLabels = {
    lowest: 'LOWEST OF {$a->count}: {$a->name}', passing: '{$a->passing} OF {$a->count}', suggestall: 'ALL TO {$a}',
    noneserves: 'NONE SERVES', setone: 'SET ONE', nonemeasured: 'NONE MEASURED',
};

const GREEN: ColourPair = {background: '#4fae86', text: '#ffffff'};
const OCHRE: ColourPair = {background: '#c98a2b', text: '#ffffff'};
const DARK: ColourPair = {background: '#101418', text: '#ffffff'};

/**
 * Draw it over several.
 *
 * @param {Array} pairs What is measured, each with its name.
 * @param {Array} parts The colours being set.
 * @returns {Function} What is told of a suggestion applied.
 */
const draw = (pairs: [string, ColourPair][], parts: ColourPart[]): jest.Mock => {
    const onApply = jest.fn();
    render(<ContrastPanel labels={labels} pairs={pairs.map(([, pair]) => pair)} onApply={onApply}
        several={{labels: several, names: pairs.map(([name]) => name), parts, unmeasured: <p>LACKING</p>}} />);
    return onApply;
};

describe('the panel over several', () => {
    it('shows the lowest ratio with whose it is, how many pass each level, and each of them in its own colours', () => {
        draw([['Dark', DARK], ['Green', GREEN], ['Ochre', OCHRE]], ['text']);
        const result = document.querySelector('.local-dimensions-contrast-result');
        expect(result?.textContent).toContain('2.71:1');
        expect(result?.textContent).toContain('LOWEST OF 3: Green');
        expect(screen.getAllByText('1 OF 3')).toHaveLength(2);
        const rows = within(screen.getByRole('list', {name: 'ratio'})).getAllByRole('listitem');
        // In the order given: the caller settles it.
        expect(rows.map((row) => row.textContent)).toEqual(['Dark18.49:1', 'Green2.71:1', 'Ochre2.93:1']);
        expect(rows.map((row) => row.querySelector('.fa-triangle-exclamation') !== null)).toEqual([false, true, true]);
        expect(within(rows[1]).getByText('Green').parentElement).toHaveStyle({backgroundColor: '#4fae86', color: '#ffffff'});
        expect(screen.getByText('LACKING')).toBeTruthy();
    });

    it('suggests only a colour that is being set, one that serves them all', () => {
        // Both have the same two colours, so another ground would serve them as well: it is each one's own, and stays.
        const onApply = draw([['Green', GREEN], ['Another', GREEN]], ['text']);
        expect(screen.getByText('ALL TO 4.50:1')).toBeTruthy();
        const buttons = screen.getAllByRole('button');
        expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(['applytext']);
        fireEvent.click(buttons[0]);
        expect(onApply).toHaveBeenCalledWith('text', expect.stringMatching(/^#[0-9a-f]{6}$/));
    });

    it('says so when no shade serves them all, and asks for a colour while none is being set', () => {
        draw([['Dark', {background: '#101418', text: '#777777'}], ['Light', {background: '#ffffff', text: '#777777'}],
            ['Grey', {background: '#808080', text: '#777777'}]], ['text']);
        expect([screen.queryByText('NONE SERVES') !== null, screen.queryByRole('button')]).toEqual([true, null]);
    });

    it('asks for a colour to be set while none is', () => {
        draw([['Green', GREEN]], []);
        expect([screen.queryByText('SET ONE') !== null, screen.queryByRole('button')]).toEqual([true, null]);
        // Of one that can be measured the name alone says whose it is.
        expect(document.querySelector('.local-dimensions-contrast-measure')?.textContent).toBe('Green');
    });

    it('says that none can be measured, and that is no failure', () => {
        draw([], ['text']);
        expect([screen.queryByText('NONE MEASURED') !== null, screen.queryByText('NONE SERVES'), screen.queryByText('aa')])
            .toEqual([true, null, null]);
    });
});
