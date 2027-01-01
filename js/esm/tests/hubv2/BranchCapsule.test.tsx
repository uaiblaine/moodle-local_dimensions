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
 * Tests for what says over the map that one branch stands alone, and for what became of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import BranchCapsule from '../../src/hubv2/BranchCapsule';
import type {BranchCapsuleProps} from '../../src/hubv2/BranchCapsule';
import type {Rect} from '../../src/hubv2/keynav';
import {TOLD} from '../../src/hubv2/MoveToast';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = {...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_branch_only': 'only {$a}',
    'hubv2_branch_again': 'only {$a} again', 'core:closebuttontitle': 'close'} as unknown as Labels;
const [onLeave, onRetry, onBack, onClose, onTold, onRoom] = Array.from({length: 6}, () => jest.fn());
const ALONE: BranchCapsuleProps['alone'] = {name: '<b>A</b> & co', note: '', onRetry: null, onLeave};
const LEFT: BranchCapsuleProps['left'] = {text: 'whole again', back: 'only <i>A</i> again', of: '<i>A</i>', onBack, onClose,
    onTold};

/**
 * What says that a press links two, as far as it is measured.
 *
 * @param {object} props Where it begins and ends.
 * @returns {ReactNode} It.
 */
const Other = ({at: [left, right]}: {at: [number, number]}) => (
    <div className="local-dimensions-hubv2-capsule--map" ref={(box) => {
        if (box) {
            Object.defineProperty(box, 'offsetHeight', {value: 44});
            box.getBoundingClientRect = () => ({left, right} as DOMRect);
        }
    }} />
);

/**
 * Draw it, over a map that may have the other capsule.
 *
 * @param {object} props What differs from a branch that stands alone.
 * @param {Array|null} other Where the other capsule begins and ends, null for none.
 * @param {object} tools The map's tools, null for none.
 * @returns {Function} Draws it again with others.
 */
const draw = (props: Partial<BranchCapsuleProps> = {}, other: [number, number] | null = null, tools: ReactNode = null) => {
    const all: BranchCapsuleProps = {labels, alone: ALONE, left: null, heads: true, beside: other ? 44 : 0, onRoom, ...props};
    const of = (given: BranchCapsuleProps) => (
        <div>{other ? <Other at={other} /> : null}<BranchCapsule {...given} />{tools}</div>
    );
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({left: 12, right: 272, top: 0} as DOMRect);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(40);
    const {rerender, unmount} = render(of(all));
    return {again: (next: Partial<BranchCapsuleProps>) => rerender(of({...all, ...next})), unmount};
};
const capsule = (): HTMLElement => document.querySelector('.local-dimensions-hubv2-branchcapsule') as HTMLElement;

beforeEach(() => [onLeave, onRetry, onBack, onClose, onTold, onRoom].forEach((mock) => mock.mockClear()));
afterEach(() => jest.restoreAllMocks());

describe('while one stands alone', () => {
    it('has its name as it is, whole where it is cut, and the way out', () => {
        draw();
        expect(screen.getByRole('group', {name: 'only <b>A</b> & co'})).toBe(capsule());
        expect(screen.getByTitle('only <b>A</b> & co').textContent).toBe('only <b>A</b> & co');
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_cmd_wholetree'}));
        expect([onLeave.mock.calls.length, screen.getAllByRole('button').length]).toEqual([1, 1]);
    });

    it('says under it what the map has not, and reads again what was lost', () => {
        const {again} = draw();
        expect(document.querySelector('[data-region="branch-note"]')).toBeNull();
        again({alone: {...ALONE, note: 'B is not here'} as BranchCapsuleProps['alone']});
        expect(document.querySelector('[data-region="branch-note"]')?.textContent).toBe('B is not here');
        again({alone: {...ALONE, note: 'lost', onRetry} as BranchCapsuleProps['alone']});
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
        expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('has the way back to a network that gave way while the branch did not', () => {
        draw({alone: {...ALONE, note: 'B has no relation'} as BranchCapsuleProps['alone'],
            left: {text: 'B has no relation', back: 'To the network', onBack, onClose, onTold}});
        fireEvent.click(screen.getByRole('button', {name: 'To the network'}));
        expect([onBack.mock.calls.length, screen.getAllByText('B has no relation').length]).toEqual([1, 1]);
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_cmd_wholetree'}));
        expect([onLeave.mock.calls.length, onClose.mock.calls.length]).toEqual([1, 0]);
    });

    it('has what can be done marked, which has a line with the way out on a narrow page', () => {
        const acts = (): boolean => capsule().classList.contains('local-dimensions-hubv2-branchcapsule--acts');
        const {again} = draw({alone: {...ALONE, note: 'In this branch: 2 of 9'} as BranchCapsuleProps['alone']});
        expect(acts()).toBe(false);
        again({alone: {...ALONE, note: 'lost', onRetry} as BranchCapsuleProps['alone']});
        expect(acts()).toBe(true);
        again({left: LEFT});
        expect(acts()).toBe(true);
    });

    it('leaves the Escape to the workspace, which ends it wherever the focus is', () => {
        draw({left: LEFT});
        expect(fireEvent.keyDown(screen.getByRole('button', {name: 'hubv2_cmd_wholetree'}), {key: 'Escape'})).toBe(true);
        expect([onClose.mock.calls, onLeave.mock.calls]).toEqual([[], []]);
    });
});

describe('what became of it', () => {
    it('has the way back and closes by its cross or by an Escape that ends nothing else', () => {
        draw({alone: null, left: LEFT});
        const back = screen.getByRole('button', {name: 'only <i>A</i> again'});
        // Its name alone is cut where there is no room, and never what the button does.
        expect([...back.children].map(({textContent}) => textContent)).toEqual(['only ', '<i>A</i>', ' again']);
        // In the order of the words' own language, whichever way the page is written.
        expect(back).toHaveAttribute('dir', 'auto');
        fireEvent.click(back);
        fireEvent.click(screen.getByRole('button', {name: 'close'}));
        expect([onBack.mock.calls.length, onClose.mock.calls.length]).toEqual([1, 1]);
        const heard = jest.fn();
        document.addEventListener('keydown', heard);
        expect(fireEvent.keyDown(back, {key: 'Escape'})).toBe(false);
        document.removeEventListener('keydown', heard);
        expect([onClose.mock.calls.length, heard.mock.calls.length]).toEqual([2, 0]);
    });

    it('stays while it leads back, and goes by itself where it leads nowhere, but not from under who reads it', () => {
        jest.useFakeTimers();
        const {again} = draw({alone: null, left: LEFT});
        act(() => jest.advanceTimersByTime(3 * TOLD));
        expect(onTold).not.toHaveBeenCalled();
        again({alone: null, left: {...LEFT, back: null} as BranchCapsuleProps['left']});
        expect(screen.getAllByRole('button')).toHaveLength(1);
        fireEvent.mouseEnter(capsule());
        act(() => jest.advanceTimersByTime(3 * TOLD));
        expect(onTold).not.toHaveBeenCalled();
        fireEvent.mouseLeave(capsule());
        act(() => jest.advanceTimersByTime(TOLD));
        expect(onTold).toHaveBeenCalledTimes(1);
        jest.useRealTimers();
    });
});

describe('where it stands', () => {
    const under = (): string => capsule().style.getPropertyValue('--local-dimensions-hubv2-branchtop');

    it('is at the map\'s start, and the map is framed under it', () => {
        const {unmount} = draw();
        expect([under(), onRoom.mock.lastCall]).toEqual(['', [40]]);
        unmount();
        expect(onRoom.mock.lastCall).toEqual([0]);
    });

    it('tells what became of it clear of the current card: narrower, or at the map\'s other side, once for each message', () => {
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
        jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(520);
        jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(12);
        const shuns = jest.fn<Rect[], []>();
        const place = (): [string | undefined, string] => [capsule().dataset.side, capsule().style.maxWidth];
        // It ends at 532 and stands from 40 to 80: 8 px parts them, and no less.
        const at = (x: number, y: number = 30): void => {
            shuns.mockReturnValue([{x, y, width: 200, height: 80}]);
        };
        const told = (text: string): Partial<BranchCapsuleProps> =>
            ({alone: null, left: {...LEFT, text} as BranchCapsuleProps['left'], shuns});
        at(540);
        const {again} = draw(told('a'));
        expect(place()).toEqual([undefined, '']);
        at(539);
        again(told('b'));
        expect(place()).toEqual(['start', '519px']);
        // The map is moved by hand since: nothing jumps.
        at(100);
        again(told('b'));
        expect([place()[1], shuns.mock.calls.length]).toEqual(['519px', 2]);
        again(told('c'));
        expect(place()).toEqual(['end', '580px']);
        // Under it, and where neither side has room, it stays as it was.
        at(100, 89);
        again(told('d'));
        expect(place()).toEqual([undefined, '']);
        shuns.mockReturnValue([{x: 300, y: 30, width: 300, height: 80}]);
        again(told('e'));
        expect(place()).toEqual([undefined, '']);
        // Of two it is clear of both, and of one further down than it is nothing is asked.
        shuns.mockReturnValue([{x: 100, y: 30, width: 200, height: 80}, {x: 340, y: 30, width: 200, height: 80}]);
        again(told('f'));
        expect(place()).toEqual(['end', '340px']);
        shuns.mockReturnValue([{x: 100, y: 30, width: 200, height: 80}, {x: 340, y: 89, width: 200, height: 80}]);
        again(told('g'));
        expect(place()).toEqual(['end', '580px']);
        // Where the map is first seen so it is framed under this, which stays where it is.
        shuns.mockReturnValue([]);
        again(told('h'));
        expect(place()).toEqual([undefined, '']);
        // While a branch stands alone it is where the eye has it.
        at(539);
        again({alone: ALONE, left: null, shuns});
        expect(place()).toEqual([undefined, '']);
    });

    it('has the sides of the page that is written from right to left', () => {
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
        jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(520);
        jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(368);
        jest.spyOn(window, 'getComputedStyle').mockReturnValue({direction: 'rtl'} as CSSStyleDeclaration);
        draw({alone: null, left: LEFT, shuns: () => [{x: 200, y: 30, width: 200, height: 80}]});
        expect([capsule().dataset.side, capsule().style.maxWidth]).toEqual(['start', '480px']);
    });

    it('is beside what links two where both have room, and else under it', () => {
        draw({}, [280, 820]).unmount();
        expect(onRoom.mock.calls.slice(0, 1)).toEqual([[44]]);
        onRoom.mockClear();
        // A pixel less than what parts them.
        draw({}, [279, 820]);
        // Its 40 under the headings, its 44 and 8: and the map's head has both and what parts them.
        expect([under(), onRoom.mock.lastCall]).toEqual(['92px', [92]]);
    });

    it('is its icon and its cross beside the tools where it would be over them, and takes nothing of the map\'s head there', () => {
        const at = (top: number): void => {
            const tools = document.querySelector('.local-dimensions-hubv2-maptools') as HTMLElement;
            tools.getBoundingClientRect = () => ({top} as DOMRect);
        };
        const Tools = () => <div className="local-dimensions-hubv2-maptools" />;
        const {again} = draw({}, [279, 820], <Tools />);
        // It ends at 132, and 8 px part it from them.
        at(140);
        again({});
        expect([capsule().dataset.place, capsule().title, under()]).toEqual([undefined, '', '92px']);
        at(139);
        again({});
        expect([capsule().dataset.place, capsule().title, under(), onRoom.mock.lastCall])
            .toEqual(['corner', 'only <b>A</b> & co', '139px', [44]]);
        // What has the middle reaches as far down as the tools: under that, all the same.
        at(60);
        again({});
        expect(under()).toBe('92px');
        // What became of it is read whole.
        again({alone: null, left: LEFT});
        expect(capsule().dataset.place).toBeUndefined();
    });
});
