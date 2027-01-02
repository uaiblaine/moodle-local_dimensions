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
 * Tests of the question where a new template is to live: when it is asked, what it offers, and what its answer leads to.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {CategoryHit} from '../../src/hubv2/types';
import {usePlaceQuestion} from '../../src/plans/PlaceQuestion';
import type {PlaceHost} from '../../src/plans/PlaceQuestion';
import {LABELS} from './drawnlist';
import {placed, settle} from './workspace';

let found: Promise<CategoryHit[]>;
const searched = jest.fn();
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: () => Promise.resolve({getNav: () => ({showhiddencats: false})}),
}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({...jest.requireActual('../../src/hubv2/repository'), CATEGORY_PAGE: 3,
    searchCategories: (...args: unknown[]) => {
        searched(...args);
        return found;
    }}));

const placing: string[] = [];
const hit = (id: number, name: string, managestemplates: boolean): CategoryHit => ({id, name: `Site / ${name}`, ownname: name,
    frameworkcount: 9, templatecount: 2, hidden: false, contextid: id * 10, managestemplates});

const Drawn = (host: Partial<PlaceHost>): ReactNode => {
    const question = usePlaceQuestion({labels: LABELS, scope: {kind: 'whole'}, sitecontextid: null, offershidden: false, rtl: false,
        onPlace: (what, contextid) =>
            placing.push(`${what} in ${contextid} from ${document.activeElement?.textContent}`),
        onNowhere: () => placing.push('nowhere'), onAsk: () => placing.push('asks'), ...host});
    return (
        <>
            <button type="button" onClick={(event) => question.ask('new', event.currentTarget)}>New</button>
            <button type="button" onClick={(event) => question.ask('import', event.currentTarget)}>Import</button>
            {question.layer}
        </>
    );
};
const press = async(name: string): Promise<void> => {
    await act(async() => {
        fireEvent.click(screen.getByRole('button', {name}));
    });
    await settle();
};
/** The places that are offered, once they are those the list is to have: it reads them after it opens. */
const offers = (names: string[]): Promise<void> => waitFor(() => expect(screen.queryAllByRole('row').map((row) => row.textContent))
    .toEqual(names.map((name) => expect.stringContaining(name))));

beforeEach(() => {
    placing.length = 0;
    searched.mockClear();
    Element.prototype.scrollIntoView = jest.fn();
    found = Promise.resolve([hit(1, 'Arts', true), hit(2, 'Law', false), hit(3, 'Health', true)]);
});

it('is not asked where the list is of one context: that is the answer', async() => {
    render(<Drawn scope={placed(20)} sitecontextid={1} />);
    await press('New');
    expect([placing, screen.queryByRole('dialog'), searched.mock.calls]).toEqual([['new in 20 from New'], null, []]);
});

it('offers over the whole site the places the viewer manages, none of them chosen, and says that it is for good', async() => {
    render(<Drawn sitecontextid={1} />);
    await press('New');
    const dialog = screen.getByRole('dialog', {name: 'new_where new_where_note'});
    await offers(['context_system', 'Arts', 'Health']);
    expect([dialog.querySelector('[aria-current="true"], .fa-check'), screen.getByText('new_where') !== null,
        screen.getByText('new_where_note') !== null]).toEqual([null, true, true]);
    fireEvent.click(screen.getByText('Health'));
    await settle();
    expect([placing, screen.queryByRole('dialog')]).toEqual([['asks', 'new in 30 from New'], null]);
});

it('offers no site to who does not manage its templates, and the site\'s own context to who does', async() => {
    const {unmount} = render(<Drawn />);
    await press('Import');
    await offers(['Arts', 'Health']);
    unmount();
    render(<Drawn sitecontextid={1} />);
    await press('Import');
    fireEvent.click(screen.getByText('context_system'));
    expect(placing).toEqual(['asks', 'asks', 'import in 1 from Import']);
});

it('is not asked with a single place, but is when there may be others', async() => {
    found = Promise.resolve([hit(1, 'Arts', true), hit(2, 'Law', false)]);
    const {unmount} = render(<Drawn />);
    await press('New');
    expect([placing, screen.queryByRole('dialog')]).toEqual([['new in 10 from New'], null]);
    unmount();
    // A full page of the search.
    found = Promise.resolve([hit(1, 'Arts', true), hit(2, 'Law', false), hit(3, 'Health', false)]);
    render(<Drawn />);
    await press('New');
    expect([placing.slice(1), screen.getByRole('dialog') !== null]).toEqual([['asks'], true]);
});

it('opens over what could not be read, which says so, and makes nothing anywhere', async() => {
    found = Promise.reject(new Error('504'));
    found.catch(() => null);
    render(<Drawn />);
    await press('New');
    expect((await screen.findByRole('alert')).textContent).toContain('context_failed');
    expect(placing).toEqual(['asks']);
});

it('says that there is none to whoever manages templates in no context', async() => {
    found = Promise.resolve([hit(1, 'Arts', false), hit(2, 'Law', false)]);
    const {unmount} = render(<Drawn />);
    await press('New');
    expect([placing, screen.queryByRole('dialog')]).toEqual([['nowhere'], null]);
    unmount();
    // Control: a full page may leave one out.
    found = Promise.resolve([hit(1, 'Arts', false), hit(2, 'Law', false), hit(3, 'Health', false)]);
    render(<Drawn />);
    await press('New');
    expect([placing.slice(1), screen.queryByRole('dialog') !== null]).toEqual([['asks'], true]);
});

it('comes for nobody who went on while it was looked up', async() => {
    let answer: (hits: CategoryHit[]) => void = () => undefined;
    found = new Promise((resolve) => {
        answer = resolve;
    });
    render(<Drawn />);
    await press('New');
    act(() => screen.getByRole('button', {name: 'Import'}).focus());
    await act(async() => answer([hit(1, 'Arts', true)]));
    await settle();
    expect([placing, screen.queryByRole('dialog')]).toEqual([[], null]);
});

it('goes by a second press on its button, and by Escape, which gives the focus back', async() => {
    render(<Drawn sitecontextid={1} />);
    await press('New');
    await press('New');
    expect(screen.queryByRole('dialog')).toBeNull();
    await press('New');
    fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
    expect([screen.queryByRole('dialog'), document.activeElement?.textContent]).toEqual([null, 'New']);
});
