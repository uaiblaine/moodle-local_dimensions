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
 * Tests for the window of where a competency is used: its tabs, its search, its focus and how it reads on.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {readUsage} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';
import type {Usage, UsageRequest, UsageSummary} from '../../src/hubv2/types';
import UsageWindow from '../../src/hubv2/UsageWindow';
import type {UsageWindowProps} from '../../src/hubv2/UsageWindow';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({readUsage: jest.fn()}));

/** The strings, each its own key with its placeholders, but for those a test reads whole. */
const WORDS: Record<string, string> = {
    'hubv2_usage_courses': 'Courses', 'hubv2_usage_courses_one': 'Course',
    'hubv2_usage_activities': 'Activities', 'hubv2_usage_activities_one': 'Activity',
    'hubv2_usage_templates': 'Plan templates', 'hubv2_usage_templates_one': 'Plan template',
    'hubv2_usage_ormore': 'or more', 'hubv2_usage_opens': 'opens in a window',
    'hubv2_usage_title': 'Where “{$a}” is used', 'hubv2_related_in': 'in {$a}', 'hubv2_loadmore': 'Load {$a} more',
    'hubv2_usage_readnext': 'Read the next {$a} courses', 'hubv2_usage_readnext_one': 'Read the next course',
    'hubv2_usage_nothingyet': 'Nothing in the first {$a->read} of {$a->total} courses.',
    'hubv2_usage_nomatch': 'Nothing matches “{$a}”.', 'hubv2_usage_shown': 'Showing {$a->shown} of {$a->total}',
    'hubv2_usage_read': 'Read {$a->read} of {$a->total} courses.', 'hubv2_scale_values': '{$a->name}, {$a->count} values',
    'hubv2_searchresults': '{$a} results', 'hubv2_searchresults_one': '1 result',
    'hubv2_usage_foundsofar': '{$a->count} or more results. Read {$a->read} of {$a->total} courses.',
};
const labels = new Proxy(WORDS, {get: (words, key) => words[String(key)] ?? String(key)}) as unknown as Labels;

const asked = readUsage as unknown as jest.Mock;
// What each request is answered with.
let answer: (request: UsageRequest) => Usage | null;
// Calls the observer of the table's end, when one is there; and what that end comes into view of.
let reachEnd: (() => void) | null = null;
let root: unknown;

/**
 * An answer.
 *
 * @param {object} request What was asked.
 * @param {number} total How many there are.
 * @param {object} more What else it says.
 * @returns {object} The page asked for.
 */
const page = (request: UsageRequest, total: number, more: Partial<UsageSummary> = {}): Usage => {
    const from = request.limitfrom ?? 0;
    const count = Math.max(0, Math.min(request.limitnum ?? 0, total - from));
    const base = (request.coursefrom ?? 0) * 1000 + from + 1;
    const ids = Array.from({length: count}, (unused, at) => base + at);
    const url = 'http://localhost/x';
    return {
        courses: request.kind === 'courses' ? ids.map((id) => ({id, name: `Course ${id}`, shortname: `C${id}`, url})) : [],
        activities: request.kind === 'activities'
            ? ids.map((cmid) => ({cmid, name: `Page ${cmid}`, coursename: 'Course', courseshortname: 'C', url})) : [],
        templates: request.kind === 'templates' ? ids.map((id) => ({id, name: `Plan ${id}`, visible: true})) : [],
        summary: {[request.kind]: {access: 'some', total, matching: total, ...more}},
    };
};

/**
 * Let time pass, and the answers arrive.
 *
 * @param {number} time How long.
 * @returns {Promise<void>}
 */
const wait = (time: number = 0): Promise<void> => act(async() => {
    jest.advanceTimersByTime(time);
    for (let turn = 0; turn < 4; turn++) {
        await Promise.resolve();
    }
});

// The window draws a hundred rows and more, which jsdom reads slowly by role: on a busy machine a case passes Jest's five seconds.
jest.setTimeout(30000);

/** What the window calls, and what draws it again with other props. */
type Opened = {onClose: jest.Mock, onCount: jest.Mock, onAccess: jest.Mock, again: (props: Partial<UsageWindowProps>) => void};

/** The panel's numbers as the window opens: the activities' is still being read. */
const COUNTS: UsageWindowProps['counts'] = {
    courses: {total: 214, partial: false}, activities: null, templates: {total: 1, partial: false},
};

/**
 * Open the window.
 *
 * @param {object} props What differs.
 * @returns {Promise<object>} What it calls.
 */
const open = async(props: Partial<UsageWindowProps> = {}): Promise<Opened> => {
    const calls = {onClose: jest.fn(), onCount: jest.fn(), onAccess: jest.fn()};
    /**
     * The window.
     *
     * @param {object} others What else differs.
     * @returns {object} The window.
     */
    const drawn = (others: Partial<UsageWindowProps> = {}): React.JSX.Element => (
        <UsageWindow labels={labels} rtl={false} competency={{id: 7, shortname: 'Selecting'}} kind="courses"
            kinds={['courses', 'activities', 'templates']} counts={COUNTS} withheld={[]} scoped onLostFocus={jest.fn()}
            {...calls} {...props} {...others} />
    );
    const {rerender} = render(drawn());
    await wait();
    return {...calls, again: (others) => rerender(drawn(others))};
};

/**
 * What the tabs say.
 *
 * @returns {Array} The words of each.
 */
const tabs = (): (string | null)[] => screen.getAllByRole('tab').map((tab) => tab.textContent);

/**
 * Press the button that has the focus, and see that nothing leaves the window meanwhile.
 *
 * @param {object} button The button.
 * @returns {Promise<void>}
 */
const press = async(button: HTMLElement): Promise<void> => {
    button.focus();
    fireEvent.click(button);
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
    await wait();
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
};

/**
 * What was asked last.
 *
 * @returns {object} The request.
 */
const last = (): UsageRequest => asked.mock.calls[asked.mock.calls.length - 1][0][0];

beforeEach(() => {
    jest.useFakeTimers();
    asked.mockReset();
    asked.mockImplementation((requests: UsageRequest[]) => Promise.resolve(requests.map((request) => answer(request))));
    answer = (request) => page(request, request.kind === 'courses' ? 214 : 1);
    reachEnd = null;
    window.IntersectionObserver = class {
        /**
         * Take the callback.
         *
         * @param {Function} callback What to call.
         * @param {object} options What it is watched in.
         */
        constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
            root = options.root;
            reachEnd = () => callback([{isIntersecting: true} as IntersectionObserverEntry], this as never);
        }

        observe = jest.fn();

        disconnect = (): void => {
            reachEnd = null;
        };
    } as never;
});

afterEach(() => {
    jest.useRealTimers();
});

describe('the window', () => {
    it('opens on the number pressed, its title focused, a tab a kind with its count', async() => {
        const {onCount} = await open();
        expect(screen.getByRole('dialog', {name: 'Where “Selecting” is used'})).toBeInTheDocument();
        expect(screen.getByRole('heading', {level: 2})).toHaveFocus();
        expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Courses 214', 'Activities', 'Plan template 1']);
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent('Courses');
        expect(last()).toMatchObject({competencyid: 7, kind: 'courses', limitfrom: 0, limitnum: 100, coursefrom: 0});
        expect(onCount).toHaveBeenCalledWith('courses', {total: 214, partial: false});
        expect(screen.getByRole('columnheader', {name: 'central_usage_col_course'})).toHaveAttribute('aria-sort', 'ascending');
        expect(screen.getByText('Showing 100 of 214. hubv2_usage_newtab')).toBeInTheDocument();
        expect(screen.getByText('hubv2_usage_scoped')).toBeInTheDocument();
    });

    it('scrolls as a whole in a low window: a new list begins at its beginning, and the end is the page\'s to see', async() => {
        Object.defineProperty(window, 'visualViewport', {configurable: true,
            value: Object.assign(new EventTarget(), {height: 400, scale: 1, offsetTop: 0})});
        await open();
        expect(root).toBeNull();
        const box = screen.getByRole('dialog');
        box.scrollTop = 40;
        fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'c4'}});
        await wait(300);
        expect(box.scrollTop).toBe(0);
        Reflect.deleteProperty(window, 'visualViewport');
    });

    it('goes from tab to tab with the arrows, one stop for the Tab key, and drops the text', async() => {
        await open();
        fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'c4'}});
        await wait(300);
        expect(last()).toMatchObject({kind: 'courses', query: 'c4'});
        const tabs = screen.getByRole('tablist');
        fireEvent.keyDown(tabs, {key: 'ArrowLeft'});
        await wait();
        expect(screen.getByRole('tab', {selected: true})).toHaveFocus();
        expect(last()).toMatchObject({kind: 'templates', query: ''});
        expect(screen.getByRole('searchbox')).toHaveValue('');
        expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);
        fireEvent.keyDown(tabs, {key: 'Home'});
        await wait();
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent('Courses');
    });

    it('says a text\'s results, clears it with Escape and closes with the next', async() => {
        answer = (request) => page(request, 214, request.query ? {matching: 0} : {});
        const {onClose} = await open();
        const field = screen.getByRole('searchbox', {name: 'hubv2_usage_search_courses'});
        field.focus();
        answer = (request) => ({...page(request, 0), summary: {courses: {access: 'some', total: 214, matching: 0}}});
        fireEvent.change(field, {target: {value: 'zz'}});
        await wait(300);
        expect(screen.getByRole('status')).toHaveTextContent('0 results');
        expect(screen.getByText('Nothing matches “zz”.')).toBeInTheDocument();
        // The tab still says what the whole list holds.
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent('Courses 214');
        fireEvent.keyDown(field, {key: 'Escape'});
        expect([field.getAttribute('value'), onClose.mock.calls.length]).toEqual(['', 0]);
        fireEvent.keyDown(field, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('reads the next page as the end comes into view, and by a button that keeps the focus', async() => {
        await open();
        act(() => reachEnd?.());
        await wait();
        expect(last()).toMatchObject({limitfrom: 100});
        expect(screen.getByRole('status')).toHaveTextContent('Showing 200 of 214');
        await press(screen.getByRole('button', {name: 'Load 14 more'}));
        // It goes with its own press: the first row it brought takes the focus.
        expect(screen.queryByRole('button', {name: /Load/})).toBeNull();
        expect(screen.getByRole('link', {name: /^Course 201 /})).toHaveFocus();
    });

    it('sorts by its heading, which keeps the focus over the old rows until the new ones come', async() => {
        const {onClose} = await open();
        const heading = screen.getByRole('button', {name: 'central_usage_col_course'});
        heading.focus();
        fireEvent.click(heading);
        const table = screen.getByRole('table');
        expect(table).toHaveAttribute('aria-busy', 'true');
        expect(within(table).getAllByRole('row')).toHaveLength(101);
        expect(screen.getByRole('columnheader', {name: 'central_usage_col_course'})).toHaveAttribute('aria-sort', 'ascending');
        expect(heading).toHaveFocus();
        await wait();
        expect(last()).toMatchObject({descending: true, limitfrom: 0});
        expect(screen.getByRole('table')).not.toHaveAttribute('aria-busy');
        expect(screen.getByRole('columnheader', {name: 'central_usage_col_course'})).toHaveAttribute('aria-sort', 'descending');
        expect(heading).toHaveFocus();
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('says when a page could not be read, keeps the rows, and reads it again', async() => {
        await open();
        answer = () => null;
        act(() => reachEnd?.());
        await wait();
        expect(screen.getAllByRole('row')).toHaveLength(101);
        expect(screen.getByRole('status')).toHaveTextContent('hubv2_usage_failed');
        // Still failing, the button has the focus again; and once it is read, the first row it brought.
        await press(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
        expect(screen.getByRole('button', {name: 'hubv2_insights_retry'})).toHaveFocus();
        answer = (request) => page(request, 214);
        await press(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
        expect(screen.getAllByRole('row')).toHaveLength(201);
        expect(screen.getByRole('link', {name: /^Course 101 /})).toHaveFocus();
    });

    it('is named for what it searches, and hints at it in two words', async() => {
        await open();
        expect(screen.getByRole('searchbox', {name: 'hubv2_usage_search_courses'}))
            .toHaveAttribute('placeholder', 'hubv2_usage_find_courses');
    });
});

describe('the focus', () => {
    it('goes to the first new row when the last page comes by itself under the button that brings it', async() => {
        const {onClose} = await open();
        act(() => reachEnd?.());
        await wait();
        // Reached by the Tab key and not pressed: its coming into view is what reads on.
        screen.getByRole('button', {name: 'Load 14 more'}).focus();
        act(() => reachEnd?.());
        await wait();
        expect(screen.getByRole('link', {name: /^Course 201 /})).toHaveFocus();
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('waits on the list while the first page is read again, and goes to its first row', async() => {
        answer = () => null;
        await open();
        answer = (request) => page(request, 214);
        const again = screen.getByRole('button', {name: 'hubv2_insights_retry'});
        again.focus();
        fireEvent.click(again);
        expect(screen.getByRole('tabpanel')).toHaveFocus();
        await wait();
        expect(screen.getByRole('link', {name: /^Course 1 /})).toHaveFocus();
    });

    it('goes to the first row of a new order that was read at the second try', async() => {
        await open();
        answer = () => null;
        await press(screen.getByRole('button', {name: 'central_usage_col_course'}));
        expect(screen.getByRole('button', {name: 'central_usage_col_course'})).toHaveFocus();
        answer = (request) => page(request, 214);
        await press(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
        expect(screen.getByRole('link', {name: /^Course 1 /})).toHaveFocus();
    });

    it('goes to the button that tries again when a press brings nothing', async() => {
        await open();
        answer = () => null;
        await press(screen.getByRole('button', {name: 'Load 100 more'}));
        expect(screen.getByRole('button', {name: 'hubv2_insights_retry'})).toHaveFocus();
    });

    it('comes back to the heading when the list had to be read from its beginning', async() => {
        await open();
        const heading = screen.getByRole('button', {name: 'central_usage_col_course'});
        heading.focus();
        // A course more than when the first page was read.
        answer = (request) => page(request, 215);
        act(() => reachEnd?.());
        await wait();
        await wait();
        expect(heading).not.toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'central_usage_col_course'})).toHaveFocus();
    });

    it('stays where the person took it while the rows are read', async() => {
        answer = () => null;
        await open();
        answer = (request) => page(request, 214);
        const again = screen.getByRole('button', {name: 'hubv2_insights_retry'});
        again.focus();
        fireEvent.click(again);
        screen.getByRole('searchbox').focus();
        await wait();
        expect(screen.getByRole('searchbox')).toHaveFocus();
    });

    it('goes to a tab pressed where a press gives no focus, and never back to the search', async() => {
        const {onClose} = await open();
        const field = screen.getByRole('searchbox');
        field.focus();
        // As WebKit does: the press takes the focus from the field and gives it to nothing, and the click follows.
        field.blur();
        const focused = jest.spyOn(field, 'focus');
        fireEvent.click(screen.getByRole('tab', {name: /^Plan template/}));
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent('Plan template 1');
        expect(screen.getByRole('tab', {selected: true})).toHaveFocus();
        await wait();
        expect(screen.getByRole('tab', {selected: true})).toHaveFocus();
        expect(focused).not.toHaveBeenCalled();
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('waits on the list, and not in the search, once the person has let go of the field', async() => {
        const {onClose} = await open();
        const field = screen.getByRole('searchbox');
        field.focus();
        fireEvent.change(field, {target: {value: 'c4'}});
        // The "Done" of a phone's keyboard.
        field.blur();
        const focused = jest.spyOn(field, 'focus');
        await wait(300);
        expect(last()).toMatchObject({query: 'c4'});
        expect(screen.getByRole('tabpanel')).toHaveFocus();
        expect(focused).not.toHaveBeenCalled();
        // Its text goes first all the same, and the field, which would open a phone's keyboard, is not given the focus.
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect([onClose.mock.calls.length, focused.mock.calls.length]).toEqual([0, 0]);
        expect(screen.getByRole('searchbox')).toHaveProperty('value', '');
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe('the numbers of the tabs', () => {
    it('follow the panel\'s while the window has not read the list, and when they change after it did', async() => {
        const {again} = await open();
        expect(tabs()).toEqual(['Courses 214', 'Activities', 'Plan template 1']);
        again({counts: {...COUNTS, activities: {total: 214, partial: true}}});
        expect(tabs()[1]).toBe('Activities 214+ or more');
        again({counts: {...COUNTS, courses: {total: 215, partial: false}, activities: {total: 214, partial: true}}});
        expect(tabs()[0]).toBe('Courses 215');
    });

    it('are the window\'s once it read the list, though the panel reads the same as before again', async() => {
        const {again} = await open({counts: {...COUNTS, courses: {total: 200, partial: false}}});
        expect(tabs()[0]).toBe('Courses 214');
        again({counts: {...COUNTS, courses: {total: 200, partial: false}}});
        expect(tabs()[0]).toBe('Courses 214');
    });
});

describe('a viewer who loses their access while it is open', () => {
    it('is never told that nothing uses it: the panel is told, and the window goes to a kind still offered', async() => {
        const {again, onAccess, onCount, onClose} = await open();
        expect(onAccess).toHaveBeenLastCalledWith('courses', 'some');
        onCount.mockClear();
        answer = (request) => (request.kind === 'courses' ? page(request, 0, {access: 'none'}) : page(request, 1));
        screen.getByRole('tab', {selected: true}).focus();
        fireEvent.click(screen.getByRole('button', {name: 'central_usage_col_course'}));
        await wait();
        expect(onAccess).toHaveBeenLastCalledWith('courses', 'none');
        expect(onCount).not.toHaveBeenCalled();
        expect(screen.queryByText('central_links_nocourses')).toBeNull();
        again({kinds: ['templates']});
        await wait();
        expect(last()).toMatchObject({kind: 'templates'});
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent('Plan template 1');
        expect(screen.getByRole('tab', {selected: true})).toHaveFocus();
        expect(onClose).not.toHaveBeenCalled();
    });

    it('closes when no kind is left', async() => {
        const {again, onClose} = await open();
        again({kinds: []});
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe('activities not all read', () => {
    /**
     * Answer for three hundred courses, two hundred a request.
     *
     * @param {number} total The activities of each request.
     * @returns {Function} The answers.
     */
    const groups = (total: number) => (request: UsageRequest): Usage =>
        page(request, total, {coursesread: Math.min(300, (request.coursefrom ?? 0) + 200), coursestotal: 300});

    it('are read on by a press alone, and never by scrolling', async() => {
        answer = groups(3);
        await open({kind: 'activities'});
        expect(reachEnd).toBeNull();
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent('Activities 3+ or more');
        expect(screen.getByText('Read 200 of 300 courses.')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'Read the next 100 courses'}));
        await wait();
        expect(last()).toMatchObject({coursefrom: 200, limitfrom: 0});
        expect(screen.getByRole('columnheader', {name: 'central_usage_col_activity'})).toHaveAttribute('aria-sort', 'other');
        expect(screen.getByRole('tab', {selected: true})).toHaveTextContent(/^Activities 6$/);
        const before = asked.mock.calls.length;
        fireEvent.click(screen.getByRole('button', {name: 'central_usage_col_activity'}));
        expect(screen.getByRole('columnheader', {name: 'central_usage_col_activity'})).toHaveAttribute('aria-sort', 'ascending');
        expect(asked.mock.calls).toHaveLength(before);
    });

    it('never say that nothing matches while courses are left', async() => {
        answer = groups(0);
        await open({kind: 'activities'});
        expect(screen.getByText('Nothing in the first 200 of 300 courses.')).toBeInTheDocument();
        fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'zz'}});
        await wait(300);
        const list = screen.getByRole('tabpanel');
        expect(list).not.toHaveTextContent('Nothing matches');
        // Nor is it said aloud: the same sentence, and no number.
        expect(screen.getByRole('status')).toHaveTextContent(/^Nothing in the first 200 of 300 courses\.$/);
        expect(within(list).getByRole('button', {name: 'hubv2_usage_clear'})).toBeInTheDocument();
        await press(within(list).getByRole('button', {name: 'Read the next 100 courses'}));
        expect(list).toHaveTextContent('Nothing matches “zz”.');
        expect(list).toHaveFocus();
        expect(screen.getByRole('status')).toHaveTextContent(/^Read 300 of 300 courses\. 0 results$/);
        fireEvent.click(within(list).getByRole('button', {name: 'hubv2_usage_clear'}));
        expect(screen.getByRole('searchbox')).toHaveFocus();
    });

    it.each(['', 'zz'])('are never a blank list while further courses are read after none (text: "%s")', async(text) => {
        answer = (request) => page(request, 0, {coursesread: Math.min(500, (request.coursefrom ?? 0) + 200), coursestotal: 500});
        await open({kind: 'activities'});
        fireEvent.change(screen.getByRole('searchbox'), {target: {value: text}});
        await wait(300);
        const list = screen.getByRole('tabpanel');
        const button = within(list).getByRole('button', {name: 'Read the next 200 courses'});
        button.focus();
        fireEvent.click(button);
        // The answer is still to come.
        expect(list).toHaveTextContent('hubv2_usage_loading');
        expect(list).toHaveFocus();
        await wait();
        expect(list).toHaveTextContent('Nothing in the first 400 of 500 courses.');
        expect(within(list).getByRole('button', {name: 'Read the next 100 courses'})).toHaveFocus();
    });

    it('say of what a text finds that more may follow, until the last course is read', async() => {
        answer = groups(3);
        await open({kind: 'activities'});
        fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'page'}});
        await wait(300);
        expect(screen.getByRole('status')).toHaveTextContent(/^3 or more results\. Read 200 of 300 courses\.$/);
        fireEvent.click(screen.getByRole('button', {name: 'Read the next 100 courses'}));
        await wait();
        expect(screen.getByRole('status')).toHaveTextContent(/^Read 300 of 300 courses\. 6 results$/);
    });

    it('say after a page that the number is only a floor', async() => {
        answer = groups(150);
        await open({kind: 'activities'});
        act(() => reachEnd?.());
        await wait();
        expect(screen.getByRole('status')).toHaveTextContent(/^Showing 150 of 150 or more$/);
    });
});
