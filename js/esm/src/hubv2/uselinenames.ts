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
 * Its name is asked for when its line is opened, and never for every line that is drawn; every one that is shown is asked for,
 * however many a list has come to (lineends.ts).
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {notifyError} from './amd';
import {readEnds} from './lineends';
import {track} from './pending';
import {getNodes} from './repository';

/** How a competency is known: its name and its ID number, '' for none. */
export type Known = {name: string, idnumber: string};

/** What the names need. */
export type NamesFacts = {
    frameworkid: number,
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
        const {facts: {frameworkid, known, witness}, read: had} = latest.current;
        // Each once: a competency may be an end of several of the relations.
        const missing = [...new Set(asked.split(',').filter((id) => id !== '').map(Number))]
            .filter((id) => known(id) === null && !had.has(id));
        if (missing.length === 0) {
            return;
        }
        track('names', readEnds(missing, witness(), (batch) => getNodes(frameworkid, batch))).then(({found, gone, unread}) => {
            setRead((now) => new Map([...now, ...[...found].map(([id, {node}]): [number, Known] =>
                [id, {name: node?.shortname ?? '', idnumber: node?.idnumber ?? ''}])]));
            if (ticket !== ask.current) {
                return null;
            }
            if (gone.length > 0) {
                latest.current.facts.onGone(gone);
            } else {
                setFailed(unread);
            }
            return null;
        }).catch(notifyError);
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
