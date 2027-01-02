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
 * Tests of the courses in a competency's row: what each reader is told, what is open under a row, and the keys that walk it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen, within} from '@testing-library/react';
import {SLOW} from '../../src/hubv2/useslowly';
import {coursesIn} from '../../src/plans/courses';
import type {CourseList, CourseRow} from '../../src/plans/types';
import {asked, detailWith, draw, row} from './parts';
import type {Facts} from './parts';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const ORIGIN = window.location.origin;
const course = (id: number, more: Partial<CourseRow> = {}): CourseRow =>
    ({id, name: `Course ${id}`, code: `K${id}`, url: `${ORIGIN}/course/view.php?id=${id}`, hidden: false, ...more});
const read = (...rows: CourseRow[]): CourseList => ({status: 'ready', rows, total: rows.length});
const at = (key: string): HTMLElement => document.querySelector(`[role="treeitem"][data-key="${key}"]`) as HTMLElement;
const end = (id: number): HTMLElement | null =>
    row(id).querySelector<HTMLElement>('[data-action="courses"], [data-action="link-courses"]');
const focused = (): string | undefined => (document.activeElement as HTMLElement).dataset.key;
const press = (key: string, more: object = {}): boolean => fireEvent.keyDown(document.activeElement as Element, {key, ...more});
const keys = (): string[] => within(screen.getByRole('tree')).getAllByRole('treeitem').map(({dataset}) => dataset.key ?? '');
const does = (): string[] => asked.filter((one) => !one.startsWith('page'));

/** Two with courses under the first, which is open. */
const OPEN = {detail: detailWith({competencies: [{coursecount: 2}, {coursecount: 1}, {coursecount: 0}]}), opened: [501],
    lists: {'501': read(course(3), course(4))}};

describe('what each reader is told at the end of a row', () => {
    const facts = (courseaccess: Facts['courseaccess'], canmanage: boolean, count: (number | null)[]): Facts =>
        ({courseaccess, template: {canmanage},
            competencies: count.map((coursecount, index) => ({coursecount, byrule: index === 2}))});

    it.each([
        ['an administrator', facts('all', true, [2, 0, 0]), ['coursecount 2', 'nocourse {$a}', 'nocourse_rule {$a}'],
            [false, true, false]],
        ['who manages some courses', facts('some', true, [1, 0, 0]), ['coursecount_one 1', 'nocourse_yours {$a}',
            'nocourse_yours {$a}'], [false, false, false]],
        ['a template\'s manager with no course', facts('none', true, [null, null, null]), [null, null, null], [null, null, null]],
        // The same where a number came all the same: the word is of the viewer.
        ['a template\'s reader', facts('none', false, [0, 0, 3]), [null, null, null], [null, null, null]],
    ])('%s', (who, own, words, alerts) => {
        draw({detail: detailWith(own)});
        const ids = [501, 502, 503];
        expect(ids.map((id) => end(id)?.querySelector('[id]')?.textContent ?? null)).toEqual(words);
        expect(ids.map((id) => end(id) && end(id)?.querySelector('.fa-triangle-exclamation') !== null)).toEqual(alerts);
        // What is seen is heard too, and there is no more to hear where nothing is seen.
        ids.forEach((id, index) => {
            if (words[index] === null) {
                expect(row(id)).not.toHaveAttribute('aria-describedby');
                expect(row(id).textContent).toBe(`${index + 1}C${id}`);
            } else {
                expect(row(id)).toHaveAccessibleDescription(words[index]);
            }
        });
        // Only what has courses opens.
        expect(ids.map((id) => row(id).getAttribute('aria-expanded'))).toEqual(words.map((word) =>
            (word?.startsWith('coursecount') ? 'false' : null)));
    });

    it('is never a 0 for a number that is not told', () => {
        draw({detail: detailWith(facts('all', true, [null, 1, 0]))});
        expect(end(501)).toBeNull();
        expect(end(502)).not.toBeNull();
    });
});

describe('the end of a row', () => {
    it('opens the courses or closes them, and describes nobody', () => {
        draw(OPEN);
        fireEvent.click(end(502) as HTMLElement);
        fireEvent.click(end(501) as HTMLElement);
        expect(does()).toEqual(['courses 502 true', 'courses 501 false']);
        expect(row(501)).toHaveFocus();
        expect([row(501), row(502)].map((one) => one.getAttribute('aria-expanded'))).toEqual(['false', 'true']);
    });

    it('asks for the window of the links where there is no course, and names whose', () => {
        draw(OPEN);
        fireEvent.click(screen.getByRole('button', {name: /^nocourse .*nocourse_of C503$/}));
        expect(does()).toEqual(['links 503']);
        expect(row(503)).toHaveFocus();
    });

    it('is no part of the row\'s own press, nor of its double click', () => {
        draw(OPEN);
        fireEvent.doubleClick(end(502) as HTMLElement);
        expect(does()).toEqual([]);
        fireEvent.doubleClick(row(502));
        expect(does()).toEqual(['editcompetency 502']);
    });
});

describe('an open row', () => {
    it('has its courses right under it, each a link to another window, with what is said of a hidden one', () => {
        draw({...OPEN, lists: {'501': read(course(3), course(4, {hidden: true}), course(5, {url: ''}))}});
        const group = screen.getByRole('group', {name: 'courses_open C501'});
        const rows = within(group).getAllByRole('treeitem');
        expect(keys()).toEqual(['501', '501/3', '501/4', '501/5', '502', '503']);
        expect(rows.map((one) => ['aria-level', 'aria-posinset', 'aria-setsize'].map((name) => one.getAttribute(name)).join()))
            .toEqual(['2,1,3', '2,2,3', '2,3,3']);
        const links = within(group).getAllByRole('link');
        const facts = (link: HTMLElement): unknown[] => [...['href', 'target', 'rel'].map((name) => link.getAttribute(name)),
            link.tabIndex];
        expect(links.map(facts))
            .toEqual([3, 4].map((id) => [`${ORIGIN}/course/view.php?id=${id}`, '_blank', 'noopener noreferrer', -1]));
        expect(rows.map((one) => one.textContent?.includes('links_hidden'))).toEqual([false, true, false]);
        expect(rows[2]).toHaveTextContent('Course 5');
    });

    it('tells two courses of one name apart by their short names, and no other', () => {
        draw({...OPEN, lists: {'501': read(course(3, {name: 'Ethics'}), course(4, {name: 'Ethics'}), course(5))}});
        expect(['501/3', '501/4', '501/5'].map((key) => /K\d/.exec(at(key).textContent ?? '')?.[0]))
            .toEqual(['K3', 'K4', undefined]);
    });

    it('takes no address that is not this site\'s', () => {
        const courses = [{id: 1, name: 'A', shortname: 'a', url: `${ORIGIN}/course/view.php?id=1`},
            {id: 2, name: 'B', shortname: 'b', url: 'https://elsewhere.example/course/view.php?id=2', hidden: true}];
        const [here, there] = coursesIn({courses, activities: [], templates: [], summary: {}}, ORIGIN);
        expect([here.url, here.hidden, there.url, there.name, there.hidden])
            .toEqual([`${ORIGIN}/course/view.php?id=1`, false, '', 'B', true]);
    });

    it('has the way to all of them past the most that are named', () => {
        draw({...OPEN, lists: {'501': {...read(course(3)), total: 140}}});
        expect(keys().slice(0, 3)).toEqual(['501', '501/3', '501/all']);
        fireEvent.click(within(at('501/all')).getByRole('button'));
        expect(does()).toEqual(['uses 501']);
    });

    it('shows grey lines for a wait that lasts, and never that there is none', () => {
        jest.useFakeTimers();
        draw({...OPEN, lists: {'501': {status: 'reading', rows: [], total: 0}}});
        const group = screen.getByRole('group', {name: 'courses_open C501'});
        expect(group).toBeEmptyDOMElement();
        act(() => jest.advanceTimersByTime(SLOW));
        expect(group.querySelector('[aria-busy="true"]')?.children).toHaveLength(2);
        expect(row(501)).not.toHaveAttribute('aria-busy');
        expect(end(501)).toHaveTextContent('coursecount 2');
        jest.useRealTimers();
    });

    it('says in its place that they were lost, with the way to ask again, which waits with its button', () => {
        const {unmount} = draw({...OPEN, lists: {'501': {status: 'failed', rows: [], total: 0}}});
        expect(at('501/again')).toHaveTextContent('courses_failed');
        act(() => at('501/again').focus());
        press('Enter');
        expect(does()).toEqual(['retrycourses 501']);
        expect(screen.queryAllByText(/nocourse/)).toHaveLength(2);
        unmount();
        draw({...OPEN, lists: {'501': {status: 'again', rows: [], total: 0}}});
        expect(within(at('501/again')).getByRole('button')).toHaveAttribute('aria-disabled', 'true');
    });
});

describe('the keys', () => {
    it('open the courses by the arrow onward, go to the first by the next, and do nothing where there is none', () => {
        draw({...OPEN, opened: []});
        act(() => row(501).focus());
        press('ArrowRight');
        expect([does(), focused()]).toEqual([['courses 501 true'], '501']);
        press('ArrowRight');
        expect(focused()).toBe('501/3');
        act(() => row(503).focus());
        expect(press('ArrowRight')).toBe(false);
        expect([does(), focused()]).toEqual([['courses 501 true'], '503']);
    });

    it('go back from a course to its competency, close that, and then leave it', () => {
        draw(OPEN);
        act(() => at('501/4').focus());
        press('ArrowLeft');
        expect([does(), focused()]).toEqual([[], '501']);
        press('ArrowLeft');
        expect(does()).toEqual(['courses 501 false']);
        press('ArrowLeft');
        expect(does()).toEqual(['courses 501 false', 'out']);
    });

    it('walk the courses with the competencies, by the arrows, the ends and the letters, on one Tab stop', () => {
        draw({...OPEN, lists: {'501': read(course(3, {name: 'Zoology'}), course(4))}});
        act(() => row(501).focus());
        const walked = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'z'].map((key) => {
            press(key);
            return focused();
        });
        expect(walked).toEqual(['501/3', '501/4', '502', '501/4', '501', '501/3']);
        expect(document.querySelectorAll('[role="tree"] [tabindex="0"]')).toHaveLength(1);
        expect(does()).toEqual([]);
    });

    it('open a course by its link\'s own click, once for a key that is held, and do nothing to its competency', () => {
        draw(OPEN);
        const clicked = jest.fn((event: Event) => event.preventDefault());
        document.addEventListener('click', clicked);
        act(() => at('501/3').focus());
        press('Enter');
        press('Enter', {repeat: true});
        press(' ');
        expect(clicked.mock.calls.map(([event]) => (event.target as HTMLAnchorElement).href))
            .toEqual(Array(2).fill(`${ORIGIN}/course/view.php?id=3`));
        document.removeEventListener('click', clicked);
        press('Delete');
        press('ArrowDown', {altKey: true});
        press('F10', {shiftKey: true});
        expect([does(), screen.queryByRole('menu')]).toEqual([[], null]);
        press('Escape');
        expect(does()).toEqual(['describe ', 'out']);
    });

    it('take the focus from a course that goes with its list to the competency, and not to the next', () => {
        draw(OPEN);
        act(() => at('501/4').focus());
        fireEvent.click(end(501) as HTMLElement);
        expect(focused()).toBe('501');
    });
});

describe('by structure', () => {
    const place = (frameworkid: number, parentid: number): object =>
        ({frameworkid, frameworkname: `Structure ${frameworkid}`, parentid, path: parentid ? `Under ${parentid}` : ''});
    const TWO = {detail: detailWith({competencies: [place(1, 5), place(2, 0), place(1, 5)]}), by: 'structure' as const};
    const group = (name: string): HTMLElement => screen.getByRole('group', {name});

    it('has each group under its name, its rows with the number of the plan, and no structure said in them', () => {
        draw(TWO);
        expect(keys()).toEqual(['501', '503', '502']);
        expect(within(group('Structure 1 2')).getAllByRole('treeitem')).toHaveLength(2);
        expect(within(group('Under 5')).getAllByRole('treeitem')).toHaveLength(2);
        expect(within(group('Structure 2 1')).getAllByRole('treeitem')).toHaveLength(1);
        expect(keys().map((key) => at(key).querySelector('.local-dimensions-plans-cnumber')?.textContent)).toEqual(['1', '3', '2']);
        expect(at('502')).not.toHaveTextContent('Structure 2');
    });

    it('is offered where there are two, to a reader too', () => {
        const {unmount} = draw({detail: detailWith({courseaccess: 'none', template: {canmanage: false}, competencies: [{}, {}]})});
        fireEvent.click(screen.getByRole('button', {name: 'order_structure {$a}'}));
        expect(screen.getByRole('button', {name: 'order_structure {$a}'})).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('group', {name: 'F 2'})).toBeInTheDocument();
        unmount();
        draw({detail: detailWith({competencies: [{}]})});
        expect(screen.queryByRole('group', {name: 'order {$a}'})).toBeNull();
    });

    it('looks and does not order: no grip, and the keys say where that is done, once', () => {
        draw(TWO);
        expect(document.querySelector('.local-dimensions-plans-cgrip')).toBeNull();
        act(() => row(501).focus());
        press('ArrowDown', {altKey: true});
        press('ArrowDown', {altKey: true, repeat: true});
        press('F10', {shiftKey: true});
        const off = screen.getAllByRole('menuitem').filter((item) => item.getAttribute('aria-disabled') === 'true');
        expect(off.map((item) => item.textContent?.split(' ')[0])).toEqual(['moveup', 'movedown']);
        fireEvent.click(screen.getByRole('menuitem', {name: /^movetoposition/}));
        act(() => row(501).focus());
        press('Delete');
        expect(does()).toEqual(['notinplan', 'competency moveto 501', 'remove 501']);
        // The control: in the plan's order the same key orders.
        fireEvent.click(screen.getByRole('button', {name: 'order_plan {$a}'}));
        act(() => row(501).focus());
        press('ArrowDown', {altKey: true});
        expect(does().at(-1)).toBe('movedown 501');
    });

    it('tells a reader nothing of an order that is not theirs', () => {
        draw({...TWO, detail: detailWith({template: {canmanage: false}, competencies: [place(1, 5), place(2, 0)]})});
        act(() => row(501).focus());
        press('ArrowDown', {altKey: true});
        expect(does()).toEqual([]);
    });

    it('brings the row one goes on from into the pane\'s sight by the pane\'s own scroll', () => {
        draw({...TWO, by: 'plan', before: [{type: 'described', competency: 502}]});
        const pane = screen.getByRole('tree');
        const box = (top: number, bottom: number) => () => ({top, bottom, left: 0, right: 9}) as DOMRect;
        pane.getBoundingClientRect = box(100, 300);
        jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(box(420, 472));
        pane.getBoundingClientRect = box(100, 300);
        Element.prototype.scrollIntoView = jest.fn();
        fireEvent.click(screen.getByRole('button', {name: 'order_structure {$a}'}));
        expect(pane.scrollTop).toBe(180);
        expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
        expect(row(502)).toHaveAttribute('aria-selected', 'true');
        jest.restoreAllMocks();
    });
});
