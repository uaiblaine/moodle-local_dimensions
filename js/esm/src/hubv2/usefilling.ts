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
 * What fills the panel, the checker or a lens's list, and where the focus goes as they come and go (panelstate.ts decides the
 * rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {PLAIN, afterSelection, withoutList} from './panelstate';
import type {Content, Filling, Trail} from './panelstate';

/** Where the focus goes once a change is drawn: the heading of what fills the panel, the name pressed last, the list's opener. */
type Place = 'heading' | 'name' | 'opener';

/** What the focus goes to. */
export type FillingPlaces = {
    // The heading of whatever fills the panel.
    heading: RefObject<HTMLElement | null>,
    // The title of the framework's summary, whose numbers open a list too.
    summary: RefObject<HTMLElement | null>,
    // The legend's button, and the lens's, which stays when the legend has nothing to list.
    listbutton: RefObject<HTMLElement | null>,
    lensbutton: RefObject<HTMLElement | null>,
};

/** What fills the panel, and what changes it. */
export type FillingState = {
    content: Content,
    // Open the checker or the list, the focus on its heading unless `quiet`. `fromsummary`: a number of the summary asked for it.
    open: (filling: Filling, options?: {quiet?: boolean, fromsummary?: boolean}) => void,
    // The legend's button: close the list, the focus staying there; bring back the one a name was gone to from, as "Back to the
    // list" does; or open it.
    toggleList: () => void,
    // Close the list, the focus on what opened it.
    closeList: () => void,
    // Note the name being gone to, and where the list stands.
    leave: (trail: Trail) => void,
    // Open the list where it was left, the focus on that name.
    back: () => void,
    // Something was selected; `led` when what fills the panel led there.
    selected: (led: boolean) => void,
    // The list is no longer what was asked for.
    dropList: () => void,
    // The panel is hidden, or the checker closed: nothing fills it.
    clear: () => void,
};

/**
 * What fills the panel.
 *
 * @param {object} places What the focus goes to.
 * @returns {object} What fills it, and what changes it.
 */
export const useFilling = (places: FillingPlaces): FillingState => {
    const {heading, summary, listbutton, lensbutton} = places;
    const [content, setContent] = useState<Content>(PLAIN);
    const focus = useRef<Place | null>(null);
    const fromsummary = useRef(false);

    useLayoutEffect(() => {
        const place = focus.current;
        focus.current = null;
        if (place === 'heading') {
            heading.current?.focus();
        } else if (place === 'name') {
            const name = heading.current?.closest('section')?.querySelector<HTMLElement>(`[data-name="${content.trail?.name}"]`);
            (name ?? heading.current)?.focus();
        } else if (place === 'opener') {
            // The summary is drawn while nothing is selected, and the legend's button while there is something to list.
            ((fromsummary.current ? summary.current : null) ?? listbutton.current ?? lensbutton.current)?.focus();
        }
    }, [content, heading, summary, listbutton, lensbutton]);

    const open = useCallback<FillingState['open']>((filling, options = {}) => {
        focus.current = options.quiet ? null : 'heading';
        fromsummary.current = options.fromsummary === true;
        setContent({filling, trail: null});
    }, []);

    const closeList = useCallback((): void => {
        focus.current = 'opener';
        setContent({...PLAIN});
    }, []);

    const leave = useCallback((trail: Trail): void => setContent({filling: 'list', trail}), []);

    const back = useCallback((): void => {
        focus.current = 'name';
        setContent(({trail}) => ({filling: 'list', trail}));
    }, []);

    const selected = useCallback((led: boolean): void => setContent((current) => afterSelection(current, led)), []);
    const dropList = useCallback((): void => setContent(withoutList), []);
    const clear = useCallback((): void => setContent(PLAIN), []);

    const toggleList = useCallback((): void => {
        if (content.filling === 'list') {
            clear();
        } else if (content.filling === null && content.trail) {
            back();
        } else {
            open('list');
        }
    }, [content, clear, back, open]);

    return {content, open, toggleList, closeList, leave, back, selected, dropList, clear};
};

/**
 * End the list, or the way back to it, once an answer read again leaves nothing to list. A focus that is in the list goes to
 * what opened it.
 *
 * @param {object} filling What fills the panel.
 * @param {boolean} emptied Whether there is nothing to list.
 * @returns {void}
 */
export const useEmptied = ({content, closeList, dropList}: FillingState, emptied: boolean): void => {
    useEffect(() => {
        if (!emptied) {
            return;
        }
        if (content.filling === 'list' && document.activeElement?.closest('[data-region="lens"]')) {
            closeList();
        } else {
            dropList();
        }
    }, [emptied, content, closeList, dropList]);
};
