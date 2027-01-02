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
 * The server of a competency's links, for the tests of its window: the nine services, as they answer. What they leave out or say
 * otherwise than one would think is here: a course linked twice is answered as a new one, the count of what can be linked is not
 * narrowed by what is on screen, removing what is not there is no error, and an outcome of what is not there is one. A new link
 * that core has no room for, in a course that is not linked or under a hidden structure, is refused as a mistake in the program.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {CourseLinkRow, ModuleLinkRow} from '../../src/hubv2/types';

/** What core/ajax rejects with when nobody answered. */
export const LOST = new Error('HTTP 504: Gateway Timeout');

/** An activity. */
export type FakeActivity = {
    cmid: number, name: string, modtype: string, completes: boolean, shared: number,
    // What completing it does once it is linked, null while it is not.
    outcome: number | null,
};

/** A course. */
export type FakeCourse = {
    id: number, fullname: string, shortname: string, idnumber: string, visible: boolean, completes: boolean,
    // Whether the viewer may change its links, and set its completion.
    manages: boolean, edits: boolean,
    outcome: number | null,
    activities: FakeActivity[],
};

/** The services. */
type Service = 'get_competency_links' | 'get_competency_module_links' | 'search_linkable_courses' | 'link_competency_course'
    | 'link_competency_module' | 'unlink_competency_course' | 'unlink_competency_module' | 'set_course_link_outcome'
    | 'set_module_link_outcome';

/** What a service is asked. */
type Args = {
    competencyid: number, courseid: number, cmid: number, query: string, excludecourseids: string, limitnum: number,
    onlycourseid?: number, ruleoutcome: number,
};

/** What becomes of one request: refused, or done or not with no answer. */
export type Fate = {refuse: {errorcode: string, message: string}} | {lose: 'before' | 'after'} | null;

/** The server. */
export type LinksServer = ReturnType<typeof linksServer>;

const ORIGIN = 'http://localhost';

/** What core refuses with when there is no such row, on a site that shows no debugging: no table is named. */
export const GONE = {errorcode: 'invalidrecordunknown', message: 'Can\'t find data record in database.'};

/** What core refuses with when it takes what was asked for a mistake in the program. */
export const FAULT = {errorcode: 'codingerror', message: 'Coding error detected, it must be fixed by a programmer.'};

/**
 * A course.
 *
 * @param {number} id Its number.
 * @param {object} more What differs.
 * @returns {object} The course.
 */
export const course = (id: number, more: Partial<FakeCourse> = {}): FakeCourse => ({
    id, fullname: `Course ${String(id).padStart(3, '0')}`, shortname: `C${id}`, idnumber: `N-${id}`, visible: true, completes: true,
    manages: true, edits: true, outcome: null, activities: [], ...more,
});

/**
 * An activity.
 *
 * @param {number} cmid Its number.
 * @param {object} more What differs.
 * @returns {object} The activity.
 */
export const activity = (cmid: number, more: Partial<FakeActivity> = {}): FakeActivity => ({
    cmid, name: `Activity ${cmid}`, modtype: 'Assignment', completes: true, shared: 0, outcome: null, ...more,
});

/**
 * Build it.
 *
 * @param {Array} courses The courses.
 * @param {string} origin The page's origin.
 * @returns {object} The server.
 */
export const linksServer = (courses: FakeCourse[], origin: string = ORIGIN) => {
    const state = {
        courses,
        // Whether the structure is visible.
        canlink: true,
        // What becomes of a request, asked of each; and what it waits for first.
        fate: null as ((service: Service, args: Args) => Fate) | null,
        wait: null as ((service: Service, args: Args) => Promise<unknown> | null) | null,
    };
    const log: string[] = [];
    const fold = (text: string): string => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const of = (id: number): FakeCourse => {
        const one = state.courses.find((each) => each.id === id);
        if (!one) {
            throw GONE;
        }
        return one;
    };
    const holder = (cmid: number): [FakeCourse, FakeActivity] => {
        const one = state.courses.find((each) => each.activities.some((every) => every.cmid === cmid));
        if (!one) {
            throw GONE;
        }
        return [one, one.activities.find((every) => every.cmid === cmid) as FakeActivity];
    };
    const row = (one: FakeCourse): CourseLinkRow => ({
        courseid: one.id, fullname: one.fullname, shortname: one.shortname, visible: Number(one.visible),
        ruleoutcome: one.outcome ?? 0, modulecount: one.activities.filter(({outcome}) => outcome !== null).length,
        hascompletion: Number(one.completes), canmanage: Number(one.manages), courseurl: `${origin}/course/view.php?id=${one.id}`,
        ...(one.edits ? {completionurl: `${origin}/course/completion.php?id=${one.id}`} : {}),
    });
    const modulerow = (one: FakeCourse, each: FakeActivity): ModuleLinkRow => ({
        cmid: each.cmid, name: each.name, modtype: each.modtype, ruleoutcome: each.outcome ?? 0,
        hascompletion: Number(each.completes), sharedcount: each.shared, canmanage: Number(one.manages),
        ...(one.edits ? {
            editurl: `${origin}/course/modedit.php?update=${each.cmid}`,
            competenciesurl: `${origin}/course/modedit.php?update=${each.cmid}&showonly=competenciessection`,
        } : {}),
    });
    const found = (query: string, islinked: boolean): FakeCourse[] => state.courses
        .filter((one) => (one.outcome !== null) === islinked
            && [one.fullname, one.shortname, one.idnumber].some((text) => fold(text).includes(fold(query))))
        .sort((one, other) => one.fullname.localeCompare(other.fullname) || one.id - other.id);
    const page = (all: FakeCourse[], {excludecourseids, limitnum}: Args): FakeCourse[] => {
        const out = new Set(excludecourseids.split(',').map(Number));
        return all.filter(({id}) => !out.has(id)).slice(0, Math.min(limitnum, 100));
    };
    const does: Record<Service, (args: Args) => unknown> = {
        'get_competency_links': (args) => {
            const all = found(args.query, true).filter(({id}) => args.onlycourseid === undefined || id === args.onlycourseid);
            return {items: page(all, args).map(row), total: all.length, canlink: state.canlink};
        },
        'search_linkable_courses': (args) => {
            const all = found(args.query, false).filter(({visible, manages}) => visible && manages);
            return {items: page(all, args).map(({id, fullname, shortname}) =>
                ({id, fullname, shortname, courseurl: `${origin}/course/view.php?id=${id}`})), total: all.length};
        },
        'get_competency_module_links': ({courseid}) => {
            const one = of(courseid);
            return {
                linked: one.activities.filter(({outcome}) => outcome !== null).map((each) => modulerow(one, each)),
                available: one.activities.filter(({outcome}) => outcome === null)
                    .map(({cmid, name, modtype}) => ({cmid, name, modname: 'assign', modtype})),
                canmanage: one.manages,
            };
        },
        'link_competency_course': ({courseid}) => {
            const one = of(courseid);
            if (!state.canlink) {
                throw FAULT;
            }
            one.outcome ??= 1;
            return {...row(one), modulecount: 0};
        },
        'link_competency_module': ({cmid}) => {
            const [one, each] = holder(cmid);
            if (one.outcome === null) {
                throw FAULT;
            }
            each.outcome ??= 1;
            return {cmid, name: each.name, modname: 'assign', ruleoutcome: each.outcome, canmanage: Number(one.manages)};
        },
        'unlink_competency_course': ({courseid}) => {
            const one = of(courseid);
            const success = one.outcome !== null;
            one.outcome = null;
            one.activities.forEach((each) => {
                each.outcome = null;
            });
            return {success};
        },
        'unlink_competency_module': ({cmid}) => {
            const [, each] = holder(cmid);
            const success = each.outcome !== null;
            each.outcome = null;
            return {success};
        },
        'set_course_link_outcome': ({courseid, ruleoutcome}) => {
            const one = of(courseid);
            if (one.outcome === null) {
                throw GONE;
            }
            one.outcome = ruleoutcome;
            return {success: true};
        },
        'set_module_link_outcome': ({cmid, ruleoutcome}) => {
            const [, each] = holder(cmid);
            if (each.outcome === null) {
                throw GONE;
            }
            each.outcome = ruleoutcome;
            return {success: true};
        },
    };
    return {
        state, log,
        /** The requests since the last time it was asked. */
        sent: (): string[] => log.splice(0),
        of,
        /**
         * Answer one request.
         *
         * @param {string} methodname The service.
         * @param {object} given Its arguments.
         * @returns {Promise} Its answer.
         */
        serve: async(methodname: string, given: Record<string, unknown>): Promise<unknown> => {
            const service = methodname.replace('local_dimensions_', '') as Service;
            const args = given as Args;
            const what = args.cmid ?? args.courseid ?? (args.onlycourseid === undefined ? args.query : `only ${args.onlycourseid}`);
            log.push(`${service} ${what}${args.ruleoutcome === undefined ? '' : ` = ${args.ruleoutcome}`}`);
            await state.wait?.(service, args);
            const fate = state.fate?.(service, args) ?? null;
            if (fate && 'refuse' in fate) {
                throw fate.refuse;
            }
            const answer = fate?.lose === 'before' ? null : does[service](args);
            if (fate) {
                throw LOST;
            }
            return answer;
        },
    };
};
