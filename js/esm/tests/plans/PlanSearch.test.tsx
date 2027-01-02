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
 * Tests of the search of the plans tab's bar: what it finds of each, its keys, and what a choice does.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createElement} from 'react';
import PlanSearch from '../../src/plans/PlanSearch';
import {DEBOUNCE_MS} from '../../src/plans/useplansearch';
import type {Asked} from '../../src/plans/types';
import {LABELS} from './drawnlist';
import {asked, give, hold, lose, resetServer, site, template} from './server';
import {WHOLE} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const told: string[] = [];
let again: (where: Partial<Asked>) => void;
const draw = (where: Partial<Asked> = {}): void => {
    const props = {labels: LABELS, onTemplate: (id: number) => told.push(`template ${id}`), onShowHidden: () => told.push('hidden'),
        onCompetency: ({id, name}: {id: number, name: string}) => told.push(`competency ${id} ${name}`),
        done: () => told.push('done')};
    const {rerender} = render(createElement(PlanSearch, {...props, asked: {...WHOLE, ...where}}));
    again = (next) => rerender(createElement(PlanSearch, {...props, asked: {...WHOLE, ...next}}));
};
const field = (): HTMLElement => screen.getByRole('searchbox', {name: 'search'});
const wait = (time: number = DEBOUNCE_MS): Promise<void> => act(async() => {
    await jest.advanceTimersByTimeAsync(time);
});
const type = async(text: string): Promise<void> => {
    act(() => field().focus());
    fireEvent.change(field(), {target: {value: text}});
    await wait();
};
const hits = (): (string | null)[] => screen.queryAllByRole('button').map((button) => button.textContent);
const open = (): string | null => field().getAttribute('aria-expanded');
const press = (key: string, more: object = {}): boolean =>
    !fireEvent.keyDown(document.activeElement as HTMLElement, {key, ...more});
const said = (): string | null | undefined => document.querySelector('[aria-live]')?.textContent;

beforeEach(() => {
    jest.useFakeTimers();
    told.length = 0;
    resetServer();
    site.competencies[501] = {name: 'Nursing care', readable: true};
    site.templates = [template(1, {shortname: 'Nursing', competencies: [501]}),
        template(2, {shortname: 'Nurse', competencies: [501]}),
        template(3, {shortname: 'Nursery', visible: false})];
});

afterEach(() => {
    jest.useRealTimers();
});

it('has the templates and the competencies apart, each group under its name, the latter with how many use them', async() => {
    draw();
    await type('nurs');
    expect(screen.getAllByRole('list').map((list) => [
        document.getElementById(list.getAttribute('aria-labelledby') ?? '')?.textContent,
        ...[...list.querySelectorAll('button')].map((hit) => hit.textContent),
    ])).toEqual([
        ['search_templates', 'Nurse', 'Nursing'], ['search_competencies', 'Nursing carecount 2'],
    ]);
    expect(said()).toBe('searchresults 3, search_hidden_one 1');
});

it('says how many more there are, of each that has more', async() => {
    site.templates = Array.from({length: 7}, (_, index) => template(index + 1, {shortname: `Nurse ${index}`}));
    draw();
    await type('nurs');
    expect(screen.getByText('search_morefound count 2')).toBeTruthy();
    expect(said()).toBe('searchresults 7');
});

it('tells who manages them of the hidden ones that match, and lists them by a press that leaves it the focus', async() => {
    draw();
    await type('nurs');
    const show = screen.getByRole('button', {name: 'search_hidden_one 1 show'});
    act(() => show.focus());
    fireEvent.click(show);
    expect([told, document.activeElement]).toEqual([['hidden'], field()]);
    again({withhidden: true});
    await wait();
    expect([hits(), open()]).toEqual([['Nurse', 'Nurseryfw_hidden', 'Nursing', 'Nursing carecount 2'], 'true']);
});

describe('a choice', () => {
    it('opens a template, or filters by a competency, and closes the results first', async() => {
        draw();
        await type('nurs');
        fireEvent.click(screen.getByRole('button', {name: 'Nurse'}), {detail: 1});
        expect([told, open()]).toEqual([['done', 'template 2'], 'false']);
        await type('nursi');
        fireEvent.click(screen.getByRole('button', {name: /care/}), {detail: 1});
        expect(told.slice(2)).toEqual(['done', 'competency 501 Nursing care']);
    });

    it('by a key leaves the focus on the field, and by a press brings no keyboard of a phone', async() => {
        draw();
        await type('nurs');
        press('ArrowDown');
        fireEvent.click(document.activeElement as HTMLElement, {detail: 0});
        expect([document.activeElement, open()]).toEqual([field(), 'false']);
        await type('nurse');
        const hit = screen.getByRole('button', {name: 'Nurse'});
        act(() => hit.focus());
        fireEvent.click(hit, {detail: 1});
        expect(document.activeElement).toBe(document.body);
    });

    it('by Enter in the field is the first one of the answer to what was typed, which it waits for, once', async() => {
        draw();
        hold('search');
        await type('nurs');
        press('Enter');
        press('Enter', {repeat: true});
        expect(told).toEqual([]);
        await act(async() => {
            give('search');
            await jest.advanceTimersByTimeAsync(0);
        });
        expect([told, open()]).toEqual([['done', 'template 2'], 'false']);
        press('Enter', {repeat: true});
        expect(told).toHaveLength(2);
    });

    it('by an Enter that waits is given up by who leaves', async() => {
        draw();
        hold('search');
        await type('nurs');
        press('Enter');
        fireEvent.pointerDown(document.body);
        await act(async() => {
            give('search');
            await jest.advanceTimersByTimeAsync(0);
        });
        expect([told, open()]).toEqual([[], 'false']);
    });
});

describe('its keys', () => {
    it('walk from the field through both groups and back', async() => {
        draw();
        await type('nurs');
        const at = (): string | null => (document.activeElement === field() ? 'field'
            : (document.activeElement as HTMLElement).textContent);
        const walked = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'].map((key) => {
            press(key);
            return at();
        });
        expect(walked).toEqual(['Nurse', 'Nursing', 'Nursing carecount 2', 'search_hidden_one 1show', 'search_hidden_one 1show',
            'Nursing carecount 2']);
        ['ArrowUp', 'ArrowUp', 'ArrowUp'].forEach((key) => press(key));
        expect(at()).toBe('field');
    });

    it('close the results by Escape, from the field and from a result, and leave the next Escape to what is around', async() => {
        draw();
        await type('nurs');
        const heard = jest.fn();
        document.addEventListener('keydown', heard);
        press('ArrowDown');
        expect([press('Escape'), open(), document.activeElement, heard.mock.calls.filter(([event]) => event.key === 'Escape')])
            .toEqual([true, 'false', field(), []]);
        expect([press('Escape'), heard.mock.calls.filter(([event]) => event.key === 'Escape').length]).toEqual([false, 1]);
        document.removeEventListener('keydown', heard);
    });
});

it('tells a wait, no answer and nothing found apart, each with its way on', async() => {
    draw();
    hold('search');
    await type('nurs');
    expect([screen.getByText('search_waiting') !== null, hits()]).toEqual([true, []]);
    await act(async() => {
        lose('search');
        await jest.advanceTimersByTimeAsync(0);
    });
    expect([said(), hits()]).toEqual(['search_failed', ['insights_retry']]);
    hold();
    fireEvent.click(screen.getByRole('button', {name: 'insights_retry'}));
    await wait();
    expect([asked('search').length, hits().length, document.activeElement]).toEqual([2, 4, field()]);
    await type('zzz');
    expect([screen.getByText('search_none zzz') !== null, hits()]).toEqual([true, ['search_clear']]);
    fireEvent.click(screen.getByRole('button', {name: 'search_clear'}));
    expect([(field() as HTMLInputElement).value, open()]).toEqual(['', 'false']);
});
