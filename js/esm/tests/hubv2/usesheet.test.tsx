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
 * Tests for the panel's sheet: when it rises and goes down, where the focus goes each time, what an answer that comes late may do,
 * and what a finger's drag comes to. Over the dialogue it is drawn in and what fills the panel, since the three share the focus.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {act, createEvent, fireEvent, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {mayLand} from '../../src/hubv2/focusreturn';
import {NONE, addTo} from '../../src/hubv2/multiselect';
import PanelSheet from '../../src/hubv2/PanelSheet';
import {endOf} from '../../src/hubv2/sheetdrag';
import type {Labels} from '../../src/hubv2/strings';
import {SheetCross} from '../../src/hubv2/Panel';
import {useEmptied, useFilling} from '../../src/hubv2/usefilling';
import type {FillingState} from '../../src/hubv2/usefilling';
import {DOWN, forgetWay, landing, tellsWay, useSheet} from '../../src/hubv2/usesheet';
import type {Sheet, SheetHost} from '../../src/hubv2/usesheet';

const labels = new Proxy({} as Labels, {get: (words, key) => (key === 'core:closebuttontitle' ? 'Close' : String(key))});
const onAway = jest.fn();
const landed = jest.fn();
let filling: FillingState;
let sheet: Sheet;
const pickedRef = {current: NONE};

/** What a test says of the page. */
type Page = {stacked?: boolean, emptied?: boolean, picked?: number[]};

/**
 * A narrow workspace: the peek's button, the view options, the legend's button and a search beside the panel, which describes a
 * competency or has what fills it, in the sheet.
 *
 * @param {object} props The page.
 * @returns {ReactNode} It.
 */
const Holder = ({stacked = true, emptied = false, picked = []}: Page): ReactNode => {
    const places = {
        heading: useRef<HTMLHeadingElement>(null), summary: useRef<HTMLHeadingElement>(null),
        listbutton: useRef<HTMLButtonElement>(null), lensbutton: useRef<HTMLButtonElement>(null),
    };
    const name = useRef<HTMLHeadingElement>(null);
    const host = useRef<SheetHost | null>(null);
    pickedRef.current = addTo(NONE, picked);
    sheet = useSheet(stacked, host);
    filling = useFilling(places, {picked: pickedRef.current, pickedRef}, {
        stacked, open: sheet.open, raise: () => sheet.raise('filled'),
        over: (what, itself) => sheet.lower('ended', what, itself),
    });
    useEmptied(filling, emptied);
    host.current = {
        name: () => name.current, heading: () => places.heading.current, summary: () => places.summary.current, onAway,
        land: (place) => {
            landed(place);
            (document.querySelector(`[data-place="${place.to}"]`) as HTMLElement | null)?.focus();
        },
    };
    const what = filling.content.filling;
    const panel = what === null ? (
        <section>
            <h3 ref={name} tabIndex={-1}>Domain A</h3>
            <h4 ref={places.summary} tabIndex={-1}>Summary</h4>
            <SheetCross labels={labels} onClose={() => sheet.lower('down')} />
        </section>
    ) : (
        <section data-region={what === 'list' ? 'lens' : what}>
            <h4 ref={places.heading} tabIndex={-1}>{`The ${what}`}</h4>
            <button type="button" aria-current="true">Pressed</button>
            <button type="button" onClick={() => ({
                checker: filling.endCheck, list: () => filling.closeList(), picks: () => sheet.lower('down'),
            }[what]())}>Cross</button>
        </section>
    );
    return (
        <>
            <button type="button" data-place="foot" onClick={() => {
                filling.describe();
                sheet.raise('name');
            }}>Peek</button>
            <button type="button" data-place="view">Options</button>
            <button ref={places.listbutton} type="button" data-place="legend">List</button>
            <button type="button" data-place="stop">Row</button>
            <input aria-label="Search" />
            {sheet.open ? (
                <PanelSheet label="Domain A" sheet={sheet} onClose={() => sheet.lower('down')}>{panel}</PanelSheet>
            ) : null}
        </>
    );
};

const button = (name: string): HTMLElement => screen.getByRole('button', {name, hidden: true});

beforeEach(() => jest.clearAllMocks());

describe('the sheet rises', () => {
    it('by the peek, with the focus on the name, and what filled the panel waits', () => {
        render(<Holder />);
        act(() => filling.open('checker', {quiet: true}));
        fireEvent.click(button('Peek'));
        expect(screen.getByRole('dialog', {name: 'Domain A'})).toBeInTheDocument();
        expect(screen.getByRole('heading', {name: 'Domain A', level: 3})).toHaveFocus();
        expect(filling.content).toMatchObject({filling: null, ways: ['checker']});
    });

    it.each([
        ['the checker', () => filling.open('checker'), 'The checker'],
        ['a lens\'s list', () => filling.toggleList(), 'The list'],
        ['the picks', () => filling.togglePicks(false), 'The picks'],
    ])('by what fills it, with the focus on its heading: %s', (what, open, heading) => {
        render(<Holder picked={[3]} />);
        act(open);
        expect(screen.getByRole('heading', {name: heading})).toHaveFocus();
    });

    it('by the way back, with the focus on what was pressed last', () => {
        render(<Holder />);
        act(() => filling.open('checker', {quiet: true}));
        act(() => filling.back('checker'));
        expect(button('Pressed')).toHaveFocus();
    });

    it('for the summary, with the focus on its title', () => {
        render(<Holder />);
        act(() => sheet.raise('summary'));
        expect(screen.getByRole('heading', {name: 'Summary'})).toHaveFocus();
    });

    it('never by a selection or by the next finding, whose panel is lowered, nor at the panel\'s side', () => {
        const {rerender} = render(<Holder />);
        act(() => filling.selected('chosen'));
        act(() => filling.open('checker', {quiet: true}));
        act(() => filling.selected('led'));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(filling.content).toMatchObject({filling: null, ways: ['checker']});
        rerender(<Holder stacked={false} />);
        act(() => filling.open('checker'));
        expect([screen.queryByRole('dialog'), filling.content.filling]).toEqual([null, 'checker']);
        // The page made narrow brings nothing up by itself.
        rerender(<Holder />);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('keeps the page behind it from scrolling, and lets it go', () => {
        render(<Holder />);
        fireEvent.click(button('Peek'));
        expect(document.body).toHaveClass('local-dimensions-hubv2-held');
        act(() => sheet.lower('down'));
        expect(document.body).not.toHaveClass('local-dimensions-hubv2-held');
    });
});

describe('the sheet goes down', () => {
    it.each([
        ['Escape', () => fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'})],
        ['a press on the veil', () => fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement)],
        ['the cross of what is described', () => fireEvent.click(button('Close'))],
    ])('by the person, to the peek: %s', (what, close) => {
        render(<Holder />);
        fireEvent.click(button('Peek'));
        onAway.mockClear();
        close();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(button('Peek')).toHaveFocus();
        expect(onAway).toHaveBeenCalledTimes(1);
    });

    it('to the peek, whatever had the focus as it rose', () => {
        render(<Holder />);
        screen.getByRole('textbox', {name: 'Search'}).focus();
        act(() => sheet.raise('summary'));
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        expect(button('Peek')).toHaveFocus();
    });

    it('with Escape over what fills it, which can be gone back to', () => {
        render(<Holder />);
        act(() => filling.open('checker'));
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        expect(filling.content).toMatchObject({filling: null, ways: ['checker']});
        expect(button('Peek')).toHaveFocus();
    });

    it.each([
        ['the checker\'s, to the view options', () => filling.open('checker'), [], 'Options', []],
        ['a list\'s, to the legend', () => filling.open('list'), [], 'List', []],
        ['the picks\', to the dock, and they stay', () => filling.togglePicks(false), [3], 'Peek', ['picks']],
    ] as [string, () => void, number[], string, string[]][])('by the cross of what fills it: %s', (
        what, open, picked, place, ways
    ) => {
        render(<Holder picked={picked} />);
        act(open);
        fireEvent.click(button('Cross'));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(button(place)).toHaveFocus();
        expect(filling.content).toMatchObject({filling: null, ways});
    });

    it('once what fills it ends by itself, and only then gives the focus', () => {
        const {rerender} = render(<Holder />);
        act(() => filling.open('list'));
        onAway.mockClear();
        rerender(<Holder emptied />);
        expect([screen.queryByRole('dialog'), landed.mock.calls]).toEqual([null, [[{to: 'legend'}]]]);
        expect(button('List')).toHaveFocus();
        // What was asked for in it is still wanted: nobody put it down.
        expect(onAway).not.toHaveBeenCalled();
    });

    it('with the last of the picks it lists, to the panes', () => {
        const {rerender} = render(<Holder picked={[3]} />);
        act(() => filling.togglePicks(false));
        rerender(<Holder picked={[]} />);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(landed.mock.calls).toEqual([[{to: 'stop'}]]);
    });

    it('as a competency it led to is selected, to that one, with the way back', () => {
        render(<Holder />);
        act(() => filling.open('checker'));
        act(() => {
            filling.selected('led');
            sheet.lower('led');
        });
        expect(landed.mock.calls).toEqual([[{to: 'item', key: null}]]);
        expect(filling.content).toMatchObject({filling: null, ways: ['checker']});
    });

    it('as the page is made wide, or something else has the person, and gives the focus to nobody', () => {
        const {rerender} = render(<Holder />);
        fireEvent.click(button('Peek'));
        rerender(<Holder stacked={false} />);
        rerender(<Holder />);
        expect(screen.queryByRole('dialog')).toBeNull();
        fireEvent.click(button('Peek'));
        act(() => sheet.lower('asked'));
        expect(landed).not.toHaveBeenCalled();
    });

    it('to the item whose menu it was opened from, however it is put down', () => {
        expect(landing({...DOWN, item: 'c5'}, 'down', null)).toEqual({to: 'item', key: 'c5'});
        expect(landing(DOWN, 'down', null)).toEqual({to: 'foot'});
    });

    it('once, and gives nothing on when it is down already', () => {
        render(<Holder />);
        act(() => sheet.lower('down'));
        expect([onAway.mock.calls.length, landed.mock.calls.length]).toEqual([0, 0]);
    });
});

describe('an answer that comes once the sheet is gone', () => {
    it('takes a focus that is on nothing or in the sheet, and none that the person gave to something else', () => {
        const [box, had, field] = ['div', 'button', 'input'].map((tag) => document.createElement(tag));
        box.append(had);
        document.body.append(box, field);
        expect([mayLand({had, sheet: box}, had), mayLand({had, sheet: box}, document.body)]).toEqual([true, true]);
        box.remove();
        // What had it is gone, which says nothing here: the control is a walk from the panes, whose layer took it.
        expect([mayLand({had, sheet: box}, field), mayLand({had, sheet: null}, field)]).toEqual([false, true]);
        // One that began on a card that went, with the focus given on by the map; and a person's own way to that one, or from it.
        const [card, heir] = [document.createElement('div'), document.createElement('div')];
        document.body.append(card, heir);
        const walk = {had: card, sheet: null};
        expect([mayLand(walk, heir), mayLand(walk, heir, {from: card, to: heir}), mayLand(walk, heir, {from: box, to: heir}),
            mayLand(walk, field, {from: card, to: heir})]).toEqual([false, true, false, false]);
    });
});

describe('the way to the details', () => {
    it('is told once a visit', () => {
        forgetWay();
        expect([tellsWay(), tellsWay()]).toEqual([true, false]);
    });

    it.each(['en', 'pt_br'])('names the button by its own words, and no menu, which a reader is shown no button of: %s', (lang) => {
        const file = readFileSync(join(__dirname, '../../../../lang', lang, 'local_dimensions.php'), 'utf8');
        const [hint, see, open] = ['hint', 'see', 'open'].map((key) =>
            new RegExp(`\\['hubv2_sheet_${key}'\\] = '(.*)';`).exec(file)?.[1] ?? '');
        expect(see).not.toBe('');
        expect(hint).toContain(`“${see}”`);
        expect(open.startsWith(see)).toBe(true);
        expect(hint).not.toMatch(/menu/i);
    });
});

describe('a drag', () => {
    it.each([
        // From, how far down, in how long, and what it comes to.
        ['peek', -24, 900, 'rises'], ['peek', -23, 10, 'stays'], ['peek', 200, 100, 'stays'],
        ['sheet', 64, 900, 'falls'], ['sheet', 63, 900, 'stays'],
        ['sheet', 16, 31, 'falls'], ['sheet', 16, 32, 'stays'], ['sheet', 15, 1, 'stays'], ['sheet', -200, 100, 'stays'],
    ] as ['peek' | 'sheet', number, number, string][])('from the %s by %d in %d ms', (from, dy, dt, end) => {
        expect(endOf({from, dy, dt})).toBe(end);
    });

    /**
     * Move a pointer over an element and let it go.
     *
     * @param {HTMLElement} element The element.
     * @param {number} dy How far down.
     * @param {string} pointerType What points.
     * @returns {void}
     */
    const swipe = (element: HTMLElement, dy: number, pointerType: string = 'touch'): void => {
        const way = [['pointerDown', 0, 0], ['pointerMove', dy / 2, 400], ['pointerMove', dy, 800], ['pointerUp', dy, 900]];
        way.forEach(([type, y, at]) => {
            const event = createEvent[type as 'pointerDown'](element);
            Object.entries({pointerType, pointerId: 1, isPrimary: true, clientY: 100 + Number(y), timeStamp: 1000 + Number(at)})
                .forEach(([key, value]) => Object.defineProperty(event, key, {value}));
            fireEvent(element, event);
        });
    };

    it('of the grip puts the sheet down with a finger, never with a mouse, nor by its body', () => {
        render(<Holder />);
        fireEvent.click(button('Peek'));
        const grip = document.querySelector('.local-dimensions-hubv2-sheet-band') as HTMLElement;
        swipe(grip, 90, 'mouse');
        swipe(screen.getByRole('heading', {name: 'Summary'}), 90);
        swipe(grip, 40);
        expect(screen.getByRole('dialog').style.transform).toBe('');
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        swipe(grip, 90);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(button('Peek')).toHaveFocus();
    });

    /**
     * Click on an element at a moment, in the clock of the swipes, whose finger goes up at 1900.
     *
     * @param {HTMLElement} element The element.
     * @param {number} timeStamp The moment.
     * @returns {void}
     */
    const click = (element: HTMLElement, timeStamp: number): void => {
        const event = createEvent.click(element);
        Object.defineProperty(event, 'timeStamp', {value: timeStamp});
        fireEvent(element, event);
    };

    it('goes on, and gives the sheet its place back, though a second finger comes down in it and goes up', () => {
        render(<Holder />);
        fireEvent.click(button('Peek'));
        const grip = document.querySelector('.local-dimensions-hubv2-sheet-band') as HTMLElement;
        const send = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', element: HTMLElement, pointerId: number, clientY: number):
            void => {
            const event = createEvent[type](element);
            Object.entries({pointerType: 'touch', pointerId, isPrimary: pointerId === 1, clientY, timeStamp: 1000 + clientY})
                .forEach(([key, value]) => Object.defineProperty(event, key, {value}));
            fireEvent(element, event);
        };
        send('pointerDown', grip, 1, 100);
        send('pointerMove', grip, 1, 140);
        expect(screen.getByRole('dialog').style.transform).toBe('translateY(40px)');
        const body = screen.getByRole('heading', {name: 'Summary'});
        send('pointerDown', body, 2, 300);
        send('pointerUp', body, 2, 300);
        send('pointerUp', grip, 1, 110);
        expect(screen.getByRole('dialog').style.transform).toBe('');
    });

    it('that stays keeps its own click and no later one: the next tap in the sheet, or a key, does what it says', () => {
        render(<Holder />);
        fireEvent.click(button('Peek'));
        const grip = document.querySelector('.local-dimensions-hubv2-sheet-band') as HTMLElement;
        const cross = document.querySelector('[data-action="close-sheet"]') as HTMLElement;
        // The control: the click of that same release is nobody's.
        swipe(grip, 40);
        click(cross, 1910);
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        // A tap anywhere in the sheet is another press, however soon it comes.
        swipe(grip, 40);
        fireEvent.pointerDown(cross);
        click(cross, 1950);
        expect(screen.queryByRole('dialog')).toBeNull();
        // A key gives a click and no press.
        fireEvent.click(button('Peek'));
        swipe(document.querySelector('.local-dimensions-hubv2-sheet-band') as HTMLElement, 40);
        click(document.querySelector('[data-action="close-sheet"]') as HTMLElement, 2400);
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
