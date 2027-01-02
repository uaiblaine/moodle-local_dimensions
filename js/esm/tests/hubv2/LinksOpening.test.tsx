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
 * Tests for how "Link courses and activities" is opened by who lends it less than the Competencies tab does: on the list of what
 * can be linked, with a line over its foot, and with no more of the moves and of the competency than it reads. What the window does
 * once it is open is LinksWindow.test.tsx's.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import LinksWindow from '../../src/hubv2/LinksWindow';
import type {LinksWindowProps} from '../../src/hubv2/LinksWindow';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {useLinks} from '../../src/hubv2/uselinks';
import type {Links, LinksHost, LinksTab} from '../../src/hubv2/uselinks';
import {course, linksServer} from './fakelinks';
import type {LinksServer} from './fakelinks';

let server: LinksServer;
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({
    load: () => Promise.resolve({
        call: (requests: {methodname: string, args: Record<string, unknown>}[]) =>
            requests.map(({methodname, args}) => server.serve(methodname, args)),
    }),
    notifyError: jest.fn(() => Promise.resolve()),
}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_links_linked': 'Linked', 'hubv2_links_add': 'Link courses', 'hubv2_links_link_of': 'Link {$a}',
    'hubv2_usage_shown': '{$a->shown} OF {$a->total}', 'hubv2_links_atonce': 'AT ONCE.',
    'core:closebuttontitle': 'Close', 'core:refresh': 'Refresh',
} as unknown as Labels;
const OUTCOMES = [{value: 0, label: 'Do nothing'}];
const NOTE = 'It counts everywhere.';

// What a list of a template's competencies has to lend, and nothing more.
const moves = {wrote: jest.fn(), tell: jest.fn()};
const host = {reread: jest.fn(() => Promise.resolve()), gone: jest.fn()};
let links: Links;

/**
 * The page: a row that has the focus, and the window, which opens on what it was asked to.
 *
 * @param {object} props What differs.
 * @returns {ReactNode} It.
 */
const Page = (props: Partial<LinksWindowProps>): ReactNode => {
    const lent = useRef<LinksHost | null>(host);
    links = useLinks(labels, moves, lent);
    return (
        <>
            <button type="button">Row</button>
            {links.layer ? (
                <LinksWindow key={links.layer.serial} labels={labels} rtl={false} name={links.layer.name}
                    session={links.layer.session} access={{courses: 'some', activities: 'some', templates: 'some'}}
                    courseoutcomes={OUTCOMES} moduleoutcomes={OUTCOMES} first={links.layer.first}
                    onClose={links.close} onLostFocus={jest.fn()} {...props} />
            ) : null}
        </>
    );
};

/**
 * Let the answers arrive.
 *
 * @returns {Promise<void>}
 */
const wait = (): Promise<void> => act(async() => {
    for (let turn = 0; turn < 40; turn++) {
        await Promise.resolve();
    }
});

/**
 * Open the window over a linked course and two that can be, by a competency of which only the id and the name are known.
 *
 * @param {string} first The list it opens on.
 * @param {object} props What differs.
 * @returns {Promise<void>}
 */
const open = async(first?: LinksTab, props: Partial<LinksWindowProps> = {}): Promise<void> => {
    server = linksServer([course(1, {outcome: 0}), course(7), course(8)]);
    render(<Page {...props} />);
    screen.getByText('Row').focus();
    act(() => links.ask({id: 5, shortname: 'Skill'}, true, first));
    await wait();
};

/** The name of the tab that is chosen. */
const chosen = (): string => screen.getByRole('tab', {selected: true}).textContent ?? '';

/** The courses drawn: linked, and that can be. */
const drawn = (): number[][] => ['course', 'choice'].map((kind) =>
    [...document.querySelectorAll<HTMLElement>(`[data-${kind}]`)].map((one) => Number(one.dataset[kind])));

/** What the window's line says. */
const said = (): string =>
    document.querySelector('.local-dimensions-hubv2-linkswin [role="status"].visually-hidden')?.textContent ?? '';

beforeEach(() => {
    Object.values({...moves, ...host}).forEach((mock) => mock.mockClear());
});

describe('the list the window opens on', () => {
    it('is that of the linked courses where nothing is said, and the other is not read', async() => {
        await open();
        expect(chosen()).toMatch(/^Linked/);
        expect(drawn()).toEqual([[1], []]);
        expect(server.sent()).toEqual(['get_competency_links ']);
    });

    it('is that of what can be linked where that is asked for, with both read once and that one told', async() => {
        await open('add');
        expect(chosen()).toMatch(/^Link courses/);
        expect(drawn()).toEqual([[1], [7, 8]]);
        expect(server.sent().map((sent) => sent.split(' ')[0])).toEqual(['get_competency_links', 'search_linkable_courses']);
        expect(said()).toBe('2 OF 2');
        expect(document.activeElement).toBe(document.querySelector('[data-region="title"]'));

        fireEvent.click(screen.getByRole('tab', {name: /^Linked/}));
        await wait();
        expect(chosen()).toMatch(/^Linked/);
        expect(server.sent()).toEqual([]);
    });

    it('tells of the list in sight alone, whichever is answered last', async() => {
        server = linksServer([course(1, {outcome: 0}), course(7), course(8)]);
        const {serve} = server;
        let answer = (): void => undefined;
        const held = new Promise<void>((resolve) => {
            answer = resolve;
        });
        server.serve = (name, args) =>
            (name.endsWith('get_competency_links') ? held : Promise.resolve()).then(() => serve(name, args));
        render(<Page />);
        act(() => links.ask({id: 5, shortname: 'Skill'}, true, 'add'));
        await wait();
        expect(said()).toBe('2 OF 2');
        answer();
        await wait();
        expect(drawn()).toEqual([[1], [7, 8]]);
        expect(said()).toBe('2 OF 2');
    });

    it('takes a link there, which ends the offer to undo, and the competency is read again at the closing', async() => {
        await open('add');
        fireEvent.click(screen.getByRole('button', {name: /^Link Course 007/}));
        await wait();
        expect(moves.wrote).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getAllByRole('button', {name: 'Close'})[0]);
        await wait();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(host.reread).toHaveBeenCalledWith(5);
    });
});

describe('the line over the foot', () => {
    it('is drawn right over it where there is one, and there is none else', async() => {
        await open('linked', {note: NOTE});
        const note = screen.getByText(NOTE).closest('.local-dimensions-hubv2-linknote');
        expect(note?.nextElementSibling?.className).toContain('usefoot');
        act(() => links.close());
        await wait();
        document.body.innerHTML = '';
        await open();
        expect(document.querySelector('.local-dimensions-hubv2-linknote')).toBeNull();
        expect(document.querySelector('.local-dimensions-hubv2-usefoot')).not.toBeNull();
    });

    it('is not drawn for who is told of no course, and nothing is read for them', async() => {
        await open('add', {note: NOTE, access: {courses: 'none', activities: 'none', templates: 'some'}});
        expect(screen.getByText('hubv2_usage_noaccess_courses')).not.toBeNull();
        expect(screen.queryByText(NOTE)).toBeNull();
        expect(server.sent()).toEqual([]);
    });
});
