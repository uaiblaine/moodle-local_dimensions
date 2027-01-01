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
 * How the map is arranged, and what keeps it: for this visit on the page, and for the next one in the viewer's saved display.
 *
 * What a workspace starts with is what the one before it carried over (carry.ts), else what was chosen on this page since it was
 * loaded, else what the page came with, which is the saved one: a choice is saved a moment after it is made, and a tab that is
 * drawn again in that moment comes with the one before it. It is written as the lens is, by the write that follows the choice and
 * by no other (amd/src/central/preferences.js).
 *
 * The network of relations is a question somebody asks of the structure, and lasts for the visit: it is shown (`show`) and never
 * arranged (`arrange`), so nothing writes it, and what was chosen before it is what there is to go back to. A tab that is drawn
 * again brings it along with the view.
 *
 * @module     local_dimensions/hubv2/usearrange
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useMemo, useRef, useState} from 'react';
import {load, notifyError} from './amd';
import {isArrangement} from './mapview';
import type {Arrangement, Drawn, MapView} from './mapview';

/** The arrangement chosen on this page, null while none was. */
let chosen: Arrangement | null = null;

/**
 * Forget what was chosen on this page, as a page that is loaded has.
 *
 * @returns {void}
 */
export const forgetArrangement = (): void => {
    chosen = null;
};

/** What decides how it is arranged besides the choice: whether the structure has a competency, and whether the map is drawn. */
export type ArrangeFacts = {some: boolean, drawn: boolean};

/** What the map shows, and what changes it. */
export type Arrange = {
    // What was chosen; what is shown of that, since an empty structure is in Columns, whose card what is said of it hangs from; and
    // whether the map that is drawn is a board, as of now too.
    chosen: MapView,
    view: MapView,
    board: boolean,
    // What a network goes back to: the one chosen last of those that are kept.
    kept: Arrangement,
    // How the map that is drawn is arranged, null while none is; as of now too.
    drawn: Drawn | null,
    // The same with Columns for none; and whether its cards have no room between them for a toolbar, which is at the map's foot
    // then.
    way: Drawn,
    footed: boolean,
    onboard: () => boolean,
    drawnNow: () => Drawn | null,
    // Show something else for this visit; and arrange it in another way, which is kept for the next one.
    show: (view: MapView) => void,
    arrange: (arrangement: Arrangement) => void,
};

/**
 * How the map is arranged.
 *
 * @param {unknown} saved The one the page came with.
 * @param {object|null} carried What was carried over from the workspace before this one, null when there was none.
 * @param {object} facts What else decides it.
 * @returns {object} It, and what changes it.
 */
export const useArrange = (saved: unknown, carried: {view?: MapView} | null, {some, drawn}: ArrangeFacts): Arrange => {
    const kept = chosen ?? (isArrangement(saved) ? saved : 'columns');
    const [wanted, setView] = useState<MapView>(() => carried?.view ?? {arrangement: kept, only: null});
    const view = useMemo((): MapView => (some ? wanted : {arrangement: 'columns', only: null}), [some, wanted]);
    const now = drawn ? view.arrangement : null;
    const nowRef = useRef(now);
    nowRef.current = now;
    const onboard = useCallback((): boolean => nowRef.current === 'board', []);
    const drawnNow = useCallback((): Drawn | null => nowRef.current, []);
    const arrange = useCallback((next: Arrangement): void => {
        chosen = next;
        setView(({only}) => ({arrangement: next, only}));
        load('local_dimensions/central/preferences').then((preferences) => {
            preferences.saveDisplay({structure: {arrangement: next}});
            return null;
        }).catch(notifyError);
    }, []);
    const way = now ?? 'columns';
    return {
        chosen: wanted, view, board: way === 'board', kept, drawn: now, way, footed: way !== 'columns', onboard, drawnNow,
        show: setView, arrange,
    };
};
