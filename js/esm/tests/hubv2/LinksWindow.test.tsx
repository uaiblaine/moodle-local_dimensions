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
 * Tests for "Link courses and activities" with what reads and writes for it (uselinks.ts), over a server that answers as the
 * plugin's services do (fakelinks.ts): what is sent and what is not, what is told of each end, in the window or where the person
 * went on to, and where the focus is after each.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import LinksWindow from '../../src/hubv2/LinksWindow';
import type {LinksWindowProps} from '../../src/hubv2/LinksWindow';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import type {StructureNode} from '../../src/hubv2/types';
import {useLinks} from '../../src/hubv2/uselinks';
import type {Links, LinksHost} from '../../src/hubv2/uselinks';
import type {Moves} from '../../src/hubv2/usemoves';
import {activity, course, linksServer} from './fakelinks';
import type {FakeCourse, Fate, LinksServer} from './fakelinks';

let server: LinksServer;
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({
    load: () => Promise.resolve({
        call: (requests: {methodname: string, args: Record<string, unknown>}[]) =>
            requests.map(({methodname, args}) => server.serve(methodname, args)),
    }),
    notifyError: jest.fn(() => Promise.resolve()),
}));

const NAME = 'A & B <b>';
const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_links_title': 'Links of {$a}', 'hubv2_links_linked': 'Linked', 'hubv2_links_add': 'Link courses',
    'hubv2_links_oncourse_of': 'On {$a}', 'hubv2_links_onactivity_of': 'On activity {$a}', 'hubv2_links_link_of': 'Link {$a}',
    'hubv2_links_remove_of': 'Remove {$a}', 'hubv2_links_remove': 'Remove', 'hubv2_links_see_of': 'See {$a}',
    'hubv2_links_removecourse_title': 'Remove the course {$a}?', 'hubv2_links_removeactivity_title': 'Remove the activity {$a}?',
    'hubv2_links_removecourse': 'ITS ACTIVITIES TOO.', 'hubv2_links_removeunseen': 'UNSEEN TOO.',
    'hubv2_links_made': '{$a} LINKED', 'hubv2_links_unmade': '{$a} UNLINKED', 'hubv2_links_gone': 'GONE',
    'hubv2_links_notsaved': 'NOT SAVED: {$a}', 'hubv2_links_unknown': 'UNKNOWN', 'hubv2_links_saved': 'SAVED',
    'hubv2_links_saving': 'SAVING', 'hubv2_links_leave_title': 'Leave?', 'hubv2_links_leave': 'UNKNOWN OF {$a}',
    'hubv2_links_find': 'Find linked', 'hubv2_links_findnew': 'Find courses', 'hubv2_links_findactivity': 'Find in {$a}',
    'hubv2_links_addactivity': 'Link an activity', 'hubv2_links_never': 'NEVER', 'hubv2_links_rulemissing': 'NEVER HAPPENS',
    'hubv2_links_setrule': 'Set completion', 'hubv2_links_count': '{$a} activities', 'hubv2_links_count_one': '1 activity',
    'hubv2_links_whole': 'WHOLE', 'hubv2_links_noneseen': 'NONE SEEN', 'hubv2_links_unread': 'UNREAD',
    'hubv2_links_now': 'Linked now',
    'hubv2_links_unread_activities': 'ACTIVITIES UNREAD', 'hubv2_links_hiddenfw': 'HIDDEN STRUCTURE',
    'hubv2_links_locked': 'LOCKED',
    'hubv2_links_noneleft': 'NONE LEFT', 'hubv2_links_atonce': 'AT ONCE.', 'hubv2_links_nochoice': 'NO OTHER',
    'central_links_nocourses': 'NO COURSES', 'hubv2_usage_noaccess_courses': 'NO ACCESS', 'hubv2_usage_scoped': 'SCOPED',
    'hubv2_usage_nomatch': 'NOTHING MATCHES {$a}', 'hubv2_usage_clear': 'Clear', 'hubv2_loadmore': 'Load {$a} more',
    'hubv2_usage_shown': '{$a->shown} OF {$a->total}', 'hubv2_searchresults': '{$a} RESULTS', 'hubv2_insights_retry': 'Try again',
    'hubv2_form_leave_button': 'Close anyway', 'hubv2_bulk_more': 'and {$a} more',
    'core:cancel': 'Cancel', 'core:closebuttontitle': 'Close', 'core:refresh': 'Refresh', 'core:loading': 'LOADING',
    'core:opensinnewwindow': 'new window',
} as unknown as Labels;

/** The outcomes, whose 2 is not the 2 of a competency's own rule. */
const OUTCOMES = [{value: 0, label: 'Do nothing'}, {value: 1, label: 'Attach evidence'}, {value: 2, label: 'Send for review'},
    {value: 3, label: 'Complete'}];
const REFUSAL = {refuse: {errorcode: 'nopermissions', message: 'You may not.'}};
const NODE = {id: 5, shortname: NAME} as StructureNode;

const moves = {wrote: jest.fn(), tell: jest.fn()};
const host = {reread: jest.fn(() => Promise.resolve()), gone: jest.fn()};
let links: Links;

/** What a test opens the window with. */
type Setting = Partial<LinksWindowProps> & {visible?: boolean};

/** What a request ends in, what the row and the line then say, and what its select shows. */
type Ending = [string, Fate, string, string];

/**
 * The page: a row that has the focus, and the window.
 *
 * @param {object} props What differs.
 * @returns {ReactNode} It.
 */
const Page = (props: Setting): ReactNode => {
    const lent = useRef<LinksHost | null>(host);
    links = useLinks(labels, moves as unknown as Moves, lent);
    return (
        <>
            <button type="button">Row</button>
            {links.layer ? (
                <LinksWindow key={links.layer.serial} labels={labels} rtl={false} name={links.layer.name}
                    session={links.layer.session} access={{courses: 'some', activities: 'some', templates: 'some'}}
                    courseoutcomes={OUTCOMES} moduleoutcomes={OUTCOMES}
                    onClose={links.close} onLostFocus={jest.fn()} {...props} />
            ) : null}
        </>
    );
};

/**
 * Let time pass, and the answers arrive.
 *
 * @param {number} time How long.
 * @returns {Promise<void>}
 */
const wait = (time: number = 0): Promise<void> => act(async() => {
    jest.advanceTimersByTime(time);
    for (let turn = 0; turn < 40; turn++) {
        await Promise.resolve();
    }
});

/**
 * Open the window over some courses.
 *
 * @param {Array} courses The courses.
 * @param {object} setting What differs.
 * @returns {Promise<void>}
 */
const open = async(courses: FakeCourse[], {visible = true, ...props}: Setting = {}): Promise<void> => {
    server = linksServer(courses);
    render(<Page {...props} />);
    screen.getByText('Row').focus();
    act(() => links.ask(NODE, visible));
    await wait();
};

/** Three linked courses, the second without completion, and two that can be. */
const some = (): FakeCourse[] => [
    course(1, {outcome: 1, activities: [activity(11, {outcome: 1}), activity(12), activity(13), activity(14)]}),
    course(2, {outcome: 3, completes: false}), course(3, {outcome: 0}), course(7), course(8, {completes: false}),
];

/** A course's name. */
const named = (id: number): string => `Course ${String(id).padStart(3, '0')}`;

/** The select of a course. */
const select = (id: number): HTMLSelectElement => screen.getByRole('combobox', {name: `On ${named(id)}`});

/** The row of a course among the linked ones. */
const row = (id: number): HTMLElement => document.querySelector<HTMLElement>(`[data-course="${id}"]`) as HTMLElement;

/** What the window's line says. */
const said = (): string =>
    document.querySelector('.local-dimensions-hubv2-linkswin [role="status"].visually-hidden')?.textContent ?? '';

/** Choose an outcome. */
const choose = (element: HTMLElement, value: number): void => {
    element.focus();
    fireEvent.change(element, {target: {value: String(value)}});
};

/** Press a button by its name, as a mouse does. */
const press = async(name: string | RegExp): Promise<void> => {
    const button = screen.getByRole('button', {name});
    button.focus();
    fireEvent.click(button);
    await wait();
};

/** Go to the other list. */
const goTo = async(name: string | RegExp): Promise<void> => {
    fireEvent.click(screen.getByRole('tab', {name}));
    await wait();
};

/** Press Escape where the focus is. */
const escape = (): boolean => fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});

/** The names in sight. */
const listed = (kind: 'course' | 'choice'): number[] =>
    [...document.querySelectorAll<HTMLElement>(`[data-${kind}]`)].map((one) => Number(one.dataset[kind]));

// A list of a hundred rows is read slowly by role on a busy machine.
jest.setTimeout(30000);

beforeEach(() => {
    jest.useFakeTimers();
    Object.values({...moves, ...host}).forEach((mock) => mock.mockClear());
});
afterEach(() => {
    jest.useRealTimers();
});

describe('opening and closing', () => {
    it('reads nothing again when nothing was written', async() => {
        await open(some());
        expect(server.sent()).toEqual(['get_competency_links ']);
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(host.reread).not.toHaveBeenCalled();
        expect(moves.wrote).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(screen.getByText('Row'));
        expect(server.sent()).toEqual([]);
    });

    it('ends the offer to undo at the first write, once, and reads again once at the closing', async() => {
        await open(some());
        choose(select(1), 3);
        expect(moves.wrote).toHaveBeenCalledTimes(1);
        await wait();
        choose(select(1), 2);
        await wait();
        expect(moves.wrote).toHaveBeenCalledTimes(1);
        expect(host.reread).not.toHaveBeenCalled();
        escape();
        await wait();
        expect(host.reread.mock.calls).toEqual([[5]]);
    });

    it('waits for the last write, and tells nobody of one that ended well', async() => {
        await open(some());
        let answer = (): void => undefined;
        server.state.wait = () => new Promise<void>((resolve) => {
            answer = resolve;
        });
        choose(select(1), 3);
        await wait();
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(links.busy()).toBe(true);
        expect(host.reread).not.toHaveBeenCalled();
        answer();
        await wait();
        expect(host.reread).toHaveBeenCalledTimes(1);
        expect(links.busy()).toBe(false);
        expect(moves.tell).not.toHaveBeenCalled();
    });

    it('tells where the person is what was refused after it closed', async() => {
        await open(some());
        server.state.fate = () => REFUSAL;
        choose(select(1), 3);
        escape();
        await wait();
        const text = `Links of ${NAME}. ${named(1)}: NOT SAVED: You may not.`;
        expect(moves.tell).toHaveBeenCalledWith({text, said: text, failed: true});
        expect(document.activeElement).toBe(screen.getByText('Row'));
    });

    it('asks before it closes over what waits or what nobody knows the end of, and not over the rest', async() => {
        await open(some());
        server.state.fate = (service) => (service.startsWith('set') ? {lose: 'before'} : null);
        choose(select(1), 3);
        await wait();
        escape();
        const question = screen.getByRole('dialog', {name: 'Leave?'});
        expect(question.textContent).toContain(`UNKNOWN OF ${named(1)}`);
        fireEvent.click(within(question).getByText('Cancel'));
        await wait();
        expect(screen.getByRole('dialog', {name: `Links of ${NAME}`})).toBeTruthy();
        server.state.fate = null;
        await press('Try again');
        expect(select(1).value).toBe('3');
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('asks no more once what waited is known: the question goes, and the row has the answer to show', async() => {
        await open(some());
        const answers: (() => void)[] = [];
        server.state.wait = () => new Promise<void>((resolve) => {
            answers.push(resolve);
        });
        server.state.fate = (service, {ruleoutcome}) => (ruleoutcome === 2 ? REFUSAL : null);
        [3, 2].forEach((value) => choose(select(1), value));
        await wait();
        escape();
        await wait();
        expect(screen.getByRole('dialog', {name: 'Leave?'})).toBeTruthy();
        answers.shift()?.();
        await wait();
        expect(screen.queryByRole('dialog', {name: 'Leave?'})).toBeNull();
        answers.shift()?.();
        await wait();
        expect(row(1).textContent).toContain('NOT SAVED: You may not.');
        expect(document.activeElement).toBe(select(1));
    });

    it('goes when the competency is not there any more, and says so once it is gone', async() => {
        await open(some());
        server.state.fate = () => ({refuse: {errorcode: 'invalidrecord', message: 'x'}});
        await press('Refresh');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(host.gone.mock.calls).toEqual([[5, NAME]]);
    });

    it('stays when it may only not be read any more', async() => {
        await open(some());
        server.state.fate = () => REFUSAL;
        await press('Refresh');
        expect(host.gone).not.toHaveBeenCalled();
        expect(document.querySelector('.local-dimensions-hubv2-useend')?.textContent).toContain('UNREAD');
        expect(listed('course')).toEqual([1, 2, 3]);
    });
});

describe('an outcome', () => {
    it('takes the outcomes of the props, whose 2 is another than a rule has', async() => {
        await open([course(1, {outcome: 2})]);
        expect(select(1).selectedOptions[0].text).toBe('Send for review');
        choose(select(1), 3);
        await wait();
        expect(server.of(1).outcome).toBe(3);
        expect(select(1).selectedOptions[0].text).toBe('Complete');
        expect(said()).toBe(`${named(1)}: SAVED`);
        expect(row(1).textContent).toContain('SAVED');
        expect(document.activeElement).toBe(select(1));
    });

    it('is sent one at a time, and only the last', async() => {
        await open(some());
        server.sent();
        const answers: (() => void)[] = [];
        server.state.wait = () => new Promise<void>((resolve) => {
            answers.push(resolve);
        });
        [1, 2, 3].forEach((value) => choose(select(3), value));
        await wait();
        expect(row(3).textContent).toContain('SAVING');
        expect(server.sent()).toEqual(['set_course_link_outcome 3 = 1']);
        answers.shift()?.();
        await wait();
        expect(server.sent()).toEqual(['set_course_link_outcome 3 = 3']);
        answers.shift()?.();
        await wait();
        expect(server.of(3).outcome).toBe(3);
        expect(said()).toBe(`${named(3)}: SAVED`);
    });

    it.each<Ending>([
        ['refused', REFUSAL, 'NOT SAVED: You may not.', '1'],
        ['never answered, and not stored', {lose: 'before'}, 'UNKNOWN', '1'],
        ['never answered, and stored', {lose: 'after'}, 'SAVED', '3'],
        ['refused for a link that is not there', {refuse: {errorcode: 'invalidrecord', message: 'x'}}, 'GONE', ''],
    ])('%s: the row shows what is stored, and says it', async(name, fate, words, value) => {
        await open(some());
        server.state.fate = (service) => (service.startsWith('set') ? fate : null);
        choose(select(1), 3);
        await wait();
        expect(row(1).textContent).toContain(words);
        expect(said()).toBe(`${named(1)}: ${words}`);
        expect(row(1).querySelector('select')?.value ?? '').toBe(value);
        // Nothing can be pressed in the row of one that is gone, and the focus goes on.
        expect(row(1).querySelectorAll('button, select').length > 0).toBe(value !== '');
        expect(document.activeElement).toBe(value === '' ? within(row(2)).getByRole('button', {name: named(2)}) : select(1));
    });

    it('keeps the choice when nobody answered and nothing could be read, and reads once more after the next', async() => {
        await open(some());
        server.state.fate = () => ({lose: 'before'});
        choose(select(1), 3);
        await wait();
        expect(select(1).value).toBe('3');
        expect(row(1).textContent).toContain('UNKNOWN');
        server.state.fate = null;
        server.sent();
        // The first arrives after the second was stored.
        server.state.wait = (service) => {
            if (service === 'get_competency_links') {
                server.of(1).outcome = 3;
            }
            return null;
        };
        choose(select(1), 2);
        await wait();
        expect(server.sent()).toEqual(['set_course_link_outcome 1 = 2', 'get_competency_links only 1']);
        expect(select(1).value).toBe('3');
        expect(row(1).textContent).toContain('UNKNOWN');
    });

    it('that can never happen is seen in the closed row, and said whole with the way to mend it in the open one', async() => {
        await open([course(1, {outcome: 0, completes: false, activities: [activity(11, {outcome: 1, completes: false})]}),
            course(2, {outcome: 3, completes: false, edits: false}), course(3, {outcome: 3})]);
        expect([1, 2, 3].map((id) => row(id).textContent?.includes('NEVER'))).toEqual([false, true, false]);
        await press(named(1));
        const inside = within(row(1).querySelector('[data-activity="11"]') as HTMLElement);
        expect(inside.getByText('NEVER HAPPENS')).toBeTruthy();
        expect(inside.getByRole('link', {name: /Set completion/}).getAttribute('href')).toContain('update=11');
        await press(named(2));
        expect(within(row(2)).getByText('NEVER HAPPENS')).toBeTruthy();
        expect(within(row(2)).queryByText('NEVER')).toBeNull();
        expect(within(row(2)).queryByRole('link', {name: /Set completion/})).toBeNull();
        choose(select(1), 2);
        await wait();
        expect(row(1).textContent).toContain('NEVER');
    });

    it('is read again once the person is back from setting the completion, and what was open stays open', async() => {
        await open(some());
        await press(named(2));
        const way = within(row(2)).getByRole('link', {name: /Set completion/});
        way.addEventListener('click', (event) => event.preventDefault());
        fireEvent.click(way);
        server.of(2).completes = true;
        server.sent();
        fireEvent.focus(window);
        await wait();
        expect(server.sent()).toEqual(['get_competency_links ', 'get_competency_module_links 2']);
        expect(row(2).textContent).not.toContain('NEVER');
        expect(within(row(2)).getByRole('button', {name: named(2)}).getAttribute('aria-expanded')).toBe('true');
        // Once: the next time the window has the focus is not of it.
        fireEvent.focus(window);
        await wait();
        expect(server.sent()).toEqual([]);
    });
});

describe('a removal', () => {
    it('asks first, and says what cannot be seen goes too only to whom something is hidden from', async() => {
        await open(some());
        await press(`Remove ${named(2)}`);
        expect(screen.getByRole('dialog', {name: `Remove the course ${named(2)}?`}).textContent)
            .toContain('ITS ACTIVITIES TOO. UNSEEN TOO.');
        expect(screen.getByRole('button', {name: 'Remove'}).className).toContain('btn-danger');
        escape();
        await wait();
        expect(server.of(2).outcome).toBe(3);
        expect(document.activeElement).toBe(screen.getByRole('button', {name: `Remove ${named(2)}`}));
    });

    it('says nothing of what cannot be seen to who sees all', async() => {
        await open(some(), {access: {courses: 'all', activities: 'all', templates: 'all'}});
        expect(row(2).textContent).toContain('WHOLE');
        await press(`Remove ${named(2)}`);
        expect(screen.getByRole('dialog', {name: `Remove the course ${named(2)}?`}).textContent).not.toContain('UNSEEN');
    });

    it('has the focus go to the next course, else to the one before, else to the search', async() => {
        await open(some());
        for (const [id, next] of [[2, 3], [3, 1]]) {
            await press(`Remove ${named(id)}`);
            await press('Remove');
            expect(said()).toBe(`${named(id)} UNLINKED`);
            expect(document.activeElement).toBe(within(row(next)).getByRole('button', {name: named(next)}));
        }
        await press(`Remove ${named(1)}`);
        await press('Remove');
        expect(document.activeElement).toBe(screen.getByRole('searchbox', {name: 'Find linked'}));
        expect(screen.getByText('NO COURSES')).toBeTruthy();
    });

    it('of what somebody else removed is not said to be this one, unless one before it was never answered', async() => {
        await open(some());
        server.of(2).outcome = null;
        await press(`Remove ${named(2)}`);
        await press('Remove');
        expect(said()).toBe(`${named(2)}: GONE`);
        expect(row(2).textContent).toContain('GONE');
        server.state.fate = (service) => (service.startsWith('unlink') ? {lose: 'before'} : null);
        await press(`Remove ${named(3)}`);
        await press('Remove');
        expect(said()).toBe(`${named(3)}: UNKNOWN`);
        server.state.fate = null;
        server.of(3).outcome = null;
        await press('Try again');
        expect(said()).toBe(`${named(3)} UNLINKED`);
        expect(row(3)).toBeNull();
    });
});

describe('the activities of a course', () => {
    it('are linked one after another, and the focus goes to the next that can be', async() => {
        await open(some());
        await press(named(1));
        await press('Link an activity');
        expect(document.activeElement).toBe(screen.getByRole('searchbox', {name: `Find in ${named(1)}`}));
        await press('Link Activity 13');
        expect(server.of(1).activities[2].outcome).toBe(1);
        expect(said()).toBe('Activity 13 LINKED');
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Link Activity 14'}));
        await press('Link Activity 14');
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Link Activity 12'}));
        expect(row(1).textContent).toContain('3 activities');
        await press('Link Activity 12');
        expect(screen.getByText('NONE LEFT')).toBeTruthy();
        expect(document.activeElement).toBe(within(row(1)).getByRole('button', {name: named(1)}));
        // One that can be linked again opens no search by itself.
        await press('Remove Activity 11');
        await press('Remove');
        expect(document.activeElement).toBe(screen.getByRole('combobox', {name: 'On activity Activity 12'}));
        expect(screen.queryByRole('searchbox', {name: `Find in ${named(1)}`})).toBeNull();
    });

    it('have their search closed by Escape, before the window', async() => {
        await open(some());
        await press(named(1));
        await press('Link an activity');
        fireEvent.change(screen.getByRole('searchbox', {name: `Find in ${named(1)}`}), {target: {value: 'zzz'}});
        expect(screen.getByText('NOTHING MATCHES zzz')).toBeTruthy();
        escape();
        await wait();
        expect(screen.queryByRole('searchbox', {name: `Find in ${named(1)}`})).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Link an activity'}));
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('have what their search finds brought into sight with the field', async() => {
        await open(some());
        await press(named(1));
        // As newer browsers do: an effect that hands it on takes it for what cleans up, and the page is gone at the closing.
        const scrolls = jest.fn(() => Promise.resolve());
        HTMLElement.prototype.scrollIntoView = scrolls as unknown as HTMLElement['scrollIntoView'];
        await press('Link an activity');
        expect(scrolls).toHaveBeenCalledTimes(1);
        expect((scrolls.mock.contexts as unknown as HTMLElement[])[0].textContent).toContain('Activity 14');
        escape();
        await wait();
        delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Link an activity'}));
    });

    it('that could not be read are asked for again', async() => {
        await open(some());
        server.state.fate = () => ({lose: 'before'});
        await press(named(1));
        expect(row(1).textContent).toContain('ACTIVITIES UNREAD');
        server.state.fate = null;
        await press('Try again');
        expect(row(1).querySelector('[data-activity="11"]')).toBeTruthy();
    });

    it('close at a second press, and ask once', async() => {
        await open(some());
        server.sent();
        const name = within(row(1)).getByRole('button', {name: named(1)});
        fireEvent.click(name);
        expect(row(1).textContent).toContain('LOADING');
        fireEvent.click(name);
        await wait();
        expect(server.sent()).toEqual(['get_competency_module_links 1']);
        expect(row(1).querySelector('[data-activity]')).toBeNull();
    });

    it('of a course that cannot be changed have nothing to press', async() => {
        await open([course(1, {outcome: 3, manages: false, activities: [activity(11, {outcome: 1}), activity(12)]})]);
        await press(named(1));
        expect(row(1).textContent).toContain('LOCKED');
        expect(row(1).textContent).toContain('Complete');
        expect(row(1).querySelectorAll('select')).toHaveLength(0);
        expect(within(row(1)).getAllByRole('button').map((one) => one.textContent)).toEqual([named(1)]);
    });
});

describe('the list of what can be linked', () => {
    it('links a course and sets its outcome in the same row', async() => {
        await open(some());
        await goTo('Link courses');
        await press(`Link ${named(8)}`);
        expect(said()).toBe(`${named(8)} LINKED`);
        const own = screen.getByRole('combobox', {name: `On ${named(8)}`});
        expect(document.activeElement).toBe(own);
        choose(own, 3);
        await wait();
        expect(server.of(8).outcome).toBe(3);
        expect(listed('choice')).toEqual([7, 8]);
        expect(document.querySelector('[data-choice="8"]')?.textContent).toContain('NEVER');
        expect(screen.getByRole('tab', {name: 'Linked 4'})).toBeTruthy();
    });

    it('leads to it in the other, first, open, with the text gone and the focus on its outcome', async() => {
        await open(some());
        fireEvent.change(screen.getByRole('searchbox', {name: 'Find linked'}), {target: {value: named(2)}});
        await wait(400);
        expect(listed('course')).toEqual([2]);
        expect(said()).toBe('hubv2_searchresults_one');
        await goTo('Link courses');
        await press(`Link ${named(7)}`);
        await press(`See ${named(7)}`);
        expect(listed('course')).toEqual([7, 1, 2, 3]);
        expect(screen.getByRole('searchbox', {name: 'Find linked'})).toHaveProperty('value', '');
        expect(document.activeElement).toBe(within(row(7)).getByRole('combobox', {name: `On ${named(7)}`}));
        expect(within(row(7)).getByRole('button', {name: named(7)}).getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByRole('list', {name: 'Linked now'}).children).toHaveLength(1);
    });

    it('leads to one that keeps its place in the list, and brings it into sight there', async() => {
        const box = (): HTMLElement => document.querySelector('[id$="-list-linked"]') as HTMLElement;
        await open(some());
        server.of(3).outcome = null;
        choose(select(3), 1);
        await wait();
        expect(row(3).textContent).toContain('GONE');
        await goTo('Link courses');
        await press(`Link ${named(3)}`);
        const scrolls = jest.fn(() => {
            box().scrollTop = 500;
        });
        HTMLElement.prototype.scrollIntoView = scrolls;
        await press(`See ${named(3)}`);
        delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
        expect(listed('course')).toEqual([1, 2, 3]);
        expect(scrolls).toHaveBeenCalled();
        expect(document.activeElement).toBe(within(row(3)).getByRole('combobox', {name: `On ${named(3)}`}));
        expect(box().scrollTop).toBe(500);
    });

    it('has the other list, when it is of a text, read again as it comes into sight, with the text kept', async() => {
        await open(some());
        fireEvent.change(screen.getByRole('searchbox', {name: 'Find linked'}), {target: {value: 'course 00'}});
        await wait(400);
        await goTo('Link courses');
        await press(`Link ${named(7)}`);
        server.sent();
        await goTo('Linked 4');
        expect(server.sent()).toEqual(['get_competency_links course 00']);
        expect(listed('course')).toEqual([1, 2, 3, 7]);
        expect(screen.getByRole('searchbox', {name: 'Find linked'})).toHaveProperty('value', 'course 00');
        // Once: the next time it is as it was.
        await goTo('Link courses');
        await goTo('Linked 4');
        expect(server.sent()).toEqual([]);
    });

    it('gives the button back with the words when it was refused, and tries again when nobody answered', async() => {
        await open(some());
        await goTo('Link courses');
        const its = (): HTMLElement => document.querySelector('[data-choice="7"]') as HTMLElement;
        server.state.fate = () => REFUSAL;
        await press(`Link ${named(7)}`);
        expect(its().textContent).toContain('NOT SAVED: You may not.');
        expect(document.activeElement).toBe(screen.getByRole('button', {name: `Link ${named(7)}`}));
        server.state.fate = () => ({lose: 'before'});
        await press(`Link ${named(7)}`);
        expect(its().textContent).toContain('UNKNOWN');
        expect(screen.queryByRole('button', {name: `Link ${named(7)}`})).toBeNull();
        expect(document.activeElement).toBe(within(its()).getByRole('button', {name: 'Try again'}));
        server.state.fate = null;
        await press('Try again');
        expect(server.of(7).outcome).toBe(1);
        expect(its().querySelector('select')).toBe(document.activeElement);
    });

    it('reads on without leaving out one, whatever was linked meanwhile', async() => {
        await open(Array.from({length: 60}, (unused, at) => course(at + 1)));
        await goTo('Link courses');
        expect(listed('choice')).toHaveLength(25);
        for (const id of [1, 2, 3]) {
            await press(`Link ${named(id)}`);
        }
        await press('Load 25 more');
        expect(document.activeElement).toBe(screen.getByRole('button', {name: `Link ${named(26)}`}));
        expect(said()).toBe('50 OF 60');
        await press('Load 10 more');
        expect(listed('choice')).toEqual(Array.from({length: 60}, (unused, at) => at + 1));
        // The button went with its press: the focus is on the first row it brought.
        expect(document.activeElement).toBe(screen.getByRole('button', {name: `Link ${named(51)}`}));
    });

    it('is read again from its beginning by the button in the head, with the other, which says nothing under it', async() => {
        await open(some());
        await goTo('Link courses');
        await press(`Link ${named(7)}`);
        server.state.courses.push(course(9));
        server.of(3).outcome = null;
        server.sent();
        await press('Refresh');
        expect(server.sent().sort()).toEqual(['get_competency_links ', 'search_linkable_courses ']);
        expect(listed('choice')).toEqual([3, 8, 9]);
        expect(said()).toBe('3 OF 3');
        expect(screen.getByRole('tab', {name: 'Linked 3'})).toBeTruthy();
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Refresh'}));
        // From the linked ones it is theirs alone.
        await goTo('Linked 3');
        server.sent();
        await press('Refresh');
        expect(server.sent()).toEqual(['get_competency_links ']);
    });

    it('is not there for a hidden structure, whose links can still be changed', async() => {
        const courses = some();
        await open(courses, {visible: false});
        server.state.canlink = false;
        server.sent();
        await press('Refresh');
        await goTo('Link courses');
        expect(screen.getByText('HIDDEN STRUCTURE')).toBeTruthy();
        expect(server.sent()).toEqual(['get_competency_links ']);
        await goTo('Linked 3');
        expect(select(1).disabled).toBe(false);
    });

    it('keeps its text, its rows and its place while the other is looked at', async() => {
        await open(some());
        await goTo('Link courses');
        fireEvent.change(screen.getByRole('searchbox', {name: 'Find courses'}), {target: {value: '007'}});
        await wait(400);
        const box = document.querySelector('[id$="-list-add"]') as HTMLElement;
        box.scrollTop = 40;
        server.sent();
        await goTo(/^Linked/);
        box.scrollTop = 0;
        await goTo('Link courses');
        expect(listed('choice')).toEqual([7]);
        expect(screen.getByRole('searchbox', {name: 'Find courses'})).toHaveProperty('value', '007');
        expect(box.scrollTop).toBe(40);
        expect(server.sent()).toEqual([]);
    });
});

describe('what the window shows in place of rows', () => {
    it('says no access and not zero, and asks for nothing', async() => {
        await open(some(), {access: {courses: 'none', activities: 'none', templates: 'some'}});
        expect(screen.getByText('NO ACCESS')).toBeTruthy();
        expect(screen.queryByText('NO COURSES')).toBeNull();
        expect(screen.queryByRole('tab')).toBeNull();
        expect(server.sent()).toEqual([]);
    });

    it('says nothing of activities it cannot see', async() => {
        await open(some());
        expect(row(3).textContent).toContain('NONE SEEN');
        expect(row(3).textContent).not.toContain('WHOLE');
        expect(document.querySelector('.local-dimensions-hubv2-usefoot')?.textContent).toContain('SCOPED');
    });

    it('goes from no course to the search of what can be linked', async() => {
        await open([course(7)]);
        const empty = document.querySelector('.local-dimensions-hubv2-oempty') as HTMLElement;
        fireEvent.click(within(empty).getByRole('button', {name: 'Link courses'}));
        await wait();
        expect(document.activeElement).toBe(screen.getByRole('searchbox', {name: 'Find courses'}));
        expect(listed('choice')).toEqual([7]);
    });

    it('is emptied by Escape while the search has a text, and closed by the next', async() => {
        await open(some());
        const field = screen.getByRole('searchbox', {name: 'Find linked'});
        field.focus();
        fireEvent.change(field, {target: {value: 'zzz'}});
        await wait(400);
        expect(screen.getByText('NOTHING MATCHES zzz')).toBeTruthy();
        escape();
        await wait(400);
        expect(listed('course')).toEqual([1, 2, 3]);
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('says when the courses cannot be read, tries again, and goes to the first', async() => {
        server = linksServer([]);
        render(<Page />);
        screen.getByText('Row').focus();
        server.state.fate = () => ({lose: 'before'});
        act(() => links.ask(NODE, true));
        await wait();
        expect(said()).toBe('UNREAD');
        expect(screen.queryByText('NO COURSES')).toBeNull();
        server.state.fate = null;
        server.state.courses = some();
        await press('Try again');
        expect(listed('course')).toEqual([1, 2, 3]);
        expect(document.activeElement).toBe(within(row(1)).getByRole('button', {name: named(1)}));
        expect(said()).toBe('3 OF 3');
    });

    it('keeps the rows when the next page cannot be read, and the button has the focus', async() => {
        await open(Array.from({length: 60}, (unused, at) => course(at + 1, {outcome: 1})));
        server.state.fate = () => ({lose: 'before'});
        await press('Load 10 more');
        expect(listed('course')).toHaveLength(50);
        const again = screen.getByRole('button', {name: 'Try again'});
        expect(document.activeElement).toBe(again);
        server.state.fate = null;
        fireEvent.click(again);
        await wait();
        expect(listed('course')).toHaveLength(60);
        expect(document.activeElement).toBe(within(row(51)).getByRole('button', {name: named(51)}));
    });

    it('draws a name with markup as text', async() => {
        await open([course(1, {outcome: 1, fullname: '<img src=x onerror=alert(1)> & co', activities: [
            activity(11, {outcome: 1, name: '<b>Essay</b>'})]})]);
        expect(screen.getByRole('dialog', {name: `Links of ${NAME}`})).toBeTruthy();
        fireEvent.click(screen.getByRole('button', {name: '<img src=x onerror=alert(1)> & co'}));
        await wait();
        expect(document.querySelector('[data-activity="11"] bdi')?.textContent).toBe('<b>Essay</b>');
        expect(document.querySelector('.local-dimensions-hubv2-linkswin img, .local-dimensions-hubv2-linkswin b')).toBeNull();
    });
});

describe('what others do meanwhile', () => {
    it('is asked for again when a link was made after a reading of the list was', async() => {
        await open(some());
        let answer = (): void => undefined;
        server.state.wait = (service) => (service === 'get_competency_links' ? new Promise<void>((resolve) => {
            answer = resolve;
        }) : null);
        await press('Refresh');
        await goTo('Link courses');
        await press(`Link ${named(7)}`);
        const before = answer;
        server.sent();
        before();
        await wait();
        expect(server.sent()).toEqual(['get_competency_links ']);
        answer();
        await wait();
        expect(listed('course')).toEqual([1, 2, 3, 7]);
        expect(screen.getByRole('tab', {name: 'Linked 4'})).toBeTruthy();
    });

    it('does not take back an outcome that is newer than the reading', async() => {
        await open(some());
        let answer = (): void => undefined;
        const serve = server.serve;
        // The reading is of before the write, and comes after it.
        server.serve = async(name, args) => {
            const early = await serve(name, args);
            if (name.endsWith('get_competency_links')) {
                await new Promise<void>((resolve) => {
                    answer = resolve;
                });
            }
            return early;
        };
        await press('Refresh');
        choose(select(1), 3);
        await wait();
        answer();
        await wait();
        expect(select(1).value).toBe('3');
    });
});
