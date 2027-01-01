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
 * Tests for the bar's step: the first that fits, found again only when something it depends on changed.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {SEARCH_STEP, STEPS, firstFit} from '../../src/hubv2/barfit';
import {useBarFit} from '../../src/hubv2/usebarfit';

describe('the step of the bar', () => {
    it('is the first at which it fits, and the last when it fits at none', () => {
        expect(firstFit(() => true)).toBe(0);
        expect(firstFit((step) => step >= 2)).toBe(2);
        expect(firstFit(() => false)).toBe(STEPS.length - 1);
        // What goes last is the search's field.
        expect(SEARCH_STEP).toBe(STEPS.length - 1);
    });

    it('asks no further than the first', () => {
        const fits = jest.fn((step: number) => step === 1);
        firstFit(fits);
        expect(fits.mock.calls).toEqual([[0], [1]]);
    });
});

describe('the bar that is fitted', () => {
    // What each step needs, for one word, and the room there is.
    const NEEDS = [900, 800, 700, 600, 500];
    let room = 1000;
    let extra = 0;
    let measured = 0;
    let resize: () => void = () => undefined;
    const onStep = jest.fn();

    /**
     * A bar of words.
     *
     * @param {object} props The props.
     * @returns {object} The bar.
     */
    const Fitted = ({words = 'word', stacked = false, weight = 'both'}: {words?: string, stacked?: boolean, weight?: string}):
        ReactNode => {
        const bar = useRef<HTMLDivElement>(null);
        useBarFit(bar, {stacked, weight, onStep});
        return <div ref={bar} data-testid="bar">{words}</div>;
    };

    beforeEach(() => {
        room = 1000;
        extra = 0;
        measured = 0;
        onStep.mockClear();
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => room);
        jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => {
            measured++;
            return Math.max(room, NEEDS[Number(document.querySelector<HTMLElement>('[data-testid="bar"]')?.dataset.step)] + extra);
        });
        window.ResizeObserver = class {
            constructor(callback: () => void) {
                resize = callback;
            }
            observe = (): void => undefined;
            unobserve = (): void => undefined;
            disconnect = (): void => undefined;
        } as unknown as typeof ResizeObserver;
    });

    afterEach(() => jest.restoreAllMocks());

    it('stands at the step its room allows, as the room and the words change', () => {
        const {getByTestId, rerender} = render(<Fitted />);
        const step = (): string | undefined => getByTestId('bar').dataset.step;
        expect(step()).toBe('0');
        room = 750;
        act(() => resize());
        expect(step()).toBe('2');
        extra = 60;
        rerender(<Fitted words="a longer word" />);
        expect(step()).toBe('3');
        room = 1000;
        act(() => resize());
        expect(step()).toBe('0');
        expect(onStep.mock.calls.map(([told]) => told)).toEqual([0, 2, 3, 0]);
    });

    it('is not measured again for a drawing that changes nothing', () => {
        const {rerender} = render(<Fitted />);
        const before = measured;
        const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get');
        width.mockClear();
        rerender(<Fitted />);
        // Not even how wide it is, which the browser works out the whole page for.
        expect(width).not.toHaveBeenCalled();
        act(() => resize());
        expect([measured, width.mock.calls.length > 0]).toEqual([before, true]);
        // The view pressed is heavier, with the same words.
        rerender(<Fitted weight="map" />);
        expect(measured).toBeGreaterThan(before);
    });

    it('gives everything way where the panes are stacked, whatever the room', () => {
        const {getByTestId, rerender} = render(<Fitted stacked />);
        expect(getByTestId('bar').dataset.step).toBe(String(SEARCH_STEP));
        rerender(<Fitted />);
        expect(getByTestId('bar').dataset.step).toBe('0');
    });
});
