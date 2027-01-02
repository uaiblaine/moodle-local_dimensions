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
 * The competencies of the open template whose courses are shown under them, and those courses.
 *
 * The number of a row came with the template and its courses are read as it is opened, by the same rule (competency_usage). One
 * that is another by then is put in the row; and courses read before the number changed are read again, so the two are never told
 * apart for long. So is what the panel and the window of the uses read: the last answer has the word, wherever it was asked.
 *
 * What was read is kept while the template stays open, until forget(): the person asked for all of it anew, or something was
 * linked. What is open then is read again under what it shows.
 *
 * @module     local_dimensions/plans/usecourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {notifyError} from '../hubv2/amd';
import {track} from '../hubv2/pending';
import type {Labels} from '../hubv2/strings';
import {COURSES_MOST, NO_COURSES, coursesIn} from './courses';
import {readUsage} from './repository';
import {NONE, drawnDetail} from './store';
import type {CourseList} from './types';
import type {Plans} from './useplans';
import type {Uses} from './useuses';

/** What the hook works with. */
export type CoursesHost = {
    labels: Labels,
    plans: Pick<Plans, 'state' | 'now' | 'change' | 'readTemplate'>,
    // Where the chosen competency is used, as the panel has it.
    uses: Pick<Uses, 'state' | 'confirm'>,
    // Says something to a screen reader.
    say: (message: string) => void,
};

/** What is open and what was read, of one template. */
type Kept = {of: number, opened: number[], lists: Record<number, CourseList>};

/** The courses under the competencies, and what changes them. What changes them is the same on every draw. */
export type Courses = {
    // The open competencies, and the courses of those that were asked about.
    opened: number[],
    lists: Record<number, CourseList>,
    // Open a competency or close it; the other of the two when it is not said which.
    toggle: (competency: number, open?: boolean) => void,
    // Ask again for what could not be read.
    retry: (competency: number) => void,
    // Something may be another now: nothing that was read holds.
    forget: () => void,
    // Take how many courses a competency has by an answer given elsewhere.
    take: (competency: number, count: number) => void,
};

/**
 * What reads them.
 *
 * @param {Function} at What it works with, as of now.
 * @param {Function} draw Draws what is kept.
 * @returns {object} It, with what compares it with the template as that is drawn.
 */
const createCourses = (at: () => CoursesHost, draw: (kept: Kept) => void): Omit<Courses, 'opened' | 'lists'>
    & {compare: () => void} => {
    let kept: Kept = {of: NONE, opened: [], lists: {}};
    let asks = 0;
    const last = new Map<number, number>();

    /**
     * Change what is kept.
     *
     * @param {object} change What is another.
     * @returns {void}
     */
    const put = (change: Partial<Kept>): void => {
        kept = {...kept, ...change};
        draw(kept);
    };

    /**
     * How many courses a competency of the open template has.
     *
     * @param {number} competency The competency.
     * @returns {number|null} How many; null for one that is not there, and for who is told of none.
     */
    const countOf = (competency: number): number | null => drawnDetail(at().plans.now())?.detail.competencies
        .find(({id}) => id === competency)?.coursecount ?? null;

    /**
     * Close a competency, with what was read of it.
     *
     * @param {Array} gone Which.
     * @returns {void}
     */
    const drop = (gone: number[]): void => {
        gone.forEach((id) => last.delete(id));
        put({opened: kept.opened.filter((id) => !gone.includes(id)),
            lists: Object.fromEntries(Object.entries(kept.lists).filter(([id]) => !gone.includes(Number(id))))});
    };

    /**
     * Take how many courses a competency has.
     *
     * @param {number} competency The competency.
     * @param {number} count How many.
     * @returns {void}
     */
    const take = (competency: number, count: number): void => {
        const now = countOf(competency);
        if (now !== null && now !== count) {
            at().plans.change({type: 'counted', id: at().plans.now().detail.id, competency, count});
        }
    };

    /**
     * Read the courses of a competency. What is shown of them stays until the answer comes.
     *
     * @param {number} competency The competency.
     * @returns {Promise<void>}
     */
    const read = async(competency: number): Promise<void> => {
        const turn = ++asks;
        const {of, lists: {[competency]: list = NO_COURSES}} = kept;
        const before = countOf(competency);
        last.set(competency, turn);
        put({lists: {...kept.lists, [competency]: {...list, status: list.status === 'failed' ? 'again' : 'reading'}}});
        const [answer] = await track('plancourses',
            readUsage([{competencyid: competency, kind: 'courses', limitnum: COURSES_MOST}]));
        if (last.get(competency) !== turn) {
            // It was asked about again, closed for good, or its template was left.
            return;
        }
        const {plans, uses, labels, say} = at();
        const told = answer?.summary.courses;
        if (!answer || !told) {
            put({lists: {...kept.lists, [competency]: {...list, status: 'failed'}}});
            say(labels.hubplans_courses_failed);
            return;
        }
        const detail = drawnDetail(plans.now())?.detail;
        if (told.access !== detail?.courseaccess) {
            // What the viewer is told of is another since: no number of the template holds.
            drop([competency]);
            await plans.readTemplate(of);
            return;
        }
        const now = countOf(competency);
        if (now !== before && now !== told.total) {
            // The template was read meanwhile, and this may be older than that.
            await read(competency);
            return;
        }
        put({lists: {...kept.lists, [competency]: {status: 'ready', rows: coursesIn(answer, window.location.origin),
            total: told.total}}});
        take(competency, told.total);
        if (uses.state.competencyid === competency) {
            uses.confirm('courses', {total: told.total, partial: false});
        }
    };

    /**
     * Read the courses of some competencies.
     *
     * @param {Array} some Which.
     * @returns {void}
     */
    const readAll = (some: number[]): void => some.forEach((id) => {
        read(id).catch(notifyError);
    });

    return {
        take,
        /**
         * Open a competency, or close it.
         *
         * @param {number} competency The competency.
         * @param {boolean} open Which.
         * @returns {void}
         */
        toggle: (competency, open = !kept.opened.includes(competency)) => {
            if (!open) {
                put({opened: kept.opened.filter((id) => id !== competency)});
                return;
            }
            put({opened: [...kept.opened.filter((id) => id !== competency), competency]});
            if (!kept.lists[competency] || kept.lists[competency].status === 'failed') {
                readAll([competency]);
            }
        },
        /**
         * Ask again for what was lost.
         *
         * @param {number} competency The competency.
         * @returns {void}
         */
        retry: (competency) => {
            if (kept.lists[competency]?.status === 'failed') {
                readAll([competency]);
            }
        },
        /**
         * Let go of what was read, and read what is open again.
         *
         * @returns {void}
         */
        forget: () => {
            drop(Object.keys(kept.lists).map(Number).filter((id) => !kept.opened.includes(id)));
            readAll(kept.opened);
        },
        /**
         * Let go of what is no longer true by the template that is drawn.
         *
         * @returns {void}
         */
        compare: () => {
            const of = drawnDetail(at().plans.now())?.detail.template.id ?? NONE;
            if (of !== kept.of) {
                last.clear();
                put({of, opened: [], lists: {}});
                return;
            }
            const asked = Object.entries(kept.lists).map(([id, list]) => ({id: Number(id), list, count: countOf(Number(id))}));
            const none = asked.filter(({count}) => count === null || count === 0).map(({id}) => id);
            if (none.length > 0) {
                drop(none);
            }
            const old = asked.filter(({id, list, count}) => !none.includes(id) && list.status === 'ready' && list.total !== count)
                .map(({id}) => id);
            if (old.length > 0) {
                drop(old.filter((id) => !kept.opened.includes(id)));
                readAll(old.filter((id) => kept.opened.includes(id)));
            }
        },
    };
};

/**
 * The courses under the competencies of the open template.
 *
 * @param {object} host What the hook works with.
 * @returns {object} They, and what changes them.
 */
export const useCourses = (host: CoursesHost): Courses => {
    const latest = useRef(host);
    latest.current = host;
    const [{opened, lists}, setKept] = useState<Kept>({of: NONE, opened: [], lists: {}});
    const ways = useMemo(() => createCourses(() => latest.current, setKept), []);
    const {plans: {state: {detail: {detail}, ordering}}, uses: {state: {competencyid, cells}}} = host;
    const {take, compare} = ways;
    useEffect(() => compare(), [detail, ordering, compare]);

    // What the panel read is newer than the template: it is asked for once that was read.
    const list = cells.courses?.status === 'ready' ? cells.courses.list : null;
    useEffect(() => {
        if (competencyid !== null && list) {
            take(competencyid, list.total);
        }
        // By the answer alone: what was counted since is newer.
    }, [list]);
    return useMemo(() => ({opened, lists, ...ways}), [opened, lists, ways]);
};
