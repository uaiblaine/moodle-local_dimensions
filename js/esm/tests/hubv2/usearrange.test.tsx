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
 * Tests for how the map is arranged and what is kept of it: what was carried over wins, then what was chosen on the page, then
 * what it came with; and the one write that follows a choice.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import type {MapView} from '../../src/hubv2/mapview';
import {forgetArrangement, useArrange} from '../../src/hubv2/usearrange';
import type {ArrangeFacts} from '../../src/hubv2/usearrange';

const saved: unknown[] = [];
const notified = jest.fn();
let loads: () => Promise<unknown>;
jest.mock('../../src/hubv2/amd', () => ({load: () => loads(), notifyError: (error: unknown) => notified(error)}));

const HERE: ArrangeFacts = {some: true, drawn: true};
const mount = (given: unknown, carried: {view?: MapView} | null = null, facts: ArrangeFacts = HERE) =>
    renderHook((now: ArrangeFacts) => useArrange(given, carried, now), {initialProps: facts});
const how = ({result: {current}}: ReturnType<typeof mount>): [string, boolean, boolean] =>
    [current.view.arrangement, current.board, current.onboard()];

beforeEach(() => {
    saved.length = 0;
    notified.mockClear();
    forgetArrangement();
    loads = () => Promise.resolve({saveDisplay: (partial: unknown) => saved.push(partial)});
});

it('begins as the page came, and in Columns for whatever is no arrangement', () => {
    expect(how(mount('board'))).toEqual(['board', true, true]);
    ['columns', '', undefined, 'network', 'Board'].forEach((word) => expect(how(mount(word))).toEqual(['columns', false, false]));
    expect(saved).toEqual([]);
});

it('is what the workspace before this one showed, whatever is saved', () => {
    expect(mount('board', {view: {arrangement: 'columns', only: 4}}).result.current.view).toEqual({arrangement: 'columns',
        only: 4});
    // One that says nothing of it leaves the page's.
    expect(how(mount('board', {}))[0]).toBe('board');
});

it('changes at a choice, which is written once and by nothing else, and holds for the next workspace of the page', async() => {
    const first = mount('columns');
    await act(async() => first.result.current.arrange('board'));
    expect([how(first), saved]).toEqual([['board', true, true], [{structure: {arrangement: 'board'}}]]);
    first.unmount();
    // The page's own word is older than that choice.
    const next = mount('columns');
    expect([how(next)[0], saved.length]).toEqual(['board', 1]);
    await act(async() => next.result.current.show({arrangement: 'columns', only: 3}));
    expect([next.result.current.view.only, saved.length]).toEqual([3, 1]);
});

it('tells what went wrong with the write, and stays as it was chosen', async() => {
    loads = () => Promise.reject(new Error('no script'));
    const all = mount('columns');
    await act(async() => all.result.current.arrange('board'));
    expect([how(all)[0], notified.mock.calls.length]).toEqual(['board', 1]);
});

it('is Columns while there is no competency, and no board while no map is drawn, with the choice kept', () => {
    const all = mount('board', null, {some: false, drawn: true});
    expect([how(all), all.result.current.chosen.arrangement]).toEqual([['columns', false, false], 'board']);
    expect(all.result.current.drawn).toBe('columns');
    all.rerender({some: true, drawn: false});
    expect([how(all), all.result.current.drawn]).toEqual([['board', false, false], null]);
    all.rerender(HERE);
    expect(all.result.current.drawn).toBe('board');
    expect(how(all)).toEqual(['board', true, true]);
});

it('is the network for the visit alone: nothing writes it, and what was chosen before it is what it goes back to', async() => {
    const all = mount('board');
    await act(async() => all.result.current.show({arrangement: 'network', only: 4, centre: 7}));
    const {current} = all.result;
    expect([current.view.arrangement, current.kept, current.drawn, current.drawnNow(), current.onboard(), current.footed])
        .toEqual(['network', 'board', 'network', 'network', false, true]);
    expect(saved).toEqual([]);
    all.unmount();
    // A page that opens again is as it was kept; a tab that is drawn again brings it along, with whom it is drawn round.
    expect(how(mount('board'))[0]).toBe('board');
    const again = mount('board', {view: {arrangement: 'network', only: 4, centre: 7}});
    expect([again.result.current.view, again.result.current.kept]).toEqual([{arrangement: 'network', only: 4, centre: 7}, 'board']);
    await act(async() => again.result.current.arrange('columns'));
    // Whom a network was drawn round says nothing of Columns.
    expect([again.result.current.view, saved])
        .toEqual([{arrangement: 'columns', only: 4}, [{structure: {arrangement: 'columns'}}]]);
});
