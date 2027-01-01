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
 * Says how the map is arranged once somebody has chosen it, whatever they chose it by: the menu, a command, the view options.
 *
 * Its name and how many competencies there are go to the workspace's one live region, at once. What the board does not show, and
 * why its columns are no domains, is known only when it has been read: that goes to a region of its own, or it would take the place
 * of the first before that was heard. Each is said once for a choice, and never for the arrangement the page opened with.
 *
 * Of one branch alone the number is the branch's. Nobody knows it before all of it was read, as a board has it: it is said then,
 * with what the board does not show.
 *
 * @module     local_dimensions/hubv2/usearrangesaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {MapNote} from './boardnote';
import type {Drawn} from './mapview';
import {fillCount} from './strings';
import type {Labels} from './strings';
import {ARRANGE_LABELS} from './toolgroups';

/** What there is to say. */
export type ArrangeFacts = {
    // What was chosen, and how many competencies the structure has, or the branch that stands alone, null while that is not known.
    // It says nothing of what a network shows.
    chosen: Drawn,
    count: number | null,
    // Whether the board is still being read, and what is written on it then.
    reading: boolean,
    note: MapNote | null,
    // Whether why it is another way is being told, which names it; not when not said.
    told?: boolean,
};

/**
 * How many there are, in words.
 *
 * @param {object} labels The labels.
 * @param {string} chosen What was chosen.
 * @param {number|null} count The number, null while it is not known.
 * @returns {string} The words, '' where nothing is said of it.
 */
const manyOf = (labels: Labels, chosen: Drawn, count: number | null): string =>
    (chosen === 'network' || count === null ? '' : `${fillCount(labels, 'hubv2_competencies', count)}.`);

/**
 * Announce the arrangement.
 *
 * @param {object} labels The labels.
 * @param {object} facts What there is to say.
 * @param {Function} say Says it to assistive technology.
 * @returns {string} What a live region of its own has: what is said of a wait, else what is said after the choice; '' for nothing.
 */
export const useArrangeSaid = (labels: Labels, {chosen, count, reading, note, told = false}: ArrangeFacts,
    say: (words: string) => void
): string => {
    const said = useRef(chosen);
    const latest = useRef({labels, count, say, told});
    latest.current = {labels, count, say, told};
    // Whether what is written on it is still to be said, and what was.
    const [owed, setOwed] = useState(false);
    const [after, setAfter] = useState('');
    // Whether the number is still to be said as well.
    const uncounted = useRef(false);
    useEffect(() => {
        if (chosen === said.current) {
            return;
        }
        said.current = chosen;
        const now = latest.current;
        const many = manyOf(now.labels, chosen, now.count);
        if (!now.told) {
            now.say(`${now.labels[ARRANGE_LABELS[chosen]]}. ${many}`.trim());
        }
        uncounted.current = now.count === null;
        setOwed(true);
    }, [chosen]);
    // Read once nothing is waited for any more, when it is of no wait.
    const text = note?.text ?? '';
    useEffect(() => {
        if (owed && !reading) {
            setOwed(false);
            setAfter([uncounted.current ? manyOf(latest.current.labels, chosen, latest.current.count) : '', text]
                .filter((words) => words !== '').join(' '));
        }
    }, [owed, reading, text, chosen]);
    return note?.waits ? note.text : after;
};
