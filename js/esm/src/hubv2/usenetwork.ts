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
 * What the network reads by itself: the competencies on it that the tree has not.
 *
 * They are kept here and never in the tree, which would be told a parent it does not have by a competency without its branch.
 * Whoever wants to know of one asks the tree first, whose own is the freshest.
 *
 * Each is asked for once, and what becomes of it is told apart: nobody asked yet, it is being read, the reading was lost, and
 * it is not there any more. The service has one answer for a competency that is gone and for a structure that may not be read
 * any more, so with them one is asked for that is known to be there: where nothing comes back, nothing is known, and that is
 * lost and not gone. What was lost is asked for again when somebody says so.
 *
 * What was read is of one structure, and so is what is on its way: an answer that comes after another was opened is let go.
 *
 * @module     local_dimensions/hubv2/usenetwork
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {notifyError} from './amd';
import {track} from './pending';
import {getNodes} from './repository';
import type {StructureNode} from './types';

/** What it needs. */
export type NetworkReadsFacts = {
    // Whether the network is drawn: nothing is asked for otherwise.
    active: boolean,
    frameworkid: number,
    // Those on it (network.ts).
    ids: number[],
    // Whether the tree has a competency.
    has: (id: number) => boolean,
    // A competency of the structure that is on the page, null for none.
    witness: () => number | null,
};

/** What is known of a competency here. */
export type NetworkRead =
    {status: 'unread' | 'reading' | 'lost' | 'none'}
    | {status: 'read', node: StructureNode, pathids: number[]};

/** The readings. */
export type NetworkReads = {
    of: (id: number) => NetworkRead,
    // Whether something of what is on the network is on its way; and whether something of it was lost.
    reading: boolean,
    lost: boolean,
    // Ask again for what was lost.
    retry: () => void,
};

/** What was read of a structure; another visit to it starts anew. */
type Kept = {frameworkid: number, visit: number, reads: ReadonlyMap<number, NetworkRead>};

/** One nobody asked for. */
const UNREAD: NetworkRead = {status: 'unread'};

/**
 * Read what the network shows and the tree has not.
 *
 * @param {object} facts What it needs.
 * @returns {object} The readings.
 */
export const useNetwork = (facts: NetworkReadsFacts): NetworkReads => {
    const {active, frameworkid, ids, has} = facts;
    const latest = useRef(facts);
    latest.current = facts;
    const [shown, setShown] = useState<Kept>({frameworkid, visit: 0, reads: new Map()});
    const kept = useRef(shown);
    const [turn, setTurn] = useState(0);
    const absent = ids.filter((id) => !has(id));
    const wanted = absent.join();

    useEffect(() => {
        if (kept.current.frameworkid !== frameworkid) {
            kept.current = {frameworkid, visit: kept.current.visit + 1, reads: new Map()};
            setShown(kept.current);
        }
        const {visit, reads} = kept.current;
        const asked = wanted.split(',').filter((id) => id !== '').map(Number).filter((id) => !reads.has(id));
        if (!active || asked.length === 0) {
            return;
        }
        /**
         * Note what is known of some of them, unless another structure is open by now.
         *
         * @param {Function} knownOf What is known of one, given its place among those asked for.
         * @returns {void}
         */
        const note = (knownOf: (index: number) => NetworkRead): void => {
            if (kept.current.visit === visit) {
                kept.current = {...kept.current, reads: new Map([...kept.current.reads,
                    ...asked.map((id, index): [number, NetworkRead] => [id, knownOf(index)])])};
                setShown(kept.current);
            }
        };
        note(() => ({status: 'reading'}));
        const witness = latest.current.witness();
        track('network', getNodes(frameworkid, witness === null ? asked : [...asked, witness])).then((answers) => {
            const isReadable = answers.some(({found}) => found);
            note((index) => {
                const {node, pathids} = answers[index];
                return node ? {status: 'read', node, pathids: pathids ?? []} : {status: isReadable ? 'none' : 'lost'};
            });
            return null;
        }, () => note(() => ({status: 'lost'}))).catch(notifyError);
    }, [active, frameworkid, wanted, turn]);

    const {reads} = shown;
    /**
     * Whether something is so of any the network shows.
     *
     * @param {string} status What.
     * @returns {boolean} Whether it is.
     */
    const isAny = (status: NetworkRead['status']): boolean => absent.some((id) => reads.get(id)?.status === status);
    return {
        of: useCallback((id: number) => reads.get(id) ?? UNREAD, [reads]),
        reading: isAny('reading'), lost: isAny('lost'),
        retry: useCallback((): void => {
            kept.current = {...kept.current, reads: new Map([...kept.current.reads].filter(([, {status}]) => status !== 'lost'))};
            setShown(kept.current);
            setTurn((now) => now + 1);
        }, []),
    };
};
