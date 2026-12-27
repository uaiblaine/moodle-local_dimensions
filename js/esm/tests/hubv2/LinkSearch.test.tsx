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
 * Tests for the search of one of two to relate: a hit that leaves the list where it is, what is said of one related already, and
 * where the focus is.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import LinkSearch from '../../src/hubv2/LinkSearch';
import {search} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn()}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({search: jest.fn()}));

const labels: Labels = new Proxy({'hubv2_link_searchname': 'Relate {$a} to'} as Labels,
    {get: (target, key) => target[key as string] ?? String(key)});
const [onHit, onClose, outside] = [jest.fn(), jest.fn(), jest.fn()];
const ITEMS = [1, 2, 3].map((id) => ({id, shortname: `Comp ${id}`, idnumber: '', path: '', pathids: []}));

/**
 * The search under a button, over a page that hears the keys that reach it. A hit is chosen while nobody is, as the mode has it.
 *
 * @param {object} props Who is chosen at first.
 * @returns {object} It.
 */
const Stage = ({first}: {first: number | null}) => {
    const [button, setButton] = useState<HTMLElement | null>(null);
    const [chosen, choose] = useState(first);
    return (
        <div onKeyDown={outside}>
            <button ref={setButton} type="button">opens it</button>
            {button ? (
                <LinkSearch labels={labels} rtl={false} frameworkid={9} anchor={button} chosen={chosen}
                    name={chosen === null ? null : `<b>C${chosen}</b>`} related={(id) => id === 3} onClose={onClose}
                    onHit={(item) => {
                        onHit(item.id);
                        choose((now) => now ?? item.id);
                    }} />
            ) : null}
        </div>
    );
};

const field = (): HTMLInputElement => screen.getByRole('searchbox');
const hits = (): string[] =>
    [...document.querySelectorAll('.local-dimensions-hubv2-search-hit')].map((one) => one.textContent ?? '');
const hit = (id: number): HTMLElement => screen.getByRole('button', {name: new RegExp(`Comp ${id}`)});
const type = async(text: string): Promise<void> => {
    fireEvent.change(field(), {target: {value: text}});
    await act(async() => {
        await jest.advanceTimersByTimeAsync(400);
    });
};

beforeEach(() => {
    jest.useFakeTimers();
    [onHit, onClose, outside].forEach((mock) => mock.mockClear());
    (search as jest.Mock).mockResolvedValue({items: ITEMS, total: 3});
});

afterEach(() => jest.useRealTimers());

describe('with one chosen', () => {
    beforeEach(async() => {
        render(<Stage first={1} />);
        await type('comp');
    });

    it('is named after it, as text, and has the focus in its field', () => {
        expect(screen.getByRole('dialog', {name: 'Relate <b>C1</b> to'})).toBeInTheDocument();
        expect(document.querySelector('[data-region="link-search"] b')).toBeNull();
        expect(field()).toHaveFocus();
    });

    it('leaves that one out, and says which are related to it already', () => {
        expect(hits()).toEqual(['Comp 2', 'Comp 3hubv2_link_note']);
    });

    it('keeps its list after a hit, so that the next one is one press away', () => {
        hit(2).focus();
        fireEvent.click(hit(2), {detail: 1});
        fireEvent.click(hit(3), {detail: 1});
        expect(onHit.mock.calls).toEqual([[2], [3]]);
        expect(hits()).toHaveLength(2);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('takes a double click on a hit for one press', () => {
        fireEvent.click(hit(2), {detail: 1});
        fireEvent.click(hit(2), {detail: 2});
        expect(onHit).toHaveBeenCalledTimes(1);
    });

    it.each([['its field', () => field()], ['a hit', () => hit(2)]])('closes on one Escape from %s, which goes no further',
        (name, from) => {
            from().focus();
            fireEvent.keyDown(from(), {key: 'Escape'});
            expect([onClose.mock.calls.length, outside.mock.calls.length]).toEqual([1, 0]);
            expect(screen.getByRole('button', {name: 'opens it'})).toHaveFocus();
        });

    it('lets the key that undoes through to the page, and no other', () => {
        fireEvent.keyDown(hit(2), {key: 'z', ctrlKey: true});
        fireEvent.keyDown(hit(2), {key: 'z'});
        expect(outside).toHaveBeenCalledTimes(1);
    });

    it('stays when the focus goes to another control or somebody presses its message', () => {
        fireEvent.blur(field(), {relatedTarget: screen.getByRole('button', {name: 'opens it'})});
        expect(hits()).toHaveLength(2);
    });
});

it('says that nothing matches when nothing does, and not once the one that did was chosen', async() => {
    (search as jest.Mock).mockResolvedValue({items: ITEMS.slice(0, 1), total: 1});
    render(<Stage first={null} />);
    await type('comp');
    fireEvent.click(hit(1), {detail: 1});
    expect([hits(), screen.queryByText('hubv2_searchnone')]).toEqual([[], null]);
    (search as jest.Mock).mockResolvedValue({items: [], total: 0});
    await type('other');
    expect(screen.getByText('hubv2_searchnone')).toBeInTheDocument();
});

it('with nobody chosen takes a hit for the first, and gives the focus to the field for the second', async() => {
    render(<Stage first={null} />);
    expect(screen.getByRole('dialog', {name: 'hubv2_link_searchfirst'})).toBeInTheDocument();
    await type('comp');
    // Nobody is chosen, so none is related to anybody.
    expect(hits()).toEqual(['Comp 1', 'Comp 2', 'Comp 3']);
    hit(2).focus();
    fireEvent.click(hit(2), {detail: 1});
    expect(screen.getByRole('dialog', {name: 'Relate <b>C2</b> to'})).toBeInTheDocument();
    expect(field()).toHaveFocus();
    expect([field().selectionStart, field().selectionEnd]).toEqual([0, 4]);
    expect(hits()).toEqual(['Comp 1', 'Comp 3hubv2_link_note']);
});
