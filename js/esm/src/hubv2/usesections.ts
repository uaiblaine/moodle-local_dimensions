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
 * When the sections other plugins add to a selection are asked for (sections.ts), and what is shown until they answer.
 *
 * They stand in the panel alone, so nothing is asked for while the panel is hidden or the checker fills it: the last
 * selection is noted and asked for once, when it can be seen, as useusage.ts does. Only the newest request's answer or
 * failure is kept. A failure is said in the panel's own quiet line, never as an error of the page.
 *
 * @module     local_dimensions/hubv2/usesections
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useReducer, useRef} from 'react';
import {track} from './pending';
import {panelSections} from './repository';
import {NO_SECTIONS, readSections, sectionsReducer} from './sections';
import type {SectionsState} from './sections';

/** The selection's sections, and what asks for them. */
export type SectionsReader = {
    state: SectionsState,
    // Ask for a competency's sections; keep says whether what is shown stays until the answer (the same selection again).
    read: (competencyid: number, keep: boolean) => void,
    // Nothing is selected.
    clear: () => void,
};

/**
 * The selection's sections.
 *
 * @param {boolean} listens Whether any plugin adds sections, from the page.
 * @param {boolean} shown Whether the panel is drawn and shows the selection.
 * @returns {object} The sections and what asks for them.
 */
export const useSections = (listens: boolean, shown: boolean): SectionsReader => {
    const [state, send] = useReducer(sectionsReducer, NO_SECTIONS);
    const asked = useRef(0);
    // What waits to be shown.
    const wanted = useRef<{ask: number, competencyid: number} | null>(null);

    useEffect(() => {
        const now = wanted.current;
        if (!shown || !now) {
            return;
        }
        wanted.current = null;
        const {ask, competencyid} = now;
        track('sections', panelSections(competencyid)).then((answer) => {
            send({type: 'answer', ask, sections: readSections(answer, window.location.origin)});
            return null;
        }).catch(() => send({type: 'fail', ask}));
    }, [shown, state.ask]);

    const clear = useCallback((): void => {
        wanted.current = null;
        send({type: 'clear', ask: ++asked.current});
    }, []);

    const read = useCallback((competencyid: number, keep: boolean): void => {
        if (!listens) {
            clear();
            return;
        }
        const ask = ++asked.current;
        wanted.current = {ask, competencyid};
        send({type: 'ask', ask, competencyid, keep});
    }, [listens, clear]);

    return useMemo(() => ({state, read, clear}), [state, read, clear]);
};
