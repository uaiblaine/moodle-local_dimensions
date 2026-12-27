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
 * The toolbar of a relation's line (LineTools.tsx): what it holds for one relation, for one that leads elsewhere, for several and
 * for a reader, that a name is text, where the focus goes, and what a press or a key that was meant for something else does not do.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, createEvent, fireEvent, render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import LineTools, {PAGE} from '../../src/hubv2/LineTools';
import type {LineToolsProps} from '../../src/hubv2/LineTools';
import {curveOf} from '../../src/hubv2/relationline';
import {pairName} from '../../src/hubv2/relationlines';
import type {Pair} from '../../src/hubv2/relationlines';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {watchLayers} from './layers';

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_line_name': 'Relation between {$a->a} and {$a->b}', 'hubv2_line_goto': 'Go to {$a}', 'hubv2_line_undo': 'Undo relation',
    'hubv2_line_undo_of': 'Undo {$a->a} and {$a->b}', 'hubv2_line_away': '{$a} relations', 'hubv2_line_open': 'Open the branches',
    'hubv2_a11y_position': '{$a->position} of {$a->total}', 'hubv2_line_next': 'Next', 'hubv2_line_unread': 'UNREAD',
    'hubv2_insights_retry': 'Try again', 'hubv2_loadmore': 'Load {$a} more', 'core:loading': 'Loading',
} as unknown as Labels;

const BOX = {x: 0, y: 0, width: 232, height: 72};
const curve = curveOf(BOX, {...BOX, y: 100}, {rtl: false, followed: false, lane: 0, away: false});
const did = {go: jest.fn(), undo: jest.fn(), branches: jest.fn(), next: jest.fn(), list: jest.fn(), away: jest.fn(),
    retry: jest.fn(), pressed: jest.fn()};
const canvas = createRef<HTMLDivElement>();
// How the map stands, and how large the toolbar is drawn.
let view = {x: 0, y: 0, zoom: 1};
let size = [0, 0];
// The opening that had the focus last.
let claimed = 0;

// The same at every drawing, as the workspace has them.
const POSITIONS = {};
const read = () => view;
const subscribe = () => () => undefined;

/** What the tests change of the props. */
type Case = {rtl?: boolean, middle?: number, pairs?: Pair[], away?: boolean, among?: string[], serial?: number,
    unread?: number[], failed?: boolean, canmanage?: boolean, out?: Pair[], foot?: boolean, stands?: string,
    names?: Record<number, string>, line?: LineToolsProps['open']['line']};

/**
 * The toolbar on a map as wide as one likes.
 *
 * @param {object} given What is not as usual.
 * @returns {ReactNode} It.
 */
const tools = (given: Case = {}): ReactNode => {
    const {pairs = [[1, 2]], away = false, among = ['x'], serial = 1, unread = [], failed = false, canmanage = true,
        out = [], rtl = false, middle = 50} = given;
    const line = given.line ?? {key: among[0], from: 'c1', to: 'c2', pairs, away, curve: {...curve, middle: {x: 500, y: middle}}};
    const props: LineToolsProps = {
        labels, rtl, canmanage, out: new Set(out.map((pair) => pairName(...pair))),
        foot: given.foot ?? false, stands: given.stands ?? '', low: false, canvas, positions: POSITIONS,
        open: {key: among[0], among, from: null, serial, index: 0, line, round: among.length > 1 ? [line] : []},
        names: {of: (id) => (unread.includes(id) ? null : {name: given.names?.[id] ?? `C${id}`, idnumber: `ID${id}`}), failed,
            retry: did.retry},
        read, subscribe,
        onPressed: did.pressed, onGo: did.go, onUndo: did.undo, onBranches: did.branches, onNext: did.next,
        onList: did.list, onAway: did.away,
        claims: (asked) => {
            const first = asked !== claimed;
            claimed = asked;
            return first;
        },
    };
    return (
        <div ref={canvas} className="local-dimensions-hubv2-canvas">
            <div className="react-flow" />
            {given.foot ? <div><LineTools {...props} /></div> : <LineTools {...props} />}
        </div>
    );
};

const toolbar = () => screen.getByRole('toolbar');
const buttons = () => within(toolbar()).getAllByRole('button')
    .map((button) => button.getAttribute('aria-label') ?? button.textContent);

beforeEach(() => {
    Object.values(did).forEach((mock) => mock.mockClear());
    claimed = 0;
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {configurable: true, get: () => 1000});
});
afterEach(() => {
    delete (HTMLElement.prototype as {clientWidth?: number}).clientWidth;
});

describe('what it holds', () => {
    it.each<[string, Case, string[], string]>([
        ['one relation', {}, ['Go to C1', 'Go to C2', 'Undo relation'], 'Undo relation'],
        ['one that leads elsewhere', {away: true}, ['Go to C1', 'Go to C2', 'Open the branches', 'Undo relation'], 'Undo relation'],
        ['several', {away: true, pairs: [[1, 2], [3, 4]]}, ['2 relations', 'Open the branches'], '2 relations'],
        ['one of several lines within reach', {among: ['x', 'y', 'z']}, ['Go to C1', 'Go to C2', 'Undo relation', '1 of 3, Next'],
            'Undo relation'],
        ['one, for a reader', {canmanage: false}, ['Go to C1', 'Go to C2'], 'Go to C1'],
        ['one that leads elsewhere, for a reader', {canmanage: false, away: true}, ['Go to C1', 'Go to C2', 'Open the branches'],
            'Go to C1'],
        ['one whose names could not be read', {failed: true, unread: [2], away: true}, ['Try again', 'Open the branches'],
            'Try again'],
    ])('of %s', (name, given, expected, first) => {
        render(tools(given));
        expect(buttons()).toEqual(expected);
        // The focus tells a screen reader of it, and it is one Tab stop.
        expect(document.activeElement).toHaveAccessibleName(first);
        const stops = within(toolbar()).getAllByRole('button').filter((button) => button.tabIndex === 0);
        expect(stops).toEqual([document.activeElement]);
    });

    it('is named after the two, or after how many they are', () => {
        const {rerender} = render(tools());
        expect(toolbar()).toHaveAccessibleName('Relation between C1 and C2');
        rerender(tools({pairs: [[1, 2], [3, 4]], away: true}));
        expect(toolbar()).toHaveAccessibleName('2 relations');
        rerender(tools({failed: true, unread: [1]}));
        expect(toolbar()).toHaveAccessibleName('UNREAD');
    });

    it('is laid out first where it goes on the map, and moved from there', () => {
        // The map is there before its line is pressed.
        const {rerender} = render(<div ref={canvas} className="local-dimensions-hubv2-canvas" />);
        const anew = watchLayers();
        rerender(tools());
        expect(anew(toolbar())).toBe(true);
        (document.activeElement as HTMLElement).blur();
        const moved = watchLayers();
        rerender(tools({stands: 'another'}));
        expect(moved(toolbar())).toBe(false);
    });

    it('draws a name as text, whatever it is', () => {
        render(tools({names: ['', '<b>bold</b><img src=x onerror=alert(1)>']}));
        expect(toolbar().querySelector('b, img')).toBeNull();
        expect(within(toolbar()).getByText('<b>bold</b><img src=x onerror=alert(1)>')).toBeInTheDocument();
    });
});

describe('undoing', () => {
    it('waits for both names, and keeps the focus meanwhile', () => {
        const {rerender} = render(tools({unread: [2]}));
        const undo = () => screen.getByRole('button', {name: 'Undo relation'});
        expect(undo()).toHaveFocus();
        expect(undo()).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(undo());
        expect(did.undo).not.toHaveBeenCalled();
        expect(toolbar()).toHaveAccessibleName('Loading');
        rerender(tools());
        fireEvent.click(undo());
        expect(did.undo.mock.calls).toEqual([[[1, 2]]]);
    });

    it('is not asked for twice while it is out', () => {
        render(tools({out: [[2, 1]]}));
        fireEvent.click(screen.getByRole('button', {name: 'Undo relation'}));
        expect(did.undo).not.toHaveBeenCalled();
    });

    it('is not what the second click of a double click on the line does, and is what a later one does', () => {
        render(tools());
        const undo = screen.getByRole('button', {name: 'Undo relation'});
        const click = (detail: number, later: number) => {
            const event = createEvent.click(undo, {detail});
            Object.defineProperty(event, 'timeStamp', {value: performance.now() + later});
            fireEvent(undo, event);
        };
        click(2, 0);
        expect(did.undo).not.toHaveBeenCalled();
        click(2, 600);
        click(1, 0);
        expect(did.undo).toHaveBeenCalledTimes(2);
    });

    it('is not what a key still held does', () => {
        render(tools());
        // What the browser would make a click of is stopped.
        expect(fireEvent.keyDown(screen.getByRole('button', {name: 'Undo relation'}), {key: 'Enter', repeat: true})).toBe(false);
        expect(fireEvent.keyDown(screen.getByRole('button', {name: 'Undo relation'}), {key: 'Enter'})).toBe(true);
    });
});

describe('drawn anew, as when it goes to the map\'s foot', () => {
    it('takes the focus from nobody, and has it still when it had it', () => {
        const {unmount} = render(tools());
        expect(screen.getByRole('button', {name: 'Undo relation'})).toHaveFocus();
        unmount();
        // It had it, and it is on nothing now.
        const again = render(<>{tools()}<button>zoom</button></>);
        expect(screen.getByRole('button', {name: 'Undo relation'})).toHaveFocus();
        act(() => screen.getByText('zoom').focus());
        again.rerender(<><button>zoom</button></>);
        act(() => screen.getByText('zoom').focus());
        again.rerender(<><button>zoom</button>{tools()}</>);
        expect(screen.getByText('zoom')).toHaveFocus();
    });
});

describe('the keys', () => {
    it('walk its buttons, round, and leave the rest to the page', () => {
        render(tools({away: true}));
        const press = (key: string) => fireEvent.keyDown(document.activeElement as Element, {key});
        press('ArrowRight');
        expect(document.activeElement).toHaveAccessibleName('Go to C1');
        press('ArrowLeft');
        expect(document.activeElement).toHaveAccessibleName('Undo relation');
        press('Home');
        expect(document.activeElement).toHaveAccessibleName('Go to C1');
        expect(press('Escape')).toBe(true);
    });

    it('keep the focus on the button that goes on, and give it to the first thing to do as another line is opened', () => {
        const {rerender} = render(tools({among: ['x', 'y']}));
        const next = screen.getByRole('button', {name: '1 of 2, Next'});
        act(() => next.focus());
        fireEvent.click(next);
        expect(did.next).toHaveBeenCalled();
        rerender(tools({among: ['y', 'x'], pairs: [[3, 4]]}));
        expect(document.activeElement).toHaveAccessibleName('1 of 2, Next');
        rerender(tools({among: ['x', 'y'], serial: 2}));
        expect(document.activeElement).toHaveAccessibleName('Undo relation');
    });
});

describe('going on to the next line', () => {
    beforeEach(() => {
        view = {x: 0, y: 0, zoom: 1};
        jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => size[0]);
        jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => size[1]);
        jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
            .mockReturnValue({left: 0, top: 0, right: 1000, bottom: 700, width: 1000, height: 700} as DOMRect);
    });
    afterEach(() => jest.restoreAllMocks());

    /**
     * Open a line, go on to another whose toolbar is of another size and whose middle is further down, and read where the toolbar
     * is.
     *
     * @param {object} given Which click of the mouse presses the button, 0 for a key; and whether the page is right to left.
     * @returns {object} The lower corner at the toolbar's end before and after, and what draws it again.
     */
    const goOn = ({detail, rtl = false}: {detail: number, rtl?: boolean}) => {
        const corner = (): number[] => {
            const {left, top} = toolbar().style;
            return [parseFloat(left) + (rtl ? 0 : size[0]), parseFloat(top) + size[1]];
        };
        size = [500, 40];
        // The map is there before any line of it is opened.
        const {rerender} = render(<div ref={canvas}><div className="react-flow" /></div>);
        rerender(tools({rtl, among: ['x', 'y'], middle: 200}));
        const before = corner();
        fireEvent.click(screen.getByRole('button', {name: '1 of 2, Next'}), {detail});
        size = [420, 48];
        rerender(tools({rtl, among: ['y', 'x'], middle: 500}));
        return {before, after: corner(), corner, rerender};
    };

    it.each([[false], [true]])('with the pointer leaves the button under it (right to left: %s)', (rtl) => {
        const {before, after, corner, rerender} = goOn({detail: 1, rtl});
        expect(after).toEqual(before);
        // Until the map moves, or another line is opened.
        view = {x: 0, y: 60, zoom: 1};
        rerender(tools({rtl, among: ['y', 'x'], middle: 500}));
        expect(corner()[1]).toBe(584);
        rerender(tools({rtl, among: ['x', 'y'], middle: 200, serial: 2}));
        expect(corner()[1]).toBe(284);
    });

    it('by a key goes to the line, since nothing points at the button', () => {
        const {before, after} = goOn({detail: 0});
        expect([before[1], after[1]]).toEqual([220, 524]);
    });
});

describe('beside what stands at the map\'s foot', () => {
    // The map is 1000 by 700; what stands at its foot begins at `foot`.
    let foot = 640;
    const box = (top: number): DOMRect =>
        ({left: 0, top, right: 1000, bottom: 700, width: 1000, height: 700 - top} as DOMRect);
    beforeEach(() => {
        view = {x: 0, y: 0, zoom: 1};
        size = [400, 40];
        foot = 640;
        jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => size[0]);
        jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => size[1]);
        jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => box(0));
    });
    afterEach(() => jest.restoreAllMocks());

    it('is held over it again as something more comes there, as the message about the last thing done', () => {
        const line = {key: 'x', from: 'c1', to: 'c2', pairs: [[1, 2]] as Pair[], away: false,
            curve: {...curve, middle: {x: 500, y: 600}}};
        const stand = (stands: string): ReactNode => (
            <div className="local-dimensions-hubv2-canvas"><div className="local-dimensions-hubv2-maptools" />
                {tools({line, stands})}</div>
        );
        const {rerender} = render(stand('0'));
        // The map's tools are looked for in the map's own box.
        const below = document.querySelector('.local-dimensions-hubv2-maptools') as HTMLElement;
        below.getBoundingClientRect = () => box(foot);
        canvas.current?.append(below);
        rerender(stand('52'));
        expect(toolbar().style.top).toBe('580px');
        foot = 500;
        rerender(stand('52'));
        expect(toolbar().style.top).toBe('580px');
        rerender(stand('192'));
        expect(toolbar().style.top).toBe('452px');
    });

    it('is as wide there as the foot is, which ends short of the page\'s own button', () => {
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', {configurable: true,
            get(this: HTMLElement) {
                return this.className === 'local-dimensions-hubv2-canvas' ? 560 : 480;
            }});
        const stacked = (): boolean => toolbar().className.includes('--stacked');
        const {rerender} = render(<div ref={canvas} className="local-dimensions-hubv2-canvas" />);
        rerender(tools());
        // 544 on the map, which holds a line of 496, and 480 at its foot, which does not.
        expect(stacked()).toBe(false);
        rerender(tools({foot: true}));
        expect(stacked()).toBe(true);
    });
});

describe('the list of several', () => {
    const several = (count: number): Pair[] => Array.from({length: count}, (nothing, index) => [index + 1, index + 101]);
    const open = () => fireEvent.click(within(toolbar()).getByRole('button', {name: /relations$/}));
    const rows = () => within(screen.getByRole('dialog')).getAllByRole('listitem');

    it('has each with what undoes it, and gives the focus to the first', () => {
        render(tools({pairs: several(3), away: true}));
        open();
        expect(rows().map((row) => row.textContent)).toEqual(['C1C101', 'C2C102', 'C3C103']);
        expect(document.activeElement).toHaveAccessibleName('Undo C1 and C101');
        fireEvent.click(screen.getByRole('button', {name: 'Undo C2 and C102'}));
        expect(did.undo.mock.calls).toEqual([[[2, 102]]]);
        fireEvent.click(within(rows()[2]).getByRole('button', {name: 'Go to C103'}));
        expect(did.go.mock.calls).toEqual([[103]]);
    });

    it('has the names alone for a reader', () => {
        render(tools({pairs: several(2), away: true, canmanage: false}));
        open();
        expect(within(rows()[0]).getAllByRole('button').map((button) => button.getAttribute('aria-label')))
            .toEqual(['Go to C1', 'Go to C101']);
        expect(document.activeElement).toHaveAccessibleName('Go to C1');
    });

    it('undoes one at a press: not the next with a key still held, nor with the second click of a double click', () => {
        const {rerender} = render(tools({pairs: several(3), away: true}));
        open();
        fireEvent.click(document.activeElement as Element, {detail: 1});
        rerender(tools({pairs: [[2, 102], [3, 103]], away: true}));
        const next = document.activeElement as Element;
        expect(next).toHaveAccessibleName('Undo C2 and C102');
        // What a browser presses the button with is the key's default.
        expect([fireEvent.keyDown(next, {key: 'Enter', repeat: true}), fireEvent.keyDown(next, {key: 'Enter'})])
            .toEqual([false, true]);
        fireEvent.click(next, {detail: 2});
        expect(did.undo.mock.calls).toEqual([[[1, 101]]]);
        fireEvent.click(next, {detail: 1});
        expect(did.undo).toHaveBeenCalledTimes(2);
    });

    it('gives the focus to the row that takes the place of the one undone', () => {
        const {rerender} = render(tools({pairs: several(3), away: true}));
        open();
        act(() => screen.getByRole('button', {name: 'Undo C2 and C102'}).focus());
        rerender(tools({pairs: [[1, 101], [3, 103]], away: true}));
        expect(document.activeElement).toHaveAccessibleName('Undo C3 and C103');
        rerender(tools({pairs: [[1, 101]], away: true}));
        // One is left: the toolbar names it, and has the focus.
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(document.activeElement).toHaveAccessibleName('Undo relation');
    });

    it('leaves the key that undoes to the workspace, which says it as one of them is undone, and keeps the others', () => {
        const heard = jest.fn();
        render(<div onKeyDown={heard}>{tools({pairs: several(2), away: true})}</div>);
        open();
        [{key: 'z', ctrlKey: true}, {key: 'z', metaKey: true}, {key: 'z'}, {key: 'Delete'}, {key: 'k', ctrlKey: true}]
            .forEach((key) => fireEvent.keyDown(document.activeElement as Element, key));
        expect(heard.mock.calls.map(([event]) => [event.key, event.ctrlKey || event.metaKey])).toEqual([['z', true], ['z', true]]);
    });

    it('tells of a press on one of its buttons, as the toolbar does of its own: the second click is for nothing else', () => {
        render(tools({pairs: several(2), away: true}));
        fireEvent.click(within(toolbar()).getByRole('button', {name: '2 relations'}), {detail: 1});
        expect(did.pressed).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole('button', {name: 'Undo C2 and C102'}), {detail: 1});
        expect(did.pressed).toHaveBeenCalledTimes(2);
    });

    it('asks for the names of what it shows and no more, a page at a time', () => {
        render(tools({pairs: several(PAGE + 5), away: true}));
        expect(did.list).not.toHaveBeenCalled();
        open();
        expect(did.list.mock.calls.slice(-1)[0][0]).toHaveLength(PAGE);
        fireEvent.click(screen.getByRole('button', {name: 'Load 5 more'}));
        expect(rows()).toHaveLength(PAGE + 5);
        expect(did.list.mock.calls.slice(-1)[0][0]).toHaveLength(PAGE + 5);
        expect(screen.queryByRole('button', {name: /^Load/})).toBeNull();
    });
});

describe('a press elsewhere', () => {
    it('closes it, and one on the map, its list or the message does not', () => {
        render(<>{tools({pairs: [[1, 2], [3, 4]], away: true})}<div data-region="move-toast" /><p>panel</p></>);
        fireEvent.click(within(toolbar()).getByRole('button', {name: '2 relations'}));
        [canvas.current, screen.getByRole('dialog'), document.querySelector('[data-region="move-toast"]')]
            .forEach((element) => fireEvent.pointerDown(element as Element));
        expect(did.away).not.toHaveBeenCalled();
        fireEvent.pointerDown(screen.getByText('panel'));
        expect(did.away).toHaveBeenCalledTimes(1);
    });
});
