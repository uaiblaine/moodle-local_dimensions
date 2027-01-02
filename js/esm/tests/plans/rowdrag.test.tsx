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
 * Tests of a competency dragged by its row, in the whole tab: what a drop asks for and draws, before and after the server
 * answered; what is no drag; and who can take hold of nothing. Each refusal has the same press without the obstacle beside it.
 *
 * Jsdom has no layout: the competencies are given boxes here, 52 pixels a row from the top of the window.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, screen} from '@testing-library/react';
import {flatTarget} from '../../src/hubv2/droptarget';
import {QUICK} from '../../src/hubv2/usetreedrag';
import {slotOf} from '../../src/plans/order';
import {amd as served, asked, give, hold, lose, refuse, site} from './server';
import {focus, hit, inList, inWork, openTab, press as pressOn, resetTab} from './tab';
import {settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => ({load: (name: string) => jest.requireActual('./tab').amd.load(name),
    notifyError: (error: unknown) => jest.requireActual('./tab').amd.notifyError(error)}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));

const HEIGHT = 52;
const BEFORE = [501, 502, 503, 504];

/** The clock of the events: a test lets time pass by it, and waits for nothing. */
let clock = 0;

const rows = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('[data-region="template"] [role="treeitem"]')];
const order = (): number[] => rows().map((row) => Number(row.dataset.key));
const layer = (): string | null => document.querySelector('[data-region="drag-layer"]')?.textContent ?? null;
const said = (): string => document.querySelector('.local-dimensions-plans > [aria-live="polite"]')?.textContent
    ?? 'nowhere';
const described = (): string | null => document.querySelector('[data-region="panel"] h3')?.textContent ?? null;
const grips = (): number => document.querySelectorAll('.local-dimensions-plans-cgrip').length;

const send = async(type: string, target: Element, y: number, more: {buttons?: number, clientX?: number} = {}): Promise<void> => {
    const event = new MouseEvent(type, {bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: 150, clientY: y, ...more});
    Object.defineProperties(event, {pointerType: {value: 'mouse'}, pointerId: {value: 1}, timeStamp: {value: clock}});
    await act(async() => {
        target.dispatchEvent(event);
    });
};

/** Where a row is, by how far down it. */
const y = (row: number, ratio: number = 0.5): number => HEIGHT * (row + ratio);

/** Take hold of a row, long enough for a drag. */
const take = async(id: number, on: Element = inWork(id)): Promise<void> => {
    clock = performance.now();
    const from = y(order().indexOf(id));
    await send('pointerdown', on, from);
    act(() => inWork(id).focus());
    clock += QUICK + 1;
    await send('pointermove', document.body, from, {clientX: 160});
};
const pull = (to: number): Promise<void> => send('pointermove', document.body, to);
const letGo = async(to: number): Promise<void> => {
    await send('pointerup', document.body, to, {buttons: 0});
    // What swallows the click of a drag goes with the next turn of the page's own clock.
    await act(() => new Promise((resolve) => {
        setTimeout(resolve, 1);
    }));
    await settle();
};
const drag = async(id: number, to: number): Promise<void> => {
    await take(id);
    await pull(to);
    await letGo(to);
};

const measured = Element.prototype.getBoundingClientRect;

/** The box of an element: a competency's, the list's, or none. */
function boxOf(this: Element): DOMRect {
    /* eslint-disable no-invalid-this */
    const at = rows().indexOf(this as HTMLElement);
    const whole = this.getAttribute('role') === 'tree' && this.querySelector('.local-dimensions-plans-crow') !== null;
    /* eslint-enable no-invalid-this */
    const [top, height] = at >= 0 ? [at * HEIGHT, HEIGHT] : [0, whole ? HEIGHT * 8 : 0];
    return {left: 0, right: 600, width: 600, top, height, bottom: top + height} as DOMRect;
}

beforeEach(() => {
    resetTab();
    served.notifyError.mockClear();
    window.innerHeight = 1000;
    site.templates[1].competencies = [...BEFORE];
    Element.prototype.getBoundingClientRect = boxOf;
});

afterEach(() => {
    Element.prototype.getBoundingClientRect = measured;
});

describe('a drop', () => {
    it('over the courses of an open one is after that one, whichever half of them it is over', async() => {
        site.courses = [{id: 3, name: 'Anatomy', code: 'ANA'}, {id: 4, name: 'Care', code: 'CAR'}];
        site.links = {'502': {'3': 1, '4': 1}};
        // The list as it is drawn: what is no row and no group has no height.
        Element.prototype.getBoundingClientRect = function box(this: Element): DOMRect {
            const tall = (one: Element): number => (one.matches('.local-dimensions-plans-crow, [data-after]') ? HEIGHT : 0);
            const tree = this.closest('[role="tree"]');
            const all = [...tree?.children ?? []];
            const top = all.slice(0, Math.max(0, all.indexOf(this))).reduce((sum, one) => sum + tall(one), 0);
            const height = this === tree ? HEIGHT * 8 : tall(this);
            return {left: 0, right: 600, width: 600, top, height, bottom: top + height} as DOMRect;
        };
        await openTab();
        await pressOn(inWork(502).querySelector('[data-action="courses"]'));
        expect(document.querySelectorAll('[data-after="502"] [role="treeitem"]')).toHaveLength(2);
        clock = performance.now();
        await send('pointerdown', inWork(504), y(4));
        clock += QUICK + 1;
        await send('pointermove', document.body, y(4), {clientX: 160});
        await pull(y(2, 0.1));
        expect(layer()).toContain('at 3 of 4');
        await letGo(y(2, 0.1));
        expect(asked('place')).toEqual([{templateid: 2, competencyid: 504, afterid: 502, beforeid: 503, expected: ''}]);
    });

    it('asks for the place the line showed, wherever it is from and to', () => {
        const ids = [1, 2, 3, 4, 5, 6];
        let drops = 0;
        for (const id of ids) {
            for (const [row, ratio] of ids.flatMap((_, index) => [[index, 0], [index, 1]])) {
                const target = flatTarget(ids, id, {row, ratio, climb: 0});
                if (target.kind === 'place') {
                    const stored = ids.filter((one) => one !== id);
                    stored.splice(slotOf(stored, {after: target.place.after ?? 0, before: target.place.before}) as number, 0, id);
                    const at = stored.indexOf(id);
                    expect([stored[at - 1] ?? null, stored[at + 1] ?? null]).toEqual([target.place.after, target.place.before]);
                    drops++;
                }
            }
        }
        expect(drops).toBe(50);
    });

    it.each([
        ['down, after the one it goes under', 501, y(2, 0.9), [503, 504], [502, 503, 501, 504]],
        ['down, before the one under the line', 501, y(2, 0.1), [502, 503], [502, 501, 503, 504]],
        ['up, before the one under the line', 504, y(1, 0.1), [501, 502], [501, 504, 502, 503]],
        ['to the start', 503, y(0, 0.1), [0, 501], [503, 501, 502, 504]],
        ['to the end, by the room under the rows', 502, y(6), [504, null], [501, 503, 504, 502]],
    ] as [string, number, number, [number, number | null], number[]][])('is drawn at once and written, %s', async(...given) => {
        const [, id, to, [afterid, beforeid], after] = given;
        await openTab();
        hold('place');
        await drag(id, to);
        expect(order()).toEqual(after);
        expect(asked('place')).toEqual([{templateid: 2, competencyid: id, afterid, beforeid, expected: ''}]);
        expect(asked('get')).toEqual([]);
        expect(focus()).toBe(`competency ${id}`);
        hold();
        await act(async() => give('place'));
        await settle();
        expect(order()).toEqual(after);
        expect(site.templates[1].competencies).toEqual(after);
        expect(asked('get')).toEqual([]);
        expect(focus()).toBe(`competency ${id}`);
        expect(said()).toBe(`moved C${id} ${after.indexOf(id) + 1} of 4 undo_key`);
        // Nothing was chosen by it.
        expect(described()).toBe('about');
    });

    it('gives way to what is stored', async() => {
        await openTab();
        site.templates[1].competencies = [504, 502, 501, 503, 505];
        hold('place');
        await drag(501, y(3, 0.9));
        expect(order()).toEqual([502, 503, 504, 501]);
        hold();
        await act(async() => give('place'));
        await settle();
        expect(order()).toEqual([504, 501, 502, 503, 505]);
        expect(said()).toBe('moved C501 2 of 5 undo_key');
    });

    it('is not undone by a reading that was on its way before it', async() => {
        await openTab();
        hold('get', 'place');
        await pressOn(screen.getByRole('button', {name: 'core:refresh'}));
        expect(asked('get')).toHaveLength(1);
        await drag(501, y(3, 0.9));
        await act(async() => give('get'));
        await settle();
        expect(order()).toEqual([502, 503, 504, 501]);
    });

    it('that is refused puts the order before it back, without waiting to read it, and is told', async() => {
        await openTab();
        refuse('place', 'nopermissions');
        hold('place', 'get');
        await drag(501, y(3, 0.9));
        expect(order()).toEqual([502, 503, 504, 501]);
        await act(async() => give('place'));
        await settle();
        expect(order()).toEqual(BEFORE);
        expect(served.notifyError).toHaveBeenCalledWith(expect.objectContaining({errorcode: 'nopermissions'}));
        // It is read all the same.
        expect(asked('get')).toHaveLength(1);
        await act(async() => give('get'));
        await settle();
        expect(order()).toEqual(BEFORE);
        expect(said()).toBe('');
    });

    it('that nobody answers is told, and what is stored is read', async() => {
        await openTab();
        hold('place');
        await drag(501, y(3, 0.9));
        hold('get');
        site.templates[1].competencies = [...BEFORE];
        await act(async() => lose('place'));
        await settle();
        expect(said()).toBe('move_unknown C501');
        // Nothing of it was stored, and that is where it is.
        await act(async() => give('get'));
        await settle();
        expect(order()).toEqual(BEFORE);
        expect(said()).toBe('moved C501 1 of 4');
        expect(served.notifyError).not.toHaveBeenCalled();
    });

    it('that was written stays where it is when the reading after it is lost', async() => {
        await openTab();
        site.templates[1].competencies.push(505);
        hold('get');
        await drag(501, y(3, 0.9));
        await act(async() => lose('get'));
        await settle();
        expect(order()).toEqual([502, 503, 504, 501]);
        expect(screen.getByText('templatefailed')).toBeInTheDocument();
    });
});

describe('a row in hand', () => {
    it('stays in its place, with its copy, the words and the line of where it would fall', async() => {
        await openTab();
        expect(grips()).toBe(4);
        await take(502);
        await pull(y(3, 0.9));
        expect(inWork(502)).toHaveClass('local-dimensions-plans-crow--inhand');
        expect(layer()).toBe('C502at 4 of 4');
        const line = (): Element | null => document.querySelector('.local-dimensions-hubv2-dropline');
        expect(line()?.previousElementSibling).toBe(inWork(504));
        await pull(y(0, 0.1));
        expect(layer()).toBe('C502at 1 of 4');
        expect(line()?.nextElementSibling).toBe(inWork(501));
        // Where it is already, and off the list, there is no place.
        await pull(y(0, 0.9));
        expect([layer(), line()]).toEqual(['C502', null]);
        await pull(-5);
        expect([layer(), line()]).toEqual(['C502', null]);
        await letGo(-5);
        expect([layer(), asked('place')]).toEqual([null, []]);
    });

    it('is given up by Escape, which goes back to no template', async() => {
        await openTab();
        await take(502);
        await pull(y(3, 0.9));
        await hit('Escape');
        expect(layer()).toBeNull();
        expect(said()).toBe('movecancelled');
        expect(focus()).toBe('competency 502');
        await letGo(y(3, 0.9));
        expect([order(), asked('place')]).toEqual([BEFORE, []]);
    });

    it('is given up as another template takes the place of its own, though that has the same competency', async() => {
        site.templates[0].competencies = [504, 503, 502, 501];
        await openTab();
        await take(502);
        await pull(y(3, 0.9));
        expect(layer()).not.toBeNull();
        await act(async() => inList(1).click());
        await settle();
        expect(order()).toEqual([504, 503, 502, 501]);
        expect(layer()).toBeNull();
        await letGo(y(3, 0.9));
        expect(asked('place')).toEqual([]);
    });
});

describe('a press that is a click', () => {
    it.each([
        ['let go where it was, however late', QUICK * 5, 3],
        ['let go at once, however far it went', QUICK - 50, HEIGHT * 2],
    ])('moves nothing: %s', async(_, late, far) => {
        await openTab();
        clock = performance.now();
        await send('pointerdown', inWork(501), y(0));
        clock += late;
        await pull(y(0) + far);
        await send('pointerup', document.body, y(0) + far, {buttons: 0});
        // The browser's click is sent to what both ends of the press share.
        await act(async() => (far < HEIGHT ? inWork(501) : inWork(501).parentElement as HTMLElement).click());
        await settle();
        expect(described()).toBe('C501');
        expect([order(), asked('place')]).toEqual([BEFORE, []]);
        await act(() => new Promise((resolve) => {
            setTimeout(resolve, 1);
        }));
        // The control: the same way, by a hand that holds it.
        await drag(501, y(2, 0.9));
        expect(order()).toEqual([502, 503, 501, 504]);
    });
});

describe('nothing to take', () => {
    const tries = async(id: number = 501): Promise<[string | null, number]> => {
        await take(id);
        await pull(y(2, 0.9));
        const shown = layer();
        await letGo(y(2, 0.9));
        return [shown, asked('place').length];
    };

    it('has a reader, nor a sign that there is', async() => {
        const {unmount} = await openTab();
        expect(await tries()).toEqual(['C501at 3 of 4', 1]);
        unmount();
        resetTab();
        site.places[1].manages = false;
        site.templates[1].competencies = [...BEFORE];
        await openTab();
        expect(rows()).toHaveLength(4);
        expect(grips()).toBe(0);
        expect(await tries()).toEqual([null, 0]);
    });

    it('has a list of one', async() => {
        site.templates[1].competencies = [501];
        await openTab();
        expect(grips()).toBe(0);
        expect(await tries()).toEqual([null, 0]);
    });

    it('has a button of the row', async() => {
        await openTab();
        await pressOn(inWork(501));
        const button = inWork(501).querySelector('button') as HTMLElement;
        await take(501, button);
        await pull(y(2, 0.9));
        expect(layer()).toBeNull();
        await letGo(y(2, 0.9));
        expect(asked('place')).toEqual([]);
    });

    it('has a template that another is on its way to replace', async() => {
        await openTab();
        hold('get');
        await pressOn(inList(1));
        expect(await tries()).toEqual([null, 0]);
    });

    it('has a page that something lies over', async() => {
        await openTab();
        await take(501);
        await pull(y(2, 0.9));
        const window = document.createElement('div');
        window.className = 'modal show';
        window.setAttribute('aria-modal', 'true');
        document.body.append(window);
        await letGo(y(2, 0.9));
        expect(await tries()).toEqual([null, 0]);
        window.remove();
        expect(await tries()).toEqual(['C501at 3 of 4', 1]);
    });
});

describe('a row that waits', () => {
    it('says so while the template is being written, and goes on once that ended', async() => {
        await openTab();
        hold('place');
        await drag(501, y(3, 0.9));
        await take(503);
        await pull(y(3, 0.9));
        expect(layer()).toBe('moving');
        hold();
        await act(async() => give('place'));
        await settle();
        expect(layer()).toMatch(/^C503/);
        // The rows may have moved under it: let go of now it goes nowhere.
        clock = performance.now();
        await letGo(y(3, 0.9));
        expect(asked('place')).toHaveLength(1);
        // The control: gone on with.
        await drag(503, y(3, 0.9));
        expect(asked('place')).toHaveLength(2);
        expect(order()).toEqual([502, 504, 501, 503]);
    });

    it('waits for its own template alone', async() => {
        site.templates[0].competencies = [501, 502, 503];
        await openTab();
        hold('place');
        await drag(501, y(3, 0.9));
        await pressOn(inList(1));
        await drag(501, y(2, 0.9));
        expect(order()).toEqual([502, 503, 501]);
        expect(asked('place').map(({templateid}) => templateid)).toEqual([2, 1]);
        // Each keeps its own until the answer comes.
        await pressOn(inList(2));
        expect(order()).toEqual([502, 503, 504, 501]);
    });
});
