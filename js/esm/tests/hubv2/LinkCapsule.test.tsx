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
 * Tests for what says that a press links two: where it stands, what it says to whom, the one thing to know meanwhile, and the
 * focus.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, renderHook, screen, within} from '@testing-library/react';
import LinkCapsule from '../../src/hubv2/LinkCapsule';
import type {LinkCapsuleProps} from '../../src/hubv2/LinkCapsule';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import type {MadePair} from '../../src/hubv2/madepairs';
import {useLastInput} from '../../src/hubv2/uselastinput';

const labels = {...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_relate_second': 'then {$a}',
    'hubv2_relate_secondkeys': 'Enter then {$a}', 'hubv2_link_again': 'another to {$a}', 'hubv2_link_made': '{$a} made',
    'hubv2_link_made_one': '1 made', 'hubv2_line_undo_of': 'undo {$a->a} and {$a->b}'} as unknown as Labels;
const [onRetry, onDone, onSearch, onAgain, onGo, onUndo, onKind] = Array.from({length: 7}, () => jest.fn());
const list: LinkCapsuleProps['list'] = {rtl: false, canmanage: true, out: new Set(), onGo, onUndo, onPressed: () => undefined,
    names: {of: (id) => ({name: `<i>C${id}</i>`, idnumber: ''}), failed: false, retry: () => undefined}};

/**
 * Draw it.
 *
 * @param {object} props What differs from one with nobody chosen, over the map.
 * @returns {Function} Draws it again with others.
 */
const draw = (props: Partial<LinkCapsuleProps> = {}): ((next: Partial<LinkCapsuleProps>) => void) => {
    const {result} = renderHook(() => useLastInput());
    const all: LinkCapsuleProps = {labels, rtl: false, place: 'map', kind: 'relate', onKind, stacked: false, child: null,
        name: null, refused: null, note: null, low: false, searching: false, input: result.current, draws: false, again: null,
        made: [], list, search: null, onSearch, onAgain, onRetry, onDone, onRoom: () => undefined, ...props};
    const {rerender} = render(<LinkCapsule {...all} />);
    return (next) => rerender(<LinkCapsule {...all} {...next} />);
};
const says = () => document.querySelector('[data-region="link-says"]')?.textContent.trim();

beforeEach(() => [onRetry, onDone, onSearch, onAgain, onGo, onUndo, onKind].forEach((mock) => mock.mockClear()));

describe('its sentence', () => {
    it('tells the keys to who pressed one last, and the press to who has a pointer', () => {
        draw();
        expect(says()).toBe('hubv2_relate_startpress');
        fireEvent.keyDown(document.body, {key: 'ArrowDown'});
        expect(says()).toBe('hubv2_relate_startkeys');
        fireEvent.pointerDown(document.body);
        expect(says()).toBe('hubv2_relate_startpress');
        // One that only changes what another does is none.
        fireEvent.keyDown(document.body, {key: 'Control'});
        expect(says()).toBe('hubv2_relate_startpress');
    });

    it('tells of the line to draw where there is a map and a mouse', () => {
        draw({draws: true});
        expect(says()).toBe('hubv2_relate_start');
        fireEvent.keyDown(document.body, {key: 'ArrowDown'});
        expect(says()).toBe('hubv2_relate_startkeys');
    });

    it('stays as it is while the capsule itself is pressed, whose button would move from under the pointer', () => {
        draw();
        fireEvent.keyDown(document.body, {key: 'Enter'});
        fireEvent.pointerDown(screen.getByRole('button', {name: 'hubv2_several_done'}));
        expect(says()).toBe('hubv2_relate_startkeys');
    });

    it('is the pointer\'s again once such a press is over, and not by a key that presses', () => {
        draw({name: 'A'});
        fireEvent.keyDown(document.body, {key: 'Enter'});
        const search = screen.getByRole('button', {name: 'hubv2_link_search'});
        // What a key makes of a press counts none.
        fireEvent.click(search, {detail: 0});
        expect(says()).toBe('Enter then A');
        fireEvent.pointerDown(search);
        fireEvent.click(search, {detail: 1});
        expect(says()).toBe('then A');
    });

    it('is the keys\' still once a press goes up during which a key was pressed, as a line that Escape gave up does', () => {
        draw({name: 'A'});
        fireEvent.pointerDown(document.body);
        fireEvent.keyDown(document.body, {key: 'Escape'});
        fireEvent.click(document.body, {detail: 1});
        expect(says()).toBe('Enter then A');
        // The next press is one.
        fireEvent.pointerDown(document.body);
        fireEvent.click(document.body, {detail: 1});
        expect(says()).toBe('then A');
    });

    it('is not the keys\' for what is typed in a field, which a phone types too', () => {
        draw({name: 'A'});
        const field = document.body.appendChild(document.createElement('input'));
        ['i', 'Unidentified', ' ', 'Backspace'].forEach((key) => fireEvent.keyDown(field, {key}));
        expect(says()).toBe('then A');
        fireEvent.keyDown(field, {key: 'ArrowDown'});
        expect(says()).toBe('Enter then A');
        fireEvent.pointerDown(document.body);
        // Out of a field a letter is a key like any other.
        fireEvent.keyDown(document.body, {key: 'i'});
        expect(says()).toBe('Enter then A');
        field.remove();
    });

    it('says nothing of the panes\' keys while the search is open, whose Escape closes that alone', () => {
        const again = draw({name: 'A'});
        fireEvent.keyDown(document.body, {key: 'Enter'});
        again({searching: true});
        expect(says()).toBe('then A');
    });

    it('names the one chosen, as text, and gives way to why the last press was refused', () => {
        const again = draw({name: '<b>A</b> & "B"'});
        expect(says()).toBe('then <b>A</b> & "B"');
        expect(document.querySelector('[data-region="link-says"] b')).toBeNull();
        again({name: 'A', refused: 'NO'});
        expect([says(), document.querySelector('[data-region="link-says"]')?.getAttribute('title')]).toEqual(['NO', 'NO']);
    });
});

describe('what there is to know', () => {
    it('has a way to read them again, which gives its focus to the search as it goes', () => {
        const again = draw({note: 'unread'});
        expect(screen.getByText('hubv2_link_unread')).toBeInTheDocument();
        const retry = screen.getByRole('button', {name: 'hubv2_insights_retry'});
        retry.focus();
        fireEvent.click(retry);
        expect(onRetry).toHaveBeenCalledTimes(1);
        again({note: 'reading'});
        expect(screen.queryByRole('button', {name: 'hubv2_insights_retry'})).toBeNull();
        expect(screen.getByRole('button', {name: 'hubv2_link_search'})).toHaveFocus();
    });
});

const button = (name: string): HTMLElement => screen.getByRole('button', {name});

describe('the search', () => {
    it.each<[string, Partial<LinkCapsuleProps>]>([['nobody chosen', {}], ['one chosen', {name: 'A'}],
        ['one to choose again', {again: 'A'}], ['a refusal', {refused: 'NO'}]])('has its button with %s', (name, props) => {
        draw(props);
        fireEvent.click(button('hubv2_link_search'));
        expect(onSearch).toHaveBeenCalledTimes(1);
    });

    it('hangs from its button while it is open, which says so', () => {
        const again = draw();
        expect(button('hubv2_link_search')).toHaveAttribute('aria-expanded', 'false');
        const search = jest.fn((anchor: HTMLElement) => <i data-testid="search">{anchor.dataset.action}</i>);
        again({search});
        expect(screen.getByTestId('search')).toHaveTextContent('link-search');
        expect(button('hubv2_link_search')).toHaveAttribute('aria-expanded', 'true');
    });
});

it('offers the last one again by its name, as text, and gives the focus to the search as it goes', () => {
    const next = draw({again: '<b>A</b>'});
    const offer = button('another to <b>A</b>');
    expect(offer).toHaveAttribute('title', 'another to <b>A</b>');
    offer.focus();
    fireEvent.click(offer);
    expect(onAgain).toHaveBeenCalledTimes(1);
    next({again: null, name: 'A'});
    expect(button('hubv2_link_search')).toHaveFocus();
});

it('takes a key that is held on one of its buttons for one press: the next one has the focus by then', () => {
    draw({again: 'A'});
    const offer = button('another to A');
    expect([false, true].map((repeat) => fireEvent.keyDown(offer, {key: 'Enter', repeat}))).toEqual([true, false]);
});

it.each<[string, Partial<LinkCapsuleProps>, boolean]>([
    ['the last one is there to choose again', {again: 'A'}, true], ['nobody was related yet', {}, false],
    ['a press was refused', {again: 'A', refused: 'NO'}, false], ['there is something to know', {again: 'A', note: 'waits'}, false],
])('gives up its sentence for want of room only where %s', (name, props, known) => {
    draw(props);
    expect(screen.getByRole('group').classList.contains('local-dimensions-hubv2-capsule--known')).toBe(known);
});

describe('the pairs of this visit', () => {
    const MADE: MadePair[] = [{pair: [2, 4], names: {}}, {pair: [1, 3], names: {}}];

    it('are counted on a button that is there once there is one', () => {
        const next = draw();
        expect(screen.queryByText(/made/)).toBeNull();
        next({made: MADE.slice(1)});
        expect(button('1 made')).toBeInTheDocument();
        next({made: MADE});
        expect(button('2 made')).toBeInTheDocument();
    });

    it('are listed in their order, their names as text, each with what undoes it', () => {
        draw({made: MADE});
        fireEvent.click(button('2 made'));
        const box = screen.getByRole('dialog', {name: 'hubv2_link_madetitle'});
        expect(within(box).getAllByRole('listitem').map((row) => row.textContent))
            .toEqual(['<i>C2</i><i>C4</i>', '<i>C1</i><i>C3</i>']);
        fireEvent.click(within(box).getByRole('button', {name: 'undo <i>C1</i> and <i>C3</i>'}), {detail: 1});
        expect(onUndo).toHaveBeenCalledWith([1, 3]);
    });

    it('stay where they are as what is undone there moves their button', () => {
        const next = draw({made: MADE});
        const at = (left: number): void => {
            button('2 made').getBoundingClientRect = () => ({left, right: left + 70, top: 40, bottom: 76} as DOMRect);
        };
        at(100);
        fireEvent.click(button('2 made'));
        const {left} = screen.getByRole('dialog').style;
        at(200);
        next({made: MADE, again: 'A'});
        fireEvent.scroll(window);
        expect([left, screen.getByRole('dialog').style.left]).toEqual(['100px', '100px']);
    });

    it('close with the last one undone, and leave the focus on the search', () => {
        const next = draw({made: MADE.slice(1)});
        fireEvent.click(button('1 made'));
        next({made: []});
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(button('hubv2_link_search')).toHaveFocus();
        // Nor is it open once there is one again, or it would take the focus from who made that elsewhere.
        button('hubv2_several_done').focus();
        next({made: MADE});
        expect(button('hubv2_several_done')).toHaveFocus();
    });

    it('close as one of them is gone to', () => {
        draw({made: MADE});
        fireEvent.click(button('2 made'));
        fireEvent.click(screen.getAllByRole('button', {name: 'hubv2_line_goto'})[0]);
        expect(onGo).toHaveBeenCalledWith(2);
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});

it('is a group with its name, and its button ends it', () => {
    draw();
    expect(screen.getByRole('group', {name: 'hubv2_relate'})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: 'hubv2_several_done'}));
    expect(onDone).toHaveBeenCalledTimes(1);
});

describe('what linking two does', () => {
    const kinds = () => screen.queryAllByRole('radio').map((cell) => [cell.dataset.kind, cell.getAttribute('aria-checked'),
        cell.tabIndex]);

    it('is a choice of one, with one Tab stop, that a press changes and the capsule is named after', () => {
        const next = draw();
        expect(screen.getByRole('radiogroup', {name: 'hubv2_link_kinds'})).toBeInTheDocument();
        expect(kinds()).toEqual([['relate', 'true', 0], ['parent', 'false', -1]]);
        fireEvent.click(screen.getByRole('radio', {name: 'hubv2_reparent'}));
        expect(onKind.mock.calls).toEqual([['parent']]);
        next({kind: 'parent'});
        expect(kinds()).toEqual([['relate', 'false', -1], ['parent', 'true', 0]]);
        expect(screen.getByRole('group', {name: 'hubv2_reparent'})).toBeInTheDocument();
        expect(says()).toBe('hubv2_reparent_startpress');
    });

    it.each([[false, 'ArrowRight', 'parent'], [false, 'ArrowLeft', 'parent'], [true, 'ArrowRight', 'parent']])(
        'goes round by the arrows, with the focus, right to left %s, %s', (rtl, key, kind) => {
            draw({rtl});
            const held = screen.getByRole('radio', {name: 'hubv2_relate_short'});
            held.focus();
            // A letter, and an arrow of the browser's own, are nobody's.
            fireEvent.keyDown(held, {key: 'a'});
            fireEvent.keyDown(held, {key, altKey: true});
            expect(onKind).not.toHaveBeenCalled();
            fireEvent.keyDown(held, {key});
            expect(onKind.mock.calls).toEqual([[kind]]);
            expect(screen.getByRole('radio', {name: 'hubv2_reparent'})).toHaveFocus();
        });

    it('gives its place on a narrow page to what can be done with the one chosen', () => {
        const next = draw({stacked: true, place: 'foot'});
        expect(kinds()).toHaveLength(2);
        next({name: 'A'});
        expect(kinds()).toHaveLength(0);
        next({name: 'A', stacked: false});
        expect(kinds()).toHaveLength(2);
    });
});

describe('the one chosen for another parent', () => {
    const [onRoot, onPlaces] = [jest.fn(), jest.fn()];
    const child = {onRoot, onPlaces};
    const buttons = () => screen.getAllByRole('button').map((one) => one.dataset.action);

    it('has the top level and "Move to", in the search\'s place, and nothing of the relations', () => {
        const next = draw({kind: 'parent', made: [{pair: [2, 4], names: {}}]});
        expect(buttons()).toEqual(['link-done']);
        next({kind: 'parent', name: 'A', child, made: [{pair: [2, 4], names: {}}]});
        expect(buttons()).toEqual(['link-root', 'link-places', 'link-done']);
        const root = button('hubv2_moveroot');
        expect([root.textContent, root.title]).toEqual(['hubv2_moveroot_short', 'hubv2_moveroot']);
        fireEvent.click(root);
        fireEvent.click(button('hubv2_cmd_moveto'));
        expect([onRoot.mock.calls.length, onPlaces.mock.calls.length]).toEqual([1, 1]);
        next({kind: 'parent', name: 'A', child: {onRoot: null, onPlaces}});
        expect(buttons()).toEqual(['link-places', 'link-done']);
    });

    it('has their room kept over both panes from the start: a line more would move the rows from under the pointer', () => {
        const words = () => [...document.querySelectorAll('.local-dimensions-hubv2-capsule-acts > *')]
            .map((one) => [one.textContent.trim(), one.tagName, one.getAttribute('aria-hidden')]);
        const [root, places, done] = ['hubv2_moveroot_short', 'hubv2_cmd_moveto', 'hubv2_several_done'];
        const next = draw({kind: 'parent', place: 'strip'});
        expect(words()).toEqual([[root, 'SPAN', 'true'], [places, 'SPAN', 'true'], [done, 'BUTTON', null]]);
        expect(document.querySelectorAll('.local-dimensions-hubv2-capsule-room')).toHaveLength(2);
        next({kind: 'parent', place: 'strip', name: 'A', child});
        expect(words()).toEqual([[root, 'BUTTON', null], [places, 'BUTTON', null], [done, 'BUTTON', null]]);
        next({kind: 'parent', place: 'strip', name: 'A', child: {onRoot: null, onPlaces}});
        expect(words()).toEqual([[root, 'SPAN', 'true'], [places, 'BUTTON', null], [done, 'BUTTON', null]]);
        // Controls: over the map it lies over the cards, and for two that are related there is nothing to keep room for.
        next({kind: 'parent', place: 'map'});
        expect(words()).toEqual([[done, 'BUTTON', null]]);
        next({kind: 'relate', place: 'strip'});
        expect(document.querySelector('.local-dimensions-hubv2-capsule-room')).toBeNull();
    });

    it('is named as text, and gives the focus to the choice of the kind as its buttons go', () => {
        const next = draw({kind: 'parent', name: '<b>A</b>', child});
        expect(document.querySelector('[data-region="link-capsule"] b')).toBeNull();
        button('hubv2_moveroot').focus();
        next({kind: 'parent', name: null, child: null});
        expect(screen.getByRole('radio', {name: 'hubv2_reparent'})).toHaveFocus();
    });
});

it('leads to the network from the notes that say that not every line is drawn, and from no other', () => {
    const onNetwork = jest.fn();
    const next = draw({note: 'many', onNetwork});
    const button = (): HTMLElement | null => screen.queryByRole('button', {name: 'hubv2_network_see'});
    fireEvent.click(button() as HTMLElement);
    expect(onNetwork).toHaveBeenCalledTimes(1);
    next({note: 'board', onNetwork});
    expect(button()).not.toBeNull();
    ([null, 'waits', 'reading', 'unread'] as const).forEach((note) => {
        next({note, onNetwork});
        expect(button()).toBeNull();
    });
    next({note: 'board', onNetwork: null});
    expect(button()).toBeNull();
});

describe('on a narrow page', () => {
    const PAIR: MadePair = {pair: [1, 2], names: ['', 'A', 'B']} as unknown as MadePair;
    const box = (): string => document.querySelector('[data-region="link-capsule"]')?.className ?? '';
    const again = (): HTMLElement | null => document.querySelector('[data-action="link-again"]');
    const known = 'local-dimensions-hubv2-capsule--known';

    it('has one thing to say or to do on its first line after a pair: another for the last one, or why a press was refused', () => {
        const after = {stacked: true, place: 'foot', again: 'A', made: [PAIR]} as const;
        const next = draw({...after, note: 'board'});
        expect([box().includes(known), again() !== null]).toEqual([true, true]);
        next({...after, note: 'many'});
        expect(box()).toContain(known);
        // What has a way to put it right is said still.
        next({...after, note: 'unread'});
        expect(box()).not.toContain(known);
        next({...after, refused: 'NO'});
        expect([box().includes(known), again(), says()]).toEqual([false, null, 'NO']);
        // A wide one has the room for both.
        next({...after, stacked: false, note: 'board'});
        expect([box().includes(known), again() !== null]).toEqual([false, true]);
        next({...after, stacked: false, refused: 'NO'});
        expect([box().includes(known), again() !== null]).toEqual([false, true]);
    });

    it('leaves the pairs their room once there are any, and not while parents are changed, where they are not', () => {
        const next = draw({stacked: true});
        const room = 'local-dimensions-hubv2-capsule--hasmade';
        expect(box()).not.toContain(room);
        next({stacked: true, made: [PAIR]});
        expect(box()).toContain(room);
        next({stacked: true, made: [PAIR], kind: 'parent'});
        expect(box()).not.toContain(room);
    });
});
