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
 * Tests of the one message of the plans tab, and of what is over with it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useNotice} from '../../src/plans/usenotice';
import type {Notices, Telling} from '../../src/plans/usenotice';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const said: string[] = [];
const say = (message: string): void => {
    said.push(message);
};
let result: {current: Notices};
const tell = (telling: Telling): void => act(() => result.current.tell(telling));
const does = (way: 'press' | 'close' | 'told' | 'end' | 'undo'): void => act(() => {
    result.current[way]();
});

beforeEach(() => {
    said.length = 0;
    ({result} = renderHook(() => useNotice(say)));
});

it('tells each message once, with what is for a screen reader alone', () => {
    tell({text: 'Hidden.', more: 'Press Z.', undo: jest.fn()});
    expect(said).toEqual(['Hidden. Press Z.']);
    expect(result.current.toast).toMatchObject({text: 'Hidden.', undo: true, failed: false, flight: null});
});

it('undoes once, after the focus went where the message sends it', () => {
    const calls: string[] = [];
    tell({text: 'Hidden.', undo: () => calls.push('undo'), back: () => calls.push('back')});
    does('press');
    does('press');
    does('undo');
    expect(calls).toEqual(['back', 'undo']);
    expect(result.current.toast).toBeNull();
});

it('goes by its button where it has a way, which the key that undoes never takes', () => {
    const go = jest.fn();
    tell({text: 'Made.', way: {word: 'Show it', go}});
    does('undo');
    expect(go).not.toHaveBeenCalled();
    expect(result.current.toast).toMatchObject({undo: true, notice: {way: 'Show it', undo: null}});
    does('press');
    expect(go).toHaveBeenCalledTimes(1);
});

it.each(['end', 'told', 'close'] as const)('offers nothing to undo after %s', (way) => {
    const undo = jest.fn();
    tell({text: 'Hidden.', undo});
    does(way);
    does('undo');
    does('press');
    expect(undo).not.toHaveBeenCalled();
    expect(result.current.toast?.text).toBe(way === 'end' ? 'Hidden.' : undefined);
});

it('offers nothing of an older message', () => {
    const undo = jest.fn();
    tell({text: 'Hidden.', undo});
    tell({text: 'Other.'});
    does('undo');
    expect(undo).not.toHaveBeenCalled();
});

it('knows the last write', () => {
    const first = result.current.end();
    expect(result.current.isLast(first)).toBe(true);
    result.current.end();
    expect(result.current.isLast(first)).toBe(false);
});

it('leaves what went wrong over what is told after it, until it is closed', () => {
    tell({text: 'Not known.', failed: true});
    tell({text: 'Hidden.', undo: jest.fn()});
    expect(result.current.toast).toMatchObject({text: 'Hidden.', standing: [{text: 'Not known.'}]});
    does('told');
    expect(result.current.toast).toMatchObject({text: 'Not known.', failed: true, undo: false, standing: []});
    tell({text: 'Not known.', failed: true});
    tell({text: 'Shown.'});
    expect(result.current.toast?.standing).toHaveLength(1);
    does('close');
    expect(result.current.toast).toBeNull();
});

it('takes a message away once who told it knows more, from wherever it stands', () => {
    let first = 0;
    act(() => {
        first = result.current.tell({text: 'Not known.', failed: true});
    });
    tell({text: 'Hidden.', undo: jest.fn()});
    act(() => result.current.forget(first));
    expect(result.current.toast).toMatchObject({text: 'Hidden.', standing: []});
    act(() => {
        first = result.current.tell({text: 'Not known.', failed: true});
    });
    act(() => result.current.forget(first - 1));
    expect(result.current.toast?.text).toBe('Not known.');
    act(() => result.current.forget(first));
    expect(result.current.toast).toBeNull();
});

it('says what is long on its way for as long as it is, over what went wrong before', () => {
    tell({text: 'Not known.', failed: true});
    act(() => result.current.wait('Saving…'));
    expect(result.current.toast).toMatchObject({text: 'Saving…', going: true, undo: false, standing: [{text: 'Not known.'}]});
    does('waited');
    expect(result.current.toast).toMatchObject({text: 'Not known.', failed: true, standing: []});
    does('close');
    act(() => result.current.wait('Saving…'));
    tell({text: 'Hidden.', undo: jest.fn()});
    does('waited');
    expect(result.current.toast).toMatchObject({text: 'Hidden.', undo: true, standing: []});
});
