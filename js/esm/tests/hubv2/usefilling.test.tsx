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
import {NONE, addTo} from '../../src/hubv2/multiselect';
import {useEmptied, useFilling} from '../../src/hubv2/usefilling';
import type {FillingState} from '../../src/hubv2/usefilling';

let filling: FillingState;

/** What is drawn beside what fills the panel. */
type Drawn = {summary?: boolean, listbutton?: boolean, emptied?: boolean, picked?: number[]};

/** The picks as of now, which are ahead of those drawn. */
const pickedRef = {current: NONE};

/**
 * A panel with what the focus goes to: the list has the names 7 and 8, the panel a summary while nothing fills it.
 *
 * @param {object} props What is drawn.
 * @returns {object} The panel, and the two buttons outside it.
 */
const Holder = ({summary = true, listbutton = true, emptied = false, picked = []}: Drawn): ReactNode => {
    const places = {
        heading: useRef<HTMLHeadingElement>(null), summary: useRef<HTMLHeadingElement>(null),
        listbutton: useRef<HTMLButtonElement>(null), lensbutton: useRef<HTMLButtonElement>(null),
    };
    pickedRef.current = addTo(NONE, picked);
    filling = useFilling(places, {picked: pickedRef.current, pickedRef});
    useEmptied(filling, emptied);
    const what = filling.content.filling;
    return (
        <>
            {what === null && summary ? <h4 ref={places.summary} tabIndex={-1}>Summary</h4> : null}
            {what === null ? null : (
                <section data-region={what === 'list' ? 'lens' : what}>
                    <h4 ref={places.heading} tabIndex={-1}>{what}</h4>
                    {what === 'list' ? ['7', '8'].map((name) => (
                        <button key={name} type="button" aria-current={filling.content.trail?.name === name ? 'true' : undefined}>
                            {name}
                        </button>
                    )) : null}
                    {what === 'picks' ? picked.map((id) => (
                        <button key={id} type="button" aria-current={filling.picktrail?.name === String(id) ? 'true' : undefined}>
                            {`Pick ${id}`}
                        </button>
                    )) : null}
                    {what === 'checker' && filling.check.place?.on
                        ? <button type="button" aria-current="true">{`Finding ${filling.check.place.at}`}</button> : null}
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
        expect(filling.content).toEqual({filling: 'checker', ways: [], trail: null});
        act(() => filling.open('list'));
        expect(filling.content).toEqual({filling: 'list', ways: ['checker'], trail: null});
    });
});

describe('the way back to the findings', () => {
    const PLACE = {at: 7, on: true};

    /**
     * Open the checker, go to a finding, and look at another competency.
     *
     * @returns {void}
     */
    const lookAway = (): void => {
        act(() => filling.open('checker', {quiet: true}));
        act(() => {
            filling.turnCheck((view) => ({...view, open: ['unused'], place: PLACE}));
            filling.selected('led');
        });
        act(() => filling.selected('chosen'));
    };

    it('gives the focus to the finding gone to last, the list as it was left', () => {
        render(<Holder />);
        lookAway();
        expect(filling.content).toEqual({filling: null, ways: ['checker'], trail: null});
        act(() => filling.back('checker'));
        expect(filling.check).toEqual({open: ['unused'], spans: {}, place: PLACE});
        expect(screen.getByRole('button', {name: 'Finding 7'})).toHaveFocus();
    });

    it('gives it to that finding from the tree too, while the checker is open', () => {
        render(<Holder />);
        lookAway();
        act(() => filling.open('checker', {quiet: true}));
        screen.getByRole('button', {name: 'Lens'}).focus();
        act(() => filling.back('checker'));
        expect(screen.getByRole('button', {name: 'Finding 7'})).toHaveFocus();
    });

    it('gives it to the title once that one was mended', () => {
        render(<Holder />);
        lookAway();
        act(() => filling.turnCheck((view) => ({...view, place: {at: 7, on: false}})));
        act(() => filling.back('checker'));
        expect(screen.getByRole('heading', {name: 'checker'})).toHaveFocus();
    });

    it('ends with the checker, and what was open in it with it; a hidden panel keeps that', () => {
        render(<Holder />);
        lookAway();
        act(() => filling.clear());
        expect(filling.content).toEqual({filling: null, ways: [], trail: null});
        expect(filling.checkRef.current.place).toEqual(PLACE);
        lookAway();
        act(() => filling.endCheck());
        expect(filling.content).toEqual({filling: null, ways: [], trail: null});
        expect(filling.checkRef.current).toEqual({open: null, spans: {}, place: null});
        expect(filling.check).toBe(filling.checkRef.current);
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
        act(() => filling.selected('led'));
    };

    it('gives the focus to the name that was pressed', () => {
        render(<Holder />);
        reach();
        expect(filling.content).toEqual({filling: null, ways: ['list'], trail: TRAIL});
        act(() => filling.back('list'));
        expect(screen.getByRole('button', {name: '8'})).toHaveFocus();
    });

    it('gives it to the title when that name is no longer listed', () => {
        render(<Holder />);
        act(() => filling.open('list'));
        act(() => filling.leave({shown: 50, name: '9'}));
        act(() => filling.selected('led'));
        act(() => filling.back('list'));
        expect(screen.getByRole('heading', {name: 'list'})).toHaveFocus();
    });

    it('is taken by the legend\'s button too, which opens a list from its start only when none was left', () => {
        render(<Holder />);
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: 'list', ways: [], trail: null});
        expect(screen.getByRole('heading', {name: 'list'})).toHaveFocus();
        act(() => filling.leave(TRAIL));
        act(() => filling.selected('led'));
        screen.getByRole('button', {name: 'List'}).focus();
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: 'list', ways: [], trail: TRAIL});
        expect(screen.getByRole('button', {name: '8'})).toHaveFocus();
        // Pressed on an open list it closes it, and keeps the focus.
        screen.getByRole('button', {name: 'List'}).focus();
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: null, ways: [], trail: null});
        expect(screen.getByRole('button', {name: 'List'})).toHaveFocus();
        // The checker is no list: one is opened over it.
        act(() => filling.open('checker'));
        act(() => filling.toggleList());
        expect(filling.content).toEqual({filling: 'list', ways: ['checker'], trail: null});
    });

    it('is gone with another selection, another lens, and a hidden panel', () => {
        render(<Holder />);
        [() => filling.selected('chosen'), () => filling.dropList(), () => filling.clear()].forEach((end) => {
            reach();
            act(end);
            expect(filling.content).toEqual({filling: null, ways: [], trail: null});
        });
    });
});

describe('the picks', () => {
    it('fill the panel by being there, taking the focus from nobody, and give it back with the last of them', () => {
        const {rerender} = render(<Holder />);
        screen.getByRole('button', {name: 'Lens'}).focus();
        rerender(<Holder picked={[1]} />);
        expect(filling.content.filling).toBe('picks');
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveFocus();
        rerender(<Holder />);
        expect(filling.content).toEqual({filling: null, ways: [], trail: null});
    });

    it('are gone back to at the name pressed, and start anew with the next ones', () => {
        const {rerender} = render(<Holder picked={[1, 2]} />);
        act(() => {
            filling.leavePicks({shown: 50, name: '2'});
            filling.selected('led');
        });
        expect(filling.content).toEqual({filling: null, ways: ['picks'], trail: null});
        act(() => filling.back('picks'));
        expect(screen.getByRole('button', {name: 'Pick 2'})).toHaveFocus();
        rerender(<Holder />);
        rerender(<Holder picked={[2]} />);
        expect([filling.content.filling, filling.picktrail]).toEqual(['picks', null]);
    });

    it('wait behind the checker, until something is selected', () => {
        const {rerender} = render(<Holder />);
        act(() => filling.open('checker'));
        rerender(<Holder picked={[1]} />);
        act(() => filling.pickedOn());
        expect(filling.content.filling).toBe('checker');
        act(() => filling.endCheck());
        expect(filling.content.filling).toBe('picks');
        act(() => filling.open('checker'));
        act(() => filling.selected('led'));
        act(() => filling.endCheck());
        expect(filling.content).toEqual({filling: null, ways: ['picks'], trail: null});
        act(() => filling.pickedOn());
        expect(filling.content.filling).toBe('picks');
    });

    it('are listed by the dock\'s button, the focus on their heading, and put aside by it, the focus staying there', () => {
        render(<Holder picked={[1]} />);
        act(() => filling.togglePicks(false));
        expect([filling.content.filling, filling.content.asked]).toEqual(['picks', true]);
        expect(screen.getByRole('heading', {name: 'picks'})).toHaveFocus();
        screen.getByRole('button', {name: 'List'}).focus();
        act(() => filling.togglePicks(true));
        expect([filling.content.ways, filling.content.asked]).toEqual([['picks'], undefined]);
        expect(screen.getByRole('button', {name: 'List'})).toHaveFocus();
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
        expect(filling.content).toEqual({filling: null, ways: [], trail: null});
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
