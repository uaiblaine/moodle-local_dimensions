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
 * Tests for the smaller parts another workspace shares: a toolbar of its own actions, a list of its own keys, a frame of its own
 * shape, its own strings, and the one door to the server.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {getRequestedStrings} from '@moodle/lms/core/stringUtils';
import type {ItemTools} from '../../src/hubv2/itemtools';
import {PATIENCE, call, callMany} from '../../src/hubv2/repository';
import ShortcutsWindow from '../../src/hubv2/ShortcutsWindow';
import Skeleton from '../../src/hubv2/Skeleton';
import {KEYS, OTHER, loadLabels, loadStrings} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {Toolbar} from '../../src/hubv2/Toolbar';
import {FRAME, WAY} from './frames';

const ask = jest.fn();
jest.mock('../../src/hubv2/amd', () => ({load: () => Promise.resolve({call: ask}), notifyError: jest.fn()}));

const labels = new Proxy({'hubv2_actionsof': 'Actions of {$a}'} as Labels, {
    get: (words, key) => words[key as string] ?? String(key),
});

describe('a toolbar', () => {
    it('has the actions of another workspace, by their own names', () => {
        const press = jest.fn();
        const tools: ItemTools<'people' | 'editplan'> = {
            actions: [{spec: {id: 'editplan', scope: 'node', group: 1, label: 'Edit…', icon: 'fa-pen'}, state: 'enabled'},
                {spec: {id: 'people', scope: 'node', group: 1, label: 'People…', icon: 'fa-users'}, state: 'disabled'}],
            primary: 'editplan', replaces: true,
        };
        render(<Toolbar labels={labels} name="Plan" tools={tools} row menuopen={false} rtl={false} onPress={press} />);
        fireEvent.click(screen.getByRole('button', {name: 'Edit…'}));
        expect(screen.getByRole('button', {name: 'People…'})).toHaveAttribute('data-dim-tip', 'People…');
        fireEvent.click(screen.getByRole('button', {name: 'People…'}));
        fireEvent.click(screen.getByRole('button', {name: 'Actions of Plan'}));
        expect(press.mock.calls.map(([action]) => action)).toEqual(['editplan', 'people', 'menu']);
    });
});

describe('the window of the keys', () => {
    const viewer = {canmanage: true, mac: false, rtl: false, pointer: true};

    it('has the groups it is given and no other, and where they work', () => {
        render(<ShortcutsWindow labels={labels} viewer={viewer} where="here" onClose={jest.fn()} onLostFocus={jest.fn()}
            groups={[{id: 'list', words: 'In the list',
                rows: [{id: 'edit', words: 'Edit it', chords: [{key: 'Enter', alt: true}]}]}]} />);
        expect(screen.getAllByRole('heading', {level: 3}).map((heading) => heading.textContent)).toEqual(['In the list']);
        expect(screen.getByRole('table', {name: 'In the list'})).toBeInTheDocument();
        expect(screen.getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual(['Edit it']);
        expect(screen.getByRole('cell')).toHaveTextContent('Alt+Enter');
        expect(screen.getByText('here')).toBeInTheDocument();
        expect(screen.queryByText('hubv2_keys_where')).toBeNull();
    });

    it('has the canvas\'s own where none is given', () => {
        render(<ShortcutsWindow labels={labels} viewer={viewer} onClose={jest.fn()} onLostFocus={jest.fn()} />);
        expect(screen.getAllByRole('table')).toHaveLength(6);
        expect(screen.getByText('hubv2_keys_where')).toBeInTheDocument();
    });
});

describe('the frame', () => {
    const P = '.local-dimensions-hubv2-';

    it('has the open template between the list and the panel, and no name of a structure or of a view', () => {
        const {container} = render(<Skeleton wayout={WAY} frame={{...FRAME, layout: 'plans', map: false, work: true}} />);
        const blocks = container.querySelector(`${P}frameblocks`) as HTMLElement;
        expect([...blocks.children].map((part) => part.className.split('hubv2-')[1]))
            .toEqual(['frametree', 'framemiddle', 'framepanel']);
        expect(container.querySelectorAll(`${P}frameitem`)).toHaveLength(5);
        expect(container.querySelector(`${P}framename-structure, ${P}framename-view`)).toBeNull();
        expect(container.querySelector(`${P}framefind`)).not.toBeNull();
    });

    it('is the canvas\'s where nothing is said of it', () => {
        const {container} = render(<Skeleton wayout={WAY} frame={FRAME} />);
        expect(container.querySelector(`${P}framemiddle`)).toBeNull();
        expect(container.querySelectorAll(`${P}framename-structure, ${P}framename-view`)).toHaveLength(2);
    });
});

describe('the strings', () => {
    /** What core's own stand-in answers for a string (.jest/globalSetup.ts). */
    const said = (key: string, component: string): string => `[${key}, ${component}]`;

    it('are those asked for, in one call, each under its own name', async() => {
        await expect(loadStrings(['one', 'two'], [['core', 'cancel']])).resolves.toEqual({
            one: said('one', 'local_dimensions'), two: said('two', 'local_dimensions'), 'core:cancel': said('cancel', 'core'),
        });
        expect(getRequestedStrings).toHaveBeenCalledTimes(1);
    });

    it('are the canvas\'s own by loadLabels()', async() => {
        expect(Object.keys(await loadLabels())).toEqual([...KEYS, ...OTHER.map(([component, key]) => `${component}:${key}`)]);
    });
});

describe('the door to the server', () => {
    it('answers one call and several in their order, and gives one up that nobody answers', async() => {
        ask.mockImplementation((requests: {methodname: string}[]) => requests.map(({methodname}) => Promise.resolve(methodname)));
        await expect(call('one', {})).resolves.toBe('one');
        await expect(callMany([{methodname: 'a', args: {}}, {methodname: 'b', args: {}}])).resolves.toEqual(['a', 'b']);
        jest.useFakeTimers();
        ask.mockReturnValue([new Promise(() => undefined)]);
        const lost = expect(call('never', {})).rejects.toThrow('504');
        jest.advanceTimersByTime(PATIENCE);
        await lost;
        jest.useRealTimers();
    });
});
