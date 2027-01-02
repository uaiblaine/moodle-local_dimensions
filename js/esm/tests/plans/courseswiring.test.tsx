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
 * Tests of the courses of the competencies in the whole workspace: that the number of a row, its list and the panel's number are
 * one, and what the window of the links opens on and what is read again after it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen, within} from '@testing-library/react';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import {asked, detailOf, give, heldOf, hold, lose, refuse, requests, saved, site} from './server';
import {become, choose, focus, hit, inList, inWork, message, openTab, press, resetTab, title} from './tab';
import {change, settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => ({load: (name: string) => jest.requireActual('./tab').amd.load(name),
    notifyError: (error: unknown) => jest.requireActual('./tab').amd.notifyError(error)}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => jest.requireActual('../../src/hubv2/repository'));

/** A course's row, or what else is under a competency. */
const under = (key: string): HTMLElement | null => document.querySelector(`[data-key="${key}"]`);
const keys = (): string[] => [...document.querySelectorAll<HTMLElement>('[data-region="template"] [data-key]')]
    .map(({dataset}) => dataset.key ?? '');
/** What the end of a row says, null where it says nothing. */
const says = (id: number): string | null =>
    inWork(id).querySelector('[data-action="courses"] span, [data-action="link-courses"] span')?.textContent ?? null;
const end = (id: number): HTMLElement =>
    inWork(id).querySelector('[data-action="courses"], [data-action="link-courses"]') as HTMLElement;
/** The panel's number of courses, and what is listed under it. */
const panelCount = (): string | null =>
    document.querySelector('[data-region="panel"] [data-kind="courses"]')?.textContent?.replace(/\D+/g, '') ?? null;
const dialog = (): HTMLElement | null => screen.queryByRole('dialog', {name: /links_title/});
const tabOf = (): string | undefined => within(dialog() as HTMLElement).getAllByRole('tab')
    .find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent ?? undefined;
const reads = (): unknown[] => asked('usage').filter(({limitnum, kind}) => limitnum === 100 && kind === 'courses')
    .map(({competencyid}) => competencyid);
const answer = async(task: () => void): Promise<void> => {
    await act(async() => task());
    await settle();
};
const linkIn = async(name: string): Promise<void> => {
    await press(within(dialog() as HTMLElement).getByRole('button', {name: `links_link_of ${name}`}));
};

beforeEach(() => {
    resetTab();
    hold();
    site.courses = [{id: 3, name: 'Anatomy', code: 'ANA'}, {id: 4, name: 'Bioethics', code: 'BIO'},
        {id: 5, name: 'Care', code: 'CAR'}];
    site.links = {'501': {'3': 1, '4': 1}, '503': {'4': 1}};
});
afterEach(() => jest.restoreAllMocks());

describe('the number of a row, of its list and of the panel', () => {
    it('is one as the list tells another, and asks for nothing that was read', async() => {
        await openTab();
        expect([501, 502, 503].map(says)).toEqual(['coursecount 2', 'nocourse', 'coursecount_one 1']);
        await press(inWork(501));
        expect(panelCount()).toBe('2');
        // A colleague linked one more.
        site.links[501][5] = 1;
        await press(end(501));
        expect(keys()).toEqual(['501', '501/3', '501/4', '501/5', '502', '503']);
        expect([says(501), panelCount()]).toEqual(['coursecount 3', '3']);
        await press(end(501));
        await press(end(501));
        expect(reads()).toEqual([501]);
    });

    it('is the panel\'s as that is read, and the open list follows', async() => {
        await openTab();
        await press(end(501));
        delete site.links[501][3];
        await press(inWork(501));
        expect([says(501), panelCount(), keys().slice(0, 3)]).toEqual(['coursecount_one 1', '1', ['501', '501/4', '502']]);
    });

    it('is none once the last is gone, which closes the row and is said as none', async() => {
        await openTab();
        site.links[503] = {};
        await press(end(503));
        expect([says(503), inWork(503).getAttribute('aria-expanded'), keys()]).toEqual(['nocourse', null, ['501', '502', '503']]);
        // One that is linked later does not open it again.
        site.links[503] = {'3': 1};
        await answer(() => change('competency', 2));
        expect([says(503), inWork(503).getAttribute('aria-expanded')]).toEqual(['coursecount_one 1', 'false']);
    });

    it('is of the template as it was read last, over a list that is older', async() => {
        await openTab();
        hold('usage');
        await press(end(501));
        site.links[501][5] = 1;
        await answer(() => change('competency', 2));
        expect(says(501)).toBe('coursecount 3');
        hold();
        await answer(() => give('usage'));
        expect([says(501), keys().slice(0, 4), reads()]).toEqual(['coursecount 3', ['501', '501/3', '501/4', '501/5'], [501, 501]]);
    });

    it('goes with the right to be told, whatever was open', async() => {
        await openTab();
        await press(end(501));
        site.access = 'none';
        await answer(() => change('competency', 2));
        expect([[501, 502, 503].map(says), keys()]).toEqual([[null, null, null], ['501', '502', '503']]);
    });

    it('is read again with the template where the list says that the viewer is told of less', async() => {
        await openTab();
        site.access = 'none';
        await press(end(501));
        expect([[501, 502, 503].map(says), keys(), asked('get').length]).toEqual([[null, null, null], ['501', '502', '503'], 1]);
    });
});

describe('the courses of a row', () => {
    it('that could not be read are said so and never as none, and are asked for again in their place', async() => {
        await openTab();
        hold('usage');
        await press(end(501));
        await answer(() => lose('usage'));
        expect([keys().slice(0, 2), says(501)]).toEqual([['501', '501/again'], 'coursecount 2']);
        expect(document.querySelector('.local-dimensions-plans > [aria-live]')).toHaveTextContent('courses_failed');
        act(() => under('501/again')?.focus());
        await hit('Enter');
        expect(keys()[1]).toBe('501/again');
        await answer(() => give('usage'));
        expect([keys().slice(0, 3), focus()]).toEqual([['501', '501/3', '501/4'], 'competency 501']);
    });

    it('are those of the last question alone', async() => {
        await openTab();
        hold('usage');
        await press(end(501));
        site.courses[0].name = 'Anatomy II';
        await press(screen.getByRole('button', {name: 'core:refresh'}));
        expect(heldOf('usage')).toBe(2);
        await answer(() => give('usage'));
        expect(keys().slice(0, 2)).toEqual(['501', '502']);
        await answer(() => give('usage'));
        expect(under('501/3')).toHaveTextContent('Anatomy II');
    });

    it('of a template that was left are drawn nowhere', async() => {
        await openTab();
        hold('usage');
        await press(end(501));
        await press(inList(1));
        await answer(() => give('usage'));
        expect([title(), keys()]).toEqual(['Ethics', ['501', '502']]);
    });

    it('are read again by "Refresh", and only those that are open', async() => {
        await openTab();
        await press(end(501));
        await press(end(503));
        await press(end(503));
        site.courses[0].name = 'Anatomy II';
        await press(screen.getByRole('button', {name: 'core:refresh'}));
        expect([reads(), under('501/3')?.textContent?.includes('Anatomy II')]).toEqual([[501, 503, 501], true]);
        await press(end(503));
        expect(reads()).toEqual([501, 503, 501, 503]);
    });

    it('stay open and keep the focus as the template is drawn by structure', async() => {
        const [one, other] = [{frameworkid: 1, frameworkname: 'One', parentid: 0, path: ''}, {frameworkid: 2, frameworkname: 'Two',
            parentid: 0, path: ''}];
        [one, other, one].forEach((place, index) => {
            site.competencies[501 + index].place = place;
        });
        await openTab();
        await press(end(501));
        await press(screen.getByRole('button', {name: 'order_structure'}));
        expect(keys()).toEqual(['501', '501/3', '501/4', '503', '502']);
        act(() => inWork(501).focus());
        await hit('End');
        expect(focus()).toBe('competency 502');
        await hit('ArrowUp', {altKey: true});
        expect([message(), asked('place')]).toEqual(['move_inplan', []]);
        // Its place can be changed by its number all the same.
        await choose(inWork(502), 'movetoposition');
        fireEvent.change(screen.getByRole('combobox'), {target: {value: '0'}});
        await press(screen.getByRole('button', {name: 'position_go'}));
        expect([message(), keys()]).toEqual(['moved C502 1 of 3', ['502', '501', '501/3', '501/4', '503']]);
    });

    it('are drawn by structure for the visit, and for no longer', async() => {
        const {unmount} = await openTab();
        await press(screen.getByRole('button', {name: 'order_structure'}));
        unmount();
        // Another drawing of the tab on the same page.
        const again = await openTab();
        expect(screen.getByRole('button', {name: 'order_structure'})).toHaveAttribute('aria-pressed', 'true');
        again.unmount();
        expect(saved).toEqual([]);
    });

    it('are all in the window of the uses, of the one that was pressed', async() => {
        site.courses = Array.from({length: 130}, (_, index) =>
            ({id: index + 1, name: `N${String(index).padStart(3, '0')}`, code: 'N'}));
        site.links[501] = Object.fromEntries(site.courses.map(({id}) => [id, 1]));
        await openTab();
        await press(end(501));
        expect([says(501), keys().indexOf('501/all')]).toEqual(['coursecount 130', 101]);
        await press(within(under('501/all') as HTMLElement).getByRole('button'));
        expect(screen.getByRole('dialog')).toHaveAccessibleName(/usage_title/);
        expect(within(screen.getByRole('dialog')).getAllByRole('tab')[0]).toHaveAttribute('aria-selected', 'true');
        expect(inWork(501)).toHaveAttribute('aria-selected', 'true');
    });
});

describe('the window of the links', () => {
    it('opens from "No course" on what can be linked, and its row has the course once it closed', async() => {
        await openTab();
        await press(inWork(502));
        await press(end(502));
        expect(tabOf()).toMatch(/^links_add/);
        expect(dialog()).toHaveTextContent('links_everywhere');
        await linkIn('Care');
        expect(says(502)).toBe('nocourse');
        await hit('Escape');
        expect([dialog(), says(502), panelCount(), focus()]).toEqual([null, 'coursecount_one 1', '1', 'competency 502']);
        expect(detailOf(2)).toMatchObject({competencies: [{}, {coursecount: 1}, {}]});
        await press(end(502));
        expect(within(under('502/5') as HTMLElement).getByRole('link')).toHaveAttribute('href',
            `${window.location.origin}/course/view.php?id=5`);
    });

    it('opens from the menu on what is linked, and the open list is read again after it', async() => {
        await openTab();
        await press(end(501));
        await choose(inWork(501), 'links');
        expect(tabOf()).toMatch(/^links_linked/);
        await press(within(dialog() as HTMLElement).getByRole('tab', {name: /^links_add/}));
        await linkIn('Care');
        await hit('Escape');
        expect([says(501), keys().slice(0, 4)]).toEqual(['coursecount 3', ['501', '501/3', '501/4', '501/5']]);
    });

    it('has the courses read again though their number is the same', async() => {
        await openTab();
        await press(end(503));
        await choose(inWork(503), 'links');
        // Somebody puts one course in the place of the other meanwhile, and something is written here.
        site.links[503] = {'5': 1};
        const kinds = within(dialog() as HTMLElement).getAllByRole('combobox');
        fireEvent.change(kinds[0], {target: {value: '3'}});
        await settle();
        site.links[503] = {'5': 1};
        await hit('Escape');
        expect([says(503), keys()]).toEqual(['coursecount_one 1', ['501', '502', '503', '503/5']]);
    });

    it('asks for nothing after it where nothing was written', async() => {
        await openTab();
        await press(end(502));
        const before = requests.length;
        await hit('Escape');
        expect([dialog(), requests.length]).toEqual([null, before]);
    });

    it('is offered to who manages some courses, whoever the template is of, and not to who is told of none', async() => {
        site.access = 'some';
        site.places.forEach((place) => {
            place.manages = false;
        });
        const {unmount} = await openTab();
        expect([501, 502, 503].map(says)).toEqual(['coursecount 2', 'nocourse_yours', 'coursecount_one 1']);
        await press(end(502));
        expect(dialog()).not.toBeNull();
        unmount();
        resetTab();
        site.access = 'none';
        await openTab();
        expect([501, 502, 503].map(says)).toEqual([null, null, null]);
        act(() => inWork(502).focus());
        await hit('F10', {shiftKey: true});
        expect(screen.queryByRole('menuitem', {name: 'links'})).toBeNull();
        expect(screen.getByRole('menuitem', {name: 'using'})).toBeInTheDocument();
    });

    it('takes no link of one whose structure is hidden', async() => {
        site.competencies[502].hidden = true;
        await openTab();
        await press(end(502));
        expect(dialog()).toHaveTextContent('links_hiddenfw');
    });

    it('ends the offer to undo with its first write', async() => {
        await openTab();
        act(() => inWork(501).focus());
        await hit('ArrowDown', {altKey: true});
        expect(message()).toBe('moved C501 2 of 3');
        await press(end(502));
        await hit('z', {ctrlKey: true});
        // Nor from the page's body, where a press beside the window may leave the focus.
        await answer(() => fireEvent.keyDown(document.body, {key: 'z', ctrlKey: true}));
        expect(asked('place')).toHaveLength(1);
        await linkIn('Care');
        await hit('Escape');
        act(() => inWork(501).focus());
        await hit('z', {ctrlKey: true});
        expect(asked('place')).toHaveLength(1);
    });

    it('closes with its competency, and says so', async() => {
        await openTab();
        await press(end(502));
        site.templates[1].competencies = [501, 503];
        await answer(() => change('competencies', 2));
        expect([dialog(), message(), keys()]).toEqual([null, 'notin C502', ['501', '503']]);
    });

    it('says of a competency that is gone from the site that it is not here, and reads the template', async() => {
        await openTab();
        refuse('links', 'invalidrecordunknown');
        site.templates[1].competencies = [501, 503];
        await press(end(502));
        expect([dialog(), message(), keys()]).toEqual([null, 'notin C502', ['501', '503']]);
    });

    it('holds a drawing of the tab back while it is open, and while what it sent is out', async() => {
        await openTab();
        await press(end(502));
        const task = jest.fn();
        await answer(() => document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}})));
        hold('links');
        await linkIn('Care');
        await hit('Escape');
        expect([dialog(), task.mock.calls.length]).toEqual([null, 0]);
        await answer(() => {
            hold();
            give('links');
        });
        expect(task).toHaveBeenCalledTimes(1);
    });

    it('is a layer of the page: nothing of the page answers a key under it, at a narrow width as well', async() => {
        await openTab();
        await become(390);
        await press(inList(2));
        await press(end(502));
        expect(dialog()).not.toBeNull();
        await hit('?');
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
    });
});
