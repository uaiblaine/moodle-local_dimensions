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
 * A server of the Learning plans tab for the tests: its services answer as the PHP ones do (classes/external/list_templates.php,
 * search_templates.php, get_template.php, set_template_visibility.php, duplicate_template.php and the three that change a
 * template's competencies, over classes/local/template_list.php, template_detail.php and template_order.php), codes of
 * refusal included, from one small site that they write in. So do the one that tells where a competency is used
 * (competency_usage.php) and those of its links, which fakelinks.ts answers over what is linked to each here.
 *
 * It answers at once. hold() keeps the answers of a service back, each made as its request came, for a test to let them come in any
 * order, be lost or never come. A request that is lost rejects as core/ajax does for a proxy that gave up: an Error with no code.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {AjaxRequest} from '../../src/hubv2/amd';
import type {AccessWord, Usage} from '../../src/hubv2/types';
import {MOST} from '../../src/plans/addlists';
import type {
    AddAnswer, DetailAnswer, Group, ListPage, PlaceAnswer, RemoveAnswer, SearchAnswer, TemplateRow,
} from '../../src/plans/types';
import {course, linksServer} from '../hubv2/fakelinks';

/** A context, with what the viewer may do in it. */
export type Place = {
    id: number, kind: 'system' | 'coursecat', categoryid: number, name: string, parent: number | null, hidden: boolean,
    reads: boolean, manages: boolean,
};

/** A template. */
export type Template = {
    id: number, shortname: string, contextid: number, visible: boolean, duedate: number, competencies: number[],
    plans: {active: number, complete: number, other: number}, cohorts: number,
};

/** The services, by a short word. */
const SERVICES = {
    list: 'local_dimensions_list_templates',
    search: 'local_dimensions_search_templates',
    get: 'local_dimensions_get_template',
    visibility: 'local_dimensions_set_template_visibility',
    duplicate: 'local_dimensions_duplicate_template',
    place: 'local_dimensions_place_template_competency',
    remove: 'local_dimensions_remove_template_competencies',
    add: 'local_dimensions_add_template_competencies',
    usage: 'local_dimensions_competency_usage',
} as const;

/** The services of a competency's links, which are one here: its first argument is the service. */
const LINKS = new RegExp('^local_dimensions_(get_competency_(module_)?links|search_linkable_courses|(un)?link_competency_\\w+'
    + '|set_\\w+_link_outcome)$');

/** One of them. */
export type Service = keyof typeof SERVICES | 'links';

/** A course; the viewer is told of those they manage. */
export type Course = {id: number, name: string, code: string, hidden?: boolean, manages?: boolean};

/** A request that came. */
export type Request = {service: Service, args: Record<string, unknown>};

/** An answer kept back. */
type Held = Request & {give: () => void, lose: () => void};

/** What each service takes, as its execute_parameters() has it: any other is refused. */
const TAKES: Record<Exclude<Service, 'links'>, string[]> = {
    list: ['contextid', 'children', 'query', 'competencyids', 'showhidden', 'sort', 'currentid', 'limitfrom', 'limitnum'],
    search: ['contextid', 'children', 'query', 'showhidden'],
    get: ['templateid', 'contextid'],
    visibility: ['templateid', 'visible'],
    duplicate: ['templateid'],
    place: ['templateid', 'competencyid', 'afterid', 'beforeid', 'expected'],
    remove: ['templateid', 'competencyids'],
    add: ['templateid', 'competencyids', 'afterid', 'beforeid'],
    usage: ['competencyid', 'kind', 'query', 'descending', 'limitfrom', 'limitnum', 'coursefrom'],
};

/** The clock of the server. */
export const NOW = 1_800_000_000;

/**
 * A refusal, as core/ajax rejects with it: the exception of the answer, which is no Error.
 *
 * @param {string} errorcode Its code.
 * @returns {object} It.
 */
export const refusal = (errorcode: string): object => ({errorcode, message: errorcode, exception: 'moodle_exception'});

/** The rejection of a request nobody answered. */
const lost = (): Error => new Error('HTTP 504: Gateway Timeout');

/** The site. */
export const site = {
    places: [] as Place[],
    templates: [] as Template[],
    // Competencies, whether the viewer may read their structure, and whether that is hidden; whether a rule completes one; and
    // where it stands, in the one structure where nothing is said.
    competencies: {} as Record<number, {name: string, readable: boolean, hidden?: boolean, byrule?: boolean,
        place?: {frameworkid: number, frameworkname: string, parentid: number, path: string}}>,
    // The courses, and what completing each does for the competencies it is linked to. What the viewer is told of any of them.
    courses: [] as Course[],
    links: {} as Record<number, Record<number, number>>,
    access: 'all' as AccessWord,
};

/** The requests so far, in their order. */
export const requests: Request[] = [];

let held: Held[] = [];
let holding: Service[] = [];
let refused: Partial<Record<Service, string>> = {};

/**
 * A template, with the usual facts where none are given.
 *
 * @param {number} id Its id.
 * @param {object} facts What is its own.
 * @returns {object} It.
 */
export const template = (id: number, facts: Partial<Template> = {}): Template => ({
    id, shortname: `T${id}`, contextid: 1, visible: true, duedate: 0, competencies: [], plans: {active: 0, complete: 0, other: 0},
    cohorts: 0, ...facts,
});

/** The site before each test: the system (1) and the categories Health (20) and Law (30), all of them managed, with no template. */
export const resetServer = (): void => {
    const all = {hidden: false, reads: true, manages: true};
    site.places = [
        {id: 1, kind: 'system', categoryid: 0, name: '', parent: null, ...all},
        {id: 20, kind: 'coursecat', categoryid: 2, name: 'Health', parent: 1, ...all},
        {id: 30, kind: 'coursecat', categoryid: 3, name: 'Law', parent: 1, ...all},
    ];
    site.templates = [];
    site.competencies = {};
    site.courses = [];
    site.links = {};
    site.access = 'all';
    for (let id = 501; id <= 512; id++) {
        site.competencies[id] = {name: `C${id}`, readable: true};
    }
    requests.length = 0;
    held = [];
    holding = [];
    refused = {};
};

const placeBy = (id: unknown): Place | undefined => site.places.find((place) => place.id === id);
const templateBy = (id: unknown): Template | undefined => site.templates.find((one) => one.id === id);

/** Whether the viewer is told of what is in a place, asked for by itself or from the whole site (template_list::admits()). */
const admits = (place: Place, asked: number): boolean =>
    (place.reads || place.manages) && (!place.hidden || place.id === asked || place.manages);

/** The places a list is of, in the order of the site's tree. Throws as require_place() does. */
const placesOf = (contextid: number, children: boolean): Place[] => {
    if (contextid === 0) {
        return site.places.filter((place) => admits(place, 0));
    }
    const place = placeBy(contextid);
    if (!place) {
        throw refusal('invalidcontext');
    }
    if (!place.reads && !place.manages) {
        throw refusal('nopermissions');
    }
    return site.places.filter((one) => (one === place || (children && one.parent === contextid)) && admits(one, contextid));
};

const isPast = ({duedate}: Template): boolean => duedate > 0 && duedate < NOW;

const rowFor = (one: Template): TemplateRow => ({
    id: one.id, shortname: one.shortname, idnumber: '', contextid: one.contextid, visible: one.visible,
    canmanage: placeBy(one.contextid)?.manages ?? false, competencycount: one.competencies.length, activeplans: one.plans.active,
    duedate: one.duedate, duedatetext: one.duedate > 0 ? `day ${one.duedate}` : '', past: isPast(one), bgcolor: '',
});

const groupFor = ({id, kind, categoryid, name}: Place, count: number): Group => ({
    contextid: id, kind, categoryid, name, path: name, count,
});

const byName = (a: Template, b: Template): number => a.shortname.localeCompare(b.shortname) || a.id - b.id;

const list = (args: Record<string, unknown>): ListPage => {
    const {contextid = 0, children = false, competencyids = '', showhidden = false, sort = 'name', currentid = 0, limitfrom = 0,
        limitnum = 100} = args as Record<string, never>;
    const places = placesOf(contextid, children);
    const filters = String(competencyids).split(',').map(Number).filter((id) => site.competencies[id]?.readable).slice(0, 10)
        .map((id) => ({id, shortname: site.competencies[id].name}));
    const here = site.templates.filter((one) => places.some(({id}) => id === one.contextid));
    const matches = (one: Template): boolean => filters.every(({id}) => one.competencies.includes(id));
    const concealed = here.filter((one) => !one.visible && placeBy(one.contextid)?.manages);
    const order = (one: Template): number => places.findIndex(({id}) => id === one.contextid);
    const listed = here.filter((one) => matches(one)
        && (one.visible || one.id === currentid || (showhidden && placeBy(one.contextid)?.manages)))
        .sort((a, b) => (sort === 'due'
            ? (a.duedate || Infinity) - (b.duedate || Infinity) || byName(a, b) : order(a) - order(b) || byName(a, b)));
    const items = listed.slice(limitfrom, limitfrom + Math.min(limitnum, 200)).map(rowFor);
    return {
        items,
        groups: places.filter(({id}) => items.some((row) => row.contextid === id))
            .map((place) => groupFor(place, listed.filter((one) => one.contextid === place.id).length)),
        filters, total: listed.length, hidden: concealed.length, hiddenmatching: concealed.filter(matches).length,
        cancreate: contextid === 0 ? site.places.some(({manages}) => manages) : placeBy(contextid)?.manages ?? false,
    };
};

const search = ({contextid = 0, children = false, query = '', showhidden = false}: Record<string, never>): SearchAnswer => {
    const places = placesOf(contextid, children);
    const text = String(query).trim().toLowerCase();
    const here = site.templates.filter((one) => places.some(({id}) => id === one.contextid)).sort(byName);
    const listed = here.filter((one) => one.visible || (showhidden && placeBy(one.contextid)?.manages));
    const long = text.length >= 2;
    const found = listed.filter((one) => long && one.shortname.toLowerCase().includes(text));
    const competencies = Object.entries(site.competencies)
        .map(([id, {name, readable}]) => ({id: Number(id), shortname: name, idnumber: '', bgcolor: '', readable,
            templatecount: listed.filter((one) => one.competencies.includes(Number(id))).length}))
        .filter((one) => long && one.readable && one.templatecount > 0 && one.shortname.toLowerCase().includes(text))
        .map(({readable, ...hit}) => hit);
    return {
        templates: found.slice(0, 5).map(({id, shortname, visible}) => ({id, shortname, idnumber: '', visible, bgcolor: ''})),
        moretemplates: Math.max(0, found.length - 5),
        competencies: competencies.slice(0, 5), morecompetencies: Math.max(0, competencies.length - 5),
        hiddenmatching: here.filter((one) => long && !one.visible && placeBy(one.contextid)?.manages
            && one.shortname.toLowerCase().includes(text)).length,
    };
};

/** The courses of a competency that the viewer is told of, by their names (helper::manageable_course_constraint()). */
const coursesOf = (competency: number): Course[] => site.courses
    .filter(({id, manages = true}) => manages && site.links[competency]?.[id] !== undefined)
    .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id);

/** Where a competency is used: its courses, and the visible templates that have it. No activity is linked here. */
const usage = ({competencyid, kind, limitfrom = 0, limitnum = 100}: Record<string, never>): Usage => {
    const {origin} = window.location;
    const none = {courses: [], activities: [], templates: []};
    const access = kind === 'templates' ? 'all' : site.access;
    if (access === 'none') {
        return {...none, summary: {[kind]: {access, total: 0, matching: 0}}};
    }
    const courses = coursesOf(competencyid).map(({id, name, code, hidden = false}) =>
        ({id, name, shortname: code, url: `${origin}/course/view.php?id=${id}`, hidden}));
    const templates = site.templates.filter(({visible, competencies}) => visible && competencies.includes(competencyid))
        .map(({id, shortname}) => ({id, name: shortname, visible: true}));
    const all: Record<string, unknown[]> = {...none, courses, templates};
    const {length} = all[kind];
    return {...none, [kind]: all[kind].slice(limitfrom, limitfrom + Math.min(limitnum, 100)),
        summary: {[kind]: {access, total: length, matching: length}}};
};

/** A service of a competency's links, over what is linked to it here. */
const linking = (methodname: string, args: Record<string, unknown>): Promise<unknown> => {
    const competency = args.competencyid as number;
    const linked = site.links[competency] ?? {};
    const server = linksServer(site.courses.map(({id, name, code, hidden = false, manages = true}) => course(id, {
        fullname: name, shortname: code, visible: !hidden, manages, edits: manages, outcome: linked[id] ?? null,
    })), window.location.origin);
    server.state.canlink = !site.competencies[competency]?.hidden;
    return server.serve(methodname, args).finally(() => {
        site.links[competency] = Object.fromEntries(server.state.courses
            .flatMap(({id, outcome}) => (outcome === null ? [] : [[id, outcome]])));
    });
};

/** A template as it is opened from a place; not found alike for each reason (get_template.php). */
export const detailOf = (templateid: number, contextid: number = 0): DetailAnswer => {
    const one = templateBy(templateid);
    const asked = placeBy(contextid);
    const place = placeBy(one?.contextid);
    if ((contextid !== 0 && (!asked || !(asked.reads || asked.manages))) || !one || !place || !admits(place, contextid)) {
        return {found: false};
    }
    return {
        found: true,
        template: {
            id: one.id, shortname: one.shortname, idnumber: '', description: '', visible: one.visible, duedate: one.duedate,
            duedatelong: one.duedate > 0 ? `the day ${one.duedate}` : '', past: isPast(one), contextid: place.id, kind: place.kind,
            categoryid: place.categoryid, contextname: place.name, contextpath: place.name, canmanage: place.manages,
            canread: place.reads, bgcolor: '', textcolor: '', tag1: '', tag2: '', type: '', displaymode: 'Competencies',
            behaviours: [],
        },
        counts: {...one.plans, cohorts: one.cohorts},
        courseaccess: site.access,
        competencies: one.competencies.map((id) => ({
            id, shortname: site.competencies[id].name, idnumber: '', frameworkid: 9, frameworkname: 'F', path: '',
            taxonomy: 'Competency', bgcolor: '', canedit: place.manages, parentid: 0, ...site.competencies[id].place,
            structurehidden: site.competencies[id].hidden ?? false,
            canputback: site.competencies[id].readable && !site.competencies[id].hidden,
            coursecount: site.access === 'none' ? null : coursesOf(id).length,
            byrule: site.competencies[id].byrule ?? false,
        })),
        links: {canassignroles: false, cancohortpage: false, canuserpage: false, canenrolpage: false},
    };
};

/** A template the viewer writes in, as get_template finds it over the whole site. */
const written = (id: unknown, missing: string): Template => {
    const one = templateBy(id);
    const place = placeBy(one?.contextid);
    if (!one || !place || !admits(place, 0)) {
        throw refusal(missing);
    }
    if (!place.manages) {
        throw refusal('nopermissions');
    }
    return one;
};

/** How many come before a place, null when neither neighbour is there (template_order slot()). */
const slot = (order: number[], after: number | null, before: number | null): number | null => {
    if (after === 0) {
        return 0;
    }
    const at = order.findIndex((id) => id === after);
    const under = order.findIndex((id) => id === before);
    return at >= 0 ? at + 1 : [under].find((found) => found >= 0) ?? null;
};

const place = ({templateid, competencyid, afterid = null, beforeid = null, expected = ''}: Record<string, never>): PlaceAnswer => {
    const one = written(templateid, 'template_gone');
    const order = one.competencies;
    if (!order.includes(competencyid)) {
        return {status: 'gone', order};
    }
    const rest = order.filter((id) => id !== competencyid);
    const at = slot(rest, afterid, beforeid);
    if (at === null || (expected !== '' && expected !== order.join())) {
        return {status: 'changed', order};
    }
    one.competencies = [...rest.slice(0, at), competencyid, ...rest.slice(at)];
    return {status: one.competencies.join() === order.join() ? 'same' : 'placed', order: one.competencies};
};

/** Refuse more than one request takes, as both services do (template_order::MOST). */
const most = (ids: number[]): void => {
    if (ids.length === 0 || ids.length > MOST) {
        throw refusal('invalidparameter');
    }
};

const remove = ({templateid, competencyids}: {templateid: number, competencyids: number[]}): RemoveAnswer => {
    most(competencyids);
    const one = written(templateid, 'template_gone');
    const order = one.competencies;
    one.competencies = order.filter((id) => !competencyids.includes(id));
    return {order: one.competencies, removed: order.flatMap((id, at) => (competencyids.includes(id)
        ? {id, afterid: order[at - 1] ?? 0, beforeid: order[at + 1] ?? null} : []))};
};

const add = ({templateid, competencyids, afterid = null, beforeid = null}: {templateid: number, competencyids: number[],
    afterid?: number | null, beforeid?: number | null}): AddAnswer => {
    most(competencyids);
    const one = written(templateid, 'template_gone');
    const results: AddAnswer['results'] = competencyids.map((id) => {
        const {readable = false, hidden = false} = site.competencies[id] ?? {};
        if (one.competencies.includes(id)) {
            return {id, status: 'already'};
        }
        return {id, status: !readable ? 'gone' : (['added', 'hidden'] as const)[Number(hidden)]};
    });
    const added = results.filter(({status}) => status === 'added').map(({id}) => id);
    const at = slot(one.competencies, afterid, beforeid) ?? one.competencies.length;
    one.competencies = [...one.competencies.slice(0, at), ...added, ...one.competencies.slice(at)];
    return {results, order: one.competencies};
};

/** What each service does. */
const DOES: Record<Exclude<Service, 'links'>, (args: Record<string, never>) => unknown> = {
    list,
    search,
    get: ({templateid, contextid = 0}) => detailOf(templateid, contextid),
    visibility: ({templateid, visible}) => {
        written(templateid, 'template_gone').visible = visible;
        return {success: true, visible};
    },
    duplicate: ({templateid}) => {
        const one = written(templateid, 'invalidrecordunknown');
        const id = Math.max(...site.templates.map((each) => each.id)) + 1;
        const duedatecleared = isPast(one);
        site.templates.push(template(id, {...one, id, shortname: `${one.shortname} (copy)`, cohorts: 0,
            plans: {active: 0, complete: 0, other: 0}, duedate: duedatecleared ? 0 : one.duedate}));
        return {id, duedatecleared};
    },
    usage,
    place,
    remove: (args) => remove(args as never),
    add: (args) => add(args as never),
};

/** Give an answer now, or when the test says so. */
const later = (service: Service, args: Record<string, unknown>, answer: Promise<unknown>): Promise<unknown> => {
    if (!holding.includes(service)) {
        return answer;
    }
    // Nobody hears of a refusal that is kept back until it is given.
    answer.catch(() => undefined);
    return new Promise((resolve, reject) => {
        held.push({service, args, give: () => {
            answer.then(resolve, reject);
        }, lose: () => reject(lost())});
    });
};

/** Answer one request: made now, given now or when the test says so. */
const serve = ({methodname, args}: AjaxRequest): Promise<unknown> => {
    if (LINKS.test(methodname)) {
        requests.push({service: 'links', args: {methodname, ...args}});
        return later('links', args, refused.links ? Promise.reject(refusal(refused.links)) : linking(methodname, args));
    }
    const service = (Object.keys(SERVICES) as (keyof typeof SERVICES)[]).find((name) => SERVICES[name] === methodname);
    if (!service) {
        return Promise.reject(refusal('servicenotavailable'));
    }
    requests.push({service, args});
    let answer: Promise<unknown>;
    try {
        if (Object.keys(args).some((name) => !TAKES[service].includes(name))) {
            throw refusal('invalidparameter');
        }
        const code = refused[service];
        if (code) {
            throw refusal(code);
        }
        const made = JSON.parse(JSON.stringify(DOES[service](args as Record<string, never>)));
        answer = Promise.resolve(made);
    } catch (error) {
        answer = Promise.reject(error);
    }
    return later(service, args, answer);
};

/** Keep the answers of some services back from now on, and let those of the others come. */
export const hold = (...services: Service[]): void => {
    holding = services;
};

/** Refuse a service from now on with a code; null for no more. */
export const refuse = (service: Service, code: string | null): void => {
    refused = {...refused, [service]: code ?? undefined};
};

/** How many answers of a service are kept back. */
export const heldOf = (service: Service): number => held.filter((one) => one.service === service).length;

/** Take an answer kept back: the nth of its service, in the order they were asked. */
const pick = (service: Service, index: number): Held => {
    const one = held.filter((each) => each.service === service)[index];
    if (!one) {
        throw new Error(`No answer number ${index} of ${service} is kept back`);
    }
    held = held.filter((each) => each !== one);
    return one;
};

/** Let an answer kept back come. */
export const give = (service: Service, index: number = 0): void => pick(service, index).give();

/** Have a request lost: what it wrote is written all the same. */
export const lose = (service: Service, index: number = 0): void => pick(service, index).lose();

/** The requests of a service so far. */
export const asked = (service: Service): Record<string, unknown>[] =>
    requests.filter((one) => one.service === service).map(({args}) => args);

/** What was saved of the display. */
export const saved: unknown[] = [];

/** What stands for hubv2/amd.ts: core/ajax is the server, and the preferences take what is saved. */
export const amd = {
    load: (name: string): Promise<unknown> => (name === 'core/ajax'
        ? Promise.resolve({call: (calls: AjaxRequest[]) => calls.map(serve)})
        : Promise.resolve({saveDisplay: (choice: unknown) => saved.push(choice)})),
    notifyError: jest.fn(() => Promise.resolve()),
};
