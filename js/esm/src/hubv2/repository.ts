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
 * The only module of the canvas that talks to the server: the hub's own web services and core's competency services.
 *
 * @module     local_dimensions/hubv2/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {load} from './amd';
import type {AjaxRequest} from './amd';
import {plainText} from './html';
import type {FieldEntry} from './bulk';
import type {ReadAsk, Reading} from './moves';
import {PAGE_MAX} from './movesteps';
import type {MoveCall} from './movesteps';
import type {RelationAnswers, RelationAsk} from './relations';
import type {Child, RuleConfig} from './rulefacts';
import {ROOT} from './tree';
import type {
    AppearanceAnswer, CategoryHit, CourseChoice, CourseLinkRow, DeleteCheck, Insights, ModuleLinkRow, NodePage, PathItem,
    StructureCheck, StructureNode, StructurePage, StructureRequest, Usage, UsageRequest,
} from './types';

/** What get_structure_node answers. */
export type NodeAnswer = {found: boolean, node?: StructureNode, pathids?: number[]};

/** How long a request may stay without an answer, in milliseconds; a proxy gives up sooner. */
export const PATIENCE = 90000;

/**
 * Wait for a request no longer than PATIENCE. Core never settles some: one that fails after a person was asked whether to leave
 * the page and stayed (core/ajax takes the page as unloading from then on), and one that met an expired session. What
 * waits for it would wait for ever: a move with every move after it (lane.ts), a question with every one after it.
 *
 * @param {Promise} work The request.
 * @returns {Promise} Its outcome, or the rejection core/ajax has for a proxy that gave up, which every caller knows as lost.
 */
const inTime = <T>(work: Promise<T>): Promise<T> => {
    let timer = 0;
    const late = new Promise<never>((resolve, reject) => {
        timer = window.setTimeout(() => reject(new Error('HTTP 504: Gateway Timeout')), PATIENCE);
    });
    return Promise.race([work, late]).finally(() => window.clearTimeout(timer));
};

/**
 * Call several web services in one request.
 *
 * @param {Array} requests The calls.
 * @returns {Promise} Resolves with the answers in order; rejects when no answer comes in time.
 */
export const callMany = (requests: AjaxRequest[]): Promise<unknown[]> =>
    inTime(load('core/ajax').then((ajax) => Promise.all(ajax.call(requests))));

/**
 * Call one web service.
 *
 * @param {string} methodname The function.
 * @param {object} args Its arguments.
 * @returns {Promise} Resolves with the answer.
 */
export const call = <T>(methodname: string, args: Record<string, unknown>): Promise<T> =>
    callMany([{methodname, args}]).then(([answer]) => answer as T);

/** How many readings of competencies and of the insights were asked for. */
let readings = 0;

/**
 * A page of competencies with when they were asked for. Of two readings the one asked for later has whatever was written before
 * it, so it is the one to believe (completion.ruleAt()).
 *
 * @param {object} page The page.
 * @param {number} readat When.
 * @returns {object} The page.
 */
const pageAt = (page: NodePage, readat: number): NodePage => ({...page, items: page.items.map((node) => ({...node, readat}))});

/**
 * A competency's answer with when it was asked for.
 *
 * @param {object} answer The answer.
 * @param {number} readat When.
 * @returns {object} The answer.
 */
const answerAt = (answer: NodeAnswer, readat: number): NodeAnswer =>
    (answer.node ? {...answer, node: {...answer.node, readat}} : answer);

/**
 * One page of a parent's direct children.
 *
 * @param {number} frameworkid The framework.
 * @param {number} parentid The parent (0 for the roots).
 * @param {number} limitfrom How many are loaded already.
 * @param {number} limitnum The page size.
 * @returns {Promise} Resolves with the page.
 */
export const browse = (frameworkid: number, parentid: number, limitfrom: number, limitnum: number): Promise<NodePage> => {
    const readat = ++readings;
    return call<NodePage>('local_dimensions_browse_structure', {frameworkid, parentid, limitfrom, limitnum})
        .then((page) => pageAt(page, readat));
};

/**
 * Pages of several parents' children in one request, each with what became of it. Core runs the calls in order and stops at the
 * first it refuses, so that those after it never ran, and end as it did. With no answer at all, none in time included, each ends
 * in that.
 *
 * @param {number} frameworkid The framework.
 * @param {Array} pages The parents, and how many of their children are before the page.
 * @param {number} limitnum The page size.
 * @returns {Promise} Resolves with them in the same order.
 */
export const browseMany = async(frameworkid: number, pages: {parent: number, from: number}[], limitnum: number):
Promise<PromiseSettledResult<NodePage>[]> => {
    const readat = ++readings;
    const calls = pages.map(({parent, from}) => ({
        methodname: 'local_dimensions_browse_structure', args: {frameworkid, parentid: parent, limitfrom: from, limitnum},
    }));
    try {
        const ajax = await load('core/ajax');
        const answers = await inTime(Promise.allSettled(ajax.call(calls))) as PromiseSettledResult<NodePage>[];
        return answers.map((answer) => (answer.status === 'fulfilled'
            ? {...answer, value: pageAt(answer.value, readat)} : answer));
    } catch (reason) {
        return pages.map(() => ({status: 'rejected', reason}));
    }
};

/**
 * One competency, fresh, with its ancestor chain.
 *
 * @param {number} competencyid The competency.
 * @returns {Promise} Resolves with the answer.
 */
export const getNode = (competencyid: number): Promise<NodeAnswer> => {
    const readat = ++readings;
    return call<NodeAnswer>('local_dimensions_get_structure_node', {competencyid}).then((answer) => answerAt(answer, readat));
};

/** How many competencies one call reads at most: the service refuses more (get_structure_nodes::MAX_COMPETENCIES). */
export const NODES_MAX = 120;

/**
 * Several competencies of a structure, fresh, each with its ancestor chain, in one request, however many there are. One of another
 * structure is not found, nor is any of a structure that may not be read any more.
 *
 * All of them are answered for, or none: with a call that is lost the reading is, since a competency without an answer would pass
 * for one that is gone. Nothing is written, so whoever asked asks again.
 *
 * @param {number} frameworkid The framework.
 * @param {Array} ids The competencies; one that is there twice is answered for twice.
 * @returns {Promise} Resolves with the answers in the same order.
 */
export const getNodes = (frameworkid: number, ids: number[]): Promise<NodeAnswer[]> => {
    const readat = ++readings;
    return ids.length === 0
        ? Promise.resolve([])
        : callMany(Array.from({length: Math.ceil(ids.length / NODES_MAX)}, (nothing, index) => ({
            methodname: 'local_dimensions_get_structure_nodes',
            args: {frameworkid, competencyids: ids.slice(index * NODES_MAX, (index + 1) * NODES_MAX)},
        }))).then((answers) => (answers as NodeAnswer[][]).flat().map((answer) => answerAt(answer, readat)));
};

/**
 * What the lenses and the checker read of a framework, in one answer: usage, rules, relations, findings
 * and the summary's numbers (local_dimensions_get_framework_insights).
 *
 * @param {number} frameworkid The framework.
 * @returns {Promise} Resolves with the insights.
 */
export const insights = (frameworkid: number): Promise<Insights> => {
    const readat = ++readings;
    return call<Insights>('local_dimensions_get_framework_insights', {frameworkid}).then((answer) => ({
        ...answer,
        readat,
        // The newest fields of the answer: an older server sends neither.
        pairs: answer.pairs ?? [],
        relations: answer.relations.map((row) => ({...row, pathids: row.pathids ?? []})),
    }));
};

/**
 * Competencies of the framework matching a text, by name or ID number.
 *
 * @param {number} frameworkid The framework.
 * @param {string} query The text.
 * @returns {Promise} Resolves with the hits and their total.
 */
export const search = (frameworkid: number, query: string): Promise<{items: PathItem[], total: number}> =>
    call('local_dimensions_search_structure', {frameworkid, query, limitfrom: 0, limitnum: 25});

/** How many categories one search gives; the service tells no total, so that many may be all or not. */
export const CATEGORY_PAGE = 25;

/**
 * The course categories the viewer may go to that match a text, in tree order; the first ones for an empty text.
 *
 * @param {string} query The text.
 * @param {boolean} includehidden Whether the hidden ones are among them, for whoever may see them.
 * @returns {Promise} Resolves with the categories.
 */
export const searchCategories = (query: string, includehidden: boolean): Promise<CategoryHit[]> =>
    call<{items: CategoryHit[]}>('local_dimensions_search_categories', {query, includehidden, limitnum: CATEGORY_PAGE})
        .then((answer) => answer.items);

/**
 * A page of the structures the hub lists where it is, for the picker.
 *
 * @param {object} request What is asked.
 * @returns {Promise} Resolves with the page.
 */
export const listStructures = (request: StructureRequest): Promise<StructurePage> =>
    call<StructurePage>('local_dimensions_list_frameworks', request);

/**
 * Hide a structure or show it.
 *
 * @param {number} frameworkid The structure.
 * @param {boolean} visible Whether it becomes visible.
 * @returns {Promise} Resolves once it is stored; rejects with the server's refusal, or with an Error when no answer came.
 */
export const setFrameworkVisibility = (frameworkid: number, visible: boolean): Promise<unknown> =>
    call('local_dimensions_set_framework_visibility', {frameworkid, visible: Number(visible)});

/**
 * Where a competency is used, one kind or several in one request. An answer that fails leaves the others standing.
 *
 * @param {Array} requests What to ask, a kind each.
 * @returns {Promise} Resolves with the answers in the same order, null for one that could not be read.
 */
export const readUsage = async(requests: UsageRequest[]): Promise<(Usage | null)[]> => {
    const calls = requests.map((args) => ({methodname: 'local_dimensions_competency_usage', args}));
    try {
        const ajax = await load('core/ajax');
        const answers = await inTime(Promise.allSettled(ajax.call(calls)));
        return answers.map((answer) => (answer.status === 'fulfilled' ? answer.value as Usage : null));
    } catch {
        return requests.map(() => null);
    }
};

/** What is asked of the linked courses: a text, the courses on screen, how many, or one course alone. */
export type LinksRequest = {query?: string, exclude?: number[], limit?: number, only?: number};

/**
 * The courses a competency is linked to that the viewer manages, by name.
 *
 * @param {number} competencyid The competency.
 * @param {object} request What is asked.
 * @returns {Promise} Resolves with a page, how many there are, and whether the structure lets more be linked.
 */
export const courseLinks = (competencyid: number, {query = '', exclude = [], limit = 1, only}: LinksRequest):
Promise<{items: CourseLinkRow[], total: number, canlink: boolean}> => call('local_dimensions_get_competency_links', {
    competencyid, query, excludecourseids: exclude.join(','), limitnum: limit, ...(only === undefined ? {} : {onlycourseid: only}),
});

/**
 * A course's activities: those linked to a competency, and those that can be.
 *
 * @param {number} competencyid The competency.
 * @param {number} courseid The course.
 * @returns {Promise} Resolves with them.
 */
export const moduleLinks = (competencyid: number, courseid: number):
Promise<{linked: ModuleLinkRow[], available: {cmid: number, name: string, modtype: string}[], canmanage: boolean}> =>
    call('local_dimensions_get_competency_module_links', {competencyid, courseid});

/**
 * The courses a competency can still be linked to, by name.
 *
 * @param {number} competencyid The competency.
 * @param {string} query A text, '' for all.
 * @param {Array} exclude The courses on screen.
 * @param {number} limit How many.
 * @returns {Promise} Resolves with a page, and how many can be linked whatever is on screen.
 */
export const linkableCourses = (competencyid: number, query: string, exclude: number[], limit: number):
Promise<{items: CourseChoice[], total: number}> =>
    call<{items: {id: number, fullname: string, shortname: string}[], total: number}>('local_dimensions_search_linkable_courses', {
        competencyid, query, excludecourseids: exclude.join(','), limitnum: limit,
    }).then(({items, total}) => ({
        items: items.map(({id, fullname, shortname}) => ({id, name: fullname, code: shortname})), total,
    }));

/**
 * Link a course. One that was linked already is answered alike.
 *
 * @param {number} competencyid The competency.
 * @param {number} courseid The course.
 * @returns {Promise} Resolves with the link. How many of its activities are linked it does not say.
 */
export const linkCourse = (competencyid: number, courseid: number): Promise<CourseLinkRow> =>
    call('local_dimensions_link_competency_course', {competencyid, courseid});

/**
 * Remove a course's link, and with it those of its activities.
 *
 * @param {number} competencyid The competency.
 * @param {number} courseid The course.
 * @returns {Promise} Resolves with whether there was one.
 */
export const unlinkCourse = (competencyid: number, courseid: number): Promise<boolean> =>
    call<{success: boolean}>('local_dimensions_unlink_competency_course', {competencyid, courseid}).then(({success}) => success);

/**
 * Store what completing a course does.
 *
 * @param {number} competencyid The competency.
 * @param {number} courseid The course.
 * @param {number} ruleoutcome The outcome, of the course's own list.
 * @returns {Promise} Resolves with whether it was stored.
 */
export const setCourseOutcome = (competencyid: number, courseid: number, ruleoutcome: number): Promise<boolean> =>
    call<{success: boolean}>('local_dimensions_set_course_link_outcome', {competencyid, courseid, ruleoutcome})
        .then(({success}) => success);

/**
 * Link an activity.
 *
 * @param {number} competencyid The competency.
 * @param {number} cmid The activity.
 * @returns {Promise} Resolves with what completing it does.
 */
export const linkModule = (competencyid: number, cmid: number): Promise<number> =>
    call<{ruleoutcome: number}>('local_dimensions_link_competency_module', {competencyid, cmid})
        .then(({ruleoutcome}) => ruleoutcome);

/**
 * Remove an activity's link.
 *
 * @param {number} competencyid The competency.
 * @param {number} cmid The activity.
 * @returns {Promise} Resolves with whether there was one.
 */
export const unlinkModule = (competencyid: number, cmid: number): Promise<boolean> =>
    call<{success: boolean}>('local_dimensions_unlink_competency_module', {competencyid, cmid}).then(({success}) => success);

/**
 * Store what completing an activity does.
 *
 * @param {number} competencyid The competency.
 * @param {number} cmid The activity.
 * @param {number} ruleoutcome The outcome, of the activity's own list.
 * @returns {Promise} Resolves with whether it was stored.
 */
export const setModuleOutcome = (competencyid: number, cmid: number, ruleoutcome: number): Promise<boolean> =>
    call<{success: boolean}>('local_dimensions_set_module_link_outcome', {competencyid, cmid, ruleoutcome})
        .then(({success}) => success);

/**
 * The competencies related to one.
 *
 * @param {number} competencyid The competency.
 * @returns {Promise} Resolves with them.
 */
export const relatedTo = (competencyid: number): Promise<PathItem[]> =>
    call<{items: PathItem[]}>('local_dimensions_list_related_competencies', {competencyid}).then((answer) => answer.items);

/**
 * What became of a reading of the related competencies, with the list by itself.
 *
 * @param {object} answer What became of the call.
 * @returns {object} The same of the list.
 */
const listIn = (answer: PromiseSettledResult<unknown>): PromiseSettledResult<PathItem[]> => (answer.status === 'fulfilled'
    ? {status: 'fulfilled', value: (answer.value as {items: PathItem[]}).items} : answer);

/**
 * Relate two competencies, or undo it, between two readings of what the first is related to: one request, whose calls core runs in
 * order until it refuses one. The workspace's only place that names core's two services: everything else asks userelations.ts.
 *
 * @param {object} ask The two, and whether they are to be related.
 * @returns {Promise} Resolves with what became of each call; rejects when no answer comes in time.
 */
export const writeRelation = async({a, b, on}: RelationAsk): Promise<RelationAnswers> => {
    const list = {methodname: 'local_dimensions_list_related_competencies', args: {competencyid: a}};
    const write = {
        methodname: on ? 'core_competency_add_related_competency' : 'core_competency_remove_related_competency',
        args: {competencyid: a, relatedcompetencyid: b},
    };
    const ajax = await load('core/ajax');
    const [before, answer, after] = await inTime(Promise.allSettled(ajax.call([list, write, list])));
    return [listIn(before), answer as PromiseSettledResult<boolean>, listIn(after)];
};

/**
 * The sections other plugins add to the panel for one competency, as received: sections.ts readSections() reads
 * them again before the panel draws them.
 *
 * @param {number} competencyid The competency.
 * @returns {Promise} Resolves with the answer's sections.
 */
export const panelSections = (competencyid: number): Promise<unknown> =>
    call<{competencyid: number, sections: unknown}>('local_dimensions_get_competency_panel_sections', {competencyid})
        .then((answer) => answer.sections);

/**
 * What deleting a competency would destroy, and whether core would refuse it, before anything is attempted.
 *
 * @param {number} competencyid The competency.
 * @returns {Promise} Resolves with the check.
 */
export const deleteCheck = (competencyid: number): Promise<DeleteCheck> =>
    call<DeleteCheck>('local_dimensions_competency_delete_check', {competencyid});

/**
 * What deleting each of several competencies would destroy, and whether core would refuse it, in one request.
 *
 * @param {Array} ids The competencies.
 * @returns {Promise} Resolves with the checks in the same order.
 */
export const deleteChecks = (ids: number[]): Promise<DeleteCheck[]> =>
    (ids.length === 0
        ? Promise.resolve([])
        : callMany(ids.map((competencyid) => ({methodname: 'local_dimensions_competency_delete_check', args: {competencyid}})))
            .then((answers) => answers as DeleteCheck[]));

/**
 * Set or clear appearance fields of several competencies of the framework, all or nothing: the server checks the
 * capability in the framework's context, that every id is the framework's, and each value as the competency form
 * does (local_dimensions_set_competencies_appearance).
 *
 * @param {number} frameworkid The framework.
 * @param {Array} competencyids The competencies, at most 200.
 * @param {Array} fields The fields not left as they are.
 * @returns {Promise} Resolves with the ids that changed and each competency's effective values.
 */
export const setAppearance = (frameworkid: number, competencyids: number[], fields: FieldEntry[]): Promise<AppearanceAnswer> =>
    call<AppearanceAnswer>('local_dimensions_set_competencies_appearance', {frameworkid, competencyids, fields});

/**
 * Delete a competency. Core answers false when it cannot be deleted (it is in use).
 *
 * @param {number} id The competency.
 * @returns {Promise} Resolves with core's answer.
 */
export const deleteCompetency = (id: number): Promise<boolean> =>
    call<boolean>('core_competency_delete_competency', {id});

/**
 * What deleting a structure would destroy, and whether core would refuse it, before anything is attempted.
 *
 * @param {number} frameworkid The structure.
 * @returns {Promise} Resolves with the check.
 */
export const structureDeleteCheck = (frameworkid: number): Promise<StructureCheck> =>
    call<StructureCheck>('local_dimensions_framework_delete_check', {frameworkid});

/**
 * Delete a structure with its competencies. Core answers false when it cannot be deleted (one of them is in use).
 *
 * @param {number} id The structure.
 * @returns {Promise} Resolves with core's answer.
 */
export const deleteStructure = (id: number): Promise<boolean> =>
    call<boolean>('core_competency_delete_competency_framework', {id});

/**
 * What a move is decided from and what is drawn after it: competencies with their ancestors, and pages of children, in one
 * request.
 *
 * @param {number} frameworkid The framework.
 * @param {object} ask The competencies and the pages.
 * @returns {Promise} Resolves with the answers of each, in the same order.
 */
export const readForMove = async(frameworkid: number, ask: ReadAsk): Promise<Reading> => {
    const readat = ++readings;
    const answers = await callMany([
        ...ask.nodes.map((competencyid) => ({methodname: 'local_dimensions_get_structure_node', args: {competencyid}})),
        ...ask.pages.map(({parent, from, count}) => ({
            methodname: 'local_dimensions_browse_structure',
            args: {frameworkid, parentid: parent, limitfrom: from, limitnum: count},
        })),
    ]);
    return {
        nodes: (answers.slice(0, ask.nodes.length) as NodeAnswer[]).map((answer) => answerAt(answer, readat)),
        pages: (answers.slice(ask.nodes.length) as NodePage[]).map((page) => pageAt(page, readat)),
    };
};

/** What childrenOf() reads: the competency, every child it has, and whether anything of the structure could be read. */
export type Children = {answer: NodeAnswer, children: Child[], readable: boolean};

/**
 * A competency with every child it has: itself and the first page of them in one request, the other pages in a second one. The
 * reading service gives one answer for a competency that is gone and for a structure that may no longer be read, so the
 * structure's first competency is asked for beside them.
 *
 * Somebody may add or move a child between the two requests: each is listed once, and whoever writes reads again first.
 *
 * @param {number} frameworkid The framework.
 * @param {number} id The competency.
 * @returns {Promise} Resolves with them, the children in the tree's order.
 */
export const childrenOf = async(frameworkid: number, id: number): Promise<Children> => {
    const {nodes: [answer], pages: [first, top]} = await readForMove(frameworkid, {
        nodes: [id], pages: [{parent: id, from: 0, count: PAGE_MAX}, {parent: ROOT, from: 0, count: 1}],
    });
    const left: ReadAsk['pages'] = [];
    for (let from = PAGE_MAX; from < first.total; from += PAGE_MAX) {
        left.push({parent: id, from, count: PAGE_MAX});
    }
    const {pages} = left.length > 0 ? await readForMove(frameworkid, {nodes: [], pages: left}) : {pages: []};
    const children = new Map([first, ...pages].flatMap(({items}) => items).map((item) => [item.id, item.shortname]));
    return {
        answer, readable: top.total > 0,
        children: [...children].map(([child, shortname]) => ({id: child, shortname})),
    };
};

/**
 * One of a move's calls as core's service takes it.
 *
 * @param {number} id The competency.
 * @param {object} call A new parent, or one place up or down.
 * @returns {object} The request.
 */
const moveRequest = (id: number, call: MoveCall): AjaxRequest => (call.kind === 'parent'
    ? {methodname: 'core_competency_set_parent_competency', args: {competencyid: id, parentid: call.parent}}
    : {methodname: `core_competency_move_${call.kind}_competency`, args: {id}});

/**
 * Send core's calls on one competency in one request: core runs them in order and stops at the first it refuses, and what
 * ran before stays done. The only place that changes an order or a parent: everything else asks the lane (usemoves.ts).
 *
 * @param {number} id The competency.
 * @param {Array} calls The calls, at most movesteps.CALLS_PER_REQUEST.
 * @returns {Promise} Resolves once all ran; rejects with core's own exception, or with an Error when no answer came.
 */
export const sendMoves = (id: number, calls: MoveCall[]): Promise<unknown> =>
    callMany(calls.map((call) => moveRequest(id, call)));

/**
 * Create a competency from a name and an ID number, as the outline's inline editor does. Core appends it
 * after its parent's children, checks moodle/competency:competencymanage in the framework's context, and
 * refuses an empty or taken ID number.
 *
 * @param {number} frameworkid The framework.
 * @param {number} parentid The parent, 0 for the top level.
 * @param {string} shortname The name.
 * @param {string} idnumber The ID number.
 * @returns {Promise} Resolves with the new competency's id.
 */
export const createCompetency = (frameworkid: number, parentid: number, shortname: string, idnumber: string): Promise<number> =>
    call<{id: number}>('core_competency_create_competency', {
        competency: {shortname, idnumber, competencyframeworkid: frameworkid, parentid},
    }).then((record) => Number(record.id));

/**
 * Rename a competency. Only the id and the name are sent: core leaves every omitted field alone.
 *
 * @param {number} id The competency.
 * @param {string} shortname The new name.
 * @returns {Promise} Resolves once stored.
 */
export const renameCompetency = (id: number, shortname: string): Promise<unknown> =>
    call('core_competency_update_competency', {competency: {id, shortname}});

/**
 * Store a competency's rule. Only the id and the rule fields are sent: core leaves every omitted
 * field alone, where echoing a read record back would store its display formatting.
 *
 * @param {number} id The competency.
 * @param {object} config The rule.
 * @returns {Promise} Resolves once stored.
 */
export const updateRule = (id: number, config: RuleConfig): Promise<unknown> =>
    call('core_competency_update_competency', {
        competency: {id, ruletype: config.ruletype, ruleoutcome: config.ruleoutcome, ruleconfig: config.ruleconfig},
    });

/**
 * How many competencies the framework holds, after an addition or a deletion (core deletes a
 * competency's whole subtree, which the canvas may not have loaded).
 *
 * @param {number} frameworkid The framework.
 * @returns {Promise} Resolves with the count.
 */
export const countCompetencies = (frameworkid: number): Promise<number> =>
    call<number>('core_competency_count_competencies', {
        filters: [{column: 'competencyframeworkid', value: String(frameworkid)}],
    });

/**
 * The values of a scale, in their order, by the numbers the marks on them go by.
 *
 * @param {number} scaleid The scale.
 * @returns {Promise} Resolves with the values, whose names core answers escaped, in plain text.
 */
export const scaleValues = (scaleid: number): Promise<{id: number, name: string}[]> =>
    call<{id: number, name: string}[]>('core_competency_get_scale_values', {scaleid})
        .then((values) => values.map(({id, name}) => ({id: Number(id), name: plainText(name)})));
