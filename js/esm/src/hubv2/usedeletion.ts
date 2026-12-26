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
 * A deletion, of a competency or of a structure, from the press to its end (deletionsteps.ts).
 *
 * One window at a time. It is there from the press on, and stays until core has answered, so that a refusal stands where the
 * question was; it goes before what was deleted leaves the page, so that the focus is back on the row, and goes on
 * from there to its neighbour.
 *
 * A window can be left once its deletion has been out for long. What the person agreed to goes on, and what became of it is told
 * where they are (`tell`), the server's refusal and a deletion that was not made included. Its late answers change nothing of a
 * window opened since: each window has its number.
 *
 * What is being deleted counts as something written (`working`), whether its window is open or not.
 *
 * @module     local_dimensions/hubv2/usedeletion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import {notifyError} from './amd';
import {isSameDeletion, refusalOf} from './deletion';
import type {DeletionKind, Involved} from './deletion';
import {OPENING, isOut, mayLeave, nextDeletion} from './deletionsteps';
import type {Deletion, Happening} from './deletionsteps';
import {PATIENCE} from './formphase';
import {isGone, isRefusal, reasonOf} from './moves';
import {track} from './pending';
import {fill} from './strings';
import type {Labels} from './strings';
import {useWhenGone} from './whengone';

/** The ways out that a refusal offers; null for one that would not help. */
export type WaysOut = {hide: (() => void) | null, see: (() => void) | null};

/** What is deleted, and how. */
export type DeletionSubject = {
    kind: DeletionKind,
    name: string,
    // Read what it involves; ask core to delete it, which answers false when it is in use.
    check: () => Promise<Involved>,
    remove: () => Promise<boolean>,
    // Core is about to be asked.
    wrote: () => void,
    // Mark what goes with it, or nothing.
    mark?: (on: boolean) => void,
    ways: (involved: Involved | null) => WaysOut,
    // It was deleted: take it out of the page and tell it. Its window is gone by then.
    done: (involved: Involved) => Promise<void> | void,
    // Somebody else deleted it.
    gone: () => void,
    // Nobody answered: read again what may have changed and tell that it is not known.
    unknown: () => Promise<void>,
    // Tell why it was not deleted, once its window was left.
    tell: (words: string) => void,
};

/** The window that is open. */
export type DeletionLayer = {serial: number, subject: DeletionSubject, deletion: Deletion};

/** The deletions of a workspace. */
export type Deletions = {
    layer: DeletionLayer | null,
    // Whether a window is open as of this moment, and not as last drawn.
    open: () => boolean,
    // Whether one is being deleted, as last drawn; busy() is the answer of this moment.
    working: boolean,
    busy: () => boolean,
    ask: (subject: DeletionSubject) => void,
    // What the person does in the window.
    again: () => void,
    agree: () => void,
    dismiss: () => void,
    // Close it, and do something once the focus is back.
    leaveFor: (act: () => void) => void,
};

/**
 * The deletions.
 *
 * @param {object} labels The labels.
 * @returns {object} They.
 */
export const useDeletion = (labels: Labels): Deletions => {
    const [layer, setLayer] = useState<DeletionLayer | null>(null);
    const layerRef = useRef<DeletionLayer | null>(null);
    const [working, setWorking] = useState(false);
    const out = useRef(0);
    const serial = useRef(0);
    const whenGone = useWhenGone(layer);

    /**
     * Change what is open, and what is marked with it; the ref is what an answer reads.
     *
     * @param {object|null} next The window, null for none.
     * @returns {void}
     */
    const show = (next: DeletionLayer | null): void => {
        const {subject} = (next ?? layerRef.current) as DeletionLayer;
        layerRef.current = next;
        setLayer(next);
        subject.mark?.(next !== null && (next.deletion.step === 'asks' || isOut(next.deletion.step)));
    };

    /**
     * Whether a window is still the one open.
     *
     * @param {object} asked The window.
     * @returns {boolean} Whether it is.
     */
    const isOpen = (asked: DeletionLayer): boolean => layerRef.current?.serial === asked.serial;

    /**
     * Take what happened to a deletion, while its window is open.
     *
     * @param {object} asked The window.
     * @param {object} happening What happened.
     * @returns {boolean} Whether it was open.
     */
    const happens = (asked: DeletionLayer, happening: Happening): boolean => {
        const current = layerRef.current;
        if (!current || !isOpen(asked)) {
            return false;
        }
        show({...current, deletion: nextDeletion(current.deletion, happening)});
        return true;
    };

    /**
     * Close a window, when it is still open.
     *
     * @param {object} asked The window.
     * @returns {Promise} Resolves once it is out of the page and the focus is back.
     */
    const close = async(asked: DeletionLayer): Promise<void> => {
        if (isOpen(asked)) {
            const gone = whenGone();
            show(null);
            await gone;
        }
    };

    /**
     * Take what a check, or the deletion itself, was rejected with. Closed before anything was agreed to, a window has nothing left
     * to tell.
     *
     * @param {object} asked The window.
     * @param {*} error What the request rejected with.
     * @param {boolean} isagreed Whether the person had agreed.
     * @returns {Promise} Resolves once it is told.
     */
    const failed = async(asked: DeletionLayer, error: unknown, isagreed: boolean): Promise<void> => {
        const {subject} = asked;
        if (!isagreed && !isOpen(asked)) {
            return;
        }
        if (isGone(error)) {
            await close(asked);
            subject.gone();
        } else if (isRefusal(error)) {
            refused(asked, null, reasonOf(error));
        } else if (!happens(asked, {type: 'lost'})) {
            subject.tell(fill(labels.hubv2_delete_not_checked, subject.name));
        }
    };

    /**
     * Take a refusal: in the window, or told where the person is.
     *
     * @param {object} asked The window.
     * @param {object|null} involved What it involves by now, null when that is not known.
     * @param {string} words The server's words, '' for none.
     * @returns {void}
     */
    const refused = (asked: DeletionLayer, involved: Involved | null, words: string): void => {
        const {kind, name, tell} = asked.subject;
        if (!happens(asked, {type: 'refused', involved, words})) {
            const {lead, reasons} = refusalOf(labels, kind, involved);
            tell([`${fill(labels.hubv2_delete_blocked_title, name)}.`, ...(words ? [words] : [lead, ...reasons])].join(' '));
        }
    };

    /**
     * Read what a deletion involves, for the window that asks about it.
     *
     * @param {object} asked The window.
     * @returns {void}
     */
    const check = (asked: DeletionLayer): void => {
        track('deletion', asked.subject.check())
            .then((involved) => {
                happens(asked, {type: 'checked', involved});
                return undefined;
            }, (error: unknown) => failed(asked, error, false))
            .catch(notifyError);
    };

    /**
     * Delete what the person agreed to, unless it involves something else by now.
     *
     * @param {object} asked The window.
     * @param {object} agreed What the person agreed to.
     * @returns {Promise} Resolves once it is over.
     */
    const carryOut = async(asked: DeletionLayer, agreed: Involved): Promise<void> => {
        const {subject} = asked;
        let now: Involved;
        try {
            now = await subject.check();
        } catch (error) {
            await failed(asked, error, true);
            return;
        }
        if (!isSameDeletion(agreed, now)) {
            if (!now.candelete) {
                refused(asked, now, '');
            } else if (!happens(asked, {type: 'checked', involved: now})) {
                subject.tell(fill(labels.hubv2_delete_not_changed, subject.name));
            }
            return;
        }
        subject.wrote();
        let deleted = false;
        try {
            deleted = await subject.remove();
        } catch (error) {
            if (isRefusal(error)) {
                await failed(asked, error, true);
                return;
            }
            await close(asked);
            await subject.unknown();
            return;
        }
        if (!deleted) {
            // Something changed since the check: ask again for the reasons.
            refused(asked, await subject.check().catch(() => null), '');
            return;
        }
        await close(asked);
        await subject.done(agreed);
    };

    return {
        layer,
        /**
         * Whether a window is open.
         *
         * @returns {boolean} Whether one is.
         */
        open: () => layerRef.current !== null,
        working,
        /**
         * Whether one is being deleted.
         *
         * @returns {boolean} Whether one is.
         */
        busy: () => out.current > 0,
        /**
         * Open the window at once, and check what the deletion involves. A second press while one is open does nothing.
         *
         * @param {object} subject What is deleted.
         * @returns {void}
         */
        ask: (subject) => {
            if (layerRef.current === null) {
                const asked = {serial: ++serial.current, subject, deletion: OPENING};
                show(asked);
                check(asked);
            }
        },
        /**
         * Check again what nobody answered.
         *
         * @returns {void}
         */
        again: () => {
            const asked = layerRef.current;
            if (asked?.deletion.step === 'unread') {
                happens(asked, {type: 'again'});
                check(asked);
            }
        },
        /**
         * Delete what the window names, once.
         *
         * @returns {void}
         */
        agree: () => {
            const asked = layerRef.current;
            const agreed = asked?.deletion.involved;
            if (!asked || !agreed || asked.deletion.step !== 'asks') {
                return;
            }
            happens(asked, {type: 'agreed'});
            const patience = window.setTimeout(() => happens(asked, {type: 'waited'}), PATIENCE);
            out.current++;
            setWorking(true);
            track('deletion', carryOut(asked, agreed)).catch(notifyError).finally(() => {
                window.clearTimeout(patience);
                out.current--;
                setWorking(out.current > 0);
            });
        },
        /**
         * Close the window, unless what it asked about is being deleted.
         *
         * @returns {void}
         */
        dismiss: () => {
            const asked = layerRef.current;
            if (asked && mayLeave(asked.deletion.step)) {
                close(asked).catch(notifyError);
            }
        },
        /**
         * Close the window and do something in its place.
         *
         * @param {Function} act What to do.
         * @returns {void}
         */
        leaveFor: (act) => {
            const asked = layerRef.current;
            if (asked) {
                close(asked).then(act).catch(notifyError);
            }
        },
    };
};
