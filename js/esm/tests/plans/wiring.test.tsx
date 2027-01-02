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
 * Tests for the whole workspace of the Learning plans tab: that its parts fit. What each part does by itself is its own test's.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen} from '@testing-library/react';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import {TURNED_KEY} from '../../src/plans/usenarrow';
import {asked, give, heldOf, hold, lose, refuse, requests, saved, site, template} from './server';
import {
    CONTEXT, answers, become, choose, click, focus, hit, inList, inWork, message, openTab, page, press, resetTab, title, usesOf,
    windows,
} from './tab';
import {change, settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => ({load: (name: string) => jest.requireActual('./tab').amd.load(name),
    notifyError: (error: unknown) => jest.requireActual('./tab').amd.notifyError(error)}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => jest.requireActual('../../src/hubv2/repository'));

const HEALTH = {kind: 'locked' as const, contextid: 20, context: {...CONTEXT, type: 'coursecat' as const, id: 2, name: 'Health',
    path: 'Health', locked: true}};
const button = (name: string | RegExp): HTMLElement => screen.getByRole('button', {name});
const inDialog = (words: string): Promise<HTMLElement> => screen.findByText(words, {selector: '[role="dialog"] *'});
const field = (): HTMLElement => document.querySelector('.local-dimensions-hubv2-bar-search input') as HTMLElement;
const root = (): HTMLElement => document.querySelector('.local-dimensions-plans') as HTMLElement;
const panel = (): string => document.querySelector('[data-region="panel"]')?.getAttribute('aria-label') ?? '';
const rows = (): string[] => [...document.querySelectorAll<HTMLElement>('[data-region="plans-list"] [data-key]')]
    .map((row) => row.dataset.key ?? '');
const answer = async(task: () => void): Promise<void> => {
    await act(async() => task());
    await settle();
};
const errors = jest.requireActual('./tab').amd.notifyError as jest.Mock;

beforeEach(() => {
    resetTab();
    hold();
});
afterEach(() => jest.restoreAllMocks());

describe('what the page opened with', () => {
    it('is drawn at once, asks for nothing and takes no focus', async() => {
        await openTab();
        expect([title(), rows(), panel(), focus(), requests.length, page]).toEqual(['Nursing', ['1', '2', '3', '4'], 'Nursing',
            'nothing', 0, []]);
    });

    it('is asked for where the server could not read it', async() => {
        await openTab({unread: true});
        expect([title(), rows()]).toEqual(['Ethics', ['1', '2', '3', '4']]);
    });
});

describe('the page is told where the tab is', () => {
    it('with the answer and never before, and of a context only when that is another', async() => {
        await openTab();
        await press(inList(3));
        expect(page).toEqual([['keepPlace', {templateid: 3}]]);
        page.length = 0;
        hold('list');
        await press(button('context_button wholesite'));
        await press(await inDialog('Law'));
        expect([page, button('context_button wholesite') !== null, title()]).toEqual([[], true, 'Surgery']);
        await answer(() => give('list'));
        expect(page[0]).toEqual(['keepPlace', {templateid: 3, contexttype: 'coursecat',
            category: expect.objectContaining({id: 3, contextid: 30})}]);
        expect(page.slice(1)).toEqual([['keepPlace', {templateid: 4}]]);
        expect([focus(), rows()]).toEqual(['context_button Law', ['4']]);
        // The one that opened by itself, with the focus elsewhere, is told.
        expect(document.querySelector('.local-dimensions-plans > [aria-live]')).toHaveTextContent('Contracts, competencies_one 1');
        page.length = 0;
        hold();
        await press(button('context_button Law'));
        await press(await inDialog('wholesite'));
        expect(page).toEqual([['keepPlace', {templateid: 4, whole: true}]]);
    });

    it('of nothing when the context is refused, which is said', async() => {
        await openTab();
        Object.assign(site.places[2], {reads: false, manages: false});
        await press(button('context_button wholesite'));
        await press(await inDialog('Law'));
        expect([page, message(), button('context_button wholesite') !== null]).toEqual([[], 'refused Law', true]);
    });

    it('of the system by its context, which the list is asked for', async() => {
        await openTab();
        await press(button('context_button wholesite'));
        await press(await inDialog('context_system'));
        expect([asked('list').map(({contextid}) => contextid), page[0]]).toEqual([[1],
            ['keepPlace', {templateid: 2, contexttype: 'system', category: null}]]);
    });

    it('of the template alone from the entry of a category, whose name is no button', async() => {
        await openTab({scope: HEALTH});
        await press(inList(3));
        expect([page, screen.queryByRole('button', {name: /^context_button/})]).toEqual([[['keepPlace', {templateid: 3}]], null]);
    });
});

describe('an action opens its window', () => {
    it.each([
        ['edit', 'openTemplate', {templateid: 2, token: 0}],
        ['addcompetencies', 'addCompetencies', {templateid: 2, contextid: 20, excludeids: [501, 502, 503]}],
        ['people', 'manageParticipants', expect.objectContaining({templateid: 2, templatename: 'Nursing', contextid: 20,
            tab: 'cohorts'})],
        ['courses', 'manageParticipants', expect.objectContaining({tab: 'enrol',
            rights: {canassignroles: false, cancohortpage: false, canuserpage: false, canenrolpage: false, canmanageenrol: true}})],
        ['exportone', 'exportTemplates', {contextid: 1, selectedids: [2], templates: expect.arrayContaining([
            {id: 2, name: 'Nursing', idnumber: ''}])}],
        ['delete', 'deleteTemplate', {templateid: 2, name: 'Nursing'}],
    ])('of a template: %s', async(item, name, given) => {
        await openTab();
        await choose(inList(2), item);
        expect([windows, focus()]).toEqual([[[name, given]], 'template 2']);
    });

    it.each([
        ['editcompetency', 'openCompetency', {templateid: 2, competencyid: 502, frameworkid: 9}],
    ])('of a competency: %s', async(item, name, given) => {
        await openTab();
        await choose(inWork(502), item);
        expect([windows, focus()]).toEqual([[[name, given]], 'competency 502']);
    });

    it('which for a template that is not open is asked with its own context and competencies', async() => {
        await openTab();
        await choose(inList(4), 'addcompetencies');
        expect([windows, title()]).toEqual([[['addCompetencies', {templateid: 4, contextid: 30, excludeids: [504]}]], 'Nursing']);
    });

    it('once for a press that comes twice', async() => {
        let come: (value: unknown) => void = () => undefined;
        answers.openTemplate = () => new Promise((resolve) => {
            come = resolve;
        });
        await openTab();
        const edit = document.querySelector<HTMLElement>('[data-action="edit-template"]');
        await press(edit);
        await press(edit);
        expect(windows).toHaveLength(1);
        await answer(() => come(null));
        // Control: once it was there it opens again.
        await press(edit);
        expect(windows).toHaveLength(2);
    });
});

const comps = (): number[] => [...document.querySelectorAll<HTMLElement>('[data-region="template"] [role="treeitem"]')]
    .map((row) => Number(row.dataset.key));
const dialog = (name: string): HTMLElement | null => screen.queryByRole('dialog', {name});
const numbers = (): (string | null | undefined)[] => [
    document.querySelector('[data-region="template"] .local-dimensions-hubv2-count')?.textContent,
    inList(2).querySelector('.local-dimensions-plans-facts')?.textContent ?? inList(2).textContent,
];

describe('the order of the competencies', () => {
    it('has one door for the keys, the menu and the window, each told and undone alike', async() => {
        await openTab();
        act(() => inWork(501).focus());
        await hit('ArrowDown', {altKey: true});
        expect([comps(), focus(), message()]).toEqual([[502, 501, 503], 'competency 501', 'moved C501 2 of 3']);
        await hit('ArrowDown', {altKey: true, repeat: true});
        await choose(inWork(501), 'moveup');
        await choose(inWork(501), 'movetoposition');
        fireEvent.change(screen.getByLabelText('position_field'), {target: {value: '0'}});
        await press(button('position_go'));
        expect([comps(), focus(), dialog('position_title C501')]).toEqual([[501, 502, 503], 'competency 501', null]);
        expect(asked('place').map(({afterid, beforeid}) => [afterid, beforeid])).toEqual([[502, 503], [503, null], [502, 503],
            [0, 502]]);
        await hit('z', {ctrlKey: true});
        expect([comps(), focus(), message()]).toEqual([[502, 501, 503], 'competency 501', 'moved C501 2 of 3']);
    });

    it('is asked for in a window that has every place by who is there, and moves nothing until another is chosen', async() => {
        await openTab();
        await choose(inWork(502), 'movetoposition');
        const field = screen.getByLabelText<HTMLSelectElement>('position_field');
        expect([field.value, [...field.options].map(({text}) => text), button('position_go')])
            .toEqual(['1', ['1. C501', '2. C502', '3. C503'], expect.objectContaining({disabled: true})]);
        // The number chosen is the number it gets, over the order that was drawn as it opened.
        fireEvent.change(field, {target: {value: '2'}});
        expect(button('position_go')).toBeEnabled();
        await press(button('core:cancel'));
        expect([dialog('position_title C502'), asked('place'), focus()]).toEqual([null, [], 'competency 502']);
        await choose(inWork(502), 'movetoposition');
        fireEvent.change(screen.getByLabelText('position_field'), {target: {value: '2'}});
        await press(button('position_go'));
        expect([comps(), message()]).toEqual([[501, 503, 502], 'moved C502 3 of 3']);
    });

    it('closes that window with its competency, and says so, and without a word with its template', async() => {
        await openTab();
        await choose(inWork(502), 'movetoposition');
        site.templates[1].competencies = [501, 503];
        await answer(() => change('competencies', 2));
        expect([dialog('position_title C502'), message()]).toEqual([null, 'notin C502']);
        await press(button('core:closebuttontitle'));
        await choose(inWork(503), 'movetoposition');
        site.templates.splice(1, 1);
        await answer(() => change('deleted', 2));
        expect([dialog('position_title C503'), message()]).toEqual([null, null]);
    });

    it('is no reader\'s by any key', async() => {
        site.places[1].manages = false;
        await openTab();
        act(() => inWork(502).focus());
        for (const [key, more] of [['ArrowDown', {altKey: true}], ['ArrowUp', {altKey: true}], ['Delete', {}]] as const) {
            await hit(key, more);
        }
        expect([comps(), asked('place'), asked('remove')]).toEqual([[501, 502, 503], [], []]);
        expect(document.querySelector('[data-region="if-leaves"]')).toBeNull();
    });
});

describe('a removal', () => {
    it('takes the numbers of the heading and of the list with it, and brings them back', async() => {
        await openTab();
        hold('remove');
        act(() => inWork(502).focus());
        await hit('Delete');
        expect(numbers()).toEqual(['2', expect.stringContaining('competencies 2')]);
        await answer(() => give('remove'));
        expect([numbers()[0], message()]).toEqual(['2', 'removed_plans C502 2']);
        hold();
        await hit('z', {ctrlKey: true});
        expect(numbers()).toEqual(['3', expect.stringContaining('competencies 3')]);
    });

    it('by the button of a row is one, though the next row comes under the pointer before the second click', async() => {
        await openTab();
        await press(inWork(501));
        const cross = (id: number): HTMLElement => inWork(id).querySelector('[aria-label="removenow"]') as HTMLElement;
        const at = {clientX: 9000, clientY: 90};
        await act(async() => {
            fireEvent.click(cross(501), {detail: 1, ...at});
        });
        await settle();
        expect(comps()).toEqual([502, 503]);
        await act(async() => {
            fireEvent.click(cross(502), {detail: 2, ...at});
        });
        await settle();
        expect(comps()).toEqual([502, 503]);
        // Control: elsewhere and later it is another press.
        await act(async() => {
            fireEvent.click(cross(502), {detail: 1, clientX: 200, clientY: 300});
        });
        await settle();
        expect(comps()).toEqual([503]);
    });

    it('by the foot of a narrow page is one a press, and names the next', async() => {
        await openTab({}, 390);
        await press(inList(2));
        await press(inWork(501));
        const cross = (): HTMLElement => document.querySelector('[data-action="remove-competency"]') as HTMLElement;
        const foot = (): string | null => document.querySelector('[data-region="peek"]')?.getAttribute('aria-label') ?? null;
        act(() => cross().focus());
        await press(cross());
        await press(cross(), 2);
        expect([comps(), foot(), focus()]).toEqual([[502, 503], 'C502', 'removenow']);
        // A key that is still held presses nothing.
        expect(fireEvent.keyDown(cross(), {key: 'Enter', repeat: true})).toBe(false);
        await press(button('undo'));
        expect([comps(), focus(), message()]).toEqual([[501, 502, 503], 'competency 501', 'putback C501']);
    });

    it('of the last one leaves the focus on the template\'s name', async() => {
        await openTab({open: 4}, 390);
        await press(inList(4));
        await press(inWork(504));
        await press(document.querySelector('[data-action="remove-competency"]'));
        expect([comps(), focus()]).toEqual([[], 'Contracts']);
    });

    it('asks in the workspace\'s own question where it cannot be undone, and gives the focus on', async() => {
        site.competencies[502].hidden = true;
        await openTab();
        await choose(inWork(502), 'remove');
        expect(dialog('central_removecompetency')).toHaveTextContent('central_removecompetency_confirm C502 remove_forgood');
        await hit('z', {ctrlKey: true});
        await press(button('core:cancel'));
        expect([comps(), focus()]).toEqual([[501, 502, 503], 'competency 502']);
        await choose(inWork(502), 'remove');
        await press(button('core:remove'));
        expect([comps(), focus(), screen.queryByRole('button', {name: 'undo'})]).toEqual([[501, 503], 'competency 503', null]);
    });
});

describe('a window that needs what is not read yet', () => {
    it('opens for whoever is still there', async() => {
        await openTab();
        hold('get');
        await choose(inList(4), 'people');
        expect(windows).toEqual([]);
        await answer(() => give('get'));
        expect(windows).toEqual([['manageParticipants', expect.objectContaining({templateid: 4, contextid: 30})]]);
    });

    it.each([
        ['went on to the search', async() => act(() => field().focus())],
        ['chose another', async() => press(inList(1))],
        ['opened something else', async() => press(button('options'))],
    ])('opens for nobody who %s', async(name, went) => {
        await openTab();
        hold('get');
        await choose(inList(4), 'people');
        await went();
        await answer(() => {
            hold();
            while (heldOf('get') > 0) {
                give('get');
            }
        });
        expect(windows).toEqual([]);
    });

    it('is the last one that was asked for', async() => {
        await openTab();
        hold('get');
        await choose(inList(4), 'people');
        await choose(inList(4), 'addcompetencies');
        await answer(() => {
            give('get', 0);
            give('get', 0);
        });
        expect(windows).toEqual([['addCompetencies', expect.objectContaining({templateid: 4})]]);
    });

    it('is told when the template was lost', async() => {
        await openTab();
        hold('get');
        await choose(inList(4), 'people');
        await answer(() => lose('get'));
        expect([windows, message()]).toEqual([[], 'templatefailed']);
    });
});

describe('a new template', () => {
    it('is made where it is to live, and is open with the focus once it is', async() => {
        await openTab();
        await press(button('new'));
        await press(await inDialog('Law'));
        expect(windows).toEqual([['openTemplate', {contextid: 30, token: 0}]]);
        site.templates.push(template(9, {shortname: 'Wills', contextid: 30}));
        await answer(() => change('saved', 9, {created: true, token: 0}));
        expect([title(), focus(), message()]).toEqual(['Wills', 'template 9', 'created Wills']);
    });

    it('is asked no place from the entry of a category', async() => {
        await openTab({scope: HEALTH});
        await press(button('new'));
        expect(windows).toEqual([['openTemplate', {contextid: 20, token: 0}]]);
    });

    it('has no place where the viewer manages none, which is said', async() => {
        await openTab({props: {managessite: false}});
        site.places.forEach((place) => Object.assign(place, {manages: false}));
        await press(button('new'));
        expect([windows, message()]).toEqual([[], 'new_nowhere']);
    });

    it('has none either with no template at all, which is said there too', async() => {
        site.templates = [];
        await openTab({props: {managessite: false}});
        site.places.forEach((place) => Object.assign(place, {manages: false}));
        await press(button('new'));
        expect([document.querySelector('[data-region="template"]'), message()]).toEqual([null, 'new_nowhere']);
    });
});

describe('one thing lies over the page at a time', () => {
    it('what opens closes what was', async() => {
        await openTab();
        await click(button('context_button wholesite'));
        await click(button('options'));
        expect([screen.queryByRole('dialog'), screen.getAllByRole('menu')]).toEqual([null, [expect.anything()]]);
        await click(button('new'));
        expect([screen.queryByRole('menu'), screen.getAllByRole('dialog')]).toEqual([null, [expect.anything()]]);
        await click(document.querySelector('[data-action="template-menu"]'));
        expect([screen.queryByRole('dialog'), screen.getAllByRole('menu')]).toEqual([null, [expect.anything()]]);
    });

    it('and a menu goes with what it is of', async() => {
        await openTab();
        act(() => inWork(502).focus());
        await hit('F10', {shiftKey: true});
        expect(screen.getByRole('menu', {name: 'actionsof C502'})).toBeInTheDocument();
        site.templates[1].competencies = [501, 503];
        await answer(() => change('competencies', 2));
        expect(screen.queryByRole('menu')).toBeNull();
        // Nor does anything go on as if it were open.
        act(() => inWork(501).focus());
        await hit('?');
        expect(screen.getByRole('dialog', {name: 'keys'})).toBeInTheDocument();
    });
});

describe('the keys of the whole tab', () => {
    it('undo the last thing done from a row, or from nothing, and in no text field nor under what lies over the page', async() => {
        await openTab();
        await choose(inList(2), 'hide');
        const visible = (): boolean => site.templates[1].visible;
        act(() => field().focus());
        expect([await hit('z', {ctrlKey: true}), visible()]).toEqual([false, false]);
        await press(button('options'));
        await hit('z', {ctrlKey: true});
        expect(visible()).toBe(false);
        await hit('Escape');
        act(() => (document.activeElement as HTMLElement).blur());
        const core = document.createElement('div');
        core.className = 'modal show';
        document.body.append(core);
        await hit('z', {ctrlKey: true});
        expect(visible()).toBe(false);
        core.remove();
        await hit('z', {ctrlKey: true});
        expect([visible(), message()]).toEqual([true, 'nowvisible Nursing']);
    });

    it('list the keys by "?" on a row or on the bar, and not in the search', async() => {
        await openTab();
        act(() => field().focus());
        await hit('?');
        expect(screen.queryByRole('dialog')).toBeNull();
        for (const place of [inList(1), inWork(501), button('core:refresh')]) {
            act(() => place.focus());
            await hit('?');
            expect(screen.getByRole('dialog', {name: 'keys'})).toBeInTheDocument();
            await hit('Escape');
            expect([screen.queryByRole('dialog'), document.activeElement]).toEqual([null, place]);
        }
    });

    it('give the page back by an Escape that is nobody else\'s', async() => {
        const expanded = (): boolean => root().classList.contains('local-dimensions-hubv2-expanded');
        await openTab();
        await press(button('expandview'));
        await press(button('options'));
        await hit('Escape');
        expect([expanded(), screen.queryByRole('menu')]).toEqual([true, null]);
        // A window of core's says nothing of the key that closes it.
        const core = document.createElement('div');
        core.className = 'modal show';
        document.body.append(core);
        act(() => (document.activeElement as HTMLElement).blur());
        await hit('Escape');
        expect(expanded()).toBe(true);
        core.remove();
        act(() => inWork(501).focus());
        await hit('Escape');
        expect([expanded(), focus()]).toEqual([true, 'template 2']);
        act(() => field().focus());
        await hit('Escape');
        expect(expanded()).toBe(true);
        act(() => inList(2).focus());
        await hit('Escape');
        expect(expanded()).toBe(false);
    });
});

describe('into a template and out of it', () => {
    it('goes to its first competency once it was read, and back to its row', async() => {
        await openTab();
        hold('get');
        act(() => inList(4).focus());
        await hit('ArrowRight');
        expect(focus()).toBe('template 4');
        await answer(() => give('get'));
        expect([title(), focus()]).toEqual(['Contracts', 'competency 504']);
        await hit('ArrowLeft');
        expect(focus()).toBe('template 4');
        // One that is open already, and one with no competency, whose name has the focus.
        await hit('ArrowRight');
        expect(focus()).toBe('competency 504');
        hold();
        act(() => inList(3).focus());
        await hit('ArrowRight');
        expect(focus()).toBe('Surgery');
    });

    it('takes nobody who went on', async() => {
        await openTab();
        hold('get');
        act(() => inList(4).focus());
        await hit('ArrowRight');
        act(() => field().focus());
        await answer(() => give('get'));
        expect([title(), focus()]).toEqual(['Contracts', 'search']);
    });
});

describe('what the search found', () => {
    const look = async(text: string): Promise<void> => {
        jest.useFakeTimers();
        act(() => field().focus());
        fireEvent.change(field(), {target: {value: text}});
        await act(async() => jest.advanceTimersByTimeAsync(400));
        jest.useRealTimers();
        await settle();
    };

    it('is opened at its row, and where the list has none at its name, and told', async() => {
        site.templates.push(...Array.from({length: 120}, (_, index) => template(100 + index, {contextid: 30,
            shortname: `Z${String(index).padStart(3, '0')}`})));
        await openTab();
        await look('surg');
        await press(screen.getByText('Surgery', {selector: '.local-dimensions-plans-hitname'}));
        expect([title(), focus()]).toEqual(['Surgery', 'template 3']);
        await look('z119');
        await press(screen.getByText('Z119'));
        expect([title(), focus(), inList(219)]).toEqual(['Z119', 'Z119', null]);
    });

    it('filters the list by a competency', async() => {
        await openTab();
        await look('c503');
        await press(screen.getByText('C503', {selector: '.local-dimensions-plans-hitname'}));
        expect([rows(), button('removefilter C503') !== null]).toEqual([['2'], true]);
    });
});

describe('the focus is not lost', () => {
    it('with the message that is closed, nor with its button', async() => {
        await openTab();
        await choose(inList(2), 'hide');
        await press(button('core:closebuttontitle'));
        expect([message(), focus()]).toEqual([null, 'template 2']);
        await choose(inList(2), 'show');
        await press(button('undo'));
        expect([focus(), site.templates[1].visible]).toEqual(['template 2', false]);
    });

    it('with a template that went, nor with the last of them', async() => {
        await openTab({open: 3});
        act(() => inList(3).focus());
        site.templates = site.templates.filter(({id}) => id !== 3);
        await answer(() => change('deleted', 3));
        expect([title(), focus()]).toEqual(['Contracts', 'template 4']);
        site.templates = [];
        await answer(() => change('deleted', 4));
        await answer(() => button('core:refresh').click());
        expect(screen.getByText('empty_title')).toBeInTheDocument();
    });

    it('with the only one there was', async() => {
        site.templates = site.templates.slice(0, 1);
        await openTab({open: 1});
        act(() => inList(1).focus());
        site.templates = [];
        await answer(() => change('deleted', 1));
        expect(focus()).toBe('empty_title');
    });

    it('with a competency that was removed', async() => {
        await openTab();
        await choose(inWork(502), 'removenow');
        expect(focus()).toBe('competency 503');
        // And is on it again as that is undone, by the key or by the button.
        await hit('z', {ctrlKey: true});
        expect([focus(), message()]).toEqual(['competency 502', 'putback C502']);
        await choose(inWork(503), 'removenow');
        expect(focus()).toBe('competency 502');
        await press(button('undo'));
        expect([focus(), site.templates[1].competencies]).toEqual(['competency 503', [501, 502, 503]]);
    });
});

describe('the uses of a competency', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('are read as it is chosen, and again with the template, by a panel that is drawn', async() => {
        await openTab();
        const told: unknown[] = [];
        const read = async(): Promise<unknown[]> => {
            await act(async() => jest.advanceTimersByTimeAsync(300));
            const fresh = usesOf().slice(told.length);
            told.push(...fresh);
            return fresh;
        };
        await press(inWork(502));
        expect(await read()).toEqual([502, 502, 502]);
        await answer(() => change('competency', 2));
        expect(await read()).toEqual([502, 502, 502]);
        await press(document.querySelector('[data-region="template"] h3'));
        await answer(() => change('people', 2));
        expect(await read()).toEqual([]);
        await press(button('panel_hide'));
        await press(inWork(503));
        expect(await read()).toEqual([]);
        await press(button('panel_show'));
        expect(await read()).toEqual([503, 503, 503]);
    });
});

describe('the export', () => {
    const all = async(): Promise<void> => {
        await press(button('options'));
        await press(screen.getByRole('menuitem', {name: 'exportlist'}));
    };
    const fill = (count: number): void => {
        site.templates.push(...Array.from({length: count}, (_, index) => template(100 + index, {contextid: 30})));
    };
    const offered = (): number => (windows[0]?.[1] as {templates: unknown[]})?.templates.length;

    it('offers every template, those that were not read yet too, and says meanwhile that it reads them', async() => {
        fill(300);
        await openTab();
        hold('list');
        await all();
        expect([windows, document.querySelector('.local-dimensions-plans-count')?.textContent]).toEqual([[],
            expect.stringContaining('reading')]);
        await answer(() => {
            hold();
            give('list');
        });
        expect([offered(), new Set((windows[0][1] as {templates: {id: number}[]}).templates.map(({id}) => id)).size, message()])
            .toEqual([304, 304, null]);
    });

    it('stops at the most there can be, and says so', async() => {
        fill(1100);
        await openTab();
        await all();
        expect([offered(), message(), asked('list').length]).toEqual([1000, 'exportlimit 1,000', 5]);
    });

    it('leaves whoever went on where they are, with a way to it', async() => {
        fill(300);
        await openTab();
        hold('list');
        await all();
        act(() => field().focus());
        await answer(() => {
            hold();
            give('list');
        });
        expect([windows, message(), focus()]).toEqual([[], 'exportready', 'search']);
        await press(button('exportlist'));
        expect(offered()).toBe(304);
    });

    it('says that they were lost, and opens nothing', async() => {
        fill(300);
        await openTab();
        hold('list');
        await all();
        await answer(() => lose('list'));
        expect([windows, message()]).toEqual([[], 'failed']);
    });
});

describe('a drawing of the tab', () => {
    const redraw = async(): Promise<jest.Mock> => {
        const task = jest.fn();
        await answer(() => document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}})));
        return task;
    };

    it('waits for a menu and for what is being written', async() => {
        await openTab();
        await press(button('options'));
        const first = await redraw();
        expect(first).not.toHaveBeenCalled();
        await hit('Escape');
        expect(first).toHaveBeenCalledTimes(1);
        hold('visibility');
        await choose(inList(2), 'hide');
        const second = await redraw();
        expect(second).not.toHaveBeenCalled();
        await answer(() => {
            hold();
            give('visibility');
        });
        expect(second).toHaveBeenCalledTimes(1);
    });

    it('hands what went wrong to the page', async() => {
        await openTab();
        hold('visibility');
        await choose(inList(2), 'hide');
        await answer(() => {
            hold();
            lose('visibility');
        });
        await redraw();
        expect(page).toEqual([['add', 'visibility_unknown Nursing']]);
    });
});

describe('the tools of the bar', () => {
    it.each([['on a wide page', 1400], ['in a menu on a narrow one', 390]])('read all again, list the keys and cover the page: %s',
        async(name, at) => {
            await openTab({}, at);
            const use = async(tool: string): Promise<void> => {
                if (at < 800) {
                    await press(button('viewmenu'));
                    await press(screen.getByRole('menuitem', {name: tool}));
                } else {
                    await press(button(tool));
                }
            };
            await use('core:refresh');
            expect([asked('list').length, asked('get').length]).toEqual([1, 1]);
            await use('keys');
            await hit('Escape');
            expect(focus()).toBe(at < 800 ? 'viewmenu' : 'keys');
            await use('expandview');
            expect(root()).toHaveClass('local-dimensions-hubv2-expanded');
        });
});

describe('a narrow page', () => {
    const PHONE = 390;
    const shows = (): string => [document.querySelector('[data-region="plans-list"]') && 'list', title()].filter(Boolean).join();
    const turnedTo = (): string | null => window.sessionStorage.getItem(TURNED_KEY);

    it('shows the list, and a template once it is chosen there, with the focus on its name and back on its row', async() => {
        await openTab({}, PHONE);
        expect([shows(), focus()]).toEqual(['list', 'nothing']);
        await press(inList(4));
        expect([shows(), focus(), root().classList.contains('local-dimensions-plans-turned')]).toEqual(['Contracts', 'Contracts',
            true]);
        await press(button('back'));
        expect([shows(), focus()]).toEqual(['list', 'template 4']);
        // A browser that gives a pressed button no focus leaves it on nothing.
        await press(inList(2));
        act(() => (document.activeElement as HTMLElement).blur());
        await click(button('back'));
        expect(focus()).toBe('template 2');
    });

    it('has the way back with the focus until the template is there, and then its name', async() => {
        await openTab({}, PHONE);
        hold('get');
        await press(inList(4));
        expect([shows(), focus()]).toEqual(['', 'back']);
        await answer(() => give('get'));
        expect(focus()).toBe('Contracts');
    });

    it('is loaded again at the template it was left at, and at no other', async() => {
        const {unmount} = await openTab({}, PHONE);
        await press(inList(4));
        expect(turnedTo()).toBe('4');
        unmount();
        const again = await openTab({open: 4}, PHONE);
        expect([shows(), focus()]).toEqual(['Contracts', 'nothing']);
        again.unmount();
        await openTab({open: 2}, PHONE);
        expect([shows(), turnedTo()]).toEqual(['list', '0']);
    });

    it('goes back to the list when the template went, or a filter is asked for', async() => {
        await openTab({}, PHONE);
        await press(inList(3));
        site.templates = site.templates.filter(({id}) => id !== 3);
        await answer(() => change('deleted', 3));
        expect([shows(), focus()]).toEqual(['list', 'template 4']);
        await press(inList(2));
        await choose(inWork(503), 'using');
        expect([shows(), rows()]).toEqual(['list', ['2']]);
    });

    it('has the panel in a sheet, with a way from a competency to the template', async() => {
        await openTab({}, PHONE);
        await press(inList(2));
        await press(inWork(502));
        await press(button('sheet_open C502'));
        expect([panel(), focus()]).toEqual(['C502', 'C502']);
        await press(button('about'));
        expect([panel(), focus()]).toEqual(['Nursing', 'about']);
        await hit('Escape');
        expect([screen.queryByRole('dialog'), focus()]).toEqual([null, 'sheet_open Nursing']);
    });

    it('leaves its foot the room, once the template that was waited for is there', async() => {
        jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(74);
        await openTab({}, PHONE);
        hold('get');
        await press(inList(4));
        const room = (): string => root().style.getPropertyValue('--local-dimensions-hubv2-coverroom');
        expect(room()).toBe('0px');
        await answer(() => give('get'));
        expect(room()).toBe('74px');
    });
});

describe('a width that changes', () => {
    it('shows the one of the two that was acted in, and takes an open menu away', async() => {
        await openTab();
        await press(inWork(502));
        await press(button('options'));
        await become(390);
        expect([screen.queryByRole('menu'), rows()]).toEqual([null, ['1', '2', '3', '4']]);
        await become(1400);
        act(() => inWork(502).focus());
        await become(390);
        expect([title(), rows(), focus()]).toEqual(['Nursing', [], 'competency 502']);
        await become(1400);
        expect([title(), rows()]).toEqual(['Nursing', ['1', '2', '3', '4']]);
    });
});

it('takes the width this browser kept the list at, once', async() => {
    window.localStorage.setItem('local_dimensions_plans_master_width', '420');
    await openTab();
    expect([root().style.getPropertyValue('--local-dimensions-hubv2-outline-width'), saved, window.localStorage.length])
        .toEqual(['420px', [{plans: {outlinewidth: 420}}], 0]);
});

it('starts with the panel hidden where there is little room, and nobody chose', async() => {
    await openTab({}, 1100);
    expect(button('panel_show')).toBeInTheDocument();
    expect(saved).toEqual([]);
});

it('tells what a window could not open, or was refused', async() => {
    await openTab();
    for (const name of ['openTemplate', 'deleteTemplate', 'addCompetencies', 'manageParticipants', 'exportTemplates',
        'openCompetency']) {
        answers[name] = () => Promise.reject(new Error(name));
    }
    errors.mockClear();
    await choose(inWork(502), 'editcompetency');
    for (const item of ['edit', 'delete', 'addcompetencies', 'people', 'exportone']) {
        await choose(inList(2), item);
    }
    expect(errors.mock.calls.map(([error]) => error.message)).toEqual(['openCompetency', 'openTemplate', 'deleteTemplate',
        'addCompetencies', 'manageParticipants', 'exportTemplates']);
    refuse('get', null);
});
