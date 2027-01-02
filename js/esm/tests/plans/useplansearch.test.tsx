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
 * Tests of the search of the plans tab: when the service is asked, and for whom its answer is.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {DEBOUNCE_MS, usePlanSearch} from '../../src/plans/useplansearch';
import type {PlanSearch} from '../../src/plans/useplansearch';
import type {Asked} from '../../src/plans/types';
import {amd, asked, give, hold, lose, refuse, resetServer, site, template} from './server';
import {WHOLE, placed} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

type Props = {text: string, where?: Asked};
let result: {current: PlanSearch};
let rerender: (props: Props) => void;

const wait = (time: number = DEBOUNCE_MS): Promise<void> => act(() => jest.advanceTimersByTimeAsync(time));
const type = (text: string, where?: Asked): void => rerender({text, where});
const found = (): string[] | undefined => result.current.found?.templates.map(({shortname}) => shortname);
const comes = (index: number = 0): Promise<void> => act(async() => {
    give('search', index);
    await jest.advanceTimersByTimeAsync(0);
});

beforeEach(() => {
    jest.useFakeTimers();
    resetServer();
    site.templates = [template(1, {shortname: 'Nursing', competencies: [501]}), template(2, {shortname: 'Night shift'}),
        template(3, {shortname: 'Nurse', contextid: 20})];
    ({result, rerender} = renderHook(({text, where = WHOLE}: Props) => usePlanSearch(where, text),
        {initialProps: {text: ''} as Props}));
});

afterEach(() => {
    jest.useRealTimers();
});

it('asks once somebody stopped typing, from two characters on', async() => {
    type('n');
    await wait();
    expect(result.current.status).toBe('idle');
    type('nu');
    await wait(DEBOUNCE_MS - 1);
    type('nur');
    expect(result.current.status).toBe('waiting');
    await wait();
    expect(asked('search')).toEqual([{contextid: 0, children: false, query: 'nur', showhidden: false}]);
    expect(found()).toEqual(['Nurse', 'Nursing']);
});

it('believes the answer to the last text alone, and keeps what it found until that comes', async() => {
    type('ni');
    await wait();
    hold('search');
    type('nu');
    await wait();
    type('nurse');
    await wait();
    expect(found()).toEqual(['Night shift']);
    await comes(1);
    await comes(0);
    expect(found()).toEqual(['Nurse']);
    expect(result.current.status).toBe('found');
});

it('asks again in another place', async() => {
    type('nu');
    await wait();
    type('nu', {...WHOLE, scope: placed(20), withhidden: true});
    await wait();
    expect(asked('search').at(-1)).toMatchObject({contextid: 20, showhidden: true});
    expect(found()).toEqual(['Nurse']);
});

it('that is lost is not none, and is made again when asked', async() => {
    hold('search');
    type('nu');
    await wait();
    await act(async() => lose('search'));
    await wait(0);
    expect(result.current).toMatchObject({status: 'failed', found: null});
    expect(amd.notifyError).not.toHaveBeenCalled();
    hold();
    act(() => result.current.again());
    await wait();
    expect(result.current.status).toBe('found');
});

it('that is refused says what the server says', async() => {
    refuse('search', 'nopermissions');
    type('nu');
    await wait();
    expect(result.current.status).toBe('failed');
    expect(amd.notifyError).toHaveBeenCalledTimes(1);
});

describe('Enter', () => {
    const run = jest.fn();

    it('waits for the answer to what was typed, and takes one that is there at once', async() => {
        type('nu');
        act(() => result.current.enter(run));
        expect(run).not.toHaveBeenCalled();
        await wait();
        expect(run).toHaveBeenCalledWith(expect.objectContaining({query: 'nu'}));
        act(() => result.current.enter(run));
        expect(run).toHaveBeenCalledTimes(2);
    });

    it('is for that text alone, and is given up by who leaves', async() => {
        type('nu');
        act(() => result.current.enter(run));
        type('nur');
        await wait();
        expect(run).not.toHaveBeenCalled();
        type('ni');
        act(() => {
            result.current.enter(run);
            result.current.leave();
        });
        await wait();
        expect(result.current.status).toBe('found');
        expect(run).not.toHaveBeenCalled();
    });

    it('does nothing once its search failed', async() => {
        hold('search');
        type('nu');
        await wait();
        act(() => result.current.enter(run));
        await act(async() => lose('search'));
        await wait(0);
        hold();
        act(() => result.current.again());
        await wait();
        expect(run).not.toHaveBeenCalled();
    });
});
