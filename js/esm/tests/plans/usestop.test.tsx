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
 * Tests of a pane's one Tab stop, and of where the focus goes as its rows change.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {TYPING, useStop} from '../../src/plans/usestop';
import type {Stop} from '../../src/plans/usestop';
import {field, focusOn, row} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const NAMES = ['', 'Algebra', 'Biology', 'Arts', 'Civics'];
let stop: Stop;

/** A pane with a field before it. `part` draws its rows in another element, as another context would. */
const Pane = ({ids, selected = null, part = 'a'}: {ids: number[], selected?: number | null, part?: string}): ReactNode => {
    const pane = useRef<HTMLDivElement>(null);
    stop = useStop({ids, selected, pane, nameOf: (id) => NAMES[id]});
    return (
        <>
            <input aria-label="search" />
            <div ref={pane} role="tree" onFocus={stop.onFocus} onBlur={stop.onBlur} onKeyDown={stop.walk}>
                <div key={part} role="group">
                    {ids.map((id) => <div key={id} role="treeitem" data-key={id} tabIndex={stop.active === id ? 0 : -1} />)}
                </div>
            </div>
        </>
    );
};

const press = (key: string, more: object = {}): boolean => fireEvent.keyDown(document.activeElement as Element, {key, ...more});
const at = (): string | undefined => (document.activeElement as HTMLElement).dataset.key;
const stops = (): string[] => [...document.querySelectorAll<HTMLElement>('[tabindex="0"]')].map(({dataset}) => dataset.key ?? '');

beforeEach(() => {
    Element.prototype.scrollIntoView = jest.fn();
});

it('is one: the chosen row, else the first, and the row that has the focus while one has', () => {
    const {rerender} = render(<Pane ids={[1, 2, 3]} />);
    expect(stops()).toEqual(['1']);
    rerender(<Pane ids={[1, 2, 3]} selected={2} />);
    expect(stops()).toEqual(['2']);
    focusOn(row(3));
    expect(stops()).toEqual(['3']);
    focusOn(field());
    expect(stops()).toEqual(['2']);
    rerender(<Pane ids={[1, 3]} selected={2} />);
    expect(stops()).toEqual(['1']);
});

describe('a walk', () => {
    it('goes by the arrows and to the ends, takes those keys from the page, and stops at the ends', () => {
        render(<Pane ids={[1, 2, 3]} />);
        focusOn(row(1));
        const where = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'Home', 'ArrowUp', 'End'].map((key) => {
            expect(press(key)).toBe(false);
            return at();
        });
        expect(where).toEqual(['2', '3', '3', '1', '1', '3']);
    });

    it('walks faster than it is drawn', () => {
        render(<Pane ids={[1, 2, 3]} />);
        focusOn(row(1));
        act(() => {
            press('ArrowDown');
            press('ArrowDown');
        });
        expect(at()).toBe('3');
    });

    it('leaves the keys that are commands, or the browser\'s', () => {
        render(<Pane ids={[1, 2, 3]} />);
        focusOn(row(1));
        ['Enter', ' ', 'Tab', '?', 'ArrowRight', 'Escape'].forEach((key) => expect(press(key)).toBe(true));
        expect(press('ArrowDown', {altKey: true})).toBe(true);
        expect(press('a', {ctrlKey: true})).toBe(true);
        expect(at()).toBe('1');
    });

    it('goes to what is typed, a pause beginning another word', () => {
        const clock = jest.spyOn(Date, 'now').mockReturnValue(10_000);
        render(<Pane ids={[1, 2, 3, 4]} />);
        focusOn(row(2));
        press('a');
        expect(at()).toBe('3');
        press('l');
        expect(at()).toBe('1');
        clock.mockReturnValue(10_001 + TYPING);
        press('c');
        expect(at()).toBe('4');
        clock.mockRestore();
    });
});

describe('a row that goes with the focus on it', () => {
    it('gives it to the nearest', () => {
        const {rerender} = render(<Pane ids={[1, 2, 3]} selected={1} />);
        focusOn(row(2));
        rerender(<Pane ids={[1, 3]} selected={1} />);
        expect(at()).toBe('3');
        rerender(<Pane ids={[1]} selected={1} />);
        expect(at()).toBe('1');
        rerender(<Pane ids={[]} />);
        expect(document.activeElement).toBe(document.body);
    });

    it('gets it back where it is drawn again', () => {
        const {rerender} = render(<Pane ids={[1, 2, 3]} />);
        focusOn(row(2));
        rerender(<Pane ids={[1, 2, 3]} part="b" />);
        expect(at()).toBe('2');
    });

    it('takes none from whoever let go of it, or went elsewhere', () => {
        const {rerender} = render(<Pane ids={[1, 2, 3]} />);
        focusOn(row(2));
        act(() => row(2).blur());
        rerender(<Pane ids={[1, 3]} />);
        expect(document.activeElement).toBe(document.body);
        focusOn(row(3));
        focusOn(field());
        rerender(<Pane ids={[1]} />);
        expect(document.activeElement).toBe(field());
    });
});

describe('a row that is brought', () => {
    it('comes into sight and takes the focus with the next draw, from where it was asked', () => {
        const {rerender} = render(<Pane ids={[1]} />);
        focusOn(field());
        act(() => stop.bring(2, field()));
        expect(document.activeElement).toBe(field());
        rerender(<Pane ids={[1, 2]} />);
        expect(at()).toBe('2');
        expect(row(2).scrollIntoView).toHaveBeenCalledWith({block: 'nearest'});
    });

    it('comes into sight alone for whoever is elsewhere', () => {
        render(<Pane ids={[1, 2]} />);
        focusOn(field());
        act(() => stop.bring(2, document.querySelector('[role="tree"]')));
        expect(document.activeElement).toBe(field());
        expect(row(2).scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it('is not waited for longer than one draw', () => {
        const {rerender} = render(<Pane ids={[1]} />);
        act(() => stop.bring(2, null));
        rerender(<Pane ids={[1, 3]} />);
        rerender(<Pane ids={[1, 2, 3]} />);
        expect(document.activeElement).toBe(document.body);
        expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });
});

it('follows a row to the place it is drawn in next, and takes a focus that is on nothing alone', () => {
    const {rerender} = render(<Pane ids={[1, 2]} />);
    focusOn(field());
    act(() => stop.follow(2));
    // Not where it is still.
    expect(row(2).scrollIntoView).not.toHaveBeenCalled();
    rerender(<Pane ids={[2, 1]} />);
    expect([(row(2).scrollIntoView as jest.Mock).mock.calls.length, document.activeElement]).toEqual([1, field()]);
    act(() => field().blur());
    act(() => stop.follow(2));
    rerender(<Pane ids={[1, 2]} />);
    expect(at()).toBe('2');
});

it('rescues a focus that is on nothing, and no other', () => {
    render(<Pane ids={[1, 2, 3]} selected={1} />);
    act(() => stop.rescue());
    expect(at()).toBe('1');
    focusOn(row(3));
    focusOn(field());
    act(() => stop.rescue());
    expect(document.activeElement).toBe(field());
    act(() => field().blur());
    act(() => stop.rescue());
    expect(at()).toBe('3');
});
