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
 * Tests for the peek: what it says of what is selected, and what of a number that is not known; the one button that opens the
 * details; the way back, and a move with its way out.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createEvent, fireEvent, render, screen} from '@testing-library/react';
import {specOf} from '../../src/hubv2/commands';
import Peek from '../../src/hubv2/Peek';
import type {PeekProps} from '../../src/hubv2/Peek';
import {peekLine} from '../../src/hubv2/peekline';
import type {Labels} from '../../src/hubv2/strings';
import {FOOT_BUTTON} from '../../src/hubv2/turn';
import type {UsageAccess} from '../../src/hubv2/types';
import type {UsageCell, UsageState} from '../../src/hubv2/usage';

const labels = new Proxy({
    'hubv2_lens_count_courses': '{$a} courses', 'hubv2_lens_count_courses_one': '1 course',
    'hubv2_lens_count_modules': '{$a} activities', 'hubv2_peek_templates': '{$a} templates',
    'hubv2_peek_templates_one': '1 template',
    'hubv2_usage_ormore': 'or more', 'hubv2_peek_unread': 'Some numbers were not read', 'hubv2_usage_noaccess': 'No access',
    'hubv2_sheet_open': 'See the details of {$a}', 'hubv2_peek_move': 'Choose the new parent of “{$a}”',
    'hubv2_movecancel': 'Cancel move', 'core:cancel': 'Cancel', 'hubv2_moveroot': 'Make it a top-level competency',
    'hubv2_peek_root': 'Top-level', 'core:idnumber': 'ID number',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});
const ALL: UsageAccess = {courses: 'all', activities: 'all', templates: 'all'};

/**
 * A number that was read.
 *
 * @param {number} total The number.
 * @param {boolean} partial Whether it is only a floor.
 * @returns {object} The cell.
 */
const read = (total: number, partial: boolean = false): UsageCell => ({status: 'ready', list: {total, partial, rows: []}});
const reading: UsageCell = {status: 'loading', list: null};
const failed: UsageCell = {status: 'failed', list: null};

/**
 * Where a competency is used.
 *
 * @param {object} cells Each kind's number.
 * @param {object} access What the viewer is told of.
 * @returns {object} The usage.
 */
const usage = (cells: UsageState['cells'], access: UsageAccess = ALL): UsageState => ({competencyid: 5, ask: 1, access, cells});

const [onOpen, onRoom, run, onBack] = [jest.fn(), jest.fn(), jest.fn(), jest.fn()];

/**
 * Draw the peek.
 *
 * @param {object} props Props to override.
 * @returns {object} What takes it away.
 */
const draw = (props: Partial<PeekProps> = {}) => render(
    <Peek labels={labels} kind="Competency" idnumber="HUBUX-2.1" name="Selection" back={null} move={null} onOpen={onOpen}
        line={peekLine(labels, usage({courses: read(38), activities: read(12), templates: read(3)}), 38)}
        onRoom={onRoom} {...props} />
);
const line = (cells: UsageState['cells'], coursecount: number = 0, access: UsageAccess = ALL): string | null => {
    const {container, unmount} = draw({line: peekLine(labels, usage(cells, access), coursecount)});
    const words = container.querySelector('.local-dimensions-hubv2-peek-line')?.textContent ?? null;
    unmount();
    return words;
};

beforeEach(() => jest.clearAllMocks());

describe('the peek\'s third line', () => {
    it('has the panel\'s own numbers in short words, "or more" with them', () => {
        expect(line({courses: read(38), activities: read(12, true), templates: read(1)}))
            .toBe('38 courses · 12+ or more activities · 1 template');
        // One that is only a floor is not one.
        expect(line({courses: read(1, true), activities: read(0), templates: read(0)}))
            .toBe('1+ or more courses · 0 activities · 0 templates');
    });

    it('keeps the place of a number that is still read, and has the courses\' from the tree meanwhile', () => {
        expect(line({courses: reading, activities: reading, templates: read(3)}, 38))
            .toBe('38 courses ·  activities · 3 templates');
        const {container} = draw({line: peekLine(labels, usage({courses: reading, activities: reading, templates: reading}), 4)});
        expect(container.querySelectorAll('[aria-busy="true"] .local-dimensions-sk-block')).toHaveLength(2);
    });

    it('says that a number was not read, and leaves none out in silence', () => {
        expect(line({courses: read(38), activities: failed, templates: read(3)}))
            .toBe('38 courses · 3 templates · Some numbers were not read');
        expect(line({courses: failed, activities: failed, templates: failed})).toBe('Some numbers were not read');
    });

    it('says what the panel does to who may see none, and nothing of a kind they may not', () => {
        expect(line({}, 5, {courses: 'none', activities: 'none', templates: 'none'})).toBe('No access');
        expect(line({templates: read(2)}, 5, {courses: 'none', activities: 'none', templates: 'some'})).toBe('2 templates');
    });
});

describe('the peek', () => {
    /**
     * Drag the peek up by a finger, which goes up at 1002.
     *
     * @param {HTMLElement} peek The peek.
     * @param {number} by How far, in pixels.
     * @returns {void}
     */
    const drag = (peek: HTMLElement, by: number): void => {
        (['pointerDown', 'pointerMove', 'pointerUp'] as const).forEach((type, index) => {
            const event = createEvent[type](peek);
            const said = {pointerType: 'touch', pointerId: 1, isPrimary: true, clientY: 100 - by / 2 * index,
                timeStamp: 1000 + index};
            Object.entries(said).forEach(([key, value]) => Object.defineProperty(event, key, {value}));
            fireEvent(peek, event);
        });
    };

    /**
     * Click on the peek's button at a moment, with no press before it, as a key does.
     *
     * @param {number} timeStamp The moment.
     * @returns {void}
     */
    const click = (timeStamp: number): void => {
        const button = screen.getByRole('button');
        const event = createEvent.click(button);
        Object.defineProperty(event, 'timeStamp', {value: timeStamp});
        fireEvent(button, event);
    };

    it('says what is selected, and has one control, which opens its details', () => {
        const {container} = draw();
        expect(container.querySelector('.local-dimensions-hubv2-peek-words')?.textContent)
            .toBe('Competency · ID number HUBUX-2.1Selection38 courses · 12 activities · 3 templates');
        const [button, ...others] = screen.getAllByRole('button');
        expect([others.length, button.getAttribute('aria-haspopup')]).toEqual([0, 'dialog']);
        fireEvent.click(screen.getByRole('button', {name: 'See the details of Selection'}));
        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('is no live region: the item that is selected says itself', () => {
        draw();
        expect(document.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
    });

    it('has the way back in the third line\'s place', () => {
        const {container} = draw({back: {words: 'Back to the list', count: 7, onBack}});
        expect(container.querySelector('.local-dimensions-hubv2-peek-line')).toBeNull();
        fireEvent.click(screen.getByRole('button', {name: 'Back to the list 7'}));
        expect([onBack.mock.calls.length, onOpen.mock.calls.length]).toEqual([1, 0]);
    });

    it('is dragged up by a finger, whose release then presses nothing', () => {
        const {container} = draw();
        drag(container.firstElementChild as HTMLElement, 40);
        click(1010);
        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('is opened by the first Enter after a drag, whatever that came to', () => {
        const {container} = draw();
        const peek = container.firstElementChild as HTMLElement;
        // One that stays, and no click of its own: a finger that went this far gives none.
        drag(peek, 18);
        expect(onOpen).not.toHaveBeenCalled();
        click(1500);
        expect(onOpen).toHaveBeenCalledTimes(1);
        drag(peek, 40);
        click(1500);
        expect(onOpen).toHaveBeenCalledTimes(3);
    });
});

describe('the peek while a new parent is picked', () => {
    const actions = (['moveroot', 'movecancel'] as const).map((id) => ({spec: specOf(id), state: 'enabled' as const}));

    it('names what is moved and has the way out first, in short words that are part of the whole names', () => {
        const {container} = draw({move: {name: 'Selection', actions, run}, back: {words: 'Back', onBack}});
        expect(container).toHaveTextContent('Choose the new parent of “Selection”');
        const buttons = screen.getAllByRole('button');
        expect(buttons.map((button) => [button.textContent, button.getAttribute('aria-label')])).toEqual([
            ['Cancel', 'Cancel move'], ['Top-level', 'Make it a top-level competency'],
        ]);
        buttons.forEach((button) => {
            expect(button.getAttribute('aria-label')?.toLowerCase()).toContain(button.textContent?.toLowerCase());
            fireEvent.click(button);
        });
        expect(run.mock.calls).toEqual([['movecancel'], ['moveroot']]);
        expect(onOpen).not.toHaveBeenCalled();
    });

    it('has at the workspace\'s foot what leads to the panel, and the way out of the move in its place', () => {
        const at = (props: Partial<PeekProps>): string | null | undefined => {
            const {container, unmount} = draw(props);
            const found = [...container.querySelectorAll(FOOT_BUTTON)].map((button) => button.getAttribute('aria-label'));
            unmount();
            expect(found).toHaveLength(1);
            return found[0];
        };
        expect([at({}), at({move: {name: 'Selection', actions, run}})]).toEqual(['See the details of Selection', 'Cancel move']);
    });

    it('has the way out alone for one that is at the top already', () => {
        draw({move: {name: 'Selection', actions: actions.slice(1), run}});
        expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['Cancel']);
    });
});
