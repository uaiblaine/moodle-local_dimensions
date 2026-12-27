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
 * where the focus is; and what it says of a wait, of nothing found and of an answer that never came, which leave it open.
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

const labels: Labels = new Proxy({'hubv2_link_searchname': 'Relate {$a} to', 'hubv2_search_none': 'nothing with {$a}',
    'hubv2_searchresults': '{$a} results'} as Labels,
    {get: (target, key) => target[key as string] ?? String(key)});
const [onHit, onClose, outside] = [jest.fn(), jest.fn(), jest.fn()];
const ITEMS = [1, 2, 3].map((id) => ({id, shortname: `Comp ${id}`, idnumber: '', path: '', pathids: []}));

/**
 * The search under a button, over a page that hears the keys that reach it. A hit is chosen while nobody is, as the mode has it.
 *
 * @param {object} props Who is chosen at first, what was typed in it before, and what keeps that.
 * @returns {object} It.
 */
const Stage = ({first, text, onText}: {first: number | null, text?: string, onText?: (text: string) => void}) => {
    const [button, setButton] = useState<HTMLElement | null>(null);
    const [chosen, choose] = useState(first);
    return (
        <div onKeyDown={outside}>
            <button ref={setButton} type="button">opens it</button>
            {button ? (
                <LinkSearch labels={labels} rtl={false} frameworkid={9} anchor={button} chosen={chosen}
                    text={text} onText={onText} name={chosen === null ? null : `<b>C${chosen}</b>`}
                    related={(id) => id === 3} onClose={onClose}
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
const counted = (): string => document.querySelector('[data-region="link-search"] [aria-live]')?.textContent ?? '';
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

    it('stays where it is as what is chosen in it moves its button', () => {
        const button = screen.getByRole('button', {name: 'opens it'});
        const {left} = screen.getByRole('dialog').style;
        button.getBoundingClientRect = () => ({left: 300, right: 380, top: 40, bottom: 76} as DOMRect);
        fireEvent.scroll(window);
        expect(screen.getByRole('dialog').style.left).toBe(left);
        // The control: in a window of another size it is placed anew.
        fireEvent(window, new Event('resize'));
        expect(screen.getByRole('dialog').style.left).toBe('300px');
    });

    it('takes a double click on a hit for one press', () => {
        fireEvent.click(hit(2), {detail: 1});
        fireEvent.click(hit(2), {detail: 2});
        expect(onHit).toHaveBeenCalledTimes(1);
    });

    it('takes a key held on a hit for one press, and leaves it to a field that is typed in', () => {
        const held = (from: HTMLElement, key: string, repeat: boolean): boolean => !fireEvent.keyDown(from, {key, repeat});
        hit(2).focus();
        // What a browser makes a click of is not prevented, and what it would make another of is.
        expect(['Enter', ' '].flatMap((key) => [held(hit(2), key, false), held(hit(2), key, true)]))
            .toEqual([false, true, false, true]);
        expect(held(field(), ' ', true)).toBe(false);
        // The arrows go on through the hits as they are held.
        fireEvent.keyDown(hit(2), {key: 'ArrowDown', repeat: true});
        expect(hit(3)).toHaveFocus();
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
    // There is nothing to show: a text that found the one chosen did find something.
    expect([hits(), document.querySelector('.local-dimensions-hubv2-search-results')]).toEqual([[], null]);
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    // Nor to say again: nobody asked how many are left.
    expect(counted()).toBe('hubv2_searchresults_one');
    await type('comp 1');
    expect(counted()).toBe('');
    (search as jest.Mock).mockResolvedValue({items: [], total: 0});
    await type('other');
    expect(screen.getByText('nothing with other')).toBeInTheDocument();
});

it('counts the hits as the answer comes, without the one chosen, and not again as another is chosen', async() => {
    render(<Stage first={null} />);
    await type('comp');
    expect(counted()).toBe('3 results');
    fireEvent.click(hit(2), {detail: 1});
    expect([hits().length, counted()]).toEqual([2, '3 results']);
    await type('comp x');
    expect(counted()).toBe('2 results');
});

it('has what was typed, and its hits, where it is drawn anew', async() => {
    const kept = jest.fn();
    const {unmount} = render(<Stage first={1} onText={kept} />);
    await type('comp');
    expect(kept.mock.calls).toEqual([['comp']]);
    unmount();
    render(<Stage first={1} text="comp" onText={kept} />);
    expect([field().value, document.activeElement === field()]).toEqual(['comp', true]);
    await act(async() => {
        await jest.advanceTimersByTimeAsync(400);
    });
    expect(hits()).toHaveLength(2);
    // Cleared by its button, it is kept as empty.
    (search as jest.Mock).mockResolvedValue({items: [], total: 0});
    await type('other');
    fireEvent.click(screen.getByRole('button', {name: 'hubv2_search_clear'}));
    expect(kept).toHaveBeenLastCalledWith('');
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

describe('its answer', () => {
    const press = (name: string): void => {
        screen.getByRole('button', {name}).focus();
        fireEvent.click(screen.getByRole('button', {name}));
    };
    /** That it is open for the same one, with the focus in its field, and that nobody was chosen by it. */
    const stands = (): void => {
        expect(screen.getByRole('dialog', {name: 'Relate <b>C1</b> to'})).toBeInTheDocument();
        expect(field()).toHaveFocus();
        expect([onClose.mock.calls.length, onHit.mock.calls.length]).toEqual([0, 0]);
    };

    it('that found nothing is cleared, and the search stays for the same one', async() => {
        (search as jest.Mock).mockResolvedValue({items: [], total: 0});
        render(<Stage first={1} />);
        await type('other');
        press('hubv2_search_clear');
        expect([field().value, screen.queryByText('nothing with other')]).toEqual(['', null]);
        stands();
    });

    it('that never came is asked for again, and the search stays for the same one', async() => {
        (search as jest.Mock).mockRejectedValueOnce(new Error('Failed to fetch'));
        render(<Stage first={1} />);
        await type('comp');
        expect(screen.getAllByText('hubv2_search_failed')).toHaveLength(2);
        press('hubv2_insights_retry');
        stands();
        await act(async() => {
            await jest.advanceTimersByTimeAsync(400);
        });
        expect(hits()).toEqual(['Comp 2', 'Comp 3hubv2_link_note']);
        stands();
    });

    it('is told with the focus on something else, since the search is there until it is closed', async() => {
        (search as jest.Mock).mockRejectedValueOnce(new Error('Failed to fetch'));
        render(<Stage first={1} />);
        fireEvent.change(field(), {target: {value: 'comp'}});
        // As Ctrl+Z leaves it, or a press on the message about the last pair.
        field().blur();
        await act(async() => {
            await jest.advanceTimersByTimeAsync(400);
        });
        expect(screen.getByRole('button', {name: 'hubv2_insights_retry'})).toBeInTheDocument();
    });

    it('is waited for in words where the only hit of the text before was the one chosen', async() => {
        (search as jest.Mock).mockResolvedValueOnce({items: ITEMS.slice(0, 1), total: 1});
        render(<Stage first={1} />);
        await type('comp 1');
        expect(screen.queryByText('hubv2_search_waiting')).toBeNull();
        fireEvent.change(field(), {target: {value: 'comp'}});
        expect(screen.getByText('hubv2_search_waiting')).toBeInTheDocument();
        await type('comp');
        expect(hits()).toHaveLength(2);
    });

    it.each(['hubv2_search_clear', 'hubv2_insights_retry'])('closes on one Escape from its button, %s', async(name) => {
        (search as jest.Mock).mockImplementationOnce(() => (name === 'hubv2_search_clear' ? Promise.resolve({items: [], total: 0})
            : Promise.reject(new Error('Failed to fetch'))));
        render(<Stage first={1} />);
        await type('comp');
        const button = screen.getByRole('button', {name});
        button.focus();
        fireEvent.keyDown(button, {key: 'Escape'});
        expect([onClose.mock.calls.length, outside.mock.calls.length]).toEqual([1, 0]);
    });
});
