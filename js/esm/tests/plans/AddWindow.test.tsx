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
 * Tests of the window that adds competencies to a template, drawn over a server that answers as the services do: what it shows with
 * a text and without one, what the browser before it did that stays, the picks over every change of what is shown, and how each
 * ending of an adding is told.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {SLOW} from '../../src/hubv2/useslowly';
import {endWords} from '../../src/plans/addlists';
import type {AddEnd} from '../../src/plans/addlists';
import AddWindow from '../../src/plans/AddWindow';
import type {AddWindowProps} from '../../src/plans/AddWindow';
import {DEBOUNCE_MS} from '../../src/plans/useplansearch';
import {addRequests, adding, askedOf, came, competency, give, hold, lose, loseAll, refuse, resetAdding} from './addserver';
import type {FakeCompetency} from './addserver';
import {WINDOW_LABELS} from './addwords';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, work: Promise<unknown>) => work}));
jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn(() => Promise.resolve())}));

/** What the page was told, in its order. */
const told: [string, unknown][] = [];

/** Lets what has come be drawn, and the clock go on. */
const settle = (time: number = 0): Promise<void> => act(async() => {
    await jest.advanceTimersByTimeAsync(time);
});

/** The page: a button that opens the window, which the focus goes back to. */
const Page = (props: Partial<AddWindowProps> & {inside?: number[]}): ReactNode => {
    const [open, setOpen] = useState(false);
    const opener = useRef<HTMLButtonElement>(null);
    const {inside = adding.template, ...own} = props;
    return (
        <div onKeyDown={(event) => told.push(['key', event.key])}>
            <button type="button" ref={opener} onClick={() => setOpen(true)}>Open</button>
            {open ? (
                <AddWindow labels={WINDOW_LABELS} rtl={false} access="all" requests={addRequests}
                    template={{id: 7, name: 'Nursing', activeplans: 7, competencies: inside.map((id) => (
                        {id, frameworkid: adding.competencies.find((one) => one.id === id)?.structure ?? 0}))}}
                    onClose={(end) => {
                        told.push(['close', end]);
                        setOpen(false);
                    }}
                    onChanged={(order) => told.push(['changed', order])} onLate={(end) => told.push(['late', end])}
                    onLostFocus={() => opener.current?.focus()} {...own} />
            ) : null}
        </div>
    );
};

const open = async(props: Parameters<typeof Page>[0] = {}): Promise<ReturnType<typeof render>> => {
    const drawn = render(<Page {...props} />);
    screen.getByRole('button', {name: 'Open'}).focus();
    fireEvent.click(screen.getByRole('button', {name: 'Open'}));
    await settle();
    return drawn;
};
const field = (): HTMLInputElement => screen.getByRole('searchbox', {name: 'Search in every structure'});
const select = (): HTMLSelectElement => screen.getByRole('combobox', {name: 'Structure'});
const row = (name: string): HTMLElement => screen.getByRole('treeitem', {name});
const named = (element: HTMLElement): string => {
    const by = element.getAttribute('aria-labelledby');
    return ((by ? document.getElementById(by) : element)?.textContent ?? '').trim();
};
const rows = (): string[] => screen.queryAllByRole('treeitem').map(named);
const isPicked = (name: string): boolean => row(name).getAttribute('aria-selected') === 'true';
const button = (name: string | RegExp): HTMLElement => screen.getByRole('button', {name});
const press = (element: HTMLElement, more: object = {}): void => {
    fireEvent.click(element, more);
};
const key = (name: string, more: object = {}): void => {
    fireEvent.keyDown(document.activeElement as Element, {key: name, ...more});
};
const type = async(text: string, wait: number = DEBOUNCE_MS): Promise<void> => {
    fireEvent.change(field(), {target: {value: text}});
    await settle(wait);
};
const isOff = (element: HTMLElement): boolean => element.getAttribute('aria-disabled') === 'true';
const said = (): string => screen.getAllByRole('status').map((one) => one.textContent).join('');
const expand = async(name: string): Promise<void> => {
    row(name).focus();
    key('ArrowRight');
    await settle();
};

/** Two of Teaching and one of Values are picked: a branch's, a parent, and one a text found. */
const pickThree = async(): Promise<void> => {
    await expand('Digital resources');
    press(row('Seleção de recursos'));
    press(row('Assessment'));
    await type('ethics');
    press(row('Ethics in selecting'));
    await type('');
};

beforeEach(() => {
    jest.useFakeTimers();
    resetAdding();
    told.length = 0;
});
afterEach(() => jest.useRealTimers());

describe('as it opens', () => {
    it('is named by the template, has the focus in its search and shows the structure most of the competencies are of', async() => {
        adding.template = [12, 30, 11];
        await open();
        expect(screen.getByRole('dialog', {name: 'Add competencies to “Nursing”'})).toBeInTheDocument();
        expect(field()).toHaveFocus();
        expect(select().selectedOptions[0].textContent).toBe('Teaching');
        expect(rows()).toEqual(['Digital resources', 'Assessment']);
        expect([...select().options].map((one) => one.textContent)).toEqual(['Teaching', 'Values · Health']);
    });

    it('opens on the first structure where none of them is of one that is offered', async() => {
        const {unmount} = await open({inside: [40]});
        expect(select().value).toBe('1');
        // Control: one of another decides.
        unmount();
        await open({inside: [30]});
        expect(select().value).toBe('2');
    });

    it('says what an adding does to other people, by how many active plans there are', async() => {
        const words: string[] = [];
        for (const activeplans of [7, 1, 0]) {
            const {unmount} = await open({template: {id: 7, name: 'Nursing', activeplans, competencies: []}});
            const line = document.querySelector('.local-dimensions-plans-addeffect')?.textContent ?? '';
            expect(button('Add')).toHaveAccessibleDescription(line);
            words.push(line);
            unmount();
        }
        expect(words).toEqual(['They go last in the order, and appear at once in the 7 active plans.',
            'They go last in the order, and appear at once in the active plan.', 'They go last in the order.']);
    });

    it('says so where there is no structure to take from, with the way to them for who may', async() => {
        adding.structures = adding.structures.slice(2);
        const {unmount} = await open();
        expect(screen.getByText('There is no structure this template can take competencies from.')).toBeInTheDocument();
        expect(screen.queryByRole('searchbox')).toBeNull();
        expect(screen.queryByRole('button', {name: 'Go to the structures'})).toBeNull();
        // What had the focus is gone, and the window's keys need it inside.
        expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
        unmount();
        const onStructures = jest.fn();
        await open({onStructures});
        press(button('Go to the structures'));
        expect(onStructures).toHaveBeenCalledTimes(1);
    });

    it('reads the structures again after they were lost', async() => {
        loseAll('structures');
        await open();
        expect(screen.getByText('The structures could not be read.')).toBeInTheDocument();
        loseAll();
        press(button('Try again'));
        await settle();
        expect(rows()).toEqual(['Digital resources', 'Assessment']);
    });
});

describe('what the browser before it did', () => {
    it('finds names and ID numbers written without their accents', async() => {
        await open();
        await type('selecao');
        expect(rows()).toEqual(['Seleção de recursos']);
        await type('v-1');
        expect(rows()).toEqual(['Ethics in selecting']);
    });

    it('reads a level as it is opened, and once', async() => {
        await open();
        expect(askedOf('browse')).toEqual([{frameworkid: 1, parentid: 0, query: '', limitfrom: 0, limitnum: 25}]);
        await expand('Digital resources');
        expect(rows()).toEqual(['Digital resources', 'Seleção de recursos', 'Creating', 'Assessment']);
        expect(row('Creating')).toHaveAttribute('aria-level', '2');
        expect(askedOf('browse')[1]).toMatchObject({parentid: 10, limitfrom: 0});
        press(row('Digital resources').querySelector('[data-control="branch"]') as HTMLElement);
        expect(rows()).toEqual(['Digital resources', 'Assessment']);
        // The chevron picks nothing.
        expect(isPicked('Digital resources')).toBe(false);
        await expand('Digital resources');
        expect(askedOf('browse')).toHaveLength(2);
    });

    describe('of a long level', () => {
        const many = (count: number): FakeCompetency[] =>
            Array.from({length: count}, (unused, index) => competency(100 + index, {name: `N${index}`}));

        it('brings 25 at a time by its button, and the first of them has the focus', async() => {
            adding.competencies = many(60);
            await open();
            expect(rows()).toHaveLength(26);
            press(row('Load 25 more'));
            await settle();
            expect(askedOf('browse')[1]).toMatchObject({limitfrom: 25, limitnum: 25});
            expect(rows()).toHaveLength(51);
            expect(row('N25')).toHaveFocus();
            row('Load 10 more').focus();
            key('Enter');
            await settle();
            expect(rows()).toHaveLength(60);
            expect(row('N50')).toHaveFocus();
        });

        it('goes on by itself as its end comes into sight, and not after a loss', async() => {
            adding.competencies = many(60);
            const watching = new Set<(entries: {isIntersecting: boolean}[]) => void>();
            Object.assign(window, {IntersectionObserver: class {
                private readonly tell: (entries: {isIntersecting: boolean}[]) => void;

                constructor(tell: (entries: {isIntersecting: boolean}[]) => void) {
                    this.tell = tell;
                }

                observe = (): unknown => watching.add(this.tell);

                disconnect = (): unknown => watching.delete(this.tell);
            }});
            const comes = (): Promise<void> => act(async() => watching.forEach((tell) => tell([{isIntersecting: true}])));
            await open();
            await comes();
            expect(rows()).toHaveLength(51);
            expect(watching.size).toBe(1);
            loseAll('browse');
            await comes();
            expect(watching.size).toBe(0);
            expect(row('The rest could not be loaded. Try again')).toBeInTheDocument();
            expect(rows()).toHaveLength(51);
            delete (window as Partial<{IntersectionObserver: unknown}>).IntersectionObserver;
        });

        it('has none twice when the order changed between two pages', async() => {
            adding.competencies = many(30);
            await open();
            adding.competencies = [competency(999, {name: 'New'}), ...adding.competencies];
            press(row('Load 5 more'));
            await settle();
            expect(new Set(rows()).size).toBe(rows().length);
            expect(rows()).toContain('N29');
        });
    });

    it('picks a range with Shift, over those the template has', async() => {
        await open();
        await expand('Digital resources');
        press(row('Digital resources'));
        press(row('Assessment'), {shiftKey: true});
        expect(['Digital resources', 'Seleção de recursos', 'Assessment'].map(isPicked)).toEqual([true, true, true]);
        expect(row('Creating')).not.toHaveAttribute('aria-selected');
        expect(button('Add 3')).toBeInTheDocument();
        expect(said()).toContain('3 chosen');
    });

    it('shows those the template has, off, and says so', async() => {
        await open();
        await expand('Digital resources');
        expect(isOff(row('Creating'))).toBe(true);
        expect(row('Creating')).toHaveAccessibleDescription(/Already in this template/);
        press(row('Creating'));
        expect(isOff(button('Add'))).toBe(true);
    });

    it('lets a parent be picked', async() => {
        await open();
        press(row('Digital resources'));
        press(button('Add 1'));
        await settle();
        expect(adding.template).toEqual([12, 10]);
    });

    it('has its button off with nothing picked', async() => {
        await open();
        expect(isOff(button('Add'))).toBe(true);
        press(button('Add'));
        await settle();
        expect(askedOf('add')).toEqual([]);
        press(row('Assessment'));
        expect(isOff(button('Add 1'))).toBe(false);
    });

    it('shows the way to each that a text finds', async() => {
        await open();
        await type('selecao');
        expect(row('Seleção de recursos')).toHaveAccessibleDescription(/D-2\.1 · Digital resources 7 courses/);
    });

    it('is emptied by no late answer, nor has its rows twice', async() => {
        await open();
        hold('search', 'browse');
        await type('sele');
        await type('selecao');
        give('search', 1);
        await settle();
        expect(rows()).toEqual(['Seleção de recursos']);
        give('search', 0);
        await settle();
        expect(rows()).toEqual(['Seleção de recursos']);
        // A branch's page that comes after its text is another's.
        await type('');
        await expand('Digital resources');
        await type('ethics');
        give('browse');
        give('search');
        await settle();
        expect(rows()).toEqual(['Ethics in selecting']);
        await type('');
        expect(rows()).toEqual(['Digital resources', 'Seleção de recursos', 'Creating', 'Assessment']);
    });
});

describe('with a text', () => {
    it('looks in every structure from two characters, once the text has rested', async() => {
        await open();
        await type('s', 1000);
        expect(askedOf('search')).toEqual([]);
        await type('se', DEBOUNCE_MS - 1);
        expect(askedOf('search')).toEqual([]);
        await settle(1);
        expect(askedOf('search')).toEqual([{templateid: 7, query: 'se', limitfrom: 0, limitnum: 25}]);
        expect(select().selectedOptions[0].textContent).toBe('Every structure');
        const groups = screen.getAllByRole('group');
        expect(groups.map((one) => [named(one), within(one).getAllByRole('treeitem').length]))
            .toEqual([['Teaching', 2], ['Values', 1]]);
        expect(said()).toContain('3 results');
    });

    it('does not wait once Enter is pressed', async() => {
        await open();
        await type('ethics', 0);
        fireEvent.keyDown(field(), {key: 'Enter'});
        await settle();
        expect(rows()).toEqual(['Ethics in selecting']);
        await settle(1000);
        expect(askedOf('search')).toHaveLength(1);
    });

    it('is narrowed to one structure by the select, whose tree is there once the text is gone', async() => {
        await open();
        await type('se');
        fireEvent.change(select(), {target: {value: '2'}});
        await settle();
        expect(rows()).toEqual(['Ethics in selecting']);
        expect(askedOf('browse').pop()).toMatchObject({frameworkid: 2, query: 'se'});
        await type('');
        expect(select().selectedOptions[0].textContent).toBe('Values · Health');
        expect(rows()).toEqual(['Ethics in selecting']);
    });

    it('says what found nothing, and has what takes the text away', async() => {
        await open();
        await type('nowhere');
        expect(screen.getByText('Nothing matches “nowhere”.')).toBeInTheDocument();
        press(button('Clear the search'));
        await settle();
        expect(field()).toHaveValue('');
        expect(field()).toHaveFocus();
        expect(rows()).toEqual(['Digital resources', 'Assessment']);
    });

    it('can be looked for again after it was lost', async() => {
        loseAll('search');
        await open();
        await type('ethics');
        expect(screen.getByText('The search could not be made.')).toBeInTheDocument();
        loseAll();
        press(button('Try again'));
        await settle();
        expect(rows()).toEqual(['Ethics in selecting']);
    });
});

describe('a wait', () => {
    it('has grey lines after half a second, which alone are busy, and is told', async() => {
        await open();
        hold('browse');
        await expand('Digital resources');
        const busy = (): number => document.querySelectorAll('[aria-busy="true"]').length;
        expect(busy()).toBe(0);
        await settle(SLOW);
        expect([busy(), said()]).toEqual([1, 'loading']);
        expect(document.querySelector('[aria-busy="true"]')?.textContent).toBe('');
        give('browse');
        await settle();
        expect([busy(), rows()]).toEqual([0, ['Digital resources', 'Seleção de recursos', 'Creating', 'Assessment']]);
    });

    it('leaves the rows of the text before until the next ones come', async() => {
        await open();
        await type('ethics');
        hold('search');
        await type('selecao');
        expect(rows()).toEqual(['Ethics in selecting']);
        give('search');
        await settle();
        expect(rows()).toEqual(['Seleção de recursos']);
    });

    it('ends in a branch that can be tried again, with the focus on its competency', async() => {
        await open();
        loseAll('browse');
        await expand('Digital resources');
        expect(rows()).toEqual(['Digital resources', 'Digital resources could not be opened. Try again', 'Assessment']);
        loseAll();
        press(row('Digital resources could not be opened. Try again'));
        await settle();
        expect(rows()).toEqual(['Digital resources', 'Seleção de recursos', 'Creating', 'Assessment']);
        expect(row('Digital resources')).toHaveFocus();
    });
});

describe('the keys', () => {
    it('walk, open, close and pick, with one Tab stop', async() => {
        await open();
        expect(screen.getAllByRole('treeitem').map((one) => one.tabIndex)).toEqual([0, -1]);
        await expand('Digital resources');
        key('ArrowRight');
        expect(row('Seleção de recursos')).toHaveFocus();
        expect(screen.getAllByRole('treeitem').filter((one) => one.tabIndex === 0)).toEqual([row('Seleção de recursos')]);
        key(' ');
        expect(isPicked('Seleção de recursos')).toBe(true);
        key(' ', {repeat: true});
        expect(isPicked('Seleção de recursos')).toBe(true);
        key('Enter');
        expect(isPicked('Seleção de recursos')).toBe(false);
        key('ArrowLeft');
        expect(row('Digital resources')).toHaveFocus();
        key('ArrowLeft');
        expect(rows()).toHaveLength(2);
        key('End');
        expect(row('Assessment')).toHaveFocus();
        key('ArrowUp', {shiftKey: true});
        expect(['Digital resources', 'Assessment'].map(isPicked)).toEqual([true, true]);
        key('Home');
        expect(row('Digital resources')).toHaveFocus();
    });

    it('open to the left in a page written right to left', async() => {
        await open({rtl: true});
        row('Digital resources').focus();
        key('ArrowRight');
        await settle();
        expect(rows()).toHaveLength(2);
        key('ArrowLeft');
        await settle();
        expect(rows()).toHaveLength(4);
    });
});

describe('the picks', () => {
    it('stay when the text or the structure changes, and are listed, each with its structure and a cross', async() => {
        await open();
        await pickThree();
        fireEvent.change(select(), {target: {value: '2'}});
        await settle();
        expect(isPicked('Ethics in selecting')).toBe(true);
        expect(button('Add 3')).toBeInTheDocument();
        press(button('3 chosen'));
        const list = screen.getByRole('list', {name: '3 chosen'});
        expect(within(list).getAllByRole('listitem').map((one) => one.textContent)).toEqual([
            'Seleção de recursosD-2.1 · Teaching', 'AssessmentD-4 · Teaching', 'Ethics in selectingV-1 · Values']);
        expect(screen.queryByRole('tree')).toBeNull();
        const cross = button('Unselect Assessment');
        cross.focus();
        press(cross);
        expect(button('Add 2')).toBeInTheDocument();
        expect(button('Unselect Ethics in selecting')).toHaveFocus();
        press(button('Unselect Ethics in selecting'));
        expect(button('Unselect Seleção de recursos')).toHaveFocus();
        press(button('Unselect Seleção de recursos'));
        expect(isOff(button('Add'))).toBe(true);
        expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
        expect(screen.getByRole('tree')).toBeInTheDocument();
    });

    it('are 100 at the most: over that the button says so and adds nothing', async() => {
        adding.competencies = Array.from({length: 101}, (unused, index) => competency(100 + index, {name: `N${index}`}));
        await open();
        for (let page = 0; page < 4; page++) {
            press(screen.getByRole('treeitem', {name: /^Load/}));
            await settle();
        }
        press(row('N0'));
        press(row('N100'), {shiftKey: true});
        expect(isOff(button('At most 100 at a time'))).toBe(true);
        press(button('At most 100 at a time'));
        await settle();
        expect(askedOf('add')).toEqual([]);
        press(row('N100'));
        press(button('Add 100'));
        await settle();
        expect(told.pop()).toMatchObject(['close', {added: {length: 100}}]);
    });
});

describe('the courses of each', () => {
    it.each([
        ['all', true, '7 courses', 'No course'], ['some', true, '7 courses', 'No course you manage'],
        ['none', false, '', ''],
    ] as ['all' | 'some' | 'none', boolean, string, string][])('are told to who is told of %s', async(access, knows, some, no) => {
        adding.told = knows;
        await open({access});
        await expand('Digital resources');
        const end = (name: string): string => row(name).querySelector('.local-dimensions-plans-addend')?.textContent ?? '';
        expect([end('Seleção de recursos'), end('Assessment')]).toEqual([some, no]);
    });
});

describe('how it ends', () => {
    it('closes once all of them are in, and hands on what was added', async() => {
        await open();
        await pickThree();
        press(button('Add 3'));
        press(button('Add 3'));
        await settle();
        expect(askedOf('add')).toEqual([{templateid: 7, competencyids: [11, 20, 30]}]);
        expect(screen.queryByRole('dialog')).toBeNull();
        const end: AddEnd = {added: [11, 20, 30], found: [], not: 0, unknown: false, order: [12, 11, 20, 30]};
        expect(told.filter(([what]) => what !== 'key')).toEqual([['close', end]]);
        expect(endWords(WINDOW_LABELS, end)).toBe('3 competencies were added.');
        expect(endWords(WINDOW_LABELS, {...end, added: [11]})).toBe('1 competency was added.');
        expect(button('Open')).toHaveFocus();
    });

    it('stays over some that were refused, each with its reason, and hands on the others as it is closed', async() => {
        await open();
        await pickThree();
        press(row('Digital resources'));
        adding.template.push(20);
        adding.structures[1].visible = false;
        adding.competencies = adding.competencies.filter(({id}) => id !== 11);
        press(button('Add 4'));
        await settle();
        expect(screen.getByText('1 added, 3 not.', {selector: 'span'})).toBeInTheDocument();
        expect(said()).toBe('1 added, 3 not.');
        expect(screen.getAllByRole('listitem').map((one) => one.textContent)).toEqual([
            'Seleção de recursosD-2.1 · Teaching It is not here any more', 'AssessmentD-4 · Teaching Already in this template',
            'Ethics in selectingV-1 · Values Its structure is hidden']);
        expect(told).toContainEqual(['changed', [12, 20, 10]]);
        // None of them is asked for again, and those that are in are off.
        expect(isOff(button('Add'))).toBe(true);
        press(button('3 chosen'));
        expect(isOff(row('Digital resources'))).toBe(true);
        press(button('Cancel'));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(told.pop()).toEqual(['close', {added: [10], found: [], not: 3, unknown: false, order: [12, 20, 10]}]);
    });

    it.each([['nopermissions', 'nopermissions'], ['locktimeout', 'locktimeout']])(
        'stays with what was picked when it is refused whole, and says why: %s', async(code, words) => {
            await open();
            press(row('Assessment'));
            refuse('add', code);
            press(button('Add 1'));
            await settle();
            expect(screen.getByText(words, {selector: 'span'})).toBeInTheDocument();
            expect(said()).toBe(words);
            expect(isPicked('Assessment')).toBe(true);
            expect(askedOf('current')).toEqual([]);
            refuse('add', null);
            press(button('Add 1'));
            await settle();
            expect(told.pop()).toMatchObject(['close', {added: [20]}]);
        });

    it('learns from the template what was added when nobody answered', async() => {
        await open();
        press(row('Assessment'));
        hold('add', 'current');
        press(button('Add 1'));
        await settle();
        lose('add');
        await settle();
        // It is busy until then, and nothing can be picked under it.
        press(row('Digital resources'));
        expect([isOff(button('Add 1')), isPicked('Digital resources')]).toEqual([true, false]);
        give('current');
        await settle();
        expect(told).toEqual([['close', {added: [], found: [20], not: 0, unknown: false, order: [12, 20]}]]);
    });

    it('keeps those that are not there after a silence, to be asked for again', async() => {
        await open();
        press(row('Assessment'));
        hold('add');
        press(button('Add 1'));
        await settle();
        adding.template = [12];
        lose('add');
        await settle();
        expect(screen.getByText('0 added, 1 not.', {selector: 'span'})).toBeInTheDocument();
        expect([isPicked('Assessment'), isOff(button('Add 1'))]).toEqual([true, false]);
    });

    it('says that nobody knows when that reading is lost too, and reads again', async() => {
        await open();
        press(row('Assessment'));
        loseAll('add', 'current');
        press(button('Add 1'));
        await settle();
        expect(screen.getByText('It is not known what was added.', {selector: 'span'})).toBeInTheDocument();
        loseAll();
        adding.template = [12, 20];
        press(button('Read again'));
        await settle();
        expect(told.pop()).toMatchObject(['close', {added: [], found: [20]}]);
    });

    it('hands on that nobody knows, as it is closed over it', async() => {
        await open();
        press(row('Assessment'));
        loseAll('add', 'current');
        press(button('Add 1'));
        await settle();
        press(button('Cancel'));
        expect(screen.getByRole('dialog', {name: 'Stop waiting for the save?'})).toBeInTheDocument();
        press(button('Close anyway'));
        await settle();
        const [, end] = told.pop() as [string, AddEnd];
        expect(end).toMatchObject({added: [], unknown: true});
        expect(endWords(WINDOW_LABELS, end)).toBe('It is not known what was added.');
    });
});

describe('the way out', () => {
    it('asks over what was picked, and keeps it for who stays', async() => {
        await open();
        press(row('Assessment'));
        row('Assessment').focus();
        key('Escape');
        expect(screen.getByRole('dialog', {name: 'Close without saving?'})).toBeInTheDocument();
        expect(told.some(([what]) => what === 'close')).toBe(false);
        press(within(screen.getByRole('dialog', {name: 'Close without saving?'})).getByText('Cancel'));
        await settle();
        expect(isPicked('Assessment')).toBe(true);
        press(button('closebuttontitle'));
        press(button('Discard changes'));
        await settle();
        expect(told.pop()).toEqual(['close', null]);
    });

    it('asks nothing with nothing picked', async() => {
        await open();
        key('Escape');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(told).toEqual([['close', null]]);
    });

    it('ends the list of the chosen first, then the text, wherever the focus is, and then the window', async() => {
        await open();
        press(row('Assessment'));
        await type('ethics');
        press(button('1 chosen'));
        button('Add 1').focus();
        key('Escape');
        expect(screen.getByRole('tree')).toBeInTheDocument();
        expect(button('1 chosen')).toHaveFocus();
        key('Escape');
        expect([field().value, document.activeElement]).toEqual(['', field()]);
        key('Escape');
        expect(screen.getByRole('dialog', {name: 'Close without saving?'})).toBeInTheDocument();
        expect(told).toEqual([]);
    });

    it('hands the answer that comes after it was left to the page', async() => {
        await open();
        press(row('Assessment'));
        hold('add');
        press(button('Add 1'));
        await settle();
        press(button('Cancel'));
        press(button('Close anyway'));
        await settle();
        expect(told).toEqual([['close', null]]);
        give('add');
        await settle();
        expect(told.pop()).toEqual(['late', {added: [20], found: [], not: 0, unknown: false, order: [12, 20]}]);
    });

    it('takes the question whether to wait away once the answer is here', async() => {
        await open();
        press(row('Assessment'));
        hold('add');
        press(button('Add 1'));
        await settle();
        press(button('Cancel'));
        expect(screen.getByRole('dialog', {name: 'Stop waiting for the save?'})).toBeInTheDocument();
        give('add');
        await settle();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(told.map(([what]) => what)).toEqual(['close']);
    });
});

it('lets go of what the page reads in the template meanwhile', async() => {
    const {rerender} = await open({inside: [12]});
    press(row('Assessment'));
    press(row('Digital resources'));
    rerender(<Page inside={[12, 20]} />);
    expect(isOff(row('Assessment'))).toBe(true);
    expect(button('Add 1')).toBeInTheDocument();
    expect(came.filter(({service}) => service === 'structures')).toHaveLength(1);
});
