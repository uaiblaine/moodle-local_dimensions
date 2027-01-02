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
import {FAULT, GONE, activity, course, linksServer} from './fakelinks';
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
    'hubv2_links_activities_of': 'Activities of {$a}',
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
    'hubv2_links_nonehere': 'NONE HERE', 'hubv2_links_noactivity': 'NONE LINKED',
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
type Setting = Partial<LinksWindowProps> & {visible?: boolean, origin?: string};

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
const open = async(courses: FakeCourse[], {visible = true, origin, ...props}: Setting = {}): Promise<void> => {
    server = linksServer(courses, origin);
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

/** What opens a course's row, by its name. */
const opener = (id: number): string => `Activities of ${named(id)}`;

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

    it('is asked about for as long as no reading has what is stored of it, and no longer', async() => {
        await open(some());
        server.state.fate = () => ({lose: 'before'});
        choose(select(1), 3);
        await wait();
        await press('Refresh');
        expect(said()).toBe('UNREAD');
        expect(row(1).textContent).toContain('UNKNOWN');
        expect(within(row(1)).getByRole('button', {name: 'Try again'})).toBeTruthy();
        expect(select(1).value).toBe('3');
        escape();
        expect(screen.getByRole('dialog', {name: 'Leave?'}).textContent).toContain(`UNKNOWN OF ${named(1)}`);
        await press('Cancel');
        // The control: the list is read, from the button at its end.
        server.state.fate = null;
        fireEvent.click(within(document.querySelector('.local-dimensions-hubv2-useend') as HTMLElement).getByRole('button'));
        await wait();
        expect(row(1).textContent).not.toContain('UNKNOWN');
        expect(select(1).value).toBe('1');
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('is asked about a new link for as long, which the list of what can be linked tells of as well', async() => {
        // More are linked than a reading shows: that it is in none of them says nothing.
        await open([...Array.from({length: 60}, (unused, at) => course(at + 1, {outcome: 1})), course(70), course(71)]);
        await goTo('Link courses');
        const asked = async(): Promise<boolean> => {
            escape();
            const isasked = screen.queryByRole('dialog', {name: 'Leave?'}) !== null;
            if (isasked) {
                await press('Cancel');
            }
            return isasked;
        };
        server.state.fate = () => ({lose: 'before'});
        await press(`Link ${named(70)}`);
        await press('Refresh');
        expect(await asked()).toBe(true);
        server.state.fate = null;
        await goTo(/^Linked/);
        await press('Refresh');
        expect(await asked()).toBe(true);
        await goTo('Link courses');
        await press('Refresh');
        expect(document.querySelector('[data-choice="70"]')?.textContent).not.toContain('UNKNOWN');
        expect(await asked()).toBe(false);
    });

    it('is asked about an activity for as long, whether its course is open or not, and says that it could not be read', async() => {
        await open(some());
        await press(opener(1));
        const its = (): HTMLSelectElement => screen.getByRole('combobox', {name: 'On activity Activity 11'});
        server.state.fate = (service) => (service.includes('module') ? {lose: 'before'} : null);
        choose(its(), 3);
        await wait();
        await press('Refresh');
        expect(said()).toBe(`${named(1)}: ACTIVITIES UNREAD`);
        expect(row(1).textContent).toContain('ACTIVITIES UNREAD');
        expect(row(1).querySelector('[data-activity="11"]')?.textContent).toContain('UNKNOWN');
        expect(its().value).toBe('3');
        await press(opener(1));
        await press('Refresh');
        escape();
        expect(screen.getByRole('dialog', {name: 'Leave?'}).textContent).toContain('UNKNOWN OF Activity 11');
        await press('Cancel');
        // The control: read, of a course that is closed.
        server.state.fate = null;
        await press('Refresh');
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('is not asked about an activity whose link went with its course\'s', async() => {
        await open(some());
        await press(opener(1));
        server.state.fate = (service) => (service.includes('module') ? {lose: 'before'} : null);
        choose(screen.getByRole('combobox', {name: 'On activity Activity 11'}), 3);
        await wait();
        server.state.fate = null;
        // The control: with the course there it is.
        escape();
        expect(screen.getByRole('dialog', {name: 'Leave?'}).textContent).toContain('Activity 11');
        await press('Cancel');
        await press(`Remove ${named(1)}`);
        await press('Remove');
        expect(listed('course')).toEqual([2, 3]);
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('goes when the competency is not there any more, and says so once it is gone', async() => {
        await open(some());
        server.state.fate = () => ({refuse: GONE});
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
        ['refused for a link that is not there', {refuse: GONE}, 'GONE', ''],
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
        expect(document.activeElement).toBe(value === '' ? within(row(2)).getByRole('button', {name: opener(2)}) : select(1));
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
        await press(opener(1));
        const inside = within(row(1).querySelector('[data-activity="11"]') as HTMLElement);
        expect(inside.getByText('NEVER HAPPENS')).toBeTruthy();
        expect(inside.getByRole('link', {name: /Set completion/}).getAttribute('href')).toContain('update=11');
        await press(opener(2));
        expect(within(row(2)).getByText('NEVER HAPPENS')).toBeTruthy();
        expect(within(row(2)).queryByText('NEVER')).toBeNull();
        expect(within(row(2)).queryByRole('link', {name: /Set completion/})).toBeNull();
        choose(select(1), 2);
        await wait();
        expect(row(1).textContent).toContain('NEVER');
    });

    it('that can never happen is said of its select, and with what was saved, in both lists and of an activity', async() => {
        const activities = [activity(11, {outcome: 0, completes: false}), activity(12, {completes: false}), activity(13)];
        await open([course(1, {outcome: 0, completes: false, activities}), course(7), course(8, {completes: false})]);
        const its = (name: string): HTMLElement => screen.getByRole('combobox', {name});
        const words = (name: string): string =>
            document.getElementById(its(name).getAttribute('aria-describedby') ?? '-')?.textContent ?? '';
        expect(words(`On ${named(1)}`)).toBe('');
        choose(select(1), 3);
        await wait();
        expect(said()).toBe(`${named(1)}: SAVED. NEVER.`);
        expect(words(`On ${named(1)}`)).toBe('NEVER');
        await press(opener(1));
        expect(words(`On ${named(1)}`)).toBe('NEVER HAPPENS');
        expect(words('On activity Activity 11')).toBe('');
        choose(its('On activity Activity 11'), 1);
        await wait();
        expect(said()).toBe('Activity 11: SAVED. NEVER.');
        expect(words('On activity Activity 11')).toBe('NEVER HAPPENS');
        await press('Link an activity');
        await press('Link Activity 12');
        expect(said()).toBe('Activity 12 LINKED. NEVER.');
        // The control: one that something completes.
        await press('Link Activity 13');
        expect(said()).toBe('Activity 13 LINKED');
        await goTo('Link courses');
        await press(`Link ${named(8)}`);
        expect(said()).toBe(`${named(8)} LINKED. NEVER.`);
        expect(words(`On ${named(8)}`)).toBe('NEVER');
        choose(its(`On ${named(8)}`), 0);
        await wait();
        expect([said(), words(`On ${named(8)}`)]).toEqual([`${named(8)}: SAVED`, '']);
    });

    it('is read again once the person is back from setting the completion, and what was open stays open', async() => {
        await open(some());
        await press(opener(2));
        const way = within(row(2)).getByRole('link', {name: /Set completion/});
        way.addEventListener('click', (event) => event.preventDefault());
        fireEvent.click(way);
        server.of(2).completes = true;
        server.sent();
        fireEvent.focus(window);
        await wait();
        expect(server.sent()).toEqual(['get_competency_links ', 'get_competency_module_links 2']);
        expect(row(2).textContent).not.toContain('NEVER');
        expect(within(row(2)).getByRole('button', {name: opener(2)}).getAttribute('aria-expanded')).toBe('true');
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
            expect(document.activeElement).toBe(within(row(next)).getByRole('button', {name: opener(next)}));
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
        await press(opener(1));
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
        expect(document.activeElement).toBe(within(row(1)).getByRole('button', {name: opener(1)}));
        // One that can be linked again opens no search by itself.
        await press('Remove Activity 11');
        await press('Remove');
        expect(document.activeElement).toBe(screen.getByRole('combobox', {name: 'On activity Activity 12'}));
        expect(screen.queryByRole('searchbox', {name: `Find in ${named(1)}`})).toBeNull();
    });

    it('are not linked by the second press of a double click, nor by a held key, and the last one linked is said', async() => {
        await open(some());
        await press(opener(1));
        await press('Link an activity');
        await press('Link Activity 12');
        const offers = (): HTMLElement => document.querySelector('.local-dimensions-hubv2-linkoffers') as HTMLElement;
        expect(offers().querySelector('.local-dimensions-hubv2-linkmade')?.textContent).toBe('Activity 12 LINKED');
        const next = screen.getByRole('button', {name: 'Link Activity 13'});
        fireEvent.click(next, {detail: 2});
        expect(fireEvent.keyDown(next, {key: 'Enter', repeat: true})).toBe(false);
        await wait();
        expect(server.of(1).activities[2].outcome).toBeNull();
        // The control: the first press of another click, and of the key.
        expect(fireEvent.keyDown(next, {key: 'Enter'})).toBe(true);
        fireEvent.click(next, {detail: 1});
        await wait();
        expect(server.of(1).activities[2].outcome).toBe(1);
        expect(offers().querySelector('.local-dimensions-hubv2-linkmade')?.textContent).toBe('Activity 13 LINKED');
        await press('Remove Activity 13');
        await press('Remove');
        expect(offers().querySelector('.local-dimensions-hubv2-linkmade')?.textContent).toBe('Activity 12 LINKED');
    });

    it('are counted by the row of a course that was closed before the answer', async() => {
        await open(some());
        await press(opener(1));
        await press('Link an activity');
        const answers: (() => void)[] = [];
        /** Hold the writes alone. */
        const hold = (): void => {
            server.state.wait = (service) => (service.includes('link_competency_module') ? new Promise<void>((resolve) => {
                answers.push(resolve);
            }) : null);
        };
        hold();
        await press('Link Activity 12');
        await press(opener(1));
        answers.shift()?.();
        await wait();
        expect(row(1).textContent).toContain('2 activities');
        await press(opener(1));
        await press('Remove Activity 12');
        await press('Remove');
        await press(opener(1));
        // Not known until the course was read again: nothing is said then.
        server.state.fate = (service) => (service === 'get_competency_module_links' ? {lose: 'before'} : null);
        answers.shift()?.();
        await wait();
        expect(server.of(1).activities[1].outcome).toBeNull();
        expect(row(1).textContent).not.toMatch(/activit/);
    });

    it('of a course that somebody unlinked cannot be linked: it is the course that is said to be gone', async() => {
        await open(some());
        await press(opener(1));
        await press('Link an activity');
        server.of(1).outcome = null;
        server.sent();
        await press('Link Activity 12');
        expect(server.sent()).toEqual(['link_competency_module 12', 'get_competency_links only 1']);
        expect(said()).toBe(`${named(1)}: GONE`);
        expect(row(1).textContent).toBe(`${named(1)}C1GONE`);
        expect(document.activeElement).toBe(within(row(2)).getByRole('button', {name: opener(2)}));
        // The control: refused for another reason in a course that is linked, the activity says it.
        server.of(3).activities.push(activity(31));
        await press(opener(3));
        await press('Link an activity');
        server.state.fate = (service) => (service.startsWith('link') ? {refuse: FAULT} : null);
        await press('Link Activity 31');
        expect(said()).toBe(`Activity 31: NOT SAVED: ${FAULT.message}`);
        expect(row(3).querySelector('[data-offer="31"]')?.textContent).toContain(FAULT.message);
    });

    it('of a course that may only not be read any more leave it as it is', async() => {
        await open(some());
        await press(opener(1));
        await press('Link an activity');
        server.state.fate = (service) => (service.startsWith('link') ? REFUSAL : null);
        server.of(1).outcome = null;
        server.sent();
        await press('Link Activity 12');
        expect(server.sent()).toEqual(['link_competency_module 12']);
        expect(said()).toBe('Activity 12: NOT SAVED: You may not.');
        expect(select(1)).toBeTruthy();
    });

    it('come into sight as the course opens, once, for whoever is still in its row', async() => {
        await open(some());
        const scrolls = jest.fn(() => Promise.resolve());
        HTMLElement.prototype.scrollIntoView = scrolls as unknown as HTMLElement['scrollIntoView'];
        await press(opener(3));
        expect(scrolls.mock.calls).toEqual([[{block: 'nearest'}]]);
        expect(scrolls.mock.contexts).toEqual([row(3)]);
        // Nothing that is done or read in it afterwards moves it.
        choose(select(3), 2);
        await wait();
        await press('Refresh');
        expect(scrolls).toHaveBeenCalledTimes(1);
        // Whoever went on is left where they are.
        const name = within(row(1)).getByRole('button', {name: opener(1)});
        name.focus();
        fireEvent.click(name);
        select(2).focus();
        await wait();
        expect(row(1).querySelector('[data-activity="11"]')).toBeTruthy();
        expect(scrolls).toHaveBeenCalledTimes(1);
        // From the other list: as the course is led to, and once more as its activities come.
        await goTo('Link courses');
        await press(`Link ${named(7)}`);
        await press(`See ${named(7)}`);
        expect(scrolls.mock.contexts.slice(1)).toEqual([row(7), row(7)]);
        delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    });

    it('say how many their search finds, once the text has rested, and nothing as it opens', async() => {
        await open(some());
        await press(opener(1));
        const before = said();
        await press('Link an activity');
        await wait(400);
        expect(said()).toBe(before);
        const field = screen.getByRole('searchbox', {name: `Find in ${named(1)}`});
        for (const [value, words] of [['activity 1', '3 RESULTS'], ['13', 'hubv2_searchresults_one'],
            ['zzz', 'NOTHING MATCHES zzz'], ['', '3 RESULTS']]) {
            fireEvent.change(field, {target: {value}});
            await wait(400);
            expect(said()).toBe(words);
        }
        // One line says it all: nothing beside it is a live region.
        expect(document.querySelectorAll('.local-dimensions-hubv2-linkswin [role="status"]')).toHaveLength(1);
    });

    it('that a course does not have are said not to be there, to whoever could link one', async() => {
        await open([course(1, {outcome: 1}), course(2, {outcome: 1, activities: [activity(21)]}),
            course(3, {outcome: 1, manages: false})]);
        for (const id of [1, 2, 3]) {
            await press(opener(id));
        }
        expect([1, 2, 3].map((id) => [row(id).textContent?.includes('NONE LINKED'), row(id).textContent?.includes('NONE HERE')]))
            .toEqual([[true, true], [true, false], [true, false]]);
    });

    it('are of the last time the course was opened, whichever answer comes last', async() => {
        await open(some());
        const answers: (() => void)[] = [];
        const serve = server.serve;
        // Each answer is of the moment it was asked for.
        server.serve = async(name, args) => {
            const answer = await serve(name, args);
            await new Promise<void>((resolve) => {
                answers.push(resolve);
            });
            return answer;
        };
        await press(opener(1));
        await press(opener(1));
        server.of(1).activities[1].outcome = 2;
        await press(opener(1));
        answers[1]();
        await wait();
        expect(row(1).querySelectorAll('[data-activity]')).toHaveLength(2);
        answers[0]();
        await wait();
        expect(row(1).querySelectorAll('[data-activity]')).toHaveLength(2);
    });

    it('have their search closed by Escape wherever the focus is, the one it is in first', async() => {
        const courses = some();
        courses[2].activities.push(activity(31));
        await open(courses);
        for (const id of [1, 3]) {
            await press(opener(id));
            fireEvent.click(within(row(id)).getByRole('button', {name: 'Link an activity'}));
        }
        const searches = (): string[] => screen.queryAllByRole('searchbox')
            .map((one) => one.getAttribute('aria-label') ?? '').filter(Boolean);
        expect(searches()).toEqual([`Find in ${named(1)}`, `Find in ${named(3)}`]);
        screen.getByRole('combobox', {name: 'On activity Activity 11'}).focus();
        escape();
        expect(searches()).toEqual([`Find in ${named(3)}`]);
        expect(document.activeElement).toBe(within(row(1)).getByRole('button', {name: 'Link an activity'}));
        // Elsewhere: it is closed, and the person stays.
        select(2).focus();
        escape();
        expect(searches()).toEqual([]);
        expect(document.activeElement).toBe(select(2));
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('have their search closed by Escape, before the window', async() => {
        await open(some());
        await press(opener(1));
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
        await press(opener(1));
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
        await press(opener(1));
        expect(row(1).textContent).toContain('ACTIVITIES UNREAD');
        server.state.fate = null;
        await press('Try again');
        expect(row(1).querySelector('[data-activity="11"]')).toBeTruthy();
    });

    it('close at a second press, and ask once', async() => {
        await open(some());
        server.sent();
        const name = within(row(1)).getByRole('button', {name: opener(1)});
        fireEvent.click(name);
        expect(row(1).textContent).toContain('LOADING');
        fireEvent.click(name);
        await wait();
        expect(server.sent()).toEqual(['get_competency_module_links 1']);
        expect(row(1).querySelector('[data-activity]')).toBeNull();
    });

    it('of a course that cannot be changed have nothing to press', async() => {
        await open([course(1, {outcome: 3, manages: false, activities: [activity(11, {outcome: 1}), activity(12)]})]);
        await press(opener(1));
        expect(row(1).textContent).toContain('LOCKED');
        expect(row(1).textContent).toContain('Complete');
        expect(row(1).querySelectorAll('select')).toHaveLength(0);
        expect(within(row(1)).getAllByRole('button').map((one) => one.getAttribute('aria-label'))).toEqual([opener(1)]);
    });
});

describe('the name of a course', () => {
    /** The links in a row. */
    const ways = (kind: 'course' | 'choice', id: number): HTMLElement[] =>
        within(document.querySelector(`[data-${kind}="${id}"]`) as HTMLElement).queryAllByRole('link');

    it('opens the course in another tab, and says so, in both lists and of one linked here', async() => {
        await open(some());
        const isway = ([way, ...more]: HTMLElement[], id: number): void => {
            expect(more).toEqual([]);
            expect(way.getAttribute('href')).toBe(`http://localhost/course/view.php?id=${id}`);
            expect([way.getAttribute('target'), way.getAttribute('rel')]).toEqual(['_blank', 'noopener noreferrer']);
            expect(way.textContent).toBe(`${named(id)} new window`);
        };
        isway(ways('course', 1), 1);
        // Open, the row has no second way to the course.
        await press(opener(1));
        isway(ways('course', 1), 1);
        await goTo('Link courses');
        isway(ways('choice', 7), 7);
        await press(`Link ${named(7)}`);
        isway(ways('choice', 7), 7);
        await press(`See ${named(7)}`);
        isway(ways('course', 7), 7);
    });

    it('links, unlinks and opens nothing in the window, which stays as it was', async() => {
        await open(some());
        const pressed = async(way: HTMLElement): Promise<void> => {
            way.focus();
            // Nobody takes the press from the browser; what it opens is another tab.
            way.addEventListener('click', (event) => {
                expect(event.defaultPrevented).toBe(false);
                event.preventDefault();
            });
            fireEvent.click(way);
            await wait();
            expect(document.activeElement).toBe(way);
            expect(server.sent()).toEqual([]);
        };
        server.sent();
        await pressed(ways('course', 1)[0]);
        expect(within(row(1)).getByRole('button', {name: opener(1)}).getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryAllByRole('dialog')).toHaveLength(1);
        await goTo('Link courses');
        server.sent();
        await pressed(ways('choice', 7)[0]);
        expect(screen.getByRole('button', {name: `Link ${named(7)}`})).toBeTruthy();
    });

    it('is text when its address is of another site, and the row opens as before', async() => {
        await open(some(), {origin: 'https://elsewhere.example'});
        expect(ways('course', 1)).toEqual([]);
        expect(row(1).textContent).toContain(named(1));
        await press(opener(1));
        expect(row(1).querySelector('[data-activity="11"]')).not.toBeNull();
        await goTo('Link courses');
        expect(ways('choice', 7)).toEqual([]);
        expect(screen.getByText(named(7))).toBeTruthy();
    });

    it('gives its focus to the next course when its own goes', async() => {
        await open(some());
        await press(opener(2));
        const way = within(row(2)).getByRole('link', {name: /Set completion/});
        way.addEventListener('click', (event) => event.preventDefault());
        fireEvent.click(way);
        ways('course', 1)[0].focus();
        server.of(1).outcome = null;
        fireEvent.focus(window);
        await wait();
        expect(listed('course')).toEqual([2, 3]);
        expect(document.activeElement).toBe(within(row(2)).getByRole('button', {name: opener(2)}));
    });
});

describe('the list of what can be linked', () => {
    it('links a course and sets its outcome in the same row', async() => {
        await open(some());
        await goTo('Link courses');
        await press(`Link ${named(8)}`);
        expect(said()).toBe(`${named(8)} LINKED. NEVER.`);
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
        expect(within(row(7)).getByRole('button', {name: opener(7)}).getAttribute('aria-expanded')).toBe('true');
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
        // At once, and not with its activities, which bring it once more.
        server.state.wait = (service) => (service === 'get_competency_module_links' ? new Promise(() => undefined) : null);
        await press(`See ${named(3)}`);
        expect(row(3).textContent).toContain('LOADING');
        delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
        expect(listed('course')).toEqual([1, 2, 3]);
        expect(scrolls).toHaveBeenCalled();
        expect(document.activeElement).toBe(within(row(3)).getByRole('combobox', {name: `On ${named(3)}`}));
        expect(box().scrollTop).toBe(500);
    });

    it('has a course that was open when somebody unlinked it come back closed, with nothing of the link before', async() => {
        await open(some());
        await press(opener(1));
        server.of(1).outcome = null;
        server.of(1).activities[0].outcome = null;
        const field = screen.getByRole('searchbox', {name: 'Find linked'});
        for (const value of ['zzz', '']) {
            fireEvent.change(field, {target: {value}});
            await wait(400);
        }
        expect(listed('course')).toEqual([2, 3]);
        await goTo('Link courses');
        await press(`Link ${named(1)}`);
        await goTo('Linked 3');
        expect(within(row(1)).getByRole('button', {name: opener(1)}).getAttribute('aria-expanded')).toBe('false');
        await press(opener(1));
        expect(row(1).querySelectorAll('[data-activity]')).toHaveLength(0);
    });

    it('offers no more courses than there are after a removal, and keeps its rows and its place', async() => {
        const courses = [...some(), course(9, {outcome: 1, visible: false})];
        await open(courses);
        await goTo('Link courses');
        await press(`Link ${named(8)}`);
        fireEvent.change(screen.getByRole('searchbox', {name: 'Find courses'}), {target: {value: '00'}});
        await wait(400);
        const box = document.querySelector('[id$="-list-add"]') as HTMLElement;
        box.scrollTop = 40;
        /** Unlink a course in the other list and come back. */
        const without = async(id: number): Promise<void> => {
            await goTo(/^Linked/);
            await press(`Remove ${named(id)}`);
            await press('Remove');
            server.sent();
            await goTo('Link courses');
        };
        // A hidden one is not to be had.
        await without(9);
        expect(server.sent()).toEqual(['search_linkable_courses 00']);
        expect([listed('choice'), said()]).toEqual([[7], '1 OF 1']);
        expect(screen.queryByRole('button', {name: /^Load/})).toBeNull();
        // The control: one that is comes, after those that are there.
        await without(1);
        expect([listed('choice'), said(), box.scrollTop]).toEqual([[7, 1], '2 OF 2', 40]);
        // Nor is one that the text does not find.
        fireEvent.change(screen.getByRole('searchbox', {name: 'Find courses'}), {target: {value: named(7)}});
        await wait(400);
        await without(2);
        expect(listed('choice')).toEqual([7]);
        expect(screen.queryByRole('button', {name: /^Load/})).toBeNull();
        server.sent();
        // Once: it is as it was the next time.
        await goTo(/^Linked/);
        await goTo('Link courses');
        expect(server.sent()).toEqual([]);
    });

    it('asks how many there are when a removal ends once the person is back in it', async() => {
        await open(some());
        await goTo('Link courses');
        await goTo('Linked 3');
        let answer = (): void => undefined;
        server.state.wait = (service) => (service === 'unlink_competency_course' ? new Promise<void>((resolve) => {
            answer = resolve;
        }) : null);
        await press(`Remove ${named(1)}`);
        await press('Remove');
        await goTo('Link courses');
        expect(listed('choice')).toEqual([7, 8]);
        answer();
        await wait();
        expect(listed('choice')).toEqual([7, 8, 1]);
    });

    it('is closed for a structure that somebody hid, in words of its own and not in core\'s', async() => {
        await open(some());
        await goTo('Link courses');
        server.state.canlink = false;
        const foot = document.querySelector('.local-dimensions-hubv2-usefoot p') as HTMLElement;
        expect(foot.textContent).toContain('2 OF 2');
        await press(`Link ${named(7)}`);
        expect(foot.textContent).toBe('AT ONCE. SCOPED');
        expect(said()).toBe('HIDDEN STRUCTURE');
        expect(screen.getByRole('tabpanel').textContent).toBe('HIDDEN STRUCTURE');
        expect(document.activeElement).toBe(screen.getByRole('tabpanel'));
        await goTo('Linked 3');
        expect(select(1).disabled).toBe(false);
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

    it('scrolls as a whole in a low window: each list has its place all the same, and its end is the page\'s to see', async() => {
        const {IntersectionObserver: observer} = window;
        const roots: unknown[] = [];
        Object.defineProperty(window, 'visualViewport', {configurable: true,
            value: Object.assign(new EventTarget(), {height: 400, scale: 1, offsetTop: 0})});
        window.IntersectionObserver = class {
            observe = jest.fn();
            disconnect = jest.fn();
            constructor(heard: IntersectionObserverCallback, {root}: IntersectionObserverInit) {
                roots.push(root);
            }
        } as unknown as typeof IntersectionObserver;
        await open(Array.from({length: 60}, (unused, at) => course(at + 1, {outcome: 1})));
        const box = screen.getByRole('dialog');
        box.scrollTop = 40;
        await goTo('Link courses');
        expect(box.scrollTop).toBe(0);
        await goTo(/^Linked/);
        expect(box.scrollTop).toBe(40);
        fireEvent.change(screen.getByRole('searchbox', {name: 'Find linked'}), {target: {value: 'course'}});
        await wait(400);
        expect(box.scrollTop).toBe(0);
        expect(roots.length).toBeGreaterThan(0);
        expect(roots.every((root) => root === null)).toBe(true);
        window.IntersectionObserver = observer;
        Reflect.deleteProperty(window, 'visualViewport');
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
        // From a row it found as well, where the focus stays while the row does.
        fireEvent.change(field, {target: {value: named(2)}});
        await wait(400);
        select(2).focus();
        escape();
        expect(field).toHaveProperty('value', '');
        await wait(400);
        expect(listed('course')).toEqual([1, 2, 3]);
        expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
        escape();
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it.each(['linked', 'add'] as const)('is what the last text found, whichever answer comes last: %s', async(tab) => {
        await open(some());
        await goTo('Link courses');
        const [text, only] = tab === 'linked' ? [named(2), 2] : [named(8), 8];
        if (tab === 'linked') {
            await goTo('Linked 3');
        }
        const answers: (() => void)[] = [];
        server.state.wait = () => new Promise<void>((resolve) => {
            answers.push(resolve);
        });
        const field = screen.getByRole('searchbox', {name: tab === 'linked' ? 'Find linked' : 'Find courses'});
        for (const value of ['course', text]) {
            fireEvent.change(field, {target: {value}});
            await wait(400);
        }
        const kind = tab === 'linked' ? 'course' : 'choice';
        answers[1]();
        await wait();
        expect(listed(kind)).toEqual([only]);
        answers[0]();
        await wait();
        expect(listed(kind)).toEqual([only]);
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
        expect(document.activeElement).toBe(within(row(1)).getByRole('button', {name: opener(1)}));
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
        expect(document.activeElement).toBe(within(row(51)).getByRole('button', {name: opener(51)}));
    });

    it('draws a name with markup as text', async() => {
        await open([course(1, {outcome: 1, fullname: '<img src=x onerror=alert(1)> & co', activities: [
            activity(11, {outcome: 1, name: '<b>Essay</b>'})]})]);
        expect(screen.getByRole('dialog', {name: `Links of ${NAME}`})).toBeTruthy();
        fireEvent.click(screen.getByRole('button', {name: 'Activities of <img src=x onerror=alert(1)> & co'}));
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
