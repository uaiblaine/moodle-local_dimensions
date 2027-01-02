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
 * Tests of the plans tab's store: the numbers of a list whose rows stay, and what a late answer may change.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    begin, begun, drawnDetail, emptyOf, firstOf, groupsOf, grow, left, nearest, nextFrom, openIn, reduce, rowsOf,
} from '../../src/plans/store';
import type {ListPage, State, TemplateDetail} from '../../src/plans/types';
import {detailOf, resetServer, site, template} from './server';
import {WHOLE, placed} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const row = (id: number, facts: object = {}): ListPage['items'][number] => ({
    id, shortname: `T${id}`, idnumber: '', contextid: 1, visible: true, canmanage: true, competencycount: 0, activeplans: 0,
    duedate: 0, duedatetext: '', past: false, bgcolor: '', ...facts,
});
const group = (contextid: number, count: number): ListPage['groups'][number] =>
    ({contextid, kind: 'coursecat', categoryid: contextid, name: `N${contextid}`, path: '', count});
const page = (items: ListPage['items'], facts: Partial<ListPage> = {}): ListPage => ({
    items, groups: [group(1, items.length)], filters: [], total: items.length, hidden: 0, hiddenmatching: 0, cancreate: true,
    ...facts,
});
const detail = (id: number): TemplateDetail => detailOf(id) as TemplateDetail & {found: true};
const starts = (items: ListPage['items'], facts: Partial<ListPage> = {}, open: TemplateDetail | null = null): State =>
    begun({asked: WHOLE, page: page(items, facts), detail: open});
const landed = (state: State, id: number, visible: boolean | null): State =>
    reduce(reduce(state, {type: 'flies', id, visible: visible ?? false, serial: 1}), {type: 'landed', id, serial: 1, visible});

beforeEach(() => {
    resetServer();
    site.templates = [template(1, {competencies: [501, 502, 503]}), template(2)];
});

describe('the next page', () => {
    it('starts after the rows that the server would list, not after those drawn', () => {
        const state = landed(starts([row(1), row(2), row(3)], {total: 5}), 2, false);
        expect(state.list.rows).toHaveLength(3);
        expect(nextFrom(state.list)).toBe(2);
        expect(left(state.list)).toBe(2);
        expect(state.list.groups[0].count).toBe(2);
        expect(state.list.hidden).toBe(1);
    });

    it('counts a hidden one that is the open one, or that is managed where the hidden ones are listed', () => {
        const open = begin(WHOLE, 2, page([row(1), row(2, {visible: false}), row(3, {visible: false})]));
        expect(nextFrom(open)).toBe(2);
        const all = begin({...WHOLE, withhidden: true}, 0,
            page([row(2, {visible: false}), row(3, {visible: false, canmanage: false})]));
        expect(nextFrom(all)).toBe(1);
    });

    it('is no next page of a list that somebody changed meanwhile', () => {
        const {list} = starts([row(1)], {total: 3});
        expect(grow(list, page([row(2)], {total: 2}))).toBeNull();
        expect(grow(list, page([row(1)], {total: 3}))).toBeNull();
        expect(grow(list, page([], {total: 3}))).toBeNull();
        const longer = grow(list, page([row(2, {contextid: 7})], {total: 3, groups: [group(7, 1)]}));
        expect(longer?.rows.map(({id}) => id)).toEqual([1, 2]);
        expect(longer?.groups.map(({contextid}) => contextid)).toEqual([1, 7]);
    });
});

describe('a visibility being written', () => {
    it('lies over the row and the open template, and is taken back by a refusal', () => {
        const state = reduce(starts([row(1)], {}, detail(1)), {type: 'flies', id: 1, visible: false, serial: 4});
        expect(rowsOf(state)[0]).toMatchObject({visible: false, busy: true});
        expect(drawnDetail(state)).toMatchObject({busy: true, detail: {template: {visible: false}}});
        const back = reduce(state, {type: 'landed', id: 1, serial: 4, visible: null});
        expect(rowsOf(back)[0]).toMatchObject({visible: true, busy: false});
        expect(drawnDetail(back)).toMatchObject({busy: false, detail: {template: {visible: true}}});
    });

    it('stays as the last one pressed until that one ends', () => {
        const first = reduce(starts([row(1)]), {type: 'flies', id: 1, visible: false, serial: 1});
        const second = reduce(first, {type: 'flies', id: 1, visible: true, serial: 2});
        const ended = reduce(second, {type: 'landed', id: 1, serial: 1, visible: false});
        expect(rowsOf(ended)[0]).toMatchObject({visible: true, busy: true});
    });
});

describe('the open template', () => {
    it('takes no answer but the one that is waited for, and no failure of another', () => {
        const waits = reduce(starts([row(1), row(2)]), {type: 'opening', id: 2, serial: 8});
        expect(reduce(waits, {type: 'opened', serial: 7, detail: detail(1)})).toBe(waits);
        expect(reduce(waits, {type: 'missed', serial: 7})).toBe(waits);
        expect(reduce(waits, {type: 'opened', serial: 8, detail: detail(2)}).detail.detail?.template.id).toBe(2);
    });

    it('stays drawn until the next one comes, and is known for another', () => {
        const waits = reduce(starts([row(1), row(2)], {}, detail(1)), {type: 'opening', id: 2, serial: 8});
        expect(drawnDetail(waits)).toMatchObject({waiting: true, detail: {template: {id: 1}}});
    });

    it('keeps the competency described, or the nearest when it is gone', () => {
        const described = reduce(starts([row(1)], {}, detail(1)), {type: 'described', competency: 502});
        const again = reduce(described, {type: 'opening', id: 1, serial: 2});
        expect(reduce(again, {type: 'opened', serial: 2, detail: detail(1)}).competency).toBe(502);
        site.templates[0].competencies = [501, 503];
        expect(reduce(again, {type: 'opened', serial: 2, detail: detail(1)}).competency).toBe(503);
        expect(reduce(described, {type: 'opening', id: 2, serial: 3}).competency).toBeNull();
    });
});

describe('a change of the competencies that is being written', () => {
    const out = {serial: 1, id: 502, does: 'remove' as const};
    const ids = (state: State): number[] | undefined => drawnDetail(state)?.detail.competencies.map(({id}) => id);
    const open = (): State => reduce(starts([row(1), row(2)], {}, detail(1)), {type: 'described', competency: 502});

    it('lies over what was read and over its row\'s number, and the panel goes on to the nearest', () => {
        const all = ids(open()) ?? [];
        const laid = reduce(open(), {type: 'lays', id: 1, laid: out});
        expect([ids(laid), laid.competency]).toEqual([all.filter((id) => id !== 502), 503]);
        expect(rowsOf(laid)[0].competencycount).toBe(rowsOf(open())[0].competencycount - 1);
        expect(rowsOf(laid)[1]).toEqual(rowsOf(open())[1]);
        // A reading from before it changes nothing of that.
        const again = reduce(reduce(laid, {type: 'opening', id: 1, serial: 2}), {type: 'opened', serial: 2, detail: detail(1)});
        expect(ids(again)).toEqual(all.filter((id) => id !== 502));
        // Refused, it is gone.
        const ended = reduce(again, {type: 'ordered', id: 1, serial: 1, order: null});
        expect([ids(ended), ended.ordering]).toEqual([all, {}]);
    });

    it('ends with the order that was stored, which its row counts, and leaves those behind it', () => {
        const later = {serial: 2, id: 501, does: 'place' as const, after: 503, before: null};
        const both = [out, later].reduce((state, laid) => reduce(state, {type: 'lays', id: 1, laid}), open());
        const ended = reduce(both, {type: 'ordered', id: 1, serial: 1, order: [503, 501]});
        expect([ids(ended), ended.ordering[1], rowsOf(ended)[0].competencycount]).toEqual([[503, 501], [later], 2]);
        // The same change again is in its own place.
        expect(reduce(both, {type: 'lays', id: 1, laid: {...later, after: 0}}).ordering[1]).toEqual([out, {...later, after: 0}]);
    });
});

it('finds the nearest: what came after, else what came before, else the first', () => {
    expect(nearest([1, 2, 3], [1, 3], 2)).toBe(3);
    expect(nearest([1, 2, 3], [1, 2], 3)).toBe(2);
    expect(nearest([1, 2, 3], [9], 2)).toBe(9);
    expect(nearest([1], [], 1)).toBeNull();
});

it('opens the first visible one by itself, and a hidden one where there is no other', () => {
    expect(firstOf(begin(WHOLE, 0, page([row(1, {visible: false}), row(2)])))).toBe(2);
    expect(firstOf(begin(WHOLE, 0, page([row(1, {visible: false})])))).toBe(1);
    expect(firstOf(begin(WHOLE, 0, page([])))).toBe(0);
});

it('asks whether the open one is in a place only where it may be on a page not read yet', () => {
    const state = starts([row(5)], {total: 1}, detail(1));
    expect(openIn(state)).toBe('not');
    expect(openIn({...state, list: {...state.list, total: 9}})).toBe('ask');
    const health = {...state.list, total: 9, asked: {...WHOLE, scope: placed(20)}};
    expect(openIn({...state, list: health})).toBe('not');
    expect(openIn({...state, list: {...state.list, rows: [row(1)]}})).toBe('there');
});

it('groups the rows by their contexts, and by none in the order of the dates', () => {
    const items = [row(1), row(2, {contextid: 7})];
    const state = starts(items, {groups: [group(1, 1), group(7, 1), group(8, 3)]});
    expect(groupsOf(state).map(({group: of, rows}) => [of?.contextid, rows.length])).toEqual([[1, 1], [7, 1]]);
    const due = {...state, list: {...state.list, asked: {...WHOLE, sort: 'due' as const}}};
    expect(groupsOf(due).map(({group: of, rows}) => [of, rows.length])).toEqual([[null, 2]]);
});

it('says why a list is empty, and nothing while that is not known', () => {
    const {list} = starts([]);
    expect(emptyOf(list)).toBe('site');
    expect(emptyOf({...list, status: 'failed'})).toBeNull();
    expect(emptyOf({...list, hidden: 2})).toBe('hidden');
    expect(emptyOf({...list, hidden: 2, asked: {...WHOLE, has: [{id: 1, name: ''}]}})).toBe('has');
    expect(emptyOf({...list, asked: {...WHOLE, scope: placed(20)}})).toBe('place');
});
