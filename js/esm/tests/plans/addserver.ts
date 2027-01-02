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
 * A server for the window that adds competencies to a template: its services answer as the PHP ones do
 * (classes/external/list_template_structures.php, search_competencies.php with a template, browse_competencies.php and
 * add_template_competencies.php, over classes/local/template_structures.php and template_order.php), from a small site of its own.
 *
 * It answers at once. hold() keeps the answers of a service back, each made as its request came; a request that is lost rejects as
 * core/ajax does for a proxy that gave up, an Error with no code, and what it wrote is written all the same.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {MOST} from '../../src/plans/addlists';
import type {AddAnswer, AddStatus, BrowsedItem, FoundItem, Page, Structure} from '../../src/plans/addlists';
import type {AddRequests} from '../../src/plans/useadd';
import type {ListRequests} from '../../src/plans/useaddlists';
import {refusal} from './server';

/** A structure; one that is hidden, or of a category beside the template's, is not offered. */
export type FakeStructure = {id: number, name: string, place?: string, visible?: boolean, near?: boolean};

/** A competency; `parent` is 0 for the first level. */
export type FakeCompetency = {
    id: number, name: string, idnumber: string, structure: number, parent: number, colour: string, courses: number,
};

/** The services, by a short word. */
export type AddService = 'structures' | 'browse' | 'search' | 'add' | 'current';

/** The site. `told` is whether the viewer is told of any course. */
export const adding = {
    structures: [] as FakeStructure[], competencies: [] as FakeCompetency[], template: [] as number[], manages: true, told: true,
};

/** The requests so far, each with what it asked. */
export const came: {service: AddService, args: Record<string, unknown>}[] = [];

let held: {service: AddService, give: () => void, lose: () => void}[] = [];
let holding: AddService[] = [];
let refused: Partial<Record<AddService, string>> = {};
let losing: AddService[] = [];

/** A text as both databases compare it: no case, no accents (helper::sql_like_ai()). */
const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const offered = (): FakeStructure[] => adding.structures.filter(({visible = true, near = true}) => visible && near)
    .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id);
const byId = (id: number): FakeCompetency | undefined => adding.competencies.find((one) => one.id === id);

/** The names of those above one (helper::competency_breadcrumbs()). */
const pathOf = ({parent}: FakeCompetency): string => {
    const above = byId(parent);
    return above ? [pathOf(above), above.name].filter((name) => name !== '').join(' / ') : '';
};
const marked = (one: FakeCompetency): Omit<BrowsedItem, 'haschildren'> => ({
    id: one.id, shortname: one.name, idnumber: one.idnumber, path: pathOf(one), bgcolor: one.colour,
    coursecount: adding.told ? one.courses : null,
});
const matches = (query: string) => ({name, idnumber}: FakeCompetency): boolean =>
    plain(name).includes(plain(query)) || plain(idnumber).includes(plain(query));

/** A page as the services cut it: 25 where none or less than 1 is asked for, 100 at the most. */
const paged = <T>(all: T[], from: number, count: number): Page<T> =>
    ({items: all.slice(Math.max(0, from), Math.max(0, from) + (count > 0 ? Math.min(count, 100) : 25)), total: all.length});
const isLong = (query: string): boolean => [...query.trim()].length >= 2;
const managed = (): void => {
    if (!adding.manages) {
        throw refusal('nopermissions');
    }
};

const browse = (request: Parameters<ListRequests['browse']>[0]): Page<BrowsedItem> => {
    const {frameworkid, parentid, query, limitfrom, limitnum} = request;
    const isone = isLong(query) ? matches(query.trim()) : (one: FakeCompetency): boolean => one.parent === Math.max(0, parentid);
    const all = adding.competencies.filter((one) => one.structure === frameworkid && isone(one));
    const {items, total} = paged(all, limitfrom, limitnum);
    return {total, items: items.map((one) => ({
        ...marked(one), haschildren: adding.competencies.some(({parent}) => parent === one.id),
    }))};
};

const search = ({query, limitfrom, limitnum}: Parameters<ListRequests['search']>[0]): Page<FoundItem> => {
    managed();
    const places = offered();
    const at = ({structure}: FakeCompetency): number => places.findIndex(({id}) => id === structure);
    const all = isLong(query) ? adding.competencies.filter((one) => at(one) >= 0 && matches(query.trim())(one))
        .sort((a, b) => at(a) - at(b) || a.name.localeCompare(b.name) || a.id - b.id) : [];
    const {items, total} = paged(all, limitfrom, limitnum);
    return {total, items: items.map((one) => ({...marked(one), frameworktag: `TAG-${one.structure}`, frameworkid: one.structure}))};
};

const add = (ids: number[]): AddAnswer => {
    managed();
    if (ids.length === 0 || ids.length > MOST) {
        throw refusal('invalidparameter');
    }
    const results = [...new Set(ids)].map((id) => {
        const one = byId(id);
        const structure = adding.structures.find((each) => each.id === one?.structure);
        const open: AddStatus = structure?.visible ?? true ? 'added' : 'hidden';
        const standing: AddStatus = one && structure ? open : 'gone';
        return {id, status: adding.template.includes(id) ? 'already' as const : standing};
    });
    adding.template = [...adding.template, ...results.filter(({status}) => status === 'added').map(({id}) => id)];
    return {results, order: [...adding.template]};
};

/** Answer one request: made now, given now or when the test says so. */
const serve = <T>(service: AddService, args: Record<string, unknown>, make: () => T): Promise<T> => {
    came.push({service, args});
    const code = refused[service];
    if (code) {
        return Promise.reject(refusal(code));
    }
    let answer: () => Promise<T>;
    try {
        const made = JSON.parse(JSON.stringify(make())) as T;
        answer = () => Promise.resolve(made);
    } catch (error) {
        answer = () => Promise.reject(error);
    }
    const lost = (): Error => new Error('HTTP 504: Gateway Timeout');
    if (losing.includes(service)) {
        return Promise.reject(lost());
    }
    return holding.includes(service) ? new Promise((resolve, reject) => {
        held.push({service, give: () => {
            answer().then(resolve, reject);
        }, lose: () => reject(lost())});
    }) : answer();
};

/** What the page gives the window. */
export const addRequests: ListRequests & AddRequests = {
    structures: (templateid) => serve('structures', {templateid}, () => {
        managed();
        return {items: offered().map(({id, name, place = ''}): Structure => ({
            id, name, place, count: adding.competencies.filter(({structure}) => structure === id).length,
        }))};
    }),
    browse: (request) => serve('browse', request, () => browse(request)),
    search: (request) => serve('search', request, () => search(request)),
    add: (templateid, competencyids) => serve('add', {templateid, competencyids}, () => add(competencyids)),
    current: (templateid) => serve('current', {templateid}, () => [...adding.template]),
};

/** Keep the answers of some services back from now on, and let those of the others come. */
export const hold = (...services: AddService[]): void => {
    holding = services;
};

/** Refuse a service from now on with a code, null for no more; lose every request of some. */
export const refuse = (service: AddService, code: string | null): void => {
    refused = {...refused, [service]: code ?? undefined};
};
export const loseAll = (...services: AddService[]): void => {
    losing = services;
};

/** Take an answer kept back, the nth of its service, and let it come or be lost. */
const take = (service: AddService, index: number): typeof held[number] => {
    const one = held.filter((each) => each.service === service)[index];
    if (!one) {
        throw new Error(`No answer number ${index} of ${service} is kept back`);
    }
    held = held.filter((each) => each !== one);
    return one;
};
export const give = (service: AddService, index: number = 0): void => take(service, index).give();
export const lose = (service: AddService, index: number = 0): void => take(service, index).lose();

/** What a service was asked so far. */
export const askedOf = (service: AddService): Record<string, unknown>[] =>
    came.filter((one) => one.service === service).map(({args}) => args);

/** A competency, with the usual facts where none are given. */
export const competency = (id: number, facts: Partial<FakeCompetency> = {}): FakeCompetency =>
    ({id, name: `C${id}`, idnumber: '', structure: 1, parent: 0, colour: '', courses: 0, ...facts});

/**
 * The site before each test. Two structures are offered: Teaching (1), of two domains with two and one under them, and Values (2),
 * of one competency. Another is hidden and another is of a category beside. The template has one of Teaching.
 */
export const resetAdding = (): void => {
    Object.assign(adding, {
        manages: true, told: true, template: [12],
        structures: [{id: 1, name: 'Teaching'}, {id: 2, name: 'Values', place: 'Health'}, {id: 3, name: 'Hidden', visible: false},
            {id: 4, name: 'Beside', near: false}],
        competencies: [
            competency(10, {name: 'Digital resources', idnumber: 'D-2', colour: '#00707a'}),
            competency(11, {name: 'Seleção de recursos', idnumber: 'D-2.1', parent: 10, courses: 7}),
            competency(12, {name: 'Creating', idnumber: 'D-2.2', parent: 10, courses: 1}),
            competency(20, {name: 'Assessment', idnumber: 'D-4'}),
            competency(21, {name: 'Strategies', parent: 20}),
            competency(30, {name: 'Ethics in selecting', idnumber: 'V-1', structure: 2, courses: 1}),
            competency(40, {name: 'Selecting in secret', structure: 3}), competency(50, {name: 'Selecting beside', structure: 4}),
        ],
    });
    [came, held].forEach((list) => list.splice(0));
    [holding, losing, refused] = [[], [], {}];
};
