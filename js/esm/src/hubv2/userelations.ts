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
 * The one place that relates two competencies, or undoes it (relations.ts says what became of it).
 *
 * A write goes in the moves' lane (usemoves.ts), so what was done last has one order, whatever it was: a relation waits for the
 * move that is out, and a move for it. One pair is written once at a time: pressed again while it is out, nothing happens.
 *
 * One that takes long is said to be on its way (useslowly.ts), by the names of the two: the first chosen is let go of as it is
 * asked for, and nothing else would tell that it was.
 *
 * Nothing is read after it but what it may have changed: the list it came with is the truth about the first of the two, and the
 * workspace puts it where the relations are shown.
 *
 * @module     local_dimensions/hubv2/userelations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {pairName} from './relationlines';
import {readRelation, relationWait, relationWords, runRelation, withNames} from './relations';
import type {RelationAsk, RelationDeps, RelationEnd} from './relations';
import {getNodes, relatedTo, writeRelation} from './repository';
import type {Labels} from './strings';
import type {PathItem} from './types';
import type {Moves} from './usemoves';
import {useSlowly} from './useslowly';

/** What it needs of the workspace, read when it is needed. */
export type RelationsHost = {
    nameOf: (id: number) => string,
    // What a competency is related to now, as it was read after a write; the other of the two, whose own list is another.
    put: (id: number, items: PathItem[], other: number) => void,
    // Take out of the tree what the server no longer has.
    drop: (ids: number[]) => void,
    // How a write or a reading ended (madepairs.ts).
    ended?: (ask: RelationAsk, end: RelationEnd) => void,
};

/** The relations of a workspace. */
export type Relations = {
    // The pairs whose write is out (relationlines.pairName()).
    out: ReadonlySet<string>,
    // What is said of the last one that was asked for while it is out, once that has lasted; empty for nothing.
    slowly: string,
    // Relate two, or undo it. Resolves once it is told; never rejects.
    write: (ask: RelationAsk) => Promise<void>,
    // Read again what nobody answered.
    again: (ask: RelationAsk) => Promise<void>,
};

/**
 * The relations of a workspace.
 *
 * @param {object} labels The labels.
 * @param {number} frameworkid The framework.
 * @param {object} moves The moves, whose lane and message they share.
 * @param {object} host What they need of the workspace; set before anything is pressed.
 * @returns {object} The relations.
 */
export const useRelations = (labels: Labels, frameworkid: number, moves: Moves, host: RefObject<RelationsHost | null>):
Relations => {
    // What asks the server.
    const deps = useMemo((): RelationDeps => ({
        write: writeRelation, list: relatedTo,
        /**
         * Read the two again.
         *
         * @param {Array} ids The competencies.
         * @returns {Promise} Resolves with the answers in the same order.
         */
        nodes: (ids) => getNodes(frameworkid, ids),
    }), [frameworkid]);
    // By the pair, what is said of each while it is out, in the order they were asked for.
    const [waits, setWaits] = useState<ReadonlyMap<string, string>>(new Map());
    const held = useRef(waits);
    const out = useMemo(() => new Set(waits.keys()), [waits]);
    const slowly = useSlowly([...waits.values()].at(-1) ?? '');

    /**
     * Note a pair as out, or as answered.
     *
     * @param {string} pair The pair.
     * @param {string|null} words What is said of it while it is out, null once it is answered.
     * @returns {void}
     */
    const hold = (pair: string, words: string | null): void => {
        const next = new Map(held.current);
        next.delete(pair);
        if (words !== null) {
            next.set(pair, words);
        }
        held.current = next;
        setWaits(next);
    };

    /**
     * Do something about a pair in the lane, and tell how it ended.
     *
     * @param {object} ask What is asked.
     * @param {Function} work What finds out how it ends.
     * @param {boolean} writes Whether it writes.
     * @returns {Promise} Resolves once told; never rejects.
     */
    const carry = async(ask: RelationAsk, work: () => Promise<RelationEnd>, writes: boolean): Promise<void> => {
        const pair = pairName(ask.a, ask.b);
        if (held.current.has(pair)) {
            return;
        }
        hold(pair, relationWait(labels, withNames(ask, (host.current as RelationsHost).nameOf), writes));
        const told = await moves.run(async({live}) => {
            if (writes) {
                // Here and not as it was asked for: what the lane had before it may have made an offer meanwhile.
                moves.wrote([], ask);
            }
            const stamp = moves.stamp();
            const end = await work();
            if (!live()) {
                return false;
            }
            const at = host.current as RelationsHost;
            if ('after' in end) {
                at.put(ask.a, end.after, ask.b);
            }
            at.ended?.(ask, end);
            const words = relationWords(labels, ask, end, at.nameOf);
            moves.related(words, writes ? stamp : null, {
                undo: 'undo' in end && end.undo && !ask.undoing ? {a: ask.a, b: ask.b, made: ask.on, names: ask.names} : null,
                lost: end.kind === 'unknown' ? ask : null,
            });
            if (end.kind === 'gone') {
                at.drop(end.gone);
            }
            return true;
        }).catch((error: unknown) => {
            notifyError(error);
            return true;
        });
        hold(pair, null);
        if (told === null && writes) {
            // The page was left and brought back: nobody waits for that answer any more, and it may have been written.
            await carry(ask, () => readRelation(ask, deps), false);
        }
    };

    return {
        out, slowly,
        /**
         * Relate two, or undo it.
         *
         * @param {object} ask What is asked.
         * @returns {Promise} Resolves once it is told.
         */
        write: (ask) => {
            // As it is asked for: who is named by the current competency's list alone has no name once another is current.
            const named = withNames(ask, (host.current as RelationsHost).nameOf);
            return carry(named, () => runRelation(named, deps), true);
        },
        /**
         * Read again what nobody answered.
         *
         * @param {object} ask What was asked.
         * @returns {Promise} Resolves once it is told.
         */
        again: (ask) => carry(ask, () => readRelation(ask, deps), false),
    };
};
