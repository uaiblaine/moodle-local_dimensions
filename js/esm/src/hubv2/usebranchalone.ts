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
 * One branch alone on the map over time: how it comes, every way it ends, what is told of that with the way back, and what it takes
 * to keep it there while its competency is read again.
 *
 * The tree beside is never touched for it. Its children are read by this, whatever the tree has open. A competency the tree lacks
 * is no reason to end it: a move takes it out and puts it back, and somebody else may have moved it. So the server is asked where
 * it is, and it ends only when the answer is that it is not there.
 *
 * @module     local_dimensions/hubv2/usebranchalone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {leftWords} from './branchwords';
import type {Ended, Left} from './branchwords';
import {competencyKey} from './graph';
import type {Arrangement, MapView, Why} from './mapview';
import {track} from './pending';
import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT, hasBranch, isWithin} from './tree';
import type {Tree} from './tree';
import {useAnnouncer} from './useannouncer';
import {useWentOn} from './usewenton';

/** What owes the focus to no card of its own: to whichever is the map's Tab stop. */
export const STOP = 'stop';

/** What it goes by. */
export type AloneFacts = {
    labels: Labels,
    // What the map was chosen to show, and what has it show something else.
    view: MapView,
    show: (view: MapView) => void,
    tree: Tree,
    treeRef: {current: Tree},
    selected: number | null,
    // The parents a page was lost of with no branch of the tree to say it in.
    adrift: ReadonlySet<number>,
    // The competency that stood alone before the tab was drawn again, with its name, null for none; and whether what was open then
    // is read again.
    carried: {id: number, name: string} | null,
    restored: boolean,
    // Whether the map is drawn.
    drawn: boolean,
};

/** What it needs the workspace to do, read when it is needed. */
export type AloneHost = {
    // Close what goes by where the cards are, and have the map drawn, where a narrow page shows the tree.
    settle: () => void,
    draw: () => void,
    // Open the way to the current competency in the tree, by which the whole structure has its card.
    reach: () => void,
    choose: (id: number) => void,
    // A competency's name as far as anything on the page tells, '' for one nobody does.
    nameOf: (id: number) => string,
    // Where the server has a competency now, those above it root first, null for one that is not there.
    find: (id: number) => Promise<number[] | null>,
    // Read the branches on the way to one that the tree lacks, and open none; and a parent's children again, as many as there were.
    path: (id: number, pathids: number[]) => Promise<void>,
    reload: (parent: number) => Promise<void>,
    // Read the first page of a branch without opening it in the tree; and note one that came to nothing.
    read: (id: number) => Promise<void>,
    strand: (id: number) => void,
};

/** One branch alone. */
export type Alone = {
    // Whether one stands alone on a map that is drawn, where an Escape ends it.
    on: boolean,
    // Its name, '' while the whole structure is shown, and whether where it is could not be read.
    name: string,
    lost: boolean,
    // The current competency's name where it is outside the branch, '' where it is not.
    outside: string,
    // What ended, until something else is chosen; null for nothing.
    left: Left | null,
    // What is said of all of it, for a region of its own: another region has what somebody was led to.
    said: string,
    // The card that is to have the focus once it is drawn, null for none; whoever gives it empties this.
    owed: RefObject<string | null>,
    enter: (id: number, view?: MapView) => void,
    // End it for the whole structure. The focus goes to the branch's card there, or stays where it is.
    leave: (focus: 'card' | 'stays') => void,
    // Have the map show what `viewFor()` answered for somebody who is led to a competency, and tell what gave way.
    led: (view: MapView, id: number, why: Why[]) => void,
    // End it for a competency whose card another way will have drawn.
    leaveFor: (name: string) => void,
    // Leave the network, which draws no parents, for the arrangement there was before it.
    leaveNetwork: (kept: Arrangement) => void,
    // Some competencies are not there any more: asked before they leave the tree.
    gone: (ids: number[]) => void,
    // Go back to what ended; close what is told of it; read again what could not be.
    again: () => void,
    close: () => void,
    retry: () => void,
};

/**
 * One branch alone.
 *
 * @param {object} facts What it goes by.
 * @param {object} host What the workspace does.
 * @returns {object} It.
 */
export const useBranchAlone = (facts: AloneFacts, host: RefObject<AloneHost | null>): Alone => {
    const {view, tree, selected, adrift, carried, restored, drawn} = facts;
    const {only} = view;
    const latest = useRef(facts);
    latest.current = facts;
    const {words: said, announce} = useAnnouncer();
    const [left, setLeft] = useState<Left | null>(null);
    const leftRef = useRef(left);
    // Its name as it was last known: of one the tree lacks for a moment nobody else tells.
    const named = useRef<{id: number, name: string} | null>(carried);
    if (only !== null && tree.nodes[only]) {
        named.current = {id: only, name: tree.nodes[only].shortname};
    }
    const name = only !== null && named.current?.id === only ? named.current.name : '';
    const [lost, setLost] = useState(false);
    const [tries, setTries] = useState(0);
    const owed = useRef<string | null>(null);

    /**
     * Note what ended, or that something else was chosen since.
     *
     * @param {object|null} next What ended, null for nothing.
     * @returns {void}
     */
    const tell = useCallback((next: Left | null): void => {
        leftRef.current = next;
        setLeft(next);
        if (next) {
            announce(leftWords(latest.current.labels, next).text);
        }
    }, [announce]);

    /**
     * End it, and tell how.
     *
     * @param {string} how How it ended.
     * @param {string} whom The name of whom it ended for, '' for nobody.
     * @param {object} next What the map shows then.
     * @returns {void}
     */
    const end = useCallback((how: Ended, whom: string, next?: MapView): void => {
        const {view: now, show} = latest.current;
        if (now.only === null) {
            return;
        }
        host.current?.settle();
        setLost(false);
        host.current?.reach();
        show(next ?? {...now, only: null});
        tell({how, id: now.only, name: named.current?.name ?? '', view: now, whom});
    }, [host, tell]);

    const enter = useCallback((id: number, next?: MapView): void => {
        const {view: now, show, selected: current, treeRef: {current: known}, labels: words} = latest.current;
        const at = host.current;
        if (!at) {
            return;
        }
        named.current = {id, name: known.nodes[id]?.shortname ?? named.current?.name ?? ''};
        at.settle();
        setLost(false);
        tell(null);
        show({...next ?? now, only: id});
        announce(fill(words.hubv2_branch_only, named.current.name));
        const stays = current !== null && isWithin(known, current, id);
        if (known.nodes[id] && !stays) {
            at.choose(id);
        }
        // Gone back to, the map stands where it was left: over the current one, and not over the card all of it hangs from.
        owed.current = competencyKey(next && stays ? current : id);
        at.draw();
    }, [announce, host, tell]);

    const leave = useCallback((focus: 'card' | 'stays'): void => {
        const {only: id} = latest.current.view;
        end('left', '');
        owed.current = focus === 'card' && id !== null ? competencyKey(id) : null;
    }, [end]);

    /**
     * Leave the network, and tell why. A branch that stands alone on it may go on doing so.
     *
     * @param {string} how Why.
     * @param {string} whom The name of whom it was left for, '' for nobody and for the structure.
     * @param {object} next What the map shows then.
     * @returns {void}
     */
    const leaveFor = useCallback((how: Ended, whom: string, next: MapView): void => {
        const {view: now, show} = latest.current;
        host.current?.settle();
        setLost(false);
        host.current?.reach();
        show(next);
        tell({how, id: now.only, name: now.only === null ? '' : named.current?.name ?? '', view: now, whom,
            to: next.arrangement});
    }, [host, tell]);

    const led = useCallback((next: MapView, id: number, why: Why[]): void => {
        const whom = id === ROOT ? '' : host.current?.nameOf(id) ?? '';
        if (why.includes('network')) {
            leaveFor(why.includes('branch') ? 'both' : 'network', whom, next);
        } else if (why.includes('branch')) {
            end('led', whom, next);
        } else {
            latest.current.show(next);
        }
    }, [end, leaveFor, host]);

    const gone = useCallback((ids: number[]): void => {
        const {view: {only: id}, treeRef: {current: known}} = latest.current;
        if (id !== null && ids.some((other) => isWithin(known, id, other))) {
            end('gone', '');
        }
    }, [end]);

    // The tree lacks its competency: where it is now is the server's to say.
    const absent = only !== null && (carried === null || restored) && !tree.nodes[only];
    useEffect(() => {
        if (!absent || only === null) {
            return undefined;
        }
        let wanted = true;
        /**
         * Whether the tree has it by now.
         *
         * @returns {boolean} Whether it has.
         */
        const has = (): boolean => latest.current.treeRef.current.nodes[only] !== undefined;
        setLost(false);
        track('branchalone', (async() => {
            const at = host.current as AloneHost;
            const pathids = await at.find(only);
            if (!wanted || has()) {
                return;
            }
            if (pathids === null) {
                end('gone', '');
                return;
            }
            await at.path(only, pathids);
            if (wanted && !has()) {
                // Its branch was read whole before it came there.
                await at.reload(pathids.at(-1) ?? ROOT);
            }
        })()).catch(() => undefined).finally(() => {
            // By now it is there, or it ended, or it could not be read.
            if (wanted) {
                setLost(!has());
            }
        });
        return () => {
            wanted = false;
        };
    }, [absent, only, tries, end, host]);

    // What is under it is there for as long as it stands alone, whatever the tree has open.
    const unread = only !== null && !!tree.nodes[only]?.haschildren
        && !hasBranch(tree, only) && !tree.failed.includes(only) && !adrift.has(only);
    useEffect(() => {
        if (!unread || only === null) {
            return;
        }
        host.current?.read(only).catch((error: unknown) => {
            // One that was refused asks again as one that was lost does, by its card.
            host.current?.strand(only);
            throw error;
        }).catch(notifyError);
    }, [unread, only, host]);

    // A network says by itself why somebody has no card.
    const told = only !== null && view.arrangement !== 'network' && tree.nodes[only];
    const outside = told && selected !== null && !isWithin(tree, selected, only)
        ? tree.nodes[selected]?.shortname ?? '' : '';
    useEffect(() => {
        if (outside !== '') {
            announce(fill(latest.current.labels.hubv2_branch_nothere, outside));
        }
    }, [outside, selected, announce]);

    const again = useCallback((): void => {
        const before = leftRef.current;
        if (before && before.view.arrangement === 'network') {
            const {view: now, labels: words} = latest.current;
            host.current?.settle();
            named.current = before.id === null ? named.current : {id: before.id, name: before.name};
            latest.current.show(before.view);
            tell(null);
            // That it is the network again is said as of any arrangement (usearrangesaid.ts): this says what that does not.
            if (before.view.only !== now.only) {
                announce(fill(words.hubv2_branch_only, before.name));
            }
            owed.current = STOP;
            host.current?.draw();
        } else if (before && before.id !== null) {
            enter(before.id, before.view);
        }
    }, [enter, host, tell, announce]);
    return {
        on: drawn && only !== null, name, lost: lost && absent, outside, left, said, owed, enter, leave, led, gone, again,
        leaveFor: useCallback((target: string): void => end('led', target), [end]),
        leaveNetwork: useCallback((kept: Arrangement): void =>
            leaveFor('parent', '', {arrangement: kept, only: latest.current.view.only}), [leaveFor]),
        close: useCallback((): void => tell(null), [tell]),
        retry: useCallback((): void => setTries((count) => count + 1), []),
    };
};

/**
 * Leave the network for as long as somebody gives a competency another parent: it draws none.
 *
 * @param {boolean} on Whether the map is the network, and somebody does.
 * @param {string} kept The arrangement there was before it.
 * @param {Function} leave Leaves it for that one.
 * @returns {void}
 */
export const useNoParents = (on: boolean, kept: Arrangement, leave: (kept: Arrangement) => void): void => {
    useEffect(() => {
        if (on) {
            leave(kept);
        }
    }, [on, kept, leave]);
};

/**
 * Give the focus to the card it is owed to, once the map has that: what stands alone, or stood so, has another card then. Where the
 * map will have none for it, as a network that lacks it, or under a parent that is closed, another has it.
 *
 * It is owed to who waits for it, and no more once they took the focus elsewhere (usewenton.ts).
 *
 * @param {object} owed The card.
 * @param {boolean} drawn Whether the map is drawn.
 * @param {object} boxes Where the cards are.
 * @param {Function} focus Gives it, and brings the card into sight.
 * @param {Function} stop Given the card, the one that has the focus in its place; null where it is to be waited for.
 * @returns {void}
 */
export const useOwedFocus = (owed: RefObject<string | null>, drawn: boolean, boxes: Record<string, unknown>,
    focus: (key: string) => void, stop: (key: string) => string | null = () => null): void => {
    useEffect(() => {
        const asked = owed.current;
        const key = asked !== null && !boxes[asked] ? stop(asked) : asked;
        if (key !== null && drawn && boxes[key]) {
            owed.current = null;
            focus(key);
        }
    });
    useWentOn(() => owed.current !== null, () => {
        owed.current = null;
    });
};
