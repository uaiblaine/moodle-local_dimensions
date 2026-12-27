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
 * Several competencies picked in the workspace: every way of picking and of letting go, what is told of it, and where the focus
 * goes once nothing is picked any more.
 *
 * Picking never selects, never moves the panel's competency, and pans nothing. Every way of it asks may() first, the one rule
 * (multiselect.mayPick()), and hands the panel the news through changed().
 *
 * What stands in the dock and in the panel's list goes with the last pick, by its own press, and the browser then gives the focus
 * to the page's body. One rule, here: it goes to the Tab stop of the pane last acted in, and from nobody who has it.
 *
 * On a narrow workspace several can be picked by pressing them, where a finger has no box to press: a mode, turned on from the view
 * options, in which a press picks or lets go, and the dock is there with nothing picked too. The mode alone changes what a press
 * means, never the picks. Letting go of everything ends it, and a competency whose new parent is asked for; a workspace made wide
 * has no use for it and keeps the picks, and has it again once it is narrow with some of them held.
 *
 * A set that is cleared can be had back twice: at once, by the message's "Undo", and later by a command, as can the one that the
 * workspace leaves with (pickreturn.ts).
 *
 * @module     local_dimensions/hubv2/usebulk
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import type {NavItem} from './keynav';
import {NONE, addTo, extend, pickLevel, prune, release, toggle} from './multiselect';
import type {Picked} from './multiselect';
import {bring, forget, keptOf, lastSet, remember} from './pickreturn';
import type {Kept, ReturnHost} from './pickreturn';
import type {Tree} from './tree';
import type {FocusPlace} from './undo';

/** What picking needs of the workspace, read when it is needed. */
export type BulkHost = {
    // Whether the person may pick now.
    may: () => boolean,
    tree: () => Tree,
    order: () => NavItem[],
    // Something was picked or let go of: how many were picked before and are now. `gone` of a set brought back are not. `quiet`:
    // the person picked nothing, and only what is gone is said.
    changed: (before: number, now: number, gone: number, quiet: boolean) => void,
    // Every pick was let go of: say so, with what undoes it, which does nothing while the person may not pick.
    cleared: (undo: () => void) => void,
    focusPlace: () => FocusPlace,
    // Give the focus to the Tab stop of the pane last acted in.
    focusStop: () => void,
    // What reads the branches of a set that is brought back.
    returning: ReturnHost,
};

/** What decides whether a press may pick by itself. */
export type BulkPage = {
    // The workspace is too narrow for its panes side by side, and a new parent is being picked.
    stacked: boolean,
    moving: boolean,
};

/** The picks of a workspace. */
export type Bulk = {
    picked: Picked,
    pickedRef: RefObject<Picked>,
    // Whether a press picks, and what turns that on for whoever may pick; clear() turns it off.
    mode: boolean,
    turnOn: () => void,
    // Whether there is anything for clear() to end: a pick, or the mode.
    some: boolean,
    // How many the last set let go of had, 0 for none.
    last: () => number,
    // Pick one or let it go: its box, Space, a click with Ctrl or Cmd.
    pick: (id: number) => void,
    // Pick from the anchor to one; without an anchor, from the item given.
    extendTo: (from: number | null, to: number) => void,
    // Pick the level of an item.
    level: (key: string) => void,
    // Pick what a rectangle touched.
    area: (ids: number[]) => void,
    // Let one go, from the panel's list.
    letGo: (id: number) => void,
    // Let go of what was acted on. The others stay, those picked meanwhile too.
    release: (ids: number[]) => void,
    // Let go of everything, the mode too, which can be undone.
    clear: () => void,
    // Pick a set again, those in closed branches too; `quiet` when the person did not ask. Resolves once it is done, never rejects.
    takeBack: (kept: Kept, quiet?: boolean) => Promise<void>,
    again: () => Promise<void>,
};

/**
 * The picks.
 *
 * @param {number} frameworkid The structure.
 * @param {object} tree The tree as drawn.
 * @param {object} host What they need; set before anything is picked.
 * @param {object} page What decides whether a press may pick by itself.
 * @returns {object} The picks, and what changes them.
 */
export const useBulk = (frameworkid: number, tree: Tree, host: RefObject<BulkHost | null>,
    page: BulkPage = {stacked: false, moving: false}): Bulk => {
    const [picked, setPicked] = useState<Picked>(NONE);
    const pickedRef = useRef<Picked>(NONE);
    // Whether a set is being brought back, and whether the workspace is still there.
    const returning = useRef(false);
    const alive = useRef(true);
    const drawn = useRef(0);
    // Whether the mode was asked for and not ended since: a wide workspace has none, and may be narrow again.
    const [asked, setAsked] = useState(false);
    const askedRef = useRef(asked);
    askedRef.current = asked;
    const mode = asked && page.stacked && !page.moving;

    /**
     * Change the picks; the ref is what keys read between renders.
     *
     * @param {Function} change From the current picks to the next.
     * @returns {void}
     */
    const update = useCallback((change: (current: Picked) => Picked): void => {
        pickedRef.current = change(pickedRef.current);
        setPicked(pickedRef.current);
    }, []);

    /**
     * Change the picks as the person asks, when they may pick.
     *
     * @param {Function} change From the current picks to the next.
     * @param {number} gone How many of a set brought back are not there any more.
     * @param {boolean} quiet Whether the person did not ask for it.
     * @returns {boolean} Whether they might.
     */
    const byHand = useCallback((change: (current: Picked) => Picked, gone: number = 0, quiet: boolean = false): boolean => {
        const at = host.current;
        if (!at?.may()) {
            return false;
        }
        const before = pickedRef.current;
        update(change);
        if (pickedRef.current !== before || gone > 0) {
            at.changed(before.ids.length, pickedRef.current.ids.length, gone, quiet);
        }
        return true;
    }, [host, update]);

    // One that left the tree (deleted, or forgotten with a branch after a move) is no longer picked.
    useEffect(() => update((current) => prune(current, tree)), [tree, update]);

    const {stacked, moving} = page;
    const none = picked.ids.length === 0;
    useEffect(() => {
        if (moving || (!stacked && none)) {
            setAsked(false);
        }
    }, [stacked, moving, none]);

    useEffect(() => {
        const had = drawn.current;
        drawn.current = picked.ids.length;
        if (had > 0 && picked.ids.length === 0 && host.current?.focusPlace() === 'nothing') {
            host.current.focusStop();
        }
    }, [picked, host]);

    // The button that ended the mode with nothing picked went with it.
    const wason = useRef(false);
    useEffect(() => {
        const was = wason.current;
        wason.current = mode;
        if (was && !mode && host.current?.focusPlace() === 'nothing') {
            host.current.focusStop();
        }
    }, [mode, host]);

    // The set the workspace is left with is the last one let go of.
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
            if (host.current) {
                remember(frameworkid, keptOf(host.current.tree(), pickedRef.current.ids));
            }
        };
    }, [frameworkid, host]);

    const takeBack = useCallback(async(kept: Kept, quiet: boolean = false): Promise<void> => {
        if (returning.current || kept.placed.length === 0 || !host.current) {
            return;
        }
        returning.current = true;
        const at = host.current.returning;
        const ids = kept.placed.map(({id}) => id);
        try {
            const {back, gone, left} = await bring(kept, at);
            if (alive.current && byHand((current) => addTo(current, back), gone + left, quiet)) {
                forget(frameworkid);
            }
        } catch (error) {
            // What was found is picked, and the set stays to be asked for again.
            if (alive.current) {
                remember(frameworkid, kept);
                byHand((current) => addTo(current, ids.filter(at.has)), 0, quiet);
                notifyError(error);
            }
        } finally {
            returning.current = false;
        }
    }, [byHand, frameworkid, host]);

    return useMemo(() => ({
        picked,
        pickedRef,
        mode,
        some: mode || picked.ids.length > 0,
        /**
         * Have a press pick.
         *
         * @returns {void}
         */
        turnOn: () => {
            if (host.current?.may()) {
                setAsked(true);
            }
        },
        /**
         * How many the last set let go of had.
         *
         * @returns {number} The number.
         */
        last: () => lastSet(frameworkid)?.placed.length ?? 0,
        /**
         * Pick one or let it go.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        pick: (id) => {
            byHand((current) => (host.current?.tree().nodes[id] ? toggle(current, id) : current));
        },
        /**
         * Pick from the anchor to one.
         *
         * @param {number|null} from Where a range starts without an anchor.
         * @param {number} to The competency.
         * @returns {void}
         */
        extendTo: (from, to) => {
            byHand((current) => extend(current, host.current?.order() ?? [], from, to));
        },
        /**
         * Pick the level of an item.
         *
         * @param {string} key The item.
         * @returns {void}
         */
        level: (key) => {
            byHand((current) => pickLevel(current, host.current?.order() ?? [], key));
        },
        /**
         * Pick what a rectangle touched; it lets nothing go.
         *
         * @param {Array} ids The competencies.
         * @returns {void}
         */
        area: (ids) => {
            byHand((current) => addTo(current, ids));
        },
        /**
         * Let one go.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        letGo: (id) => {
            byHand((current) => release(current, [id]));
        },
        /**
         * Let go of what was acted on.
         *
         * @param {Array} ids The competencies.
         * @returns {void}
         */
        release: (ids) => update((current) => release(current, ids)),
        /**
         * Let go of every pick, and of the mode, which can be undone. With nothing picked there is nothing to undo.
         *
         * @returns {void}
         */
        clear: () => {
            const [at, had, was] = [host.current, pickedRef.current, askedRef.current];
            setAsked(false);
            if (!at || had.ids.length === 0) {
                return;
            }
            remember(frameworkid, keptOf(at.tree(), had.ids));
            update(() => NONE);
            at.cleared(() => {
                const back = prune(had, at.tree());
                // Those picked since stay.
                if (byHand((current) => (current.ids.length === 0 ? back : addTo(current, back.ids))) && was) {
                    setAsked(true);
                }
            });
        },
        takeBack,
        /**
         * Pick the last set let go of again.
         *
         * @returns {Promise} Resolves once it is done.
         */
        again: () => takeBack(lastSet(frameworkid) ?? {placed: [], loaded: {}}),
    }), [picked, mode, frameworkid, host, byHand, update, takeBack]);
};
