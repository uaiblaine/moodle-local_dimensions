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
 * Tests for going somewhere else: what is noted before the tab is drawn again, and what is put back when it is not.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, renderHook} from '@testing-library/react';
import {createRef} from 'react';
import {takeFocus} from '../../src/hubv2/barfocus';
import type {BarButtons} from '../../src/hubv2/barfocus';
import {take} from '../../src/hubv2/carry';
import type {Carry} from '../../src/hubv2/carry';
import type {Labels} from '../../src/hubv2/strings';
import {usePlaces} from '../../src/hubv2/useplace';
import type {Places} from '../../src/hubv2/useplace';
import {tellOnceFree} from '../../src/hubv2/untold';

const showFramework = jest.fn();
const showContext = jest.fn();
const add = jest.fn();
const notified = jest.fn();
// What waits until nothing is open; run at once while nothing is.
let waiting: (() => void)[] | null = null;
const whenNothingIsOpen = (draw: () => void): unknown => (waiting ? waiting.push(draw) : draw());
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: async(told: unknown) => notified(told),
    load: (name: string) => Promise.resolve({
        'local_dimensions/central/structure': {showFramework, whenNothingIsOpen},
        'local_dimensions/central/context': {showContext},
        'local_dimensions/central/toast': {add},
    }[name]),
}));

const labels = {'hubv2_context_refused': 'Not the structures of {$a}'} as unknown as Labels;
const ARTS = {id: 4, name: 'Faculty / A&B', ownname: 'A&B', frameworkcount: 0, templatecount: 3, hidden: false};
const CARRY = {frameworkid: 7, expanded: [], loaded: {}, selected: null, pane: null} as Carry;
let buttons: BarButtons;
let places: Places;

/**
 * Let every answer arrive.
 *
 * @returns {Promise<void>}
 */
const settle = (): Promise<void> => act(async() => {
    for (let round = 0; round < 8; round++) {
        await Promise.resolve();
    }
});

beforeEach(() => {
    [showFramework, showContext, add, notified].forEach((mock) => mock.mockReset());
    waiting = null;
    takeFocus();
    take(0);
    buttons = {structure: createRef(), menu: createRef(), context: createRef(), commands: createRef()};
    render(<div data-tab-content="structure" id="tab"><div id="workspace">
        <button type="button" ref={buttons.structure} /><button type="button" ref={buttons.context} />
        <input id="field" />
    </div></div>);
    places = renderHook(() => usePlaces({current: document.getElementById('workspace')}, buttons, labels)).result.current;
});

describe('another structure', () => {
    it('is shown in the tab, with its button noted right before and not sooner', async() => {
        waiting = [];
        places.show(9, {from: 'structure'});
        await settle();
        expect(showFramework).not.toHaveBeenCalled();
        expect(takeFocus()).toBeNull();
        showFramework.mockResolvedValue(undefined);
        waiting.forEach((task) => task());
        await settle();
        expect(showFramework).toHaveBeenCalledWith(document.getElementById('tab'), 9);
        expect(takeFocus()).toBe('structure');
    });

    it('notes the button that has the focus as the tab is drawn, and what is kept', async() => {
        showFramework.mockResolvedValue(undefined);
        act(() => buttons.context.current?.focus());
        places.show(7, {keep: () => CARRY});
        await settle();
        expect(takeFocus()).toBe('context');
        expect(take(7)).toBe(CARRY);
        act(() => document.getElementById('field')?.focus());
        places.show(7);
        await settle();
        expect(takeFocus()).toBeNull();
    });

    it('that cannot be drawn leaves nothing for a later one, says why, and gives the button the focus', async() => {
        const lost = new Error('Failed to fetch');
        showFramework.mockRejectedValue(lost);
        places.show(7, {from: 'structure', keep: () => CARRY});
        await settle();
        expect(notified).toHaveBeenCalledWith(lost);
        expect([takeFocus(), take(7)]).toEqual([null, null]);
        expect(buttons.structure.current).toHaveFocus();
        // Somebody who went on to something else is left there.
        act(() => document.getElementById('field')?.focus());
        places.show(7, {from: 'structure'});
        await settle();
        expect(document.getElementById('field')).toHaveFocus();
    });
});

describe('what came late', () => {
    it('is told once the tab was drawn again or could not be, not over what goes with it', async() => {
        const told = jest.fn();
        waiting = [];
        places.show(7, {led: true});
        tellOnceFree(() => told('drawn'));
        await settle();
        expect(told).not.toHaveBeenCalled();
        let drawn: () => void = () => undefined;
        showFramework.mockReturnValueOnce(new Promise<void>((resolve) => {
            drawn = resolve;
        }));
        waiting.forEach((task) => task());
        await settle();
        expect(told).not.toHaveBeenCalled();
        drawn();
        await settle();
        expect(told.mock.calls).toEqual([['drawn']]);

        waiting = null;
        showFramework.mockRejectedValueOnce(new Error('Failed to fetch'));
        places.show(7, {led: true});
        tellOnceFree(() => told('not drawn'));
        expect(told).toHaveBeenCalledTimes(1);
        await settle();
        expect(told.mock.calls[1]).toEqual(['not drawn']);
    });
});

describe('the way elsewhere', () => {
    it('is on from the press until the place is drawn or cannot be', async() => {
        waiting = [];
        expect(places.leaving()).toBe(false);
        places.show(9);
        expect(places.leaving()).toBe(true);
        await settle();
        // Held back by something open, it is on its way all the same.
        expect([places.leaving(), showFramework.mock.calls]).toEqual([true, []]);
        showFramework.mockRejectedValueOnce(new Error('Failed to fetch'));
        waiting.forEach((task) => task());
        await settle();
        expect(places.leaving()).toBe(false);

        showContext.mockReturnValue(new Promise(() => undefined));
        waiting = null;
        places.goTo({type: 'system'});
        await settle();
        expect(places.leaving()).toBe(true);
    });

    it('is the last one\'s: an older one that fails ends nothing', async() => {
        let fail: (error: Error) => void = () => undefined;
        showFramework.mockReturnValueOnce(new Promise((resolve, reject) => {
            fail = reject;
        })).mockReturnValueOnce(new Promise(() => undefined));
        places.show(9);
        await settle();
        places.show(8);
        await settle();
        fail(new Error('Failed to fetch'));
        await settle();
        expect(places.leaving()).toBe(true);
    });

    it('is not on for where an answer leads', async() => {
        showFramework.mockReturnValue(new Promise(() => undefined));
        places.show(0, {led: true});
        await settle();
        expect([showFramework.mock.calls.length, places.leaving()]).toEqual([1, false]);
        // Control: the person's own choice is.
        places.show(9);
        expect(places.leaving()).toBe(true);
    });

    it('is over with the workspace gone', () => {
        document.getElementById('workspace')?.remove();
        expect(places.leaving()).toBe(true);
    });
});

describe('another context', () => {
    it('is asked of the page\'s line, the site without a category', async() => {
        showContext.mockResolvedValue(undefined);
        places.goTo({type: 'coursecat', category: ARTS});
        await settle();
        places.goTo({type: 'system'});
        await settle();
        expect(showContext.mock.calls).toEqual([['coursecat', ARTS], ['system', null]]);
        expect(takeFocus()).toBe('context');
    });

    it('whose structures the person may not read is refused in words that say so', async() => {
        showContext.mockRejectedValue({errorcode: 'nopermissiontoaccesspage', message: 'no'});
        places.goTo({type: 'coursecat', category: ARTS});
        await settle();
        // Core draws the message as markup.
        expect(add).toHaveBeenCalledWith('Not the structures of A&amp;B', {type: 'warning'});
        expect(notified).not.toHaveBeenCalled();
        expect(takeFocus()).toBeNull();
        expect(buttons.context.current).toHaveFocus();
        // Control: a request that was lost is no refusal.
        add.mockClear();
        showContext.mockRejectedValue(new Error('Failed to fetch'));
        places.goTo({type: 'coursecat', category: ARTS});
        await settle();
        expect(add).not.toHaveBeenCalled();
        expect(notified).toHaveBeenCalledTimes(1);
    });
});
