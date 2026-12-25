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
 * Tests for when the usage of a selection is asked for: the activities only once the selection has rested, and nothing while
 * the panel is hidden or filled by the checker.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {readUsage} from '../../src/hubv2/repository';
import type {UsageAccess, UsageRequest} from '../../src/hubv2/types';
import {REST_MS, useUsage} from '../../src/hubv2/useusage';
import type {UsageReader} from '../../src/hubv2/useusage';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({readUsage: jest.fn()}));

const asked = readUsage as unknown as jest.Mock;
let reader: UsageReader;

/**
 * A component that has the usage.
 *
 * @param {object} props The viewer's words, and whether the panel shows the selection.
 * @returns {null} Nothing.
 */
const Holder = ({access, shown = true}: {access: UsageAccess, shown?: boolean}): ReactNode => {
    reader = useUsage(access, shown);
    return null;
};

/**
 * The kinds and the competency of each request so far.
 *
 * @returns {Array} One entry a request, as `courses+templates of 1`.
 */
const requests = (): string[] => asked.mock.calls.map(([kinds]: [UsageRequest[]]) =>
    `${kinds.map((request) => request.kind).join('+')} of ${kinds[0].competencyid}`);

/**
 * Let time pass, and the answers arrive.
 *
 * @param {number} time How long.
 * @returns {Promise<void>}
 */
const wait = (time: number): Promise<void> => act(async() => {
    jest.advanceTimersByTime(time);
    await Promise.resolve();
    await Promise.resolve();
});

const ALL: UsageAccess = {courses: 'all', activities: 'all', templates: 'all'};

beforeEach(() => {
    jest.useFakeTimers();
    asked.mockReset();
    asked.mockImplementation((kinds: UsageRequest[]) => Promise.resolve(kinds.map(() => null)));
});

afterEach(() => {
    jest.useRealTimers();
});

describe('a selection', () => {
    it('asks for its activities once it has rested, and five in a row for the last one\'s', async() => {
        render(<Holder access={ALL} />);
        /**
         * Select a competency for less than a rest.
         *
         * @param {number} id The competency.
         * @returns {Promise<void>}
         */
        const pass = (id: number): Promise<void> => {
            act(() => reader.read(id));
            return wait(REST_MS - 50);
        };
        for (const id of [1, 2, 3, 4, 5]) {
            await pass(id);
        }
        expect(requests()).toEqual([1, 2, 3, 4, 5].map((id) => `courses+templates of ${id}`));
        await wait(REST_MS);
        expect(requests().slice(5)).toEqual(['activities of 5']);
    });

    it('asks for nothing the viewer is told nothing of', async() => {
        const {unmount} = render(<Holder access={{courses: 'none', activities: 'none', templates: 'none'}} />);
        act(() => reader.read(1));
        await wait(REST_MS);
        expect(requests()).toEqual([]);
        unmount();
        render(<Holder access={{courses: 'none', activities: 'none', templates: 'some'}} />);
        act(() => reader.read(1));
        await wait(REST_MS);
        expect(requests()).toEqual(['templates of 1']);
    });

    it('asks again for what failed alone, and for nothing once it is gone', async() => {
        asked.mockImplementation((kinds: UsageRequest[]) => Promise.resolve(kinds.map(({kind}) => (kind === 'courses' ? null : {
            courses: [], activities: [], templates: [], summary: {[kind]: {access: 'all', total: 0, matching: 0}},
        }))));
        render(<Holder access={ALL} />);
        act(() => reader.read(1));
        await wait(REST_MS);
        asked.mockClear();
        act(() => reader.retry());
        await wait(REST_MS);
        expect(requests()).toEqual(['courses of 1']);
        asked.mockClear();
        act(() => reader.read(2));
        act(() => reader.clear());
        await wait(REST_MS);
        expect(requests()).toEqual(['courses+templates of 2']);
    });
});

describe('a hidden panel', () => {
    const NOT_YET = [] as string[];

    it('asks for nothing, and once for the present selection when it is shown', async() => {
        const {rerender} = render(<Holder access={ALL} shown={false} />);
        act(() => reader.read(1));
        act(() => reader.read(2));
        await wait(REST_MS * 2);
        expect(requests()).toEqual(NOT_YET);
        expect(reader.state).toMatchObject({competencyid: 2, cells: {courses: {status: 'loading', list: null}}});
        rerender(<Holder access={ALL} />);
        await wait(REST_MS);
        expect(requests()).toEqual(['courses+templates of 2', 'activities of 2']);
        // Hidden and shown again: what was read is there.
        rerender(<Holder access={ALL} shown={false} />);
        rerender(<Holder access={ALL} />);
        await wait(REST_MS);
        expect(requests()).toHaveLength(2);
    });

    it('takes back the activities still resting as it is hidden, and asks for them alone when it is shown', async() => {
        const {rerender} = render(<Holder access={ALL} />);
        act(() => reader.read(1));
        await wait(REST_MS - 50);
        rerender(<Holder access={ALL} shown={false} />);
        await wait(REST_MS);
        expect(requests()).toEqual(['courses+templates of 1']);
        rerender(<Holder access={ALL} />);
        await wait(REST_MS);
        expect(requests()).toEqual(['courses+templates of 1', 'activities of 1']);
    });

    it('asks for nothing for a selection that hides it', async() => {
        // As one that closes the checker does, which alone had the panel drawn.
        const {rerender} = render(<Holder access={ALL} />);
        act(() => {
            reader.read(1);
            rerender(<Holder access={ALL} shown={false} />);
        });
        await wait(REST_MS);
        expect(requests()).toEqual(NOT_YET);
    });

    it('asks for nothing when it is shown and nothing is selected any more', async() => {
        const {rerender} = render(<Holder access={ALL} shown={false} />);
        act(() => reader.read(1));
        act(() => reader.clear());
        rerender(<Holder access={ALL} />);
        await wait(REST_MS);
        expect(requests()).toEqual(NOT_YET);
    });
});
