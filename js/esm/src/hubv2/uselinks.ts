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
 * The links of one competency, from the press to the last answer: every request of the window "Link courses and activities"
 * (LinksWindow.tsx), what is written of each link (rowwrites.ts) and what the two lists hold (courselinks.ts, linkables.ts).
 *
 * Each change is written at once. What is read and what is written may cross, so a reading of the list is asked again when a link
 * was made or removed after it was asked for, and one that is of before an outcome does not take it back.
 *
 * It outlives its window: a write that is out when the window closes goes on, with what waited after it, and what went wrong with
 * it is told where the person is. Once the last has ended, and only when something was written, the competency is read again.
 *
 * What was written ends the offer to undo the last move, at the first write and once: a later one may come when the window is gone
 * and somebody has moved something since.
 *
 * @module     local_dimensions/hubv2/uselinks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {
    NO_LINKS, PAGE, PAGE_MAX, activityJoined, activityLink, activityOutcome, activityParted, asked, countsOf, courseLink, isLinked,
    isWhole, joined, led, neverHappens, paged, parted, reopened, reread, searched, shownCourses, toggled, unread, withActivities,
    withLink,
} from './courselinks';
import type {CourseLink, Linked, Step} from './courselinks';
import * as choices from './linkables';
import type {Linkables} from './linkables';
import {isGone, isRefusal, reasonOf} from './moves';
import {track} from './pending';
import {
    courseLinks, linkCourse, linkModule, linkableCourses, moduleLinks, setCourseOutcome, setModuleOutcome, unlinkCourse,
    unlinkModule,
} from './repository';
import {IDLE, ask as askWrite, ended, isUnsettled, judge} from './rowwrites';
import type {Command, End, Found, Writes} from './rowwrites';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import type {ActivityChoice, CourseLinkRow, StructureNode} from './types';
import type {Moves} from './usemoves';
import {useWhenGone} from './whengone';

/** The two lists. */
export type LinksTab = 'linked' | 'add';

/** What a write is of: a course, or an activity of one. */
export type Target = {kind: 'course', id: number} | {kind: 'activity', id: number, course: number};

/** What the window draws. */
export type LinksState = {
    linked: Linked,
    linkable: Linkables,
    // By keyOf(); a link nothing was asked of has none.
    writes: Record<string, Writes>,
    // The last thing to say, another object each time.
    said: {words: string},
};

/** The links of one competency, and what is done to them. */
export type LinksSession = {
    state: () => LinksState,
    subscribe: (heard: () => void) => () => void,
    // Read the beginning of the linked courses, and of what can be linked where the window opens on that. Only the list in sight
    // is told.
    start: (first?: LinksTab) => void,
    // Change the text of a list's search, and look for it once it has rested.
    type: (tab: LinksTab, text: string) => void,
    find: (tab: LinksTab) => void,
    more: (tab: LinksTab) => void,
    // Read once more what a list shows: the linked courses in any case, with those that are open, since the other list's rows say
    // whether they are linked. What nobody answered stays said until a reading has what is stored of it.
    again: (tab: LinksTab) => void,
    // Read again what could not be read.
    retry: (tab: LinksTab) => void,
    // A list comes into sight: it is read when it was not, or when it is known to be old.
    show: (tab: LinksTab) => void,
    toggle: (course: number) => void,
    // Read a course's activities again after they could not be.
    reopen: (course: number) => void,
    // Lead to a course that was linked in the other list.
    lead: (course: number) => void,
    link: (target: Target, name: string) => void,
    outcome: (target: Target, name: string, value: number) => void,
    remove: (target: Target, name: string) => void,
    // Send again what nobody answered.
    resend: (target: Target) => void,
    // The names of the links of which something waits, or of which it is not known what became.
    unsettled: () => string[],
};

/** A window. */
export type LinksLayer = {serial: number, id: number, name: string, first: LinksTab, session: LinksSession};

/** What it needs of the workspace, read when it is needed. */
export type LinksHost = {
    // Read a competency again once something of it was written, and what is said of the structure with it. Never rejects.
    reread: (id: number) => Promise<void>,
    // It is not there any more: take it out of the tree and tell it.
    gone: (id: number, name: string) => void,
};

/** The links of a workspace. */
export type Links = {
    layer: LinksLayer | null,
    // Whether a window is open as of this moment, and not as last drawn.
    open: () => boolean,
    // Whether something is being written, as last drawn; busy() is the answer of this moment.
    working: boolean,
    busy: () => boolean,
    // `visible` says whether the structure is, since a hidden one takes no new link; `first`, the list the window is to open on.
    ask: (node: Pick<StructureNode, 'id' | 'shortname'>, visible: boolean, first?: LinksTab) => void,
    close: () => void,
};

/** What is known of a link: its outcome, and a course's whole one. */
type Known = {outcome?: number, row?: CourseLinkRow};

/** What a session needs from outside. */
type Outside = {
    labels: Labels,
    competency: {id: number, name: string},
    visible: boolean,
    // Something is about to be written for the first time.
    onFirst: () => void,
    // How many writes are out changed.
    onWorking: (change: 1 | -1) => void,
    // Tell what went wrong once the window is gone.
    onLate: (words: string) => void,
    onGone: () => void,
    // The window is gone and the last write has ended.
    onSettled: () => void,
};

/**
 * What a write of a link is kept under.
 *
 * @param {object} target The link.
 * @returns {string} The key.
 */
export const keyOf = ({kind, id}: Pick<Target, 'kind' | 'id'>): string => `${kind}:${id}`;

/**
 * Send one command.
 *
 * @param {number} competency The competency.
 * @param {object} target The link.
 * @param {object} command What is asked of it.
 * @returns {Promise} Resolves with how it ended, and with what a new link is.
 */
const send = async(competency: number, target: Target, command: Command):
Promise<{end: End, row?: CourseLinkRow, outcome?: number}> => {
    const iscourse = target.kind === 'course';
    try {
        switch (command.kind) {
            case 'link':
                return iscourse ? {end: {kind: 'stored'}, row: {...await linkCourse(competency, target.id), modulecount: null}}
                    : {end: {kind: 'stored'}, outcome: await linkModule(competency, target.id)};
            case 'remove':
                return {end: {kind: await (iscourse ? unlinkCourse : unlinkModule)(competency, target.id) ? 'stored' : 'gone'}};
            default: {
                const isstored = await (iscourse ? setCourseOutcome : setModuleOutcome)(competency, target.id, command.value);
                return {end: isstored ? {kind: 'stored'} : {kind: 'lost', read: false}};
            }
        }
    } catch (error) {
        if (!isRefusal(error)) {
            return {end: {kind: 'lost', read: false}};
        }
        if (isGone(error) && command.kind !== 'link') {
            return {end: {kind: 'gone'}};
        }
        const isfault = (error as {errorcode?: string}).errorcode === 'codingerror';
        return {end: {kind: 'refused', words: reasonOf(error), isfault}};
    }
};

/**
 * The links of one competency.
 *
 * @param {object} outside What it needs.
 * @returns {object} What the window calls, and what the workspace does with it.
 */
export const linksSession = (outside: Outside): LinksSession & {close: () => void} => {
    const {labels, competency: {id: competency}} = outside;
    const {origin} = window.location;
    let state: LinksState = {
        linked: {...NO_LINKS, canlink: outside.visible ? null : false}, linkable: choices.NO_CHOICES, writes: {}, said: {words: ''},
    };
    const listeners = new Set<() => void>();
    // What was asked of, by the same keys as the writes, with the names it was asked under.
    const subjects: Record<string, {target: Target, name: string}> = {};
    let written = false;
    let closed = false;
    // The last reading of each list, and of each course's activities; an answer to an earlier one is let go of.
    const asks = {linked: 0, add: 0};
    const opened: Record<number, number> = {};
    // What happens has a number. A link's is that of its last write; a list's, that of the last link made or removed in it.
    let clock = 0;
    const stamps: Record<string, number> = {};
    const changes: Record<string, number> = {};

    /**
     * Whether what is said of a write is of a link that ended without it: an activity's goes with its course's, and a course that
     * is known not to be linked has no outcome to set and nothing to remove.
     *
     * @param {string} key The link's.
     * @param {object} writes Its writes.
     * @returns {boolean} Whether it is.
     */
    const isMoot = (key: string, {out, told}: Writes): boolean => {
        const {target} = subjects[key];
        return out === null && told !== null && !isLinked(state.linked, target.kind === 'activity' ? target.course : target.id)
            && (target.kind === 'activity' || (told.kind === 'unknown' && told.command.kind !== 'link'));
    };

    /**
     * Say no more of some writes. That one of them was never answered is not forgotten: it may still be carried out.
     *
     * @param {Function} which Whether a link's is one.
     * @returns {object} The writes.
     */
    const hushed = (which: (key: string, writes: Writes) => boolean): LinksState['writes'] => {
        const some = Object.entries(state.writes).filter(([key, writes]) => which(key, writes));
        return some.length === 0 ? state.writes
            : {...state.writes, ...Object.fromEntries(some.map(([key, writes]) => [key, {...writes, told: null}]))};
    };

    /**
     * Change what is drawn. Nothing goes on being said of a link that ended with another.
     *
     * @param {object} change What changes.
     * @returns {void}
     */
    const put = (change: Partial<LinksState>): void => {
        state = {...state, ...change};
        state = {...state, writes: hushed(isMoot)};
        listeners.forEach((heard) => heard());
    };

    /**
     * Change the list of the linked courses.
     *
     * @param {object} linked The next one.
     * @returns {void}
     */
    const putLinked = (linked: Linked): void => put({linked});

    /**
     * Say something.
     *
     * @param {string} words The words.
     * @returns {void}
     */
    const say = (words: string): void => put({said: {words}});

    /**
     * Whether what is known of a link is newer than a reading.
     *
     * @param {string} kind A course's, or an activity's.
     * @param {number} since When the reading was asked for.
     * @returns {Function} Answers for one.
     */
    const newerThan = (kind: Target['kind'], since: number) => (id: number): boolean => {
        const key = keyOf({kind, id});
        return Boolean(state.writes[key]?.out) || (stamps[key] ?? 0) > since;
    };

    /**
     * Say no more that some links were never answered: what is stored of them was read since.
     *
     * @param {string} kind Courses', or activities'.
     * @param {number} since When the reading was asked for.
     * @param {Function} has Whether the reading tells of one.
     * @returns {object} The writes.
     */
    const answered = (kind: Target['kind'], since: number, has: (target: Target) => boolean): LinksState['writes'] =>
        hushed((key, {told}) => {
            const {target} = subjects[key];
            return told?.kind === 'unknown' && target.kind === kind && has(target) && !newerThan(kind, since)(target.id);
        });

    /**
     * Read all that is shown of the list once more, a request for each hundred.
     *
     * @param {string} query The text.
     * @param {number} wanted How many rows.
     * @returns {Promise} Resolves with them.
     */
    const readShown = async(query: string, wanted: number): Promise<Parameters<typeof paged>[1]> => {
        const courses: CourseLink[] = [];
        for (;;) {
            const limit = Math.min(PAGE_MAX, wanted - courses.length);
            const answer = await courseLinks(competency, {query, exclude: courses.map(({id}) => id), limit});
            courses.push(...answer.items.map((row) => courseLink(row, origin)));
            const done = answer.items.length < limit;
            if (done || courses.length >= wanted) {
                return {courses, total: answer.total, canlink: answer.canlink, done};
            }
        }
    };

    /**
     * What a reading of the linked courses says once it is here.
     *
     * @param {string} step What it was for.
     * @returns {string} The words, '' for nothing.
     */
    const foundWords = (step: Step): string => {
        const {query, total} = state.linked;
        if (step === 'first' && query !== '') {
            return fillCount(labels, 'hubv2_searchresults', total);
        }
        return total === 0 ? labels.central_links_nocourses : shownWords(countsOf(state.linked));
    };

    /**
     * How many rows are shown, of how many.
     *
     * @param {object} counts The numbers.
     * @returns {string} The words.
     */
    const shownWords = ({shown, total}: {shown: number, total: number}): string =>
        fillObject(labels.hubv2_usage_shown, {shown: String(shown), total: String(total)});

    /**
     * Read the linked courses: the beginning, the next page, or what is shown once more.
     *
     * @param {string} step What for.
     * @param {boolean} says Whether what was found is to be said: not under the other list.
     * @param {boolean} settles Whether it was asked for to know what is stored, of what nobody answered as well.
     * @returns {Promise} Resolves once read, or not.
     */
    const readLinked = async(step: Step, says: boolean = true, settles: boolean = false): Promise<void> => {
        const ask = ++asks.linked;
        putLinked(asked(state.linked, step));
        const {query} = state.linked;
        const shown = shownCourses(state.linked);
        const since = clock;
        try {
            const page = step === 'again' ? await readShown(query, Math.max(PAGE, shown.length))
                : await courseLinks(competency, {query, exclude: shown, limit: PAGE}).then(({items, ...rest}) =>
                    ({...rest, courses: items.map((row) => courseLink(row, origin)), done: items.length < PAGE}));
            if (ask !== asks.linked) {
                return;
            }
            if ((changes.courses ?? 0) > since) {
                await readLinked(step, says, settles);
                return;
            }
            const read = new Set(page.courses.map(({id}) => id));
            const iswhole = isWhole(state.linked, page);
            put({
                linked: (step === 'again' ? reread : paged)(state.linked, page, newerThan('course', since)),
                writes: settles ? answered('course', since, ({id}) => iswhole || read.has(id)) : state.writes,
            });
            if (says) {
                say(foundWords(step));
            }
        } catch (error) {
            if (ask !== asks.linked) {
                return;
            }
            if (isGone(error)) {
                outside.onGone();
                return;
            }
            putLinked(unread(state.linked));
            say(labels.hubv2_links_unread);
        }
    };

    /**
     * Read the courses that can be linked: the beginning, the next page, or how many there are by now.
     *
     * @param {string} step Which.
     * @param {boolean} settles Whether it was asked for to know what is stored, of what nobody answered as well.
     * @returns {Promise} Resolves once read, or not.
     */
    const readLinkable = async(step: Step, settles: boolean = false): Promise<void> => {
        const ask = ++asks.add;
        put({linkable: choices.asked(state.linkable, step)});
        const {query, rows} = state.linkable;
        const since = clock;
        try {
            const {items, total} = await linkableCourses(competency, query, rows.map(({id}) => id), choices.PAGE);
            if (ask !== asks.add) {
                return;
            }
            if ((changes.courses ?? 0) > since) {
                await readLinkable(step, settles);
                return;
            }
            put({
                linkable: choices.paged(state.linkable, {items, total, done: items.length < choices.PAGE}),
                writes: settles ? answered('course', since, (target) => items.some(({id}) => id === target.id)) : state.writes,
            });
            const counts = choices.countsOf(state.linkable, (id) => isLinked(state.linked, id));
            const isempty = counts.total === 0 && query === '';
            say(step === 'first' && query !== '' ? fillCount(labels, 'hubv2_searchresults', counts.total)
                : (isempty && labels.hubv2_links_nochoice) || shownWords(counts));
        } catch {
            if (ask === asks.add) {
                put({linkable: choices.unread(state.linkable)});
                say(labels.hubv2_links_unread);
            }
        }
    };

    /**
     * Read a course's activities, for one that was opened, or after one of them was linked or removed.
     *
     * @param {number} course The course.
     * @param {boolean} says Whether what was found is to be said: not after a write, whose own words are.
     * @param {boolean} settles Whether it was asked for to know what is stored, of what nobody answered as well.
     * @returns {Promise} Resolves with the words for a course whose activities could not be read, '' for none.
     */
    const readActivities = async(course: number, says: boolean, settles: boolean = false): Promise<string> => {
        const ask = opened[course] = (opened[course] ?? 0) + 1;
        const since = clock;
        const answer = await moduleLinks(competency, course).catch(() => null);
        if (ask !== opened[course]) {
            return '';
        }
        if ((changes[`in:${course}`] ?? 0) > since) {
            return readActivities(course, says, settles);
        }
        put({
            linked: withActivities(state.linked, course, answer && {
                linked: answer.linked.map((row) => activityLink(row, origin)),
                available: answer.available.map(({cmid, name, modtype}): ActivityChoice => ({id: cmid, name, type: modtype})),
                canmanage: answer.canmanage,
            }, newerThan('activity', since)),
            writes: settles && answer ? answered('activity', since, (target) =>
                target.kind === 'activity' && target.course === course) : state.writes,
        });
        const {name = '', count = 0} = state.linked.links[course] ?? {};
        const failure = answer ? '' : `${name}: ${labels.hubv2_links_unread_activities}`;
        if (says && !closed) {
            const there = count ? fillCount(labels, 'hubv2_links_count', count) : labels.hubv2_links_noactivity;
            say(failure || `${name}: ${there}`);
        }
        return failure;
    };

    /**
     * Read what the server has of one link.
     *
     * @param {object} target The link.
     * @returns {Promise} Resolves with it, and with a course's link; null when it could not be read.
     */
    const look = async(target: Target): Promise<{found: Found, row?: CourseLinkRow} | null> => {
        try {
            if (target.kind === 'course') {
                const [row] = (await courseLinks(competency, {only: target.id})).items;
                return {found: {linked: Boolean(row), outcome: row?.ruleoutcome ?? 0}, row};
            }
            const row = (await moduleLinks(competency, target.course)).linked.find(({cmid}) => cmid === target.id);
            return {found: {linked: Boolean(row), outcome: row?.ruleoutcome ?? 0}};
        } catch {
            return null;
        }
    };

    /**
     * Take what is stored of a link into the lists.
     *
     * @param {object} target The link.
     * @param {boolean} islinked Whether there is one.
     * @param {object} known What is known of it: its outcome, and the course's whole link.
     * @param {boolean} stays Whether the row of one that is not there stays, to say so.
     * @returns {void}
     */
    const settle = (target: Target, islinked: boolean, {outcome, row}: Known, stays: boolean): void => {
        const {linked} = state;
        if (target.kind === 'activity') {
            const {id, course} = target;
            const link = linked.open[course]?.linked.find((one) => one.id === id);
            if (!islinked) {
                putLinked(activityParted(linked, course, id, stays));
            } else if (link && !link.gone) {
                putLinked(outcome === undefined ? linked : activityOutcome(linked, course, id, outcome));
            } else {
                putLinked(activityJoined(linked, course, id, outcome ?? 0));
            }
            return;
        }
        const {id} = target;
        const waslinked = isLinked(linked, id);
        if (!islinked) {
            put({
                linked: parted(linked, id, stays),
                linkable: waslinked ? choices.turned(state.linkable, id, false) : state.linkable,
            });
        } else if (waslinked) {
            putLinked(outcome === undefined ? linked : withLink(linked, id, {outcome}));
        } else if (row) {
            put({linked: joined(linked, courseLink(row, origin)), linkable: choices.turned(state.linkable, id, true)});
        }
    };

    /**
     * Whether the outcome stored of a link can never happen, as far as it is known. The row shows it, and the line says it.
     *
     * @param {object} target The link.
     * @returns {boolean} Whether it is so.
     */
    const isInVain = (target: Target): boolean => {
        const link = target.kind === 'course' ? state.linked.links[target.id]
            : state.linked.open[target.course]?.linked.find(({id}) => id === target.id);
        return link !== undefined && neverHappens(link, link.outcome);
    };

    /**
     * Look for why core took a new link for a mistake in the program, which its words then name: somebody unlinked the activity's
     * course, or hid the structure, since they were read. The window then shows what is so. Core asks for the rights first, so a
     * course that is not listed is not one that may no longer be read.
     *
     * @param {object} target The link that was refused.
     * @returns {Promise} Resolves with the words for it, '' when it was neither.
     */
    const lookBehind = async(target: Target): Promise<string> => {
        const course = target.kind === 'activity' ? target.course : target.id;
        const link = state.linked.links[course];
        const answer = await courseLinks(competency, {only: course}).catch(() => null);
        if (!answer) {
            return '';
        }
        if (target.kind === 'course') {
            if (!answer.canlink) {
                putLinked({...state.linked, canlink: false});
            }
            return answer.canlink ? '' : labels.hubv2_links_hiddenfw;
        }
        if (answer.items.length > 0 || !link) {
            return '';
        }
        changes.courses = ++clock;
        settle({kind: 'course', id: course}, false, {}, true);
        return `${link.name}: ${labels.hubv2_links_gone}`;
    };

    /**
     * What an end is in words, for the line of the window and for the message once it is gone.
     *
     * @param {object} target The link.
     * @param {object} command What was sent.
     * @param {object} end How it ended.
     * @returns {string} The words.
     */
    const wordsOf = (target: Target, command: Command, end: End): string => {
        const {name} = subjects[keyOf(target)];
        switch (end.kind) {
            case 'stored': {
                const words = command.kind === 'outcome' ? `${name}: ${labels.hubv2_links_saved}`
                    : fill(command.kind === 'link' ? labels.hubv2_links_made : labels.hubv2_links_unmade, name);
                return command.kind === 'remove' || !isInVain(target) ? words
                    : `${words.replace(/\.$/, '')}. ${labels.hubv2_links_never}.`;
            }
            case 'gone':
                return `${name}: ${labels.hubv2_links_gone}`;
            case 'refused':
                return `${name}: ${fill(labels.hubv2_links_notsaved, end.words)}`;
            default:
                return `${name}: ${labels.hubv2_links_unknown}`;
        }
    };

    /**
     * Send one command, and read what is stored when nobody answered it, or one before it. What waits is sent before anything is
     * read: the reading comes after the last.
     *
     * @param {object} target The link.
     * @param {object} command What is asked of it.
     * @param {boolean} doubt Whether an earlier one was never answered.
     * @returns {Promise} Resolves with how it ended, whether there is a link by now, and what is known of it; null for what is not.
     */
    const carryOut = async(target: Target, command: Command, doubt: boolean):
    Promise<{end: End, islinked: boolean, known: Known | null}> => {
        const {end, ...sent} = await send(competency, target, command);
        const isdoubtful = end.kind === 'lost' || doubt;
        const seen = isdoubtful && !state.writes[keyOf(target)].next ? await look(target) : null;
        const told = isdoubtful ? judge(command, end, seen?.found ?? null) : end;
        if (seen) {
            return {end: told, islinked: seen.found.linked, known: {outcome: seen.found.outcome, row: seen.row}};
        }
        const known = command.kind === 'outcome' ? {outcome: command.value} : sent;
        return {
            end: told, islinked: told.kind !== 'gone' && command.kind !== 'remove',
            known: told.kind === 'stored' || told.kind === 'gone' ? known : null,
        };
    };

    /**
     * Read the course of an activity that was linked or removed. Whether anything completes a new one comes with that reading, and
     * is said with the rest, unless something else was said since.
     *
     * @param {object} target The activity.
     * @param {number} course Its course.
     * @param {object} command What was done.
     * @returns {Promise} Resolves once read, or not.
     */
    const readAfter = async(target: Target, course: number, command: Command): Promise<void> => {
        const {said} = state;
        await readActivities(course, false);
        if (command.kind === 'link' && isInVain(target) && state.said === said && !closed) {
            say(wordsOf(target, command, {kind: 'stored'}));
        }
    };

    /**
     * Send what is out of a link, and what waits after it, one at a time.
     *
     * @param {object} target The link.
     * @returns {Promise} Resolves once nothing of it is out.
     */
    const run = async(target: Target): Promise<void> => {
        const key = keyOf(target);
        for (;;) {
            const {out: command, doubt} = state.writes[key];
            if (!command) {
                return;
            }
            const {end, islinked, known} = await carryOut(target, command, doubt);
            const why = command.kind === 'link' && end.kind === 'refused' && end.isfault ? await lookBehind(target) : '';
            stamps[key] = ++clock;
            if (command.kind !== 'outcome' || !islinked) {
                changes[target.kind === 'course' ? 'courses' : `in:${target.course}`] = clock;
            }
            if (known) {
                settle(target, islinked, known, end.kind === 'gone');
            }
            const next = ended(state.writes[key], end);
            put({writes: {...state.writes, [key]: next}});
            if (next.out) {
                continue;
            }
            const words = why || wordsOf(target, command, end);
            if (!closed) {
                say(words);
            } else if (end.kind !== 'stored') {
                outside.onLate(words);
            }
            if (target.kind === 'activity' && command.kind !== 'outcome' && end.kind === 'stored' && !closed) {
                // The other half of what the course shows: what else is to be said of a new link, and what can be linked again.
                track('links', readAfter(target, target.course, command)).catch(notifyError);
            }
        }
    };

    /**
     * Whether anything is being written.
     *
     * @returns {boolean} Whether it is.
     */
    const isWriting = (): boolean => Object.values(state.writes).some(({out}) => out !== null);

    /**
     * Ask something of a link.
     *
     * @param {object} target The link.
     * @param {string} name Its name.
     * @param {object} command What.
     * @returns {void}
     */
    const write = (target: Target, name: string, command: Command): void => {
        const key = keyOf(target);
        const before = state.writes[key] ?? IDLE;
        subjects[key] = {target, name};
        put({writes: {...state.writes, [key]: askWrite(before, command)}});
        if (before.out) {
            return;
        }
        if (!written) {
            written = true;
            outside.onFirst();
        }
        outside.onWorking(1);
        track('links', run(target)).catch(notifyError).finally(() => {
            outside.onWorking(-1);
            if (closed && !isWriting()) {
                outside.onSettled();
            }
        });
    };

    return {
        /**
         * What the window draws.
         *
         * @returns {object} It.
         */
        state: () => state,
        /**
         * Hear of each change.
         *
         * @param {Function} heard Called after each.
         * @returns {Function} Ends it.
         */
        subscribe: (heard) => {
            listeners.add(heard);
            return () => listeners.delete(heard);
        },
        /**
         * Read the list's beginning, and that of the other where the window opens on it.
         *
         * @param {string} first The list it opens on.
         * @returns {void}
         */
        start: (first = 'linked') => {
            track('links', readLinked('first', first === 'linked')).catch(notifyError);
            if (first === 'add') {
                track('links', readLinkable('first')).catch(notifyError);
            }
        },
        /**
         * The window is gone. What is out goes on.
         *
         * @returns {void}
         */
        close: () => {
            closed = true;
            asks.linked++;
            asks.add++;
            if (written && !isWriting()) {
                outside.onSettled();
            }
        },
        /**
         * Change the text of a search.
         *
         * @param {string} tab Which list's.
         * @param {string} text The text.
         * @returns {void}
         */
        type: (tab, text) => (tab === 'linked' ? putLinked({...state.linked, typed: text})
            : put({linkable: {...state.linkable, typed: text}})),
        /**
         * Look for what was typed, unless the list is of it already.
         *
         * @param {string} tab Which list's.
         * @returns {void}
         */
        find: (tab) => {
            const list = tab === 'linked' ? state.linked : state.linkable;
            const query = list.typed.trim();
            if (query === list.query) {
                return;
            }
            if (tab === 'linked') {
                putLinked(searched(state.linked, query));
                track('links', readLinked('first')).catch(notifyError);
            } else {
                put({linkable: {...state.linkable, query}});
                track('links', readLinkable('first')).catch(notifyError);
            }
        },
        /**
         * Read the next page, once, when there is one.
         *
         * @param {string} tab Which list's.
         * @returns {void}
         */
        more: (tab) => {
            if (tab === 'linked' && !state.linked.reading) {
                track('links', readLinked('more')).catch(notifyError);
            } else if (tab === 'add' && !state.linkable.reading) {
                track('links', readLinkable('more')).catch(notifyError);
            }
        },
        /**
         * Read what is shown once more. What was said of a write goes, but of one that is out, and of one that nobody answered:
         * that goes with the reading that has what is stored of it, and stays when there is none. A course that is closed over such
         * an activity is read too, or its own would never go.
         *
         * @param {string} tab The list in sight.
         * @returns {void}
         */
        again: (tab) => {
            if (state.linked.reading && state.linked.reading !== 'more') {
                return;
            }
            put({writes: hushed((key, {out, told}) => !out && told?.kind !== 'unknown')});
            const first = state.linked.failed === 'first';
            const inside = Object.keys(state.writes).filter((key) => state.writes[key].told?.kind === 'unknown')
                .flatMap((key) => {
                    const {target} = subjects[key];
                    return target.kind === 'activity' ? [target.course] : [];
                });
            const courses = [...new Set([...Object.keys(state.linked.open).map(Number), ...inside])];
            track('links', Promise.all([readLinked(first ? 'first' : 'again', tab === 'linked', true),
                ...(tab === 'add' && state.linked.canlink !== false ? [readLinkable('first', true)] : []),
                ...courses.map((course) => readActivities(course, false, true))]).then((ends) => {
                // After the list's own words, which would take its place.
                const failure = ends.find((words) => words);
                if (failure && tab === 'linked' && !closed && !state.linked.failed) {
                    say(failure);
                }
                return undefined;
            })).catch(notifyError);
        },
        /**
         * Read again what could not be read.
         *
         * @param {string} tab Which list's.
         * @returns {void}
         */
        retry: (tab) => {
            if (tab === 'linked') {
                track('links', readLinked(state.linked.failed ?? 'first', true, true)).catch(notifyError);
            } else {
                track('links', readLinkable(state.linkable.failed ?? 'first', true)).catch(notifyError);
            }
        },
        /**
         * A list comes into sight.
         *
         * @param {string} tab Which.
         * @returns {void}
         */
        show: (tab) => {
            if (tab === 'linked' && state.linked.stale && !state.linked.reading) {
                track('links', readLinked('again')).catch(notifyError);
            }
            const {total, reading, failed, stale} = state.linkable;
            if (tab === 'add' && !reading && state.linked.canlink !== false && (total === null ? !failed : stale)) {
                track('links', readLinkable(total === null ? 'first' : 'again')).catch(notifyError);
            }
        },
        /**
         * Open a course, or close it.
         *
         * @param {number} course The course.
         * @returns {void}
         */
        toggle: (course) => {
            putLinked(toggled(state.linked, course));
            if (state.linked.open[course]) {
                track('links', readActivities(course, true)).catch(notifyError);
            }
        },
        /**
         * Read a course's activities again after they could not be.
         *
         * @param {number} course The course.
         * @returns {void}
         */
        reopen: (course) => {
            putLinked(reopened(state.linked, course));
            track('links', readActivities(course, true, true)).catch(notifyError);
        },
        /**
         * Lead to a course that was linked in the other list.
         *
         * @param {number} course The course.
         * @returns {void}
         */
        lead: (course) => {
            const {query} = state.linked;
            putLinked(led(state.linked, course));
            if (query !== '') {
                track('links', readLinked('first')).catch(notifyError);
            }
            track('links', readActivities(course, true)).catch(notifyError);
        },
        /**
         * Link a course, or an activity.
         *
         * @param {object} target It.
         * @param {string} name Its name.
         * @returns {void}
         */
        link: (target, name) => write(target, name, {kind: 'link'}),
        /**
         * Choose what completing it does.
         *
         * @param {object} target It.
         * @param {string} name Its name.
         * @param {number} value The outcome.
         * @returns {void}
         */
        outcome: (target, name, value) => write(target, name, {kind: 'outcome', value}),
        /**
         * Remove its link.
         *
         * @param {object} target It.
         * @param {string} name Its name.
         * @returns {void}
         */
        remove: (target, name) => write(target, name, {kind: 'remove'}),
        /**
         * Send again what nobody answered.
         *
         * @param {object} target It.
         * @returns {void}
         */
        resend: (target) => {
            const key = keyOf(target);
            const told = state.writes[key]?.told;
            if (told?.kind === 'unknown') {
                write(target, subjects[key].name, told.command);
            }
        },
        /**
         * The links of which something waits, or of which it is not known what became.
         *
         * @returns {Array} Their names.
         */
        unsettled: () => Object.entries(state.writes).filter(([, writes]) => isUnsettled(writes))
            .map(([key]) => subjects[key].name),
    };
};

/**
 * The links of a workspace.
 *
 * @param {object} labels The labels.
 * @param {object} moves What ends the offer to undo, and tells what went wrong once a window is gone.
 * @param {object} host What they need; set before anything is pressed.
 * @returns {object} They.
 */
export const useLinks = (labels: Labels, moves: Pick<Moves, 'wrote' | 'tell'>, host: RefObject<LinksHost | null>): Links => {
    const [layer, setLayer] = useState<LinksLayer | null>(null);
    const layerRef = useRef<LinksLayer | null>(null);
    const closing = useRef<(() => void) | null>(null);
    const [working, setWorking] = useState(false);
    const out = useRef(0);
    const serial = useRef(0);
    const whenGone = useWhenGone(layer);

    /**
     * Close the window. What it sent goes on.
     *
     * @returns {void}
     */
    const close = (): void => {
        const end = closing.current;
        closing.current = null;
        layerRef.current = null;
        setLayer(null);
        end?.();
    };

    return {
        layer,
        working,
        /**
         * Whether a window is open.
         *
         * @returns {boolean} Whether one is.
         */
        open: () => layerRef.current !== null,
        /**
         * Whether something is being written.
         *
         * @returns {boolean} Whether it is.
         */
        busy: () => out.current > 0,
        /**
         * Open the window of a competency's links. A second press while one is open does nothing.
         *
         * @param {object} node The competency.
         * @param {boolean} visible Whether its structure is.
         * @param {string} first The list it opens on.
         * @returns {void}
         */
        ask: ({id, shortname: name}, visible, first = 'linked') => {
            if (layerRef.current) {
                return;
            }
            const session = linksSession({
                labels, competency: {id, name}, visible,
                /**
                 * The first write ends the offer to undo the last move.
                 *
                 * @returns {void}
                 */
                onFirst: () => moves.wrote(),
                /**
                 * Hold what draws the tab again back while something is written.
                 *
                 * @param {number} change One more, or one less.
                 * @returns {void}
                 */
                onWorking: (change) => {
                    out.current += change;
                    setWorking(out.current > 0);
                },
                /**
                 * Tell what went wrong where the person is.
                 *
                 * @param {string} words The words.
                 * @returns {void}
                 */
                onLate: (words) => {
                    const text = `${fill(labels.hubv2_links_title, name)}. ${words}`;
                    moves.tell({text, said: text, failed: true});
                },
                /**
                 * The competency is not there any more.
                 *
                 * @returns {void}
                 */
                onGone: () => {
                    if (layerRef.current?.session === session) {
                        const gone = whenGone();
                        close();
                        gone.then(() => (host.current as LinksHost).gone(id, name)).catch(notifyError);
                    }
                },
                /**
                 * Read the competency again.
                 *
                 * @returns {void}
                 */
                onSettled: () => {
                    (host.current as LinksHost).reread(id).catch(notifyError);
                },
            });
            layerRef.current = {serial: ++serial.current, id, name, first, session};
            closing.current = session.close;
            setLayer(layerRef.current);
        },
        close,
    };
};
