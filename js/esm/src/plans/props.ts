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
 * What the page tells the Learning plans tab's workspace (classes/output/hub_plans.php props()).
 *
 * The list and the detail are the answers of local_dimensions_list_templates and local_dimensions_get_template, so that what came
 * with the page and what is read later are alike. Names are the plain spelling, which React writes as text; the description alone
 * is HTML, formatted by the server.
 *
 * @module     local_dimensions/plans/props
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {FrameFacts, HubContext, WayOut} from '../hubv2/types';

/** Where the tab is: the whole site, a context, or the category the hub was entered from, with what is below it. */
export type PropsScope = {kind: 'whole'} | {kind: 'context' | 'locked', contextid: number, context: HubContext};

/** A template of the list. */
export type PropsRow = {
    id: number,
    shortname: string,
    idnumber: string,
    contextid: number,
    visible: boolean,
    canmanage: boolean,
    competencycount: number,
    activeplans: number,
    /** 0 for none; its words are in the viewer's language and time zone, and whether it is past goes by the server's clock. */
    duedate: number,
    duedatetext: string,
    past: boolean,
    /** As #rrggbb or #rgb, '' for none. */
    bgcolor: string,
};

/** A context of the rows, in the order of the site's tree; the site has no name of its own. */
export type PropsGroup = {
    contextid: number, kind: 'system' | 'coursecat', categoryid: number, name: string, path: string, count: number,
};

/** The list's first page, and what is known of the rest. */
export type PropsList = {
    items: PropsRow[],
    groups: PropsGroup[],
    filters: {id: number, shortname: string}[],
    total: number,
    /** The hidden ones the viewer manages here, whatever is asked for; those of them that match. */
    hidden: number,
    hiddenmatching: number,
    cancreate: boolean,
};

/** A competency of the open template. */
export type PropsCompetency = {
    id: number, shortname: string, idnumber: string, frameworkid: number, frameworkname: string, path: string, taxonomy: string,
    bgcolor: string, canedit: boolean,
};

/** The open template. */
export type PropsDetail = {
    template: {
        id: number, shortname: string, idnumber: string,
        /** HTML. */
        description: string,
        visible: boolean, duedate: number, duedatelong: string, past: boolean,
        contextid: number, kind: 'system' | 'coursecat', categoryid: number, contextname: string, contextpath: string,
        canmanage: boolean, canread: boolean, bgcolor: string, textcolor: string, tag1: string, tag2: string, type: string,
        displaymode: string, behaviours: {label: string, value: string, isdefault: boolean}[],
    },
    counts: {active: number, complete: number, other: number, cohorts: number},
    competencies: PropsCompetency[],
    links: {canassignroles: boolean, cancohortpage: boolean, canuserpage: boolean, canenrolpage: boolean},
};

/** What the store begins with: what the list was asked for, its first page, and the open template, null where there is none. */
export type PropsStart = {
    asked: {scope: PropsScope, has: {id: number, name: string}[], withhidden: boolean, sort: 'name' | 'due'},
    page: PropsList,
    detail: PropsDetail | null,
};

/** The props. */
export type PlansProps = {
    app: 'plans',
    start: PropsStart,
    /** The context both tabs share, which is the scope's own unless the whole site is shown. */
    context: HubContext,
    pagesize: number,
    /** Whether the address names a template that is not here; which way it is not is never told. */
    linkgone: boolean,
    /** What the panes were saved at, for the first paint: 0 for a width nobody chose, null for a panel nobody hid nor showed. */
    panes: {outline: number, panel: number, panelhidden: boolean | null},
    wayout: WayOut,
    frame: FrameFacts,
    rtl: boolean,
};
