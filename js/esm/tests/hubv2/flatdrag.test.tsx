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
 * Tests of the drag in a list with no levels, the option of the outline's: where a drop lands, by every row and both its halves,
 * and that a rest opens nothing there.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {DWELL_MS, flatTarget} from '../../src/hubv2/droptarget';
import {outlineRows} from '../../src/hubv2/outlinerows';
import {ROOT, createTree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import {QUICK, useTreeDrag} from '../../src/hubv2/usetreedrag';
import type {DragHost, TreeDrag} from '../../src/hubv2/usetreedrag';

const IDS = [1, 2, 3, 4, 5, 6];
const at = (row: number, ratio: number) => ({row, ratio, climb: 0});

describe('a place in a list with no levels', () => {
    it('is before a row by its upper half and after it by its lower, from wherever the one dragged comes', () => {
        const halves = IDS.flatMap((over, row) => [0, 0.49, 0.5, 1].map((ratio) => ({over, row, ratio})));
        for (const [own, source] of IDS.entries()) {
            const others = IDS.filter((id) => id !== source);
            for (const {over, row, ratio} of halves) {
                const slot = ratio < 0.5 ? row : row + 1;
                const position = others.indexOf(over) + (ratio < 0.5 ? 0 : 1);
                expect(flatTarget(IDS, source, at(row, ratio))).toEqual(slot === own || slot === own + 1 ? {kind: 'same'}
                    : {kind: 'place', line: {row: slot - 1, level: 2}, inside: null, total: 6,
                        place: {parent: ROOT, position, after: others[position - 1] ?? null, before: others[position] ?? null}});
            }
        }
    });

    it('is the end under the last row, and none off the list or for what is not in it', () => {
        expect(flatTarget(IDS, 2, 'below')).toMatchObject({kind: 'place', line: {row: 5},
            place: {position: 5, after: 6, before: null}});
        expect(flatTarget(IDS, 6, 'below')).toEqual({kind: 'same'});
        expect(flatTarget(IDS, 2, null)).toEqual({kind: 'none'});
        expect(flatTarget(IDS, 9, at(1, 0))).toEqual({kind: 'none'});
    });
});

describe('a rest on a row', () => {
    const HEIGHT = 36;
    const node = (id: number): StructureNode =>
        ({id, parentid: ROOT, shortname: `C${id}`, idnumber: '', haschildren: true, canmanage: true} as StructureNode);
    const tree = createTree({items: IDS.map(node), total: IDS.length});
    const open = jest.fn();
    let drag: TreeDrag;

    /** Six closed branches, as a tree or as a list that knows the tree all the same: what opens is the option's to say. */
    const Fixture = ({flat}: {flat: boolean}): ReactNode => {
        const list = useRef<HTMLUListElement>(null);
        const host = useRef<DragHost | null>(null);
        const rows = outlineRows(tree, 'F').slice(1);
        drag = useTreeDrag(list, useRef<HTMLDivElement>(null), host, rows, false);
        const ways = {rtl: false, bar: () => null, began: jest.fn(), ended: jest.fn(), select: jest.fn(), drop: jest.fn(),
            cancelled: jest.fn(), rows, tree, open, more: jest.fn()};
        host.current = flat ? {...ways, flat: IDS} as DragHost : ways;
        const boxed = (top: number, height: number) => (element: HTMLElement | null): void => {
            if (element) {
                element.getBoundingClientRect = () => ({left: 0, right: 300, top, height, bottom: top + height}) as DOMRect;
            }
        };
        return (
            <ul ref={(element) => {
                list.current = element;
                boxed(0, 400)(element);
            }}>
                {rows.map((row, index) => (
                    <li key={row.key} data-key={flat ? row.id : row.key} ref={boxed(index * HEIGHT, HEIGHT)}
                        onPointerDown={(event) => drag.press(row.id, event)}>{row.id}</li>
                ))}
            </ul>
        );
    };

    const send = (type: string, target: Element, clientY: number, buttons = 1): void => {
        const event = new MouseEvent(type, {bubbles: true, button: 0, buttons, clientX: 150, clientY});
        Object.defineProperties(event, {pointerType: {value: 'mouse'}, pointerId: {value: 1},
            timeStamp: {value: Math.round(performance.now())}});
        act(() => {
            target.dispatchEvent(event);
        });
    };

    afterEach(() => jest.useRealTimers());

    it.each([[false, [[4]]], [true, []]])('opens a closed branch of a tree alone (a list: %s)', (flat, opened) => {
        jest.useFakeTimers();
        jest.advanceTimersByTime(1000);
        open.mockReset();
        const {container} = render(<Fixture flat={flat} />);
        send('pointerdown', container.querySelectorAll('li')[0], HEIGHT / 2);
        act(() => {
            jest.advanceTimersByTime(QUICK);
        });
        send('pointermove', document.body, HEIGHT * 3.5);
        expect(drag.dragged?.target.kind).toBe('place');
        act(() => {
            jest.advanceTimersByTime(DWELL_MS + 1);
        });
        expect(open.mock.calls).toEqual(opened);
        send('pointerup', document.body, HEIGHT * 3.5, 0);
        act(() => {
            jest.advanceTimersByTime(1);
        });
    });
});
