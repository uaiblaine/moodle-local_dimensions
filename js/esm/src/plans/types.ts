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
 * What the services of the Learning plans tab answer, as they answer it, and what its store holds.
 *
 * Names come in the plain spelling; a template's description alone is HTML.
 *
 * @module     local_dimensions/plans/types
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {AccessWord, HubContext} from '../hubv2/types';

/** The orders of the list (template_list::SORTS). */
export type Sort = 'name' | 'due';

/** A template of the list (local_dimensions_list_templates). `past` is the server's clock, `duedatetext` the viewer's language. */
export type TemplateRow = {
    id: number,
    shortname: string,
    idnumber: string,
    contextid: number,
    visible: boolean,
    canmanage: boolean,
    competencycount: number,
    activeplans: number,
    duedate: number,
    duedatetext: string,
    past: boolean,
    bgcolor: string,
};

/** A context of the list, with how many of its templates match, on every page. The system has neither name nor path. */
export type Group = {
    contextid: number,
    kind: 'system' | 'coursecat',
    categoryid: number,
    name: string,
    path: string,
    count: number,
};

/**
 * A page of the list. `groups` are the contexts of its rows alone; `filters` the competencies the server kept of those asked for.
 */
export type ListPage = {
    items: TemplateRow[],
    groups: Group[],
    filters: {id: number, shortname: string}[],
    total: number,
    // The hidden ones the viewer manages here, whatever is asked for, and those of them that match.
    hidden: number,
    hiddenmatching: number,
    cancreate: boolean,
};

/** What the list is asked. */
export type ListRequest = {
    contextid: number,
    children: boolean,
    competencyids: string,
    showhidden: boolean,
    sort: Sort,
    currentid: number,
    limitfrom: number,
    limitnum: number,
};

/** What the search is asked (local_dimensions_search_templates). */
export type SearchRequest = {contextid: number, children: boolean, query: string, showhidden: boolean};

/** A template, and a competency, that a text found. */
export type TemplateHit = Pick<TemplateRow, 'id' | 'shortname' | 'idnumber' | 'visible' | 'bgcolor'>;
export type CompetencyHit = {id: number, shortname: string, idnumber: string, bgcolor: string, templatecount: number};

/** What a text found: the first few of each, and how many more there are. */
export type SearchAnswer = {
    templates: TemplateHit[],
    moretemplates: number,
    competencies: CompetencyHit[],
    morecompetencies: number,
    hiddenmatching: number,
};

/** A competency of a template. `canedit` is asked where its structure lives. */
export type TemplateCompetency = {
    id: number,
    shortname: string,
    idnumber: string,
    frameworkid: number,
    frameworkname: string,
    path: string,
    taxonomy: string,
    bgcolor: string,
    canedit: boolean,
    // The one right above it in its structure, 0 for none.
    parentid: number,
    structurehidden: boolean,
    // Whether it could be added again once it was removed: its structure is visible, and the viewer's to read. It says nothing of
    // who manages the template.
    canputback: boolean,
    // The courses it is linked to, of those the viewer is told of; null for who is told of none.
    coursecount: number | null,
    // Whether a rule over those below completes it.
    byrule: boolean,
};

/** A template as it is opened (local_dimensions_get_template). `canread` is the right its export asks for. */
export type TemplateDetail = {
    template: {
        id: number,
        shortname: string,
        idnumber: string,
        description: string,
        visible: boolean,
        duedate: number,
        duedatelong: string,
        past: boolean,
        contextid: number,
        kind: 'system' | 'coursecat',
        categoryid: number,
        contextname: string,
        contextpath: string,
        canmanage: boolean,
        canread: boolean,
        bgcolor: string,
        textcolor: string,
        tag1: string,
        tag2: string,
        type: string,
        displaymode: string,
        behaviours: {label: string, value: string, isdefault: boolean}[],
    },
    counts: {active: number, complete: number, other: number, cohorts: number},
    // What the viewer is told of the courses (local\usage_access).
    courseaccess: AccessWord,
    competencies: TemplateCompetency[],
    links: {canassignroles: boolean, cancohortpage: boolean, canuserpage: boolean, canenrolpage: boolean},
};

/** The answer about a template: nothing else is told of one the viewer does not have. */
export type DetailAnswer = {found: false} | ({found: true} & TemplateDetail);

/** What local_dimensions_set_template_visibility and local_dimensions_duplicate_template answer. */
export type VisibilityAnswer = {success: boolean, visible: boolean};
export type DuplicateAnswer = {id: number, duedatecleared: boolean};

/**
 * A place in a template's order, by its two neighbours: the one before it, 0 for the start; and the one after it, asked for when
 * the other is not there. Null is not known, and nothing comes after the last one.
 */
export type Spot = {after: number | null, before: number | null};

/** How the competencies are drawn: in the plan's order, or under their structures. */
export type RowsBy = 'plan' | 'structure';

/** A course of a competency, its address '' when that is not of this site. */
export type CourseRow = {id: number, name: string, code: string, url: string, hidden: boolean};

/** The courses of a competency, as far as they were read. `rows` are those of before while they are read again. */
export type CourseList = {status: 'reading' | 'again' | 'ready' | 'failed', rows: CourseRow[], total: number};

/** What the end of a competency's row says of its courses; null for a viewer who is told of none. */
export type CourseEnd = {kind: 'some', count: number}
    // None, in which words, and whether that is worth an alert.
    | {kind: 'none', words: string, alert: boolean} | null;

/** What is done to a competency of a template: it goes elsewhere, leaves, or comes back. */
export type Change = ({does: 'place'} & Spot) | {does: 'remove'} | ({does: 'put', competency: TemplateCompetency} & Spot);

/** A change of a template's competencies that is being written, by its number. */
export type Laid = {serial: number, id: number} & Change;

/** What the services that change a template's competencies answer (local\template_order). `order` is what is stored by then. */
export type PlaceAnswer = {status: 'placed' | 'same' | 'gone' | 'changed', order: number[]};
export type RemoveAnswer = {removed: {id: number, afterid: number, beforeid: number | null}[], order: number[]};
export type AddAnswer = {results: {id: number, status: 'added' | 'already' | 'hidden' | 'gone'}[], order: number[]};

/** Where the list is of: the whole site, one context, or the category the hub was entered from and stays in. */
export type Scope = {kind: 'whole'}
    | {kind: 'context', contextid: number, context: HubContext}
    | {kind: 'locked', contextid: number, context: HubContext};

/** What the list is asked for. `has` is the competencies its templates hold, every one of them. */
export type Asked = {scope: Scope, has: {id: number, name: string}[], withhidden: boolean, sort: Sort};

/**
 * The list, as far as it was read. `currentid` is the open template it was asked with, which the server lists though hidden: the
 * next page is asked with the same one. `more` is the next page on its way, and `morefailed` one that did not come: the rows stand.
 */
export type ListState = {
    asked: Asked,
    currentid: number,
    rows: TemplateRow[],
    groups: Group[],
    total: number,
    hidden: number,
    hiddenmatching: number,
    cancreate: boolean,
    status: 'ready' | 'reading' | 'more' | 'failed' | 'morefailed',
};

/**
 * The open template. `detail` is the last one read, which stays drawn until the next one's comes: it may be another than `id`.
 * `serial` is the reading waited for, so that an answer to another is told.
 */
export type DetailState = {id: number, serial: number, status: 'ready' | 'reading' | 'failed', detail: TemplateDetail | null};

/** A visibility being written: what it is to be, and which write. */
export type Flying = {visible: boolean, serial: number};

/** The tab. */
export type State = {
    list: ListState,
    detail: DetailState,
    // The competency the panel describes, null for the template.
    competency: number | null,
    // How many choices the person made: what comes late for somebody who chose again since is told, and takes nothing.
    serial: number,
    flying: Record<number, Flying>,
    // What is being written of the templates' competencies, each template's in the order it was asked.
    ordering: Record<number, Laid[]>,
};

/** What the page is drawn with. A list or a template the server could not read is null, and is asked for. */
export type Start = {asked: Asked, page: ListPage | null, detail: TemplateDetail | null};

/** What a window of the page's script changed (the document's event local_dimensions:plans-changed). */
export type PlansChange = {
    what: 'saved' | 'deleted' | 'competencies' | 'competency' | 'people' | 'imported',
    templateid: number,
    created: boolean,
    token: number | null,
};
