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
 * The window "Add competencies to …" on the Learning plans tab (AddWindow.tsx): what it asks of this tab, and what is done and
 * told once it ended.
 *
 * What it adds is written in the template's own lane, after what was asked before, and ends the offer to undo the last thing done.
 * All it added is one thing done, told once: as the window goes, with an Undo that takes those out and no other, or in a message
 * of its own when the answer comes after somebody left it. What nobody knows is said until the template was read, and then what
 * that has; whose doing it was nobody knows either, so nothing offers to undo it.
 *
 * The template may be another than the open one: it stays as it was, and nobody is taken to it.
 *
 * @module     local_dimensions/plans/useadding
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {notifyError} from '../hubv2/amd';
import {track} from '../hubv2/pending';
import type {Labels} from '../hubv2/strings';
import {endWords} from './addlists';
import type {AddAnswer, AddEnd} from './addlists';
import type {AddWindowProps} from './AddWindow';
import {addCompetencies, browseCompetencies, listStructures, searchCompetencies} from './repository';
import {NONE, drawnDetail} from './store';
import type {TemplateDetail} from './types';
import type {Notices} from './usenotice';
import {offerOf} from './useorder';
import type {Order} from './useorder';
import type {Outcome, Plans} from './useplans';
import type {Stop} from './usestop';
import type {Hold} from './useworking';

/** What the hook works with. */
export type AddingHost = {
    labels: Labels,
    plans: Plans,
    notice: Notices,
    order: Pick<Order, 'takeBack'>,
    // The competencies' Tab stop, and what gives a competency's row the focus, or what one goes on from where it is not drawn.
    stop: Pick<Stop, 'bring'>,
    back: (competency: number | null) => unknown,
    hold: Hold,
};

/** What the window is drawn with, besides the page's own. */
type Given = Pick<AddWindowProps, 'template' | 'requests' | 'onClose' | 'onChanged' | 'onLate' | 'onStructures'>;

/** The window. But for `layer` it is the same on every draw. */
export type Adding = {
    // What is drawn while it is open, by its number: another opening is another window.
    layer: {serial: number, given: Given} | null,
    // Whether it is open, as of this moment.
    open: () => boolean,
    show: (detail: TemplateDetail) => void,
};

/** One opening of the window. */
type Opening = {serial: number, detail: TemplateDetail};

/** The code of a refusal of a template that is not there, which the reading after it tells. */
const GONE = 'template_gone';

/** A change of an order that no write is laid for. */
const UNLAID = 0;

/** The answer for a window there is nobody at any more: nothing came of it. */
const NOTHING: AddAnswer = {results: [], order: []};

/**
 * The Competencies tab's own, in the page's strip, for who may open that tab.
 *
 * @returns {HTMLElement|null} It.
 */
const structuresTab = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('.dynamictabs [role="tab"][aria-controls="structure"]:not(.disabled)');

/**
 * Open a tab of the strip.
 *
 * @param {HTMLElement|null} tab The tab.
 * @returns {void}
 */
const goTo = (tab: HTMLElement | null): void => {
    tab?.click();
    tab?.focus();
};

/**
 * What a window asks for and tells.
 *
 * @param {Function} at What it works with, as of now.
 * @param {number} id The template.
 * @param {object} window Takes the window away, and takes what was read of its template.
 * @returns {object} It.
 */
const createWays = (at: () => AddingHost, id: number, window: {
    shut: (then?: () => void) => void, read: (detail: TemplateDetail) => void,
}): Omit<Given, 'template' | 'onStructures'> => {
    // The last request: its number among the page's writes, and what it asked for. And whether the template went under the window.
    let turn = 0;
    let asked: number[] = [];
    let gone = false;

    /**
     * Read the template again. When it is not there the window has nothing to be for, and the reading has said so.
     *
     * @returns {Promise} Resolves with what became of it.
     */
    const read = async(): Promise<Outcome> => {
        const outcome = await at().plans.readTemplate(id, true);
        if (outcome.kind === 'read') {
            window.read(outcome.detail);
        } else if (outcome.kind === 'gone') {
            gone = true;
            window.shut();
        }
        return outcome;
    };

    /**
     * Ask for them in the template's lane.
     *
     * @param {Array} ids They.
     * @returns {Promise} Resolves with the answer.
     */
    const add = async(ids: number[]): Promise<AddAnswer> => {
        const {plans, notice} = at();
        turn = notice.end();
        asked = ids;
        try {
            const answer = await plans.laneOf(id).run(() => addCompetencies(id, ids), id);
            // The lane is emptied as the workspace goes.
            gone = gone || answer === null;
            return answer ?? NOTHING;
        } catch (error) {
            if ((error as {errorcode?: string}).errorcode === GONE && (await read()).kind === 'gone') {
                return NOTHING;
            }
            throw error;
        }
    };

    /**
     * What the template has now.
     *
     * @returns {Promise} Resolves with the ids, null when that is not known.
     */
    const current = async(): Promise<number[] | null> => {
        const outcome = await read();
        if (outcome.kind === 'lost') {
            return null;
        }
        return outcome.kind === 'read' ? outcome.detail.competencies.map((one) => one.id) : [];
    };

    /**
     * Tell what the window did, and read the template: that alone says how many courses each has.
     *
     * @param {object} end How it ended.
     * @param {Function|null} arrive Goes to the first of them once it is there; null for who left before.
     * @returns {Promise<void>}
     */
    const finish = async(end: AddEnd, arrive: ((first: number) => void) | null): Promise<void> => {
        const {labels, plans, notice, back} = at();
        if (gone) {
            return;
        }
        const {added, found, not, unknown} = end;
        const came = [...added, ...found];
        /**
         * Give the focus to the first of them, or to what one goes on from.
         *
         * @returns {*} Whatever that answers.
         */
        const goBack = (): unknown => back(plans.now().detail.id === id ? came[0] ?? null : null);
        plans.wrote();
        if (end.order) {
            plans.change({type: 'ordered', id, serial: UNLAID, order: end.order});
        }
        const islast = notice.isLast(turn);
        let told: number | null = null;
        // What was done before the last thing is told only for what went wrong in it.
        if (islast || unknown || not > 0) {
            told = notice.tell({
                text: endWords(labels, end), failed: unknown || came.length === 0, back: goBack,
                // Of what was only found there nothing says who added it.
                ...(islast && !unknown && added.length > 0 && found.length === 0
                    ? offerOf(labels, () => at().order.takeBack(id, added))
                    : {}),
            });
        }
        const outcome = await read();
        if (outcome.kind !== 'read') {
            return;
        }
        if (unknown && told !== null) {
            const there = outcome.detail.competencies.map((one) => one.id);
            const now = asked.filter((one) => there.includes(one));
            notice.forget(told);
            if (notice.isLast(turn)) {
                const known = {...end, found: [...found, ...now], not: asked.length - now.length, unknown: false};
                notice.tell({text: endWords(labels, known), back: goBack});
            }
        }
        if (came.length > 0 && plans.now().detail.id === id) {
            arrive?.(came[0]);
        }
    };

    return {
        requests: {
            structures: listStructures, browse: browseCompetencies, search: searchCompetencies,
            /**
             * Add them, which holds a drawing of the tab back.
             *
             * @param {number} templateid The template.
             * @param {Array} ids They.
             * @returns {Promise} Resolves with the answer.
             */
            add: (templateid, ids) => at().hold(add(ids)),
            /**
             * Read what it has.
             *
             * @returns {Promise} Resolves with the ids, null when that is not known.
             */
            current: () => at().hold(current()),
        },
        /**
         * Take the window away, and tell what it did.
         *
         * @param {object|null} end How it ended, null for nothing to tell.
         * @returns {void}
         */
        onClose: (end) => window.shut(end === null ? undefined : () => {
            // The window has given the focus back by now.
            const had = document.activeElement;
            at().hold(track('planadded', finish(end, (first) => at().stop.bring(first, had)))).catch(notifyError);
        }),
        /**
         * Have the page under the window show what was added.
         *
         * @returns {void}
         */
        onChanged: () => {
            if (!gone) {
                track('planadded', read()).catch(notifyError);
            }
        },
        /**
         * Tell what became of a request somebody did not wait for.
         *
         * @param {object} end How it ended.
         * @returns {void}
         */
        onLate: (end) => {
            at().hold(track('planadded', finish(end, null))).catch(notifyError);
        },
    };
};

/**
 * The window of the tab.
 *
 * @param {object} host What the hook works with.
 * @returns {object} It.
 */
export const useAdding = (host: AddingHost): Adding => {
    const latest = useRef(host);
    latest.current = host;
    const [opening, setOpening] = useState<Opening | null>(null);
    const now = useRef<Opening | null>(null);
    const serials = useRef(0);
    // What is done once the window is off the page.
    const after = useRef<(() => void) | undefined>(undefined);

    const ways = useMemo(() => {
        /**
         * Have a window open, or none.
         *
         * @param {object|null} next It.
         * @returns {void}
         */
        const put = (next: Opening | null): void => {
            now.current = next;
            setOpening(next);
        };
        return {
            put,
            /**
             * Whether the window is open.
             *
             * @returns {boolean} Whether it is.
             */
            open: (): boolean => now.current !== null,
            /**
             * Open it for a template.
             *
             * @param {object} detail The template as it was read.
             * @returns {void}
             */
            show: (detail: TemplateDetail): void => put({serial: ++serials.current, detail}),
        };
    }, []);

    const serial = opening?.serial ?? null;
    const id = opening?.detail.template.id ?? NONE;
    const given = useMemo(() => createWays(() => latest.current, id, {
        /**
         * Take the window away, once.
         *
         * @param {Function} then What is done once it is off the page.
         * @returns {void}
         */
        shut: (then) => {
            if (now.current?.serial === serial) {
                after.current = then;
                ways.put(null);
            }
        },
        /**
         * Take what was read of its template.
         *
         * @param {object} detail The template.
         * @returns {void}
         */
        read: (detail) => {
            if (now.current?.serial === serial) {
                ways.put({...now.current, detail} as Opening);
            }
        },
    }), [serial, id, ways]);
    useEffect(() => {
        if (serial === null) {
            const then = after.current;
            after.current = undefined;
            then?.();
        }
    }, [serial]);

    // The open template is known as it is drawn, with what is being written of it.
    const drawn = drawnDetail(host.plans.state)?.detail;
    const detail = drawn?.template.id === id ? drawn : opening?.detail;
    if (serial === null || !detail) {
        return {layer: null, open: ways.open, show: ways.show};
    }
    const tab = structuresTab();
    /**
     * Go to the Competencies tab, once the window is off the page.
     *
     * @returns {void}
     */
    const leave = (): void => {
        after.current = goTo.bind(null, tab);
        ways.put(null);
    };
    return {
        layer: {serial, given: {
            ...given, onStructures: tab ? leave : undefined,
            template: {id, name: detail.template.shortname, competencies: detail.competencies, activeplans: detail.counts.active},
        }},
        open: ways.open, show: ways.show,
    };
};
