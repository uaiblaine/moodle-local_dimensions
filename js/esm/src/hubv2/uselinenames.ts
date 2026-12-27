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
 * What the ends of a line that is open are called.
 *
 * The structure's answer has the relations' ids alone, and a line to a closed branch may end at a competency the tree has not read.
 * Its name is asked for when its line is opened, and never for every line that is drawn. With the names a competency known to be
 * there is asked for as well: the reading service gives one answer for one that is gone and for a structure that may not be read
 * any more, and only the other's coming back tells the two apart.
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {track} from './pending';
import {getNodes} from './repository';

/** How a competency is known: its name and its ID number, '' for none. */
export type Known = {name: string, idnumber: string};

/** What the names need. */
export type NamesFacts = {
    // What the workspace knows of a competency already, null for nothing.
    known: (id: number) => Known | null,
    // A competency of the structure that is on the page, null for none.
    witness: () => number | null,
    // Some of those asked for are not there any more.
    onGone: (ids: number[]) => void,
};

/** The names. */
export type LineNames = {
    of: (id: number) => Known | null,
    // Whether what was asked for could not be read.
    failed: boolean,
    retry: () => void,
};

/** How many one request asks for. */
const BATCH = 50;

/**
 * The names of some competencies, read when nobody knows them.
 *
 * @param {Array} ids The competencies shown.
 * @param {object} facts What the names need.
 * @returns {object} The names.
 */
export const useLineNames = (ids: number[], facts: NamesFacts): LineNames => {
    const [read, setRead] = useState<ReadonlyMap<number, Known>>(new Map());
    const [failed, setFailed] = useState(false);
    const [turn, setTurn] = useState(0);
    const latest = useRef({facts, read});
    latest.current = {facts, read};
    const ask = useRef(0);
    const asked = ids.join();

    useEffect(() => {
        const ticket = ++ask.current;
        setFailed(false);
        const {facts: {known, witness}, read: had} = latest.current;
        // Each once: a competency may be an end of several of the relations.
        const missing = [...new Set(asked.split(',').filter((id) => id !== '').map(Number))]
            .filter((id) => known(id) === null && !had.has(id)).slice(0, BATCH);
        if (missing.length === 0) {
            return;
        }
        const seen = witness();
        track('names', getNodes(seen === null ? missing : [...missing, seen])).then((answers) => {
            const found = new Map<number, Known>();
            missing.forEach((id, index) => {
                const node = answers[index].node;
                if (answers[index].found && node) {
                    found.set(id, {name: node.shortname, idnumber: node.idnumber});
                }
            });
            setRead((now) => new Map([...now, ...found]));
            if (ticket !== ask.current || found.size === missing.length) {
                return null;
            }
            if (seen !== null && answers[missing.length].found) {
                latest.current.facts.onGone(missing.filter((id) => !found.has(id)));
            } else {
                setFailed(true);
            }
            return null;
        }).catch(() => {
            if (ticket === ask.current) {
                setFailed(true);
            }
        });
    }, [asked, turn]);

    return {
        of: useCallback((id: number) => latest.current.facts.known(id) ?? read.get(id) ?? null, [read]),
        failed,
        /**
         * Ask again.
         *
         * @returns {void}
         */
        retry: () => setTurn((now) => now + 1),
    };
};
