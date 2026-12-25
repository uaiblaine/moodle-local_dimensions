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
 * Tests for what fills the panel: where the focus goes as the checker and a lens's list come and go.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {useEmptied, useFilling} from '../../src/hubv2/usefilling';
import type {FillingState} from '../../src/hubv2/usefilling';

let filling: FillingState;

/** What is drawn beside what fills the panel. */
type Drawn = {summary?: boolean, listbutton?: boolean, emptied?: boolean};

/**
 * A panel with what the focus goes to: the list has the names 7 and 8, the panel a summary while nothing fills it.
 *
 * @param {object} props What is drawn.
 * @returns {object} The panel, and the two buttons outside it.
 */
const Holder = ({summary = true, listbutton = true, emptied = false}: Drawn): ReactNode => {
    const places = {
        heading: useRef<HTMLHeadingElement>(null), summary: useRef<HTMLHeadingElement>(null),
        listbutton: useRef<HTMLButtonElement>(null), lensbutton: useRef<HTMLButtonElement>(null),
    };
    filling = useFilling(places);
    useEmptied(filling, emptied);
    const what = filling.content.filling;
    return (
        <>
            {what === null && summary ? <h4 ref={places.summary} tabIndex={-1}>Summary</h4> : null}
            {what === null ? null : (
                <section data-region={what === 'list' ? 'lens' : 'checker'}>
                    <h4 ref={places.heading} tabIndex={-1}>{what}</h4>
                    {what === 'list' ? ['7', '8'].map((name) => <button key={name} type="button" data-name={name}>{name}</button>)
                        : null}
                </section>
            )}
            {listbutton ? <button ref={places.listbutton} type="button">List</button> : null}
            <button ref={places.lensbutton} type="button">Lens</button>
        </>
    );
};

const TRAIL = {shown: 50, name: '8'};

describe('what fills the panel', () => {
    it.each(['checker', 'list'] as const)('takes the focus on its heading once it is drawn: %s', (what) => {
        render(<Holder />);
        act(() => filling.open(what));
        expect(screen.getByRole('heading', {name: what})).toHaveFocus();
    });

    it('takes no focus when the checker is walked by its key', () => {
        render(<Holder />);
        screen.getByRole('button', {name: 'Lens'}).focus();
        act(() => filling.open('checker', {quiet: true}));
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveFocus();
    });

    it('is one thing at a time', () => {
        render(<Holder />);
        act(() => filling.open('list'));
        act(() => filling.leave(TRAIL));
        act(() => filling.open('checker'));
        expect(filling.content).toEqual({filling: 'checker', trail: null});
        act(() => filling.open('list'));
        expect(filling.content).toEqual({filling: 'list', trail: null});
    });
});

describe('the way back to the list', () => {
    /**
     * Go to a competency from the list.
     *
     * @returns {void}
     */
    const reach = (): void => {
        act(() => filling.open('list'));
        act(() => filling.leave(TRAIL));
        act(() => filling.selected(true));
    };

    it('gives the focus to the name that was pressed', () => {
        render(<Holder />);
        reach();
        expect(filling.content).toEqual({filling: null, trail: TRAIL});
        act(() => filling.back());
        expect(screen.getByRole('button', {name: '8'})).toHaveFocus();
    });

    it('gives it to the title when that name is no longer listed', () => {
        render(<Holder />);
        act(() => filling.open('list'));
        act(() => filling.leave({shown: 50, name: '9'}));
        act(() => filling.selected(true));
        act(() => filling.back());
        expect(screen.getByRole('heading', {name: 'list'})).toHaveFocus();
    });

    it('is taken by the legend\'s button too, which opens a list from its start only when none was left', () => {
        render(<Holder />);
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: 'list', trail: null});
        expect(screen.getByRole('heading', {name: 'list'})).toHaveFocus();
        act(() => filling.leave(TRAIL));
        act(() => filling.selected(true));
        screen.getByRole('button', {name: 'List'}).focus();
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: 'list', trail: TRAIL});
        expect(screen.getByRole('button', {name: '8'})).toHaveFocus();
        // Pressed on an open list it closes it, and keeps the focus.
        screen.getByRole('button', {name: 'List'}).focus();
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: null, trail: null});
        expect(screen.getByRole('button', {name: 'List'})).toHaveFocus();
        // The checker is no list, and has no way back.
        act(() => filling.open('checker'));
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: 'list', trail: null});
    });

    it('is gone with another selection, another lens, and a hidden panel', () => {
        render(<Holder />);
        [() => filling.selected(false), () => filling.dropList(), () => filling.clear()].forEach((end) => {
            reach();
            act(end);
            expect(filling.content).toEqual({filling: null, trail: null});
        });
    });
});

describe('the list closed', () => {
    it('gives the focus to the first that is drawn of the summary that opened it, the legend\'s button and the lens\'s', () => {
        const {rerender} = render(<Holder />);
        act(() => filling.open('list', {fromsummary: true}));
        act(() => filling.closeList());
        expect(screen.getByRole('heading', {name: 'Summary'})).toHaveFocus();
        // A name was pressed meanwhile: nothing draws the summary.
        rerender(<Holder summary={false} />);
        act(() => filling.open('list', {fromsummary: true}));
        act(() => filling.closeList());
        expect(screen.getByRole('button', {name: 'List'})).toHaveFocus();
        rerender(<Holder />);
        act(() => filling.open('list'));
        act(() => filling.closeList());
        expect(screen.getByRole('button', {name: 'List'})).toHaveFocus();
        rerender(<Holder listbutton={false} />);
        act(() => filling.open('list'));
        act(() => filling.closeList());
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveFocus();
    });

    it('closes by itself with nothing left to list, and takes the focus from nobody outside it', () => {
        const {rerender} = render(<Holder />);
        act(() => filling.open('list'));
        screen.getByRole('button', {name: '7'}).focus();
        rerender(<Holder listbutton={false} emptied />);
        expect(filling.content).toEqual({filling: null, trail: null});
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveFocus();
        rerender(<Holder />);
        act(() => filling.open('list'));
        screen.getByRole('button', {name: 'Lens'}).focus();
        rerender(<Holder emptied />);
        expect(filling.content.filling).toBeNull();
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveFocus();
        // The checker is no list.
        rerender(<Holder />);
        act(() => filling.open('checker'));
        rerender(<Holder emptied />);
        expect(filling.content.filling).toBe('checker');
    });
});
