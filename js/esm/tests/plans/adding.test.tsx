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
 * Tests of the window that adds competencies in the whole workspace of the Learning plans tab: what each of its endings leaves in
 * the template, in the list and in the message, what the Undo takes out, and where the focus is. What the window does by itself
 * is AddWindow.test.tsx's.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen, within} from '@testing-library/react';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import {came} from './addserver';
import {asked, give, heldOf, hold, lose, refuse, requests, site} from './server';
import {choose, focus, hit, inList, inWork, message, openTab, press, resetTab, title} from './tab';
import {settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => ({load: (name: string) => jest.requireActual('./tab').amd.load(name),
    notifyError: (error: unknown) => jest.requireActual('./tab').amd.notifyError(error)}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => jest.requireActual('../../src/hubv2/repository'));
const errors = jest.requireActual('./tab').amd.notifyError as jest.Mock;

const dialog = (): HTMLElement | null => screen.queryByRole('dialog', {name: /^add_title/});
const inside = (): ReturnType<typeof within> => within(dialog() as HTMLElement);
const keys = (): number[] => [...document.querySelectorAll<HTMLElement>('[data-region="template"] [data-key]')]
    .map(({dataset}) => Number(dataset.key));
const of = (id: number): number[] => site.templates.find((one) => one.id === id)?.competencies ?? [];
/** How many competencies a template's row in the list has. */
const count = (id: number): string => /competencies\S* (\d+)/.exec(inList(id).textContent ?? '')?.[1] ?? '';
const answer = async(task: () => void): Promise<void> => {
    await act(async() => task());
    await settle();
};
/** Open the window from the middle, and pick some. */
const pick = async(...ids: number[]): Promise<void> => {
    if (!dialog()) {
        await press(document.querySelector<HTMLElement>('[data-region="template"] [data-action="add-competencies"]'));
    }
    for (const id of ids) {
        await press(inside().getByRole('treeitem', {name: new RegExp(`C${id}`)}));
    }
};
const send = (): Promise<void> => press(inside().getByRole('button', {name: /^add_go/}));
const undoButton = (): HTMLElement | null =>
    document.querySelector('[data-region="move-toast"]')?.querySelector<HTMLElement>('[data-action="undo"]')
        ?? screen.queryByRole('button', {name: 'undo'});
const leave = async(): Promise<void> => {
    await press(inside().getByRole('button', {name: 'core:cancel'}));
    await press(screen.getByRole('button', {name: 'form_leave_button'}));
};

beforeEach(() => {
    resetTab();
    hold();
    errors.mockClear();
    came.length = 0;
    site.courses = [{id: 3, name: 'Anatomy', code: 'ANA'}];
    site.links = {'505': {'3': 1}};
});
afterEach(() => jest.restoreAllMocks());

describe('all of them are in', () => {
    it('closes, and the first of the new rows has the focus in sight, with its courses', async() => {
        await openTab();
        await pick(505, 504);
        expect(dialog()).toHaveTextContent('add_effect_plans 2');
        const scrolled = jest.spyOn(Element.prototype, 'scrollIntoView');
        await send();
        expect([dialog(), keys(), of(2), count(2)]).toEqual([null, [501, 502, 503, 505, 504], [501, 502, 503, 505, 504], '5']);
        expect([message(), focus()]).toEqual(['added 2', 'competency 505']);
        expect(scrolled.mock.contexts).toContain(inWork(505));
        // That alone comes from the reading after it.
        expect(inWork(505)).toHaveTextContent('coursecount_one 1');
        expect(asked('add')).toEqual([{templateid: 2, competencyids: [505, 504]}]);
    });

    it('is undone as one, by the message and by the key, with the focus on the nearest', async() => {
        for (const undo of [() => press(undoButton()), () => hit('z', {ctrlKey: true})]) {
            resetTab();
            const {unmount} = await openTab();
            await pick(505, 504);
            await send();
            await undo();
            expect([keys(), of(2), count(2), message(), focus()])
                .toEqual([[501, 502, 503], [501, 502, 503], '3', 'addundone 2', 'competency 503']);
            expect(asked('remove')).toEqual([{templateid: 2, competencyids: [505, 504]}]);
            // What undid it is not undone.
            expect(undoButton()).toBeNull();
            unmount();
        }
    });

    it('takes the focus from nobody who went on', async() => {
        await openTab();
        await pick(505);
        hold('get');
        await send();
        const search = document.querySelector<HTMLElement>('.local-dimensions-hubv2-bar-search input') as HTMLElement;
        act(() => search.focus());
        await answer(() => give('get'));
        expect([keys(), document.activeElement]).toEqual([[501, 502, 503, 505], search]);
    });

    it('waits for what was asked of the template before, and ends the offer to undo that', async() => {
        await openTab();
        act(() => inWork(501).focus());
        hold('place');
        await hit('ArrowDown', {altKey: true});
        await pick(505);
        await send();
        expect([asked('place').length, asked('add').length]).toEqual([1, 0]);
        await answer(() => {
            hold();
            give('place');
        });
        expect([of(2), message()]).toEqual([[502, 501, 503, 505], 'added_one 1']);
        await hit('z', {ctrlKey: true});
        expect([of(2), asked('place').length]).toEqual([[502, 501, 503], 1]);
    });

    it('ends the offer to undo what was done before, as it is sent', async() => {
        await openTab();
        act(() => inWork(501).focus());
        await hit('ArrowDown', {altKey: true});
        expect(undoButton()).not.toBeNull();
        await pick(505);
        expect(undoButton()).not.toBeNull();
        hold('add');
        await send();
        expect([message(), undoButton()]).toEqual(['moved C501 2 of 3', null]);
    });

    it('is not undone once something else was written', async() => {
        await openTab();
        await pick(505);
        await send();
        act(() => inWork(501).focus());
        hold('place');
        await hit('ArrowDown', {altKey: true});
        await hit('z', {ctrlKey: true});
        expect([asked('remove'), undoButton()]).toEqual([[], null]);
    });

    it('in a template that is not the open one changes its row, and takes nobody there', async() => {
        await openTab();
        await choose(inList(4), 'addcompetencies');
        expect(dialog()).toHaveAccessibleName('add_title Contracts');
        // What that one has is off, and not what the open one has.
        expect(['C504', 'C501'].map((name) =>
            inside().getByRole('treeitem', {name: new RegExp(name)}).getAttribute('aria-disabled'))).toEqual(['true', null]);
        await pick(501);
        await send();
        expect([title(), of(4), count(4), message(), focus()]).toEqual(['Nursing', [504, 501], '2', 'added_one 1', 'template 4']);
        await press(undoButton());
        expect([title(), of(4), count(4), message(), keys()]).toEqual(['Nursing', [504], '1', 'addundone_one 1', [501, 502, 503]]);
    });
});

describe('some of them are refused', () => {
    it('stays, and as it goes the message has what takes out those it added, and no other', async() => {
        await openTab();
        await pick(504, 505, 506);
        // A colleague adds one and the structure of another is hidden meanwhile.
        site.templates[1].competencies = [501, 502, 503, 504];
        site.competencies[506].hidden = true;
        await send();
        expect(dialog()).toHaveTextContent('added 1 not 2');
        // The page under it has what there is now, and tells nothing yet.
        expect([keys(), message()]).toEqual([[501, 502, 503, 504, 505], null]);
        await press(inside().getByRole('button', {name: 'core:cancel'}));
        expect([dialog(), message(), focus()]).toEqual([null, 'added 1 not 2', 'competency 505']);
        await press(undoButton());
        expect([of(2), message()]).toEqual([[501, 502, 503, 504], 'addundone_one 1']);
    });

    it('leaves no message where it added none', async() => {
        await openTab();
        await pick(504);
        site.templates[1].competencies = [501, 502, 503, 504];
        await send();
        expect([dialog()?.textContent?.includes('added 0 not 1'), keys()]).toEqual([true, [501, 502, 503, 504]]);
        await press(inside().getByRole('button', {name: 'core:cancel'}));
        expect([dialog(), message()]).toEqual([null, null]);
    });

    it('is undone with what was added after it in the same window', async() => {
        await openTab();
        await pick(504, 505);
        site.competencies[504].hidden = true;
        await send();
        site.competencies[504].hidden = false;
        await press(inside().getByRole('button', {name: /^add_chosen/}));
        await pick(506);
        await send();
        expect([dialog(), message()]).toEqual([null, 'added 2']);
        await press(undoButton());
        expect([of(2), asked('remove')]).toEqual([[501, 502, 503], [{templateid: 2, competencyids: [505, 506]}]]);
    });
});

describe('all of it is refused', () => {
    it.each(['nopermissions', 'locktimeout'])('stays with what was picked, and says why: %s', async(code) => {
        await openTab();
        await pick(505);
        refuse('add', code);
        await send();
        expect(dialog()).toHaveTextContent(code);
        expect([keys(), message(), errors.mock.calls.length]).toEqual([[501, 502, 503], null, 0]);
        refuse('add', null);
        await send();
        expect([dialog(), message()]).toEqual([null, 'added_one 1']);
    });

    it('goes with a template that is gone, which is said once', async() => {
        await openTab();
        await pick(505);
        site.templates = site.templates.filter(({id}) => id !== 2);
        await send();
        expect([dialog(), message(), title(), errors.mock.calls.length]).toEqual([null, 'gone', 'Surgery', 0]);
    });
});

it('says nothing of an adding to a template that is gone, for who left before the answer, but that it is', async() => {
    await openTab();
    await pick(505);
    hold('add');
    site.templates = site.templates.filter(({id}) => id !== 2);
    await send();
    await leave();
    await answer(() => give('add'));
    expect([message(), title(), errors.mock.calls.length]).toEqual(['gone', 'Surgery', 0]);
});

describe('nobody answers', () => {
    it('learns from the template what is there, and offers no Undo: a colleague may have added it', async() => {
        await openTab();
        await pick(505, 504);
        hold('add');
        await send();
        await answer(() => lose('add'));
        expect([dialog(), message(), keys()]).toEqual([null, 'added 2', [501, 502, 503, 505, 504]]);
        expect(undoButton()).toBeNull();
    });

    it('offers no Undo either of what it added before such a silence', async() => {
        await openTab();
        await pick(504, 505);
        site.competencies[504].hidden = true;
        await send();
        await press(inside().getByRole('button', {name: /^add_chosen/}));
        await pick(506);
        hold('add');
        await send();
        await answer(() => lose('add'));
        expect([dialog(), message(), undoButton()]).toEqual([null, 'added 2', null]);
    });

    it('says that nobody knows while that reading is lost too, and once it came what there is, with no Undo', async() => {
        await openTab();
        await pick(505, 504);
        hold('add', 'get');
        await send();
        await answer(() => lose('add'));
        await answer(() => lose('get'));
        expect(dialog()).toHaveTextContent('add_unknown');
        expect(inside().getByRole('button', {name: 'move_readagain'})).toBeInTheDocument();
        await leave();
        expect([dialog(), message(), undoButton()]).toEqual([null, 'add_unknown', null]);
        await answer(() => {
            hold();
            give('get');
        });
        expect([message(), undoButton(), keys()]).toEqual(['added 2', null, [501, 502, 503, 505, 504]]);
    });

    it('offers no Undo of what it added before either', async() => {
        await openTab();
        await pick(504, 505);
        site.competencies[504].hidden = true;
        await send();
        await press(inside().getByRole('button', {name: /^add_chosen/}));
        await pick(506);
        hold('add', 'get');
        await send();
        await answer(() => lose('add'));
        await answer(() => lose('get'));
        await leave();
        expect([message(), undoButton()]).toEqual(['add_unknown', null]);
        await answer(() => give('get'));
        expect([message(), undoButton()]).toEqual(['added 2', null]);
    });

    it('leaves it said where nothing can be read', async() => {
        await openTab();
        await pick(505);
        hold('add', 'get');
        await send();
        await answer(() => lose('add'));
        await answer(() => lose('get'));
        await leave();
        await answer(() => lose('get'));
        expect([message(), undoButton()]).toEqual(['add_unknown', null]);
    });
});

describe('somebody leaves before the answer', () => {
    it('is told in the message, with its Undo, and takes the focus from nobody', async() => {
        await openTab();
        await pick(505);
        hold('add');
        await send();
        await leave();
        const had = focus();
        expect([dialog(), message()]).toEqual([null, null]);
        await answer(() => give('add'));
        expect([message(), keys(), focus()]).toEqual(['added_one 1', [501, 502, 503, 505], had]);
        await press(undoButton());
        expect(of(2)).toEqual([501, 502, 503]);
    });

    it('is not told over what was done since, but for what was not added', async() => {
        for (const hidden of [false, true]) {
            resetTab();
            hold();
            const {unmount} = await openTab();
            await pick(504, 505);
            site.competencies[504].hidden = hidden;
            hold('add', 'place');
            await send();
            await leave();
            act(() => inWork(501).focus());
            await hit('ArrowDown', {altKey: true});
            await answer(() => give('add'));
            expect([message(), undoButton()]).toEqual([hidden ? 'added 1 not 1' : null, null]);
            expect(keys()).toEqual(hidden ? [502, 501, 503, 505] : [502, 501, 503, 504, 505]);
            unmount();
        }
    });

    it('is told that nobody knows when that is lost with the reading', async() => {
        await openTab();
        await pick(505);
        hold('add', 'get');
        await send();
        await leave();
        await answer(() => lose('add'));
        await answer(() => lose('get'));
        expect(message()).toBe('add_unknown');
    });

    it('is told a refusal in the server\'s words, and no more', async() => {
        await openTab();
        errors.mockClear();
        await pick(505);
        refuse('add', 'nopermissions');
        hold('add');
        await send();
        await leave();
        await answer(() => give('add'));
        expect([message(), errors.mock.calls.map(([error]) => error.errorcode)]).toEqual([null, ['nopermissions']]);
    });
});

describe('the undo of an adding', () => {
    const added = async(...ids: number[]): Promise<void> => {
        await openTab();
        await pick(...ids);
        await send();
    };

    it('that was refused puts them back, and says why', async() => {
        await added(504, 505);
        errors.mockClear();
        refuse('remove', 'locktimeout');
        hold('remove');
        await press(undoButton());
        expect([keys(), count(2)]).toEqual([[501, 502, 503], '3']);
        await answer(() => give('remove'));
        expect([keys(), count(2), errors.mock.calls.length]).toEqual([[501, 502, 503, 504, 505], '5', 1]);
    });

    it('that nobody answered is said as unknown, and then as it is', async() => {
        await added(504, 505);
        hold('remove', 'get');
        await press(undoButton());
        await answer(() => lose('remove'));
        expect(message()).toBe('addundone_unknown 2');
        // One of them was put back by a colleague.
        site.templates[1].competencies = [501, 502, 503, 504];
        await answer(() => {
            hold();
            while (heldOf('get') > 0) {
                give('get');
            }
        });
        expect([keys().slice(0, 3), message()]).toEqual([[501, 502, 503], 'addundone 2']);
    });

    it('that left some says how many', async() => {
        await added(504, 505);
        hold('remove', 'get');
        await press(undoButton());
        site.templates[1].competencies = [501, 502, 503, 504];
        await answer(() => lose('remove'));
        await answer(() => give('get'));
        expect([keys(), message()]).toEqual([[501, 502, 503, 504], 'addundone_stillin_one 1']);
    });
});

describe('while the window is open', () => {
    it('no key of the page is heard, and nothing draws the tab again until what it sent has ended', async() => {
        await openTab();
        act(() => inWork(501).focus());
        await hit('ArrowDown', {altKey: true});
        await pick(505);
        await answer(() => fireEvent.keyDown(document.body, {key: 'z', ctrlKey: true}));
        await answer(() => fireEvent.keyDown(document.body, {key: '?'}));
        expect([asked('place').length, screen.getAllByRole('dialog').length]).toEqual([1, 1]);
        const task = jest.fn();
        await answer(() => document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}})));
        hold('add');
        await send();
        await leave();
        expect([dialog(), task.mock.calls.length]).toEqual([null, 0]);
        await answer(() => {
            hold();
            give('add');
        });
        expect([task.mock.calls.length, of(2).includes(505)]).toEqual([1, true]);
    });

    it('takes what somebody else did to the template, and is not another window', async() => {
        await openTab();
        await pick(504);
        site.templates[1].competencies = [501, 502, 503, 505];
        site.competencies[504].hidden = true;
        await send();
        // The reading after it has the colleague's.
        expect(inside().queryAllByRole('listitem')).toHaveLength(1);
        await press(inside().getByRole('button', {name: /^add_chosen/}));
        expect(inside().getByRole('treeitem', {name: /C505/})).toHaveAttribute('aria-disabled', 'true');
        expect(came.filter(({service}) => service === 'structures')).toHaveLength(1);
    });

    it('asks for nothing once it closed over nothing', async() => {
        await openTab();
        await pick();
        const before = requests.length;
        await hit('Escape');
        expect([dialog(), message(), requests.length]).toEqual([null, null, before]);
    });
});

describe('with no structure to take from', () => {
    const strip = (more: string = ''): HTMLElement => {
        const list = document.createElement('div');
        list.className = 'dynamictabs';
        list.innerHTML = `<a class="nav-link ${more}" role="tab" href="#structure" aria-controls="structure">Structures</a>`;
        document.body.append(list);
        return list;
    };

    it.each([['', true], ['disabled', false]])('has the way to the Competencies tab for who may open it (%s)', async(more, may) => {
        const list = strip(more);
        const pressed = jest.fn();
        list.addEventListener('click', pressed);
        Object.values(site.competencies).forEach((one) => {
            one.hidden = true;
        });
        await openTab();
        await pick();
        expect(dialog()).toHaveTextContent('add_nostructure');
        const way = inside().queryByRole('button', {name: 'add_tostructures'});
        expect(way !== null).toBe(may);
        if (way) {
            await press(way);
            expect([dialog(), pressed.mock.calls.length, focus()]).toEqual([null, 1, 'Structures']);
        }
        list.remove();
    });
});
