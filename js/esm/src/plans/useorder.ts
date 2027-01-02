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
 * What changes the competencies of the open template: their order, a removal, and the undo of either and of an adding, which is
 * useadding.ts's.
 *
 * Every way to order is one, place(): a drop, the arrows, the menu and the window each say between which two, by the order that is
 * drawn. What is asked for is drawn at once, over what was read (store.ts `ordering`), and written in the template's lane. What is
 * shown in the end is the order the server answered; the template is read again only where that names others than are known here,
 * or where a reading may be older than the write.
 *
 * Somebody who walks a competency down by a held key asks for a place at each repeat. While one is written only the last place
 * asked for the same competency waits; all of them are one thing done, told once, and undone as one. A colleague's change is never
 * written over: a place is its neighbours, and an undo is refused over another order than the write left.
 *
 * What nobody answered may be done or not: that is said until the template was read, and then what it has.
 *
 * @module     local_dimensions/plans/useorder
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import {isMac, spokenShortcut} from '../hubv2/commands';
import {isRefusal} from '../hubv2/moves';
import {track} from '../hubv2/pending';
import type {Asked} from '../hubv2/Question';
import {fill, fillCount, fillObject} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {MOST} from './addlists';
import {isAt, spotAt} from './order';
import {placeCompetency, putBackCompetency, removeCompetencies} from './repository';
import {drawnDetail} from './store';
import type {Change, RemoveAnswer, Spot, TemplateCompetency, TemplateDetail} from './types';
import type {Notices, Telling} from './usenotice';
import type {Plans} from './useplans';
import type {Stop} from './usestop';
import type {Hold} from './useworking';

/** How long something is written before it is said that it is, in milliseconds. */
export const LONG = 1000;

/** The code of a refusal of a template that is not there, which the reading after it tells. */
const GONE = 'template_gone';

/** What the hook works with. */
export type OrderHost = {
    labels: Labels,
    plans: Plans,
    notice: Notices,
    // The competencies' Tab stop.
    stop: Pick<Stop, 'bring' | 'follow'>,
    // Gives a competency's row the focus, or what one goes on from where it is not drawn, as a button goes.
    back: (competency: number | null) => unknown,
    // Asks a question (usequestion.ts).
    ask: (asked: Asked) => Promise<boolean>,
    // Counts a write until what became of it was told (useworking.ts).
    hold?: Hold,
};

/** What changes them. The same on every draw. */
export type Order = {
    // Put a competency between two others; or one place up or down, where there is one.
    place: (competency: number, spot: Spot) => void,
    step: (competency: number, by: -1 | 1) => void,
    // Take one out. Only what cannot be taken back is asked about.
    remove: (competency: number) => void,
    // Undo an adding (useadding.ts): take out what it added to a template, which may be another than the open one.
    takeBack: (templateid: number, added: number[]) => void,
};

/** A competency of a template, and what it is called. */
type Named = {templateid: number, id: number, name: string};

/** The moves of one competency with no other write among them: one thing done. */
type Burst = {
    // Where it was before the first.
    origin: Spot | null,
    // Whether any was written, whether nobody answered one, and whether the rest is not to be written.
    placed: boolean,
    doubt: boolean,
    over: boolean,
};

/** A write, in the lane or on its way. */
type Job = {
    of: Named,
    serial: number,
    // By which the notice knows whether anything was written since.
    turn: number,
    // Whether its request is out, and whether a later place of the same burst waits behind it.
    sent: boolean,
    passed: boolean,
    // What is said while nobody knows how it ended.
    told: number | null,
    move: {spot: Spot, burst: Burst, expected: number[] | null} | null,
};

/** What is sent for a job, and what is told of its end. */
type Task<A> = {
    send: () => Promise<A>,
    unknown: string,
    // What is told once the template was read after nobody answered: nothing in it says whose doing it is, so none is undone.
    found: (order: number[]) => Telling,
    landed: (answer: A) => void,
};

/** How a request ended. */
type End<A> = {answer: A} | {error: unknown};

/**
 * What a message offers that can be undone.
 *
 * @param {object} labels The labels.
 * @param {Function} undo What undoes it.
 * @returns {object} It, with the key for a screen reader.
 */
export const offerOf = (labels: Labels, undo: () => void): Pick<Telling, 'undo' | 'more'> =>
    ({undo, more: fill(labels.hubv2_undo_key, spokenShortcut({key: 'Z', mod: true}, isMac()))});

/**
 * What changes the competencies.
 *
 * @param {Function} at What it works with, as of now.
 * @returns {object} It.
 */
const createOrder = (at: () => OrderHost): Order => {
    let serials = 0;
    // The last write asked of each template, until it ended.
    const tails = new Map<number, Job>();
    let running = 0;
    let timer = 0;

    /**
     * The open template as it is drawn, null while another is on its way.
     *
     * @returns {object|null} It.
     */
    const open = (): TemplateDetail | null => {
        const drawn = drawnDetail(at().plans.now());
        return drawn && !drawn.waiting ? drawn.detail : null;
    };

    /**
     * Whether a template is the one that is open.
     *
     * @param {number} templateid The template.
     * @returns {boolean} Whether it is.
     */
    const isOpen = (templateid: number): boolean => at().plans.now().detail.id === templateid;

    /**
     * What gives the focus to a competency, or to what one goes on from where another template is open.
     *
     * @param {object} of The competency.
     * @returns {Function} It.
     */
    const backTo = ({templateid, id}: Named) => (): unknown => at().back(isOpen(templateid) ? id : null);

    /**
     * Tell something, with the focus given back to the competency as the message's buttons go.
     *
     * @param {object} of The competency.
     * @param {object} telling What.
     * @returns {number} The message's number.
     */
    const tell = (of: Named, telling: Telling): number => at().notice.tell({...telling, back: backTo(of)});

    /**
     * What a message offers that can be undone.
     *
     * @param {Function} undo What undoes it.
     * @returns {object} It, with the key for a screen reader.
     */
    const offer = (undo: () => void): Pick<Telling, 'undo' | 'more'> => offerOf(at().labels, undo);

    /**
     * A new write.
     *
     * @param {object} of Of which competency.
     * @param {object|null} move Where to, null for one that is no move.
     * @returns {object} The job.
     */
    const jobOf = (of: Named, move: Job['move'] = null): Job =>
        ({of, serial: ++serials, turn: at().notice.end(), sent: false, passed: false, told: null, move});

    /**
     * Draw what a job asks for, before it is written.
     *
     * @param {object} job The job.
     * @param {object} change What it does.
     * @returns {void}
     */
    const lay = ({of: {templateid, id}, serial}: Job, change: Change): void =>
        at().plans.change({type: 'lays', id: templateid, laid: {serial, id, ...change}});

    /**
     * Draw what is stored, and no longer what a job asked for.
     *
     * @param {object} job The job.
     * @param {Array|null} order The order that is stored, null for what was before.
     * @returns {void}
     */
    const settle = ({of, serial}: Job, order: number[] | null): void =>
        at().plans.change({type: 'ordered', id: of.templateid, serial, order});

    /**
     * Read the template again after an answer, where that does not say all of it.
     *
     * @param {number} templateid The template.
     * @param {number} before The reading that was drawn as the write was sent.
     * @param {number} count How many competencies the answer names.
     * @returns {void}
     */
    const complete = (templateid: number, before: number, count: number): void => {
        const {plans} = at();
        const {detail} = plans.now();
        // A reading that is on its way, or came meanwhile, may be older than what was written.
        if (detail.id === templateid && (detail.status === 'reading' || detail.serial !== before
            || detail.detail?.competencies.length !== count)) {
            plans.readTemplate(templateid).catch(notifyError);
        }
    };

    /**
     * Take what the server refused.
     *
     * @param {object} job The job.
     * @param {*} error The refusal.
     * @returns {Promise<void>}
     */
    const refused = async(job: Job, error: unknown): Promise<void> => {
        settle(job, null);
        if (job.move) {
            job.move.burst.over = true;
        }
        if ((error as {errorcode?: string}).errorcode !== GONE) {
            notifyError(error);
        }
        await at().plans.readTemplate(job.of.templateid, true);
    };

    /**
     * Take a request that nobody answered.
     *
     * @param {object} job The job.
     * @param {object} task Its words.
     * @returns {Promise<void>}
     */
    const unanswered = async(job: Job, {unknown, found}: Pick<Task<unknown>, 'unknown' | 'found'>): Promise<void> => {
        if (job.move) {
            job.move.burst.doubt = true;
        }
        if (job.passed) {
            // A later place of the same is written next, and that one says where it is.
            settle(job, null);
            return;
        }
        job.told = tell(job.of, {text: unknown, failed: true});
        const outcome = await at().plans.readTemplate(job.of.templateid, true);
        settle(job, null);
        if (outcome.kind === 'lost' || job.passed) {
            return;
        }
        at().notice.forget(job.told);
        if (outcome.kind === 'read' && at().notice.isLast(job.turn)) {
            tell(job.of, found(outcome.detail.competencies.map(({id}) => id)));
        }
    };

    /**
     * Say that something is being written still.
     *
     * @returns {void}
     */
    const say = (): void => at().notice.wait(at().labels.hubv2_links_saving);

    /**
     * Write a job in its turn, and tell what became of it.
     *
     * @param {object} job The job.
     * @param {object} task What it sends.
     * @returns {void}
     */
    const write = <A extends {order: number[]}>(job: Job, task: Task<A>): void => {
        const {plans, hold = (one) => one} = at();
        const {templateid} = job.of;
        /**
         * Write it.
         *
         * @param {Function} live Whether anybody is there still.
         * @returns {Promise<void>}
         */
        const go = async(live: () => boolean): Promise<void> => {
            if (!live() || job.move?.burst.over) {
                settle(job, null);
                return;
            }
            job.sent = true;
            const before = plans.now().detail.serial;
            const end = await task.send().then((answer): End<A> => ({answer}), (error: unknown): End<A> => ({error}));
            if ('answer' in end) {
                settle(job, end.answer.order);
                complete(templateid, before, end.answer.order.length);
                task.landed(end.answer);
            } else if (isRefusal(end.error)) {
                await refused(job, end.error);
            } else {
                await unanswered(job, task);
            }
        };
        tails.set(templateid, job);
        if (running++ === 0) {
            timer = window.setTimeout(say, LONG);
        }
        hold(track('planorder', plans.laneOf(templateid).run(go, templateid))).catch(notifyError).finally(() => {
            if (tails.get(templateid) === job) {
                tails.delete(templateid);
            }
            if (--running === 0) {
                window.clearTimeout(timer);
                at().notice.waited();
            }
        });
    };

    /**
     * Put a competency somewhere, or back.
     *
     * @param {object} of The competency.
     * @param {object} spot Between which two.
     * @param {Array|null} expected The order an undo is made over, null for a move of the person's.
     * @returns {void}
     */
    const move = (of: Named, spot: Spot, expected: number[] | null = null): void => {
        const {labels, stop} = at();
        const tail = tails.get(of.templateid);
        const same = tail?.move && tail.of.id === of.id && !tail.move.expected && !expected && !tail.move.burst.over ? tail : null;
        if (same?.move && !same.sent) {
            same.turn = at().notice.end();
            same.move.spot = spot;
            lay(same, {does: 'place', ...spot});
            stop.follow(of.id);
            return;
        }
        const ids = isOpen(of.templateid) ? open()?.competencies.map(({id}) => id) ?? [] : [];
        const burst = same?.move?.burst
            ?? {origin: spotAt(ids, of.id, ids.indexOf(of.id)), placed: false, doubt: false, over: false};
        if (same) {
            same.passed = true;
        }
        const plan = {spot, burst, expected};
        const job = jobOf(of, plan);
        lay(job, {does: 'place', ...spot});
        if (isOpen(of.templateid)) {
            stop.follow(of.id);
        }
        /**
         * Where it is, in words, with what takes it back to where it was.
         *
         * @param {Array} order The order.
         * @param {boolean} own Whether the order is what this write left.
         * @returns {object} What is told.
         */
        const where = (order: number[], own: boolean): Telling => {
            const {origin} = burst;
            const text = fillObject(labels.hubplans_moved,
                {name: of.name, at: String(order.indexOf(of.id) + 1), of: String(order.length)});
            return own && !expected && origin && !isAt(order, of.id, origin)
                ? {text, ...offer(() => move(of, origin, order))} : {text};
        };
        write(job, {
            /**
             * Send it.
             *
             * @returns {Promise} Resolves with the answer.
             */
            send: () => placeCompetency(of.templateid, of.id, plan.spot, expected ?? []),
            unknown: fill(labels.hubplans_move_unknown, of.name),
            /**
             * Say where it is, or that it is not there.
             *
             * @param {Array} order The competencies there are.
             * @returns {object} What is told.
             */
            found: (order) => (order.includes(of.id) ? where(order, false) : {text: fill(labels.hubplans_notin, of.name)}),
            /**
             * Tell what became of it.
             *
             * @param {object} answer The answer.
             * @returns {void}
             */
            landed: ({status, order}) => {
                const {notice, plans} = at();
                burst.placed = burst.placed || status === 'placed';
                if (same?.told) {
                    notice.forget(same.told);
                }
                if (burst.doubt) {
                    // The one that was lost may have arrived after this one.
                    plans.readTemplate(of.templateid).catch(notifyError);
                }
                if (status === 'gone') {
                    burst.over = true;
                    plans.wrote();
                    tell(of, {text: fill(labels.hubplans_notin, of.name)});
                } else if (job.passed) {
                    // The last of them tells.
                } else if (status === 'changed' && !burst.placed) {
                    tell(of, {text: fill(labels.hubplans_move_changed, of.name), failed: true});
                } else if ((burst.placed || expected) && notice.isLast(job.turn)) {
                    tell(of, where(order, true));
                }
            },
        });
    };

    /**
     * What is said of one that left.
     *
     * @param {string} name What it is called.
     * @param {number} active How many active plans it left with the template.
     * @returns {string} The words.
     */
    const leftWords = (name: string, active: number): string => {
        const {labels} = at();
        if (active === 0) {
            return fill(labels.hubplans_removed, name);
        }
        return active === 1 ? fill(labels.hubplans_removed_plans_one, name)
            : fillObject(labels.hubplans_removed_plans, {name, count: String(active)});
    };

    /**
     * Put back one that was taken out.
     *
     * @param {object} of It.
     * @param {object} competency What is drawn of it.
     * @param {object} was Where it was.
     * @returns {void}
     */
    const putBack = (of: Named, competency: TemplateCompetency, was: RemoveAnswer['removed'][number]): void => {
        const {labels, stop} = at();
        const spot = {after: was.afterid, before: was.beforeid};
        const job = jobOf(of);
        const had = document.activeElement;
        lay(job, {does: 'put', competency, ...spot});
        if (isOpen(of.templateid)) {
            stop.bring(of.id, had);
        }
        const isback = {text: fill(labels.hubplans_isback, of.name)};
        const isout = {text: fill(labels.hubplans_removed, of.name)};
        write(job, {
            /**
             * Send it.
             *
             * @returns {Promise} Resolves with the answer.
             */
            send: () => putBackCompetency(of.templateid, of.id, spot),
            unknown: fill(labels.hubplans_putback_unknown, of.name),
            /**
             * Say where it is, or that it is not there.
             *
             * @param {Array} order The competencies there are.
             * @returns {object} What is told.
             */
            found: (order) => (order.includes(of.id) ? isback : isout),
            /**
             * Tell what became of it.
             *
             * @param {object} answer The answer.
             * @returns {void}
             */
            landed: ({results: [{status}], order}) => {
                at().plans.wrote();
                if (status === 'hidden' || status === 'gone') {
                    tell(of, {text: `${isout.text} ${labels.hubplans_remove_forgood}`, failed: true});
                } else if (at().notice.isLast(job.turn)) {
                    tell(of, status === 'added' && isAt(order, of.id, spot)
                        ? {text: fill(labels.hubplans_putback, of.name)} : isback);
                }
            },
        });
    };

    /**
     * Take a competency out, now.
     *
     * @param {object} template The template it is in.
     * @param {object} competency It.
     * @returns {void}
     */
    const takeOut = ({template, counts: {active}}: TemplateDetail, competency: TemplateCompetency): void => {
        const {labels} = at();
        const of = {templateid: template.id, id: competency.id, name: competency.shortname};
        const job = jobOf(of);
        lay(job, {does: 'remove'});
        write(job, {
            /**
             * Send it.
             *
             * @returns {Promise} Resolves with the answer.
             */
            send: () => removeCompetencies(of.templateid, [of.id]),
            unknown: fill(labels.hubplans_remove_unknown, of.name),
            /**
             * Say where it is, or that it is not there.
             *
             * @param {Array} order The competencies there are.
             * @returns {object} What is told.
             */
            found: (order) => ({text: order.includes(of.id) ? fill(labels.hubplans_stillin, of.name) : leftWords(of.name, active)}),
            /**
             * Tell what became of it.
             *
             * @param {object} answer The answer.
             * @returns {void}
             */
            landed: ({removed: [was]}) => {
                at().plans.wrote();
                if (!was) {
                    // Somebody else took it out, and that is theirs.
                    tell(of, {text: fill(labels.hubplans_notin, of.name)});
                } else if (at().notice.isLast(job.turn)) {
                    tell(of, {text: leftWords(of.name, active),
                        ...(competency.canputback ? offer(() => putBack(of, competency, was)) : {})});
                }
            },
        });
    };

    /**
     * Take out what an adding put in: it is one thing done, in as few requests as the service takes.
     *
     * @param {number} templateid The template.
     * @param {Array} ids They.
     * @returns {void}
     */
    const takeBack = (templateid: number, ids: number[]): void => {
        const {labels} = at();
        // Nothing that is told of it names one.
        const of = {templateid, id: ids[0], name: ''};
        const job = jobOf(of);
        lay(job, {does: 'remove', others: ids.slice(1)});
        /**
         * Say what became of them.
         *
         * @param {Array} order The competencies there are.
         * @returns {object} What is told.
         */
        const found = (order: number[]): Telling => {
            const left = ids.filter((id) => order.includes(id)).length;
            return {text: left > 0 ? fillCount(labels, 'hubplans_addundone_stillin', left)
                : fillCount(labels, 'hubplans_addundone', ids.length)};
        };
        write(job, {
            /**
             * Send it.
             *
             * @returns {Promise} Resolves with the last answer.
             */
            send: async(): Promise<RemoveAnswer> => {
                let answer = await removeCompetencies(templateid, ids.slice(0, MOST));
                for (let from = MOST; from < ids.length; from += MOST) {
                    answer = await removeCompetencies(templateid, ids.slice(from, from + MOST));
                }
                return answer;
            },
            unknown: fillCount(labels, 'hubplans_addundone_unknown', ids.length),
            found,
            /**
             * Tell what became of it.
             *
             * @param {object} answer The answer.
             * @returns {void}
             */
            landed: ({order}) => {
                at().plans.wrote();
                if (at().notice.isLast(job.turn)) {
                    tell(of, found(order));
                }
            },
        });
    };

    /**
     * A competency of the open template.
     *
     * @param {number} id Its id.
     * @returns {object|null} It with the template, null when it is not there.
     */
    const find = (id: number): {detail: TemplateDetail, competency: TemplateCompetency} | null => {
        const detail = open();
        const competency = detail?.competencies.find((one) => one.id === id);
        return detail && competency ? {detail, competency} : null;
    };

    /**
     * Put a competency of the open template between two others.
     *
     * @param {number} id The competency.
     * @param {object} spot Between which two.
     * @returns {void}
     */
    const place = (id: number, spot: Spot): void => {
        const found = find(id);
        if (found) {
            move({templateid: found.detail.template.id, id, name: found.competency.shortname}, spot);
        }
    };

    return {
        place,
        takeBack,
        /**
         * Move one up or down by a place; with nowhere to go, nothing.
         *
         * @param {number} id The competency.
         * @param {number} by Which way.
         * @returns {void}
         */
        step: (id, by) => {
            const ids = open()?.competencies.map((one) => one.id) ?? [];
            const spot = spotAt(ids, id, ids.indexOf(id) + by);
            if (spot) {
                place(id, spot);
            }
        },
        /**
         * Take one out, and ask first when it could not be put back.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        remove: (id) => {
            const {labels, ask} = at();
            const found = find(id);
            if (!found) {
                return;
            }
            const {detail, competency} = found;
            if (competency.canputback) {
                takeOut(detail, competency);
                return;
            }
            ask({
                title: labels.central_removecompetency, danger: true, yes: labels['core:remove'],
                body: `${fill(labels.central_removecompetency_confirm, competency.shortname)} ${labels.hubplans_remove_forgood}`,
            }).then((yes) => {
                // Another template may be open by then, or it may have gone.
                const still = find(id);
                if (yes && still?.detail.template.id === detail.template.id) {
                    takeOut(still.detail, still.competency);
                }
                return null;
            }).catch(notifyError);
        },
    };
};

/**
 * Order the competencies of the open template, take one out and put it back.
 *
 * @param {object} host What the hook works with.
 * @returns {object} What does it, the same on every draw.
 */
export const useOrder = (host: OrderHost): Order => {
    const latest = useRef(host);
    latest.current = host;
    return useMemo(() => createOrder(() => latest.current), []);
};
