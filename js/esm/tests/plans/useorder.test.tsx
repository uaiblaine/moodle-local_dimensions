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
 * Tests of what changes a template's competencies: the moves, the burst of a held key, a removal and what undoes each, over a
 * server that decides as the plugin's own does. Each row of what may become of a write is one test.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act} from '@testing-library/react';
import {LONG} from '../../src/plans/useorder';
import {amd, asked, give, hold, lose, refuse, resetServer, site, template} from './server';
import {blur, does, field, focusOn, names, open, questions, row, said, settle, tab} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const KEY = 'undo_key Ctrl+Z';
const order = (): number[] => names('competencies').map((name) => Number(name.slice(1)));
const stored = (): number[] => site.templates[0].competencies;
const told = (): string | null => tab.notice.toast?.text ?? null;
const standing = (): string[] => tab.notice.toast?.standing.map(({text}) => text) ?? [];
const offers = (): boolean => Boolean(tab.notice.toast?.notice?.undo);
const undo = (): Promise<void> => does(() => tab.notice.undo());
const step = (id: number, by: -1 | 1): Promise<void> => does(() => tab.order.step(id, by));
const errors = (): string[] => amd.notifyError.mock.calls.map(([error]: unknown[]) => (error as {errorcode: string}).errorcode);

beforeEach(async() => {
    resetServer();
    amd.notifyError.mockClear();
    site.templates = [template(1, {competencies: [501, 502, 503, 504], plans: {active: 7, complete: 2, other: 0}}),
        template(2, {competencies: [501, 505]})];
    await open();
});

describe('a move', () => {
    it('is drawn as it is asked for, written by its two neighbours, and told once it is stored', async() => {
        hold('place');
        await step(501, 1);
        expect([order(), stored(), told()]).toEqual([[502, 501, 503, 504], [502, 501, 503, 504], null]);
        expect(asked('place')).toEqual([{templateid: 1, competencyid: 501, afterid: 502, beforeid: 503, expected: ''}]);
        const reads = asked('get').length;
        await does(() => give('place'));
        expect([order(), told(), offers()]).toEqual([[502, 501, 503, 504], 'moved C501 2 of 4', true]);
        expect(said).toEqual([`moved C501 2 of 4 ${KEY}`]);
        // The answer has the order, so nothing is read for it.
        expect(asked('get')).toHaveLength(reads);
    });

    it.each([
        ['the start', 503, {after: 0, before: 501}, [503, 501, 502, 504]],
        ['the end', 501, {after: 504, before: null}, [502, 503, 504, 501]],
        ['the middle', 504, {after: 501, before: 502}, [501, 504, 502, 503]],
    ])('goes to %s', async(_, id, spot, after) => {
        await does(() => tab.order.place(id, spot));
        expect([order(), stored()]).toEqual([after, after]);
    });

    it('with nowhere to go does nothing and says nothing', async() => {
        await step(502, 1);
        said.length = 0;
        await step(501, -1);
        await step(504, 1);
        expect([asked('place').length, said, offers()]).toEqual([1, [], true]);
    });

    it('is drawn as it is stored, and told where it really is, beside what a colleague did meanwhile', async() => {
        site.templates[0].competencies = [504, 501, 502, 503];
        await step(501, 1);
        expect([order(), told()]).toEqual([[504, 502, 501, 503], 'moved C501 3 of 4']);
    });

    it('reads the template for one that a colleague added', async() => {
        site.templates[0].competencies = [501, 502, 503, 504, 506];
        const reads = asked('get').length;
        await step(501, 1);
        expect([order(), asked('get').length]).toEqual([[502, 501, 503, 504, 506], reads + 1]);
    });

    it('is not drawn over by a reading that was on its way', async() => {
        hold('get', 'place');
        await does(() => tab.plans.refresh());
        await step(501, 1);
        hold();
        await does(() => give('place'));
        await does(() => give('get'));
        expect(order()).toEqual([502, 501, 503, 504]);
    });

    it('that is there already says nothing', async() => {
        site.templates[0].competencies = [502, 501, 503, 504];
        await step(501, 1);
        expect([asked('place').length, order(), told(), said]).toEqual([1, [502, 501, 503, 504], null, []]);
    });

    it('beside two that left is not made: the order that is stored is drawn, and that is told until it is closed', async() => {
        site.templates[0].competencies = [504, 501];
        await step(501, 1);
        expect([order(), stored(), told(), tab.notice.toast?.failed, offers()])
            .toEqual([[504, 501], [504, 501], 'move_changed C501', true, false]);
    });

    it('of one that left takes its row away, and says so', async() => {
        site.templates[0].competencies = [502, 503, 504];
        await step(501, 1);
        expect([order(), told(), offers()]).toEqual([[502, 503, 504], 'notin C501', false]);
    });

    it.each(['nopermissions', 'locktimeout'])('that is refused puts the order before it back, and is told in core\'s own way: %s',
        async(code) => {
            refuse('place', code);
            hold('place', 'get');
            await step(501, 1);
            await does(() => give('place'));
            // Before anything is read.
            expect([order(), errors(), told()]).toEqual([[501, 502, 503, 504], [code], null]);
            hold();
            await does(() => give('get'));
            expect(order()).toEqual([501, 502, 503, 504]);
        });

    it('of a template that is not there any more is told once', async() => {
        site.templates.shift();
        await step(501, 1);
        expect([errors(), told(), tab.plans.state.detail.id]).toEqual([[], 'gone {$a}', 2]);
    });

    it('that nobody answers is not known, until it is read where it is, and then nothing is offered to undo', async() => {
        hold('place', 'get');
        await step(501, 1);
        await does(() => lose('place'));
        expect([told(), tab.notice.toast?.failed]).toEqual(['move_unknown C501', true]);
        hold();
        await does(() => give('get'));
        expect([told(), standing(), offers(), errors()]).toEqual(['moved C501 2 of 4', [], false, []]);
        // Control: one that is stored is offered.
        await step(501, 1);
        expect(offers()).toBe(true);
    });

    it('that nobody knows of goes on being said where the template cannot be read either', async() => {
        hold('place', 'get');
        await step(501, 1);
        await does(() => lose('place'));
        await does(() => lose('get'));
        expect([told(), tab.notice.toast?.failed]).toEqual(['move_unknown C501', true]);
    });

    it('asked in a template that was left is written there and told by its name, and nobody is taken back', async() => {
        hold('place');
        await step(501, 1);
        await does(() => tab.plans.select(2));
        focusOn(field());
        await does(() => give('place'));
        expect([stored(), site.templates[1].competencies, order()]).toEqual([[502, 501, 503, 504], [501, 505], [501, 505]]);
        expect([told(), tab.plans.state.detail.id, document.activeElement]).toEqual(['moved C501 2 of 4', 2, field()]);
        hold();
        await undo();
        expect([stored(), order(), tab.plans.state.detail.id]).toEqual([[501, 502, 503, 504], [501, 505], 2]);
    });
});

describe('a key that is held', () => {
    const burst = async(id: number, steps: (-1 | 1)[]): Promise<void> => {
        for (const by of steps) {
            await step(id, by);
        }
    };

    it('is two requests, each press drawn, told once, and undone to before the first', async() => {
        site.templates[0].competencies = [501, 502, 503, 504, 505, 506, 507, 508, 509];
        await does(() => tab.plans.refresh());
        hold('place');
        await burst(501, [1, 1, 1, 1, 1, 1, 1, 1]);
        expect(order()).toEqual([502, 503, 504, 505, 506, 507, 508, 509, 501]);
        expect(asked('place')).toHaveLength(1);
        await does(() => give('place'));
        expect([order().indexOf(501), said]).toEqual([8, []]);
        await does(() => give('place'));
        expect(asked('place').map(({afterid, beforeid}) => [afterid, beforeid])).toEqual([[502, 503], [509, null]]);
        expect([order().indexOf(501), said]).toEqual([8, [`moved C501 9 of 9 ${KEY}`]]);
        hold();
        await undo();
        expect([order(), stored()[0], asked('place').length]).toEqual([[501, 502, 503, 504, 505, 506, 507, 508, 509], 501, 3]);
        expect([told(), offers()]).toEqual(['moved C501 1 of 9', false]);
    });

    it('that leads back to where it was has nothing to undo', async() => {
        hold('place');
        await burst(502, [1, -1]);
        await does(() => give('place'));
        await does(() => give('place'));
        expect([order(), told(), offers()]).toEqual([[501, 502, 503, 504], 'moved C502 2 of 4', false]);
    });

    it('leaves another competency\'s move to its own turn, and only the last thing done is told', async() => {
        hold('place');
        await step(501, 1);
        await step(504, -1);
        await step(501, 1);
        await step(501, 1);
        expect([order(), asked('place').length]).toEqual([[502, 504, 503, 501], 1]);
        for (let turn = 0; turn < 3; turn++) {
            await does(() => give('place'));
        }
        // The two of the first that came after the other's are one, and behind it.
        expect(asked('place').map(({competencyid}) => competencyid)).toEqual([501, 504, 501]);
        expect([order(), stored(), said]).toEqual([[502, 504, 503, 501], [502, 504, 503, 501], [`moved C501 4 of 4 ${KEY}`]]);
    });

    it('says nothing of one of it that could not be made, where a later one was', async() => {
        hold('place');
        site.templates[0].competencies = [501, 504];
        await step(501, 1);
        site.templates[0].competencies = [501, 502, 503, 504];
        await step(501, 1);
        await does(() => give('place'));
        await does(() => give('place'));
        expect([order(), told(), standing()]).toEqual([[502, 503, 501, 504], 'moved C501 3 of 4', []]);
    });

    it('ends where one of it is refused', async() => {
        refuse('place', 'nopermissions');
        hold('place');
        await burst(501, [1, 1, 1]);
        await does(() => give('place'));
        expect([asked('place').length, order(), errors()]).toEqual([1, [501, 502, 503, 504], ['nopermissions']]);
        // Control: the next press is one of its own.
        refuse('place', null);
        hold();
        await step(501, 1);
        expect([asked('place').length, order()]).toEqual([2, [502, 501, 503, 504]]);
    });

    it('goes on when nobody answers one of it, and reads the template at its end', async() => {
        hold('place');
        await burst(501, [1, 1]);
        await does(() => lose('place'));
        expect([told(), asked('place').length, order()]).toEqual([null, 2, [502, 503, 501, 504]]);
        const reads = asked('get').length;
        await does(() => give('place'));
        expect([told(), asked('get').length]).toEqual(['moved C501 3 of 4', reads + 1]);
    });

    it('takes back what was said of one that nobody answered, once a later one is stored', async() => {
        hold('place', 'get');
        await step(501, 1);
        await does(() => lose('place'));
        expect(told()).toBe('move_unknown C501');
        await step(501, 1);
        hold();
        await does(() => give('get'));
        expect([told(), standing(), order()]).toEqual(['moved C501 3 of 4', [], [502, 503, 501, 504]]);
    });
});

describe('the undo of a move', () => {
    it('is over as the next write is asked for, and not only once that is stored', async() => {
        await step(501, 1);
        expect(offers()).toBe(true);
        hold('place');
        await step(504, -1);
        expect([told(), offers()]).toEqual(['moved C501 2 of 4', false]);
        await undo();
        expect(asked('place')).toHaveLength(2);
    });

    it('is made over the order the move left, and never over a colleague\'s', async() => {
        await step(501, 1);
        site.templates[0].competencies = [502, 501, 504, 503];
        await undo();
        expect(asked('place').at(-1)).toMatchObject({competencyid: 501, afterid: 0, beforeid: 502, expected: '502,501,503,504'});
        expect([order(), told(), offers()]).toEqual([[502, 501, 504, 503], 'move_changed C501', false]);
        expect(stored()).toEqual([502, 501, 504, 503]);
    });

    it('ends with a later write of the page', async() => {
        await step(501, 1);
        await does(() => tab.setVisible({id: 2, name: 'T2'}, false));
        await undo();
        // It is the later one that is undone.
        expect([asked('place').length, site.templates[1].visible]).toEqual([1, true]);
    });
});

describe('a removal', () => {
    const remove = (id: number): Promise<void> => does(() => tab.order.remove(id));
    const count = (): number | undefined => tab.plans.state.list.rows.find(({id}) => id === 1)?.competencycount;

    it('is there at the press, without a question, and says from how many plans it went', async() => {
        hold('remove');
        await does(() => tab.plans.describe(502));
        focusOn(row(502));
        await remove(502);
        expect([order(), questions.asked, told()]).toEqual([[501, 503, 504], [], null]);
        // The focus and the panel are on the one in its place.
        expect([document.activeElement?.textContent, tab.plans.state.competency]).toEqual(['C503', 503]);
        await does(() => give('remove'));
        expect([asked('remove'), stored(), count()]).toEqual([[{templateid: 1, competencyids: [502]}], [501, 503, 504], 3]);
        expect(said).toEqual([`removed_plans C502 7 ${KEY}`]);
    });

    it.each([[0, 'removed C502'], [1, 'removed_plans_one C502']])('tells of its %i active plans', async(active, words) => {
        site.templates[0].plans.active = active;
        await does(() => tab.plans.refresh());
        await remove(502);
        expect(told()).toBe(words);
    });

    it('is undone by one request, which puts it back where it was, with the focus', async() => {
        await remove(503);
        hold('add');
        await undo();
        expect([order(), document.activeElement?.textContent]).toEqual([[501, 502, 503, 504], 'C503']);
        await does(() => give('add'));
        expect(asked('add')).toEqual([{templateid: 1, competencyids: [503], afterid: 502, beforeid: 504}]);
        expect([order(), stored(), count(), told(), offers()])
            .toEqual([[501, 502, 503, 504], [501, 502, 503, 504], 4, 'putback C503', false]);
    });

    it('asks first where it could not be undone, and then offers nothing', async() => {
        site.competencies[502].hidden = true;
        await does(() => tab.plans.refresh());
        questions.answer = async() => false;
        await remove(502);
        expect(questions.asked).toEqual([{title: 'central_removecompetency {$a}', yes: 'core:remove {$a}', danger: true,
            body: 'central_removecompetency_confirm C502 remove_forgood {$a}'}]);
        expect([asked('remove'), order()]).toEqual([[], [501, 502, 503, 504]]);
        questions.answer = async() => true;
        await remove(502);
        expect([stored(), told(), offers()]).toEqual([[501, 503, 504], 'removed_plans C502 7', false]);
        // Control: one of an open structure is not asked about.
        await remove(503);
        expect([questions.asked.length, offers()]).toEqual([2, true]);
    });

    it('asked about takes nothing out of the template that is open by the answer', async() => {
        site.competencies[501].readable = false;
        await does(() => tab.plans.refresh());
        let answer: (yes: boolean) => void = () => undefined;
        questions.answer = () => new Promise((resolve) => {
            answer = resolve;
        });
        await remove(501);
        await does(() => tab.plans.select(2));
        await does(() => answer(true));
        expect([asked('remove'), stored(), site.templates[1].competencies]).toEqual([[], [501, 502, 503, 504], [501, 505]]);
    });

    it('of one that a colleague took out is told as that, and is not ours to undo', async() => {
        site.templates[0].competencies = [501, 503, 504];
        await remove(502);
        expect([order(), told(), offers()]).toEqual([[501, 503, 504], 'notin C502', false]);
    });

    it('of two at once is told of the last alone, which is the one that is undone', async() => {
        hold('remove');
        await remove(502);
        await remove(503);
        expect([order(), asked('remove').length]).toEqual([[501, 504], 1]);
        await does(() => give('remove'));
        expect(said).toEqual([]);
        await does(() => give('remove'));
        expect(said).toEqual([`removed_plans C503 7 ${KEY}`]);
        await undo();
        expect([order(), stored()]).toEqual([[501, 503, 504], [501, 503, 504]]);
    });

    it('that is refused brings the row back', async() => {
        refuse('remove', 'locktimeout');
        await remove(502);
        expect([order(), count(), errors(), told()]).toEqual([[501, 502, 503, 504], 4, ['locktimeout'], null]);
    });

    it.each([
        ['is out', [501, 503, 504], 'removed_plans C502 7'],
        ['is there', [501, 502, 503, 504], 'stillin C502'],
    ])('that nobody answers is not known, until it is read that it %s', async(_, after, words) => {
        hold('remove', 'get');
        await remove(502);
        await does(() => lose('remove'));
        expect([told(), tab.notice.toast?.failed]).toEqual(['remove_unknown C502', true]);
        site.templates[0].competencies = after;
        // What is read is answered as it is given.
        await does(() => lose('get'));
        hold();
        await does(() => tab.plans.retry());
        expect(order()).toEqual(after);
        // And told when the reading right after it comes.
        hold('remove');
        site.templates[0].competencies = [501, 502, 503, 504];
        await does(() => tab.plans.retry());
        await remove(502);
        site.templates[0].competencies = after;
        await does(() => lose('remove'));
        expect([order(), told(), offers()]).toEqual([after, words, false]);
    });
});

describe('the undo of a removal', () => {
    const removed = async(id: number = 503): Promise<void> => {
        await does(() => tab.order.remove(id));
        expect(offers()).toBe(true);
    };

    it('leaves one that a colleague put back where they did', async() => {
        await removed();
        site.templates[0].competencies = [503, 501, 502, 504];
        await undo();
        expect([order(), stored(), told()]).toEqual([[503, 501, 502, 504], [503, 501, 502, 504], 'isback C503']);
    });

    it('goes last once both its neighbours left, and does not say that it is in its place', async() => {
        await removed();
        site.templates[0].competencies = [501, 505];
        await undo();
        expect([order(), told()]).toEqual([[501, 505, 503], 'isback C503']);
    });

    it.each(['hidden', 'readable'] as const)('is refused once its structure is closed, and says why: %s', async(what) => {
        await removed();
        Object.assign(site.competencies[503], {[what]: what === 'hidden'});
        await undo();
        expect([order(), stored(), told(), tab.notice.toast?.failed])
            .toEqual([[501, 502, 504], [501, 502, 504], 'removed C503 remove_forgood {$a}', true]);
    });

    it('that is refused takes the row away again', async() => {
        await removed();
        refuse('add', 'nopermissions');
        await undo();
        expect([order(), errors()]).toEqual([[501, 502, 504], ['nopermissions']]);
    });

    it.each([['back', true, 'isback C503'], ['out', false, 'removed C503']])(
        'that nobody answers is not known, until it is read that it is %s', async(_, back, words) => {
            await removed();
            hold('add', 'get');
            await undo();
            if (!back) {
                site.templates[0].competencies = [501, 502, 504];
            }
            await does(() => lose('add'));
            expect([told(), tab.notice.toast?.failed]).toEqual(['putback_unknown C503', true]);
            hold();
            await does(() => give('get'));
            expect([told(), standing(), order().includes(503)]).toEqual([words, [], back]);
        });

    it('ends with a later write of the page', async() => {
        await removed();
        await step(501, 1);
        await undo();
        expect([asked('add'), stored()]).toEqual([[], [501, 502, 504]]);
    });
});

describe('the undo of an adding', () => {
    it('takes back more than one request takes in two, and is told once', async() => {
        const added = Array.from({length: 120}, (_, index) => 600 + index);
        added.forEach((id) => {
            site.competencies[id] = {name: `C${id}`, readable: true};
        });
        site.templates[0].competencies.push(...added);
        said.length = 0;
        await does(() => tab.order.takeBack(1, added));
        expect(asked('remove').map(({competencyids}) => (competencyids as number[]).length)).toEqual([100, 20]);
        expect([stored(), said]).toEqual([[501, 502, 503, 504], ['addundone 120']]);
    });
});

describe('what is long on its way', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('is said after a second, and gives way to what became of it', async() => {
        hold('place');
        await step(501, 1);
        act(() => jest.advanceTimersByTime(LONG - 1));
        expect(told()).toBeNull();
        act(() => jest.advanceTimersByTime(1));
        expect([told(), tab.notice.toast?.going]).toEqual(['links_saving {$a}', true]);
        await does(() => give('place'));
        expect(told()).toBe('moved C501 2 of 4');
    });

    it('is no longer said where nothing is told of its end, nor after one that was quick', async() => {
        refuse('place', 'nopermissions');
        hold('place');
        await step(501, 1);
        act(() => jest.advanceTimersByTime(LONG));
        await does(() => give('place'));
        expect(told()).toBeNull();
        hold();
        await step(501, 1);
        act(() => jest.advanceTimersByTime(LONG * 2));
        expect(told()).toBeNull();
    });
});

it('brings the row that moved into sight once it is there, and gives it a focus that is on nothing alone', async() => {
    const seen: string[] = [];
    Element.prototype.scrollIntoView = function(this: Element) {
        seen.push(`${this.textContent} ${order().indexOf(501)}`);
    };
    focusOn(field());
    await step(501, 1);
    expect([seen, document.activeElement]).toEqual([['C501 1'], field()]);
    blur();
    await step(501, 1);
    expect(document.activeElement).toBe(row(501));
    await settle();
});
