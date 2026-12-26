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
 * What fills the panel, the checker, a lens's list or the picks, where the person left each, and where the focus goes as they come
 * and go (panelstate.ts decides the rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * Where the checker and the list of the picks were left lives here and not in them, since the panel draws them anew each time they
 * are gone back to.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {FRESH_CHECK} from './findings';
import type {CheckView} from './findings';
import {NONE} from './multiselect';
import type {Picked} from './multiselect';
import {PLAIN, afterPick, afterSelection, opened, putAside, wentBack, withPicks, without} from './panelstate';
import type {Cause, Content, Filling, Trail} from './panelstate';

/**
 * Where the focus goes once a change is drawn: the heading of what fills the panel, what was pressed in it last, or what opened
 * the list.
 */
type Place = 'heading' | 'pressed' | 'opener';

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

/** The picks, as drawn and as of now. */
export type FillingPicks = {picked: Picked, pickedRef: RefObject<Picked>};

/** Nothing picked, for a panel that knows of no picks. */
const NO_PICKS: FillingPicks = {picked: NONE, pickedRef: {current: NONE}};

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
    // Go back to one that was left, the focus on what was pressed in it last.
    back: (filling: Filling) => void,
    // Something was selected.
    selected: (cause: Exclude<Cause, 'displaced'>) => void,
    // The list is no longer what was asked for.
    dropList: () => void,
    // Something was picked or released by the person: the picks fill the panel again, unless a press opened something there.
    pickedOn: () => void,
    // The dock's button: list the picks, the focus on their heading, in a hidden panel too; or, when the panel `shows` them,
    // describe what is selected again, the focus staying there.
    togglePicks: (shows: boolean) => void,
    // Where the list of the picks was left, null when no name was gone to from it.
    picktrail: Trail | null,
    leavePicks: (trail: Trail) => void,
    // The panel is hidden: nothing fills it, and nothing is gone back to. The checker opens again where it was left.
    clear: () => void,
    // Where the checker stands, as it is drawn and as of now; what changes it; and its end, by its own cross or its button.
    check: CheckView,
    checkRef: RefObject<CheckView>,
    turnCheck: (change: (view: CheckView) => CheckView) => void,
    endCheck: () => void,
};

/**
 * What fills the panel.
 *
 * @param {object} places What the focus goes to.
 * @param {object} picks The picks.
 * @returns {object} What fills it, and what changes it.
 */
export const useFilling = (places: FillingPlaces, picks: FillingPicks = NO_PICKS): FillingState => {
    const {heading, summary, listbutton, lensbutton} = places;
    const {pickedRef} = picks;
    const some = picks.picked.ids.length > 0;
    // Besides the picks, which fill the panel by being there.
    const [held, setHeld] = useState<Content>(PLAIN);
    const content = useMemo(() => withPicks(held, some), [held, some]);
    const [picktrail, setPicktrail] = useState<Trail | null>(null);
    const [check, setCheck] = useState<CheckView>(FRESH_CHECK);
    const checkRef = useRef<CheckView>(check);
    const focus = useRef<Place | null>(null);
    const fromsummary = useRef(false);

    useLayoutEffect(() => {
        const place = focus.current;
        focus.current = null;
        if (place === 'heading') {
            heading.current?.focus();
        } else if (place === 'pressed') {
            // The three mark it alike.
            const pressed = heading.current?.closest('section')?.querySelector<HTMLElement>('button[aria-current="true"]');
            (pressed ?? heading.current)?.focus();
        } else if (place === 'opener') {
            // The summary is drawn while nothing is selected, and the legend's button while there is something to list.
            ((fromsummary.current ? summary.current : null) ?? listbutton.current ?? lensbutton.current)?.focus();
        }
    }, [content, heading, summary, listbutton, lensbutton]);

    /**
     * Change what the panel holds.
     *
     * @param {Function} update From what it holds to the next, told whether anything is picked now.
     * @returns {void}
     */
    const setContent = useCallback((update: (current: Content, some: boolean) => Content): void => {
        const now = pickedRef.current.ids.length > 0;
        setHeld((current) => update(withPicks(current, now), now));
    }, [pickedRef]);

    // Once nothing is picked, the next picks start anew.
    useEffect(() => {
        if (!some) {
            setPicktrail(null);
            setHeld((current) => withPicks(current, false));
        }
    }, [some]);

    const open = useCallback<FillingState['open']>((filling, options = {}) => {
        focus.current = options.quiet ? null : 'heading';
        fromsummary.current = options.fromsummary === true;
        setContent((current) => opened(current, filling));
    }, [setContent]);

    const closeList = useCallback((): void => {
        focus.current = 'opener';
        setContent((current) => ({...without(current, 'list')}));
    }, [setContent]);

    const leave = useCallback((trail: Trail): void => setContent((current) => ({...current, trail})), [setContent]);

    const back = useCallback((filling: Filling): void => {
        focus.current = 'pressed';
        setContent((current) => wentBack(current, filling));
    }, [setContent]);

    const selected = useCallback<FillingState['selected']>(
        (cause) => setContent((current, now) => afterSelection(current, cause, now)),
        [setContent]
    );
    const dropList = useCallback((): void => setContent((current) => without(current, 'list')), [setContent]);
    const clear = useCallback((): void => setHeld(PLAIN), []);
    const pickedOn = useCallback((): void => setContent(afterPick), [setContent]);
    const leavePicks = useCallback((trail: Trail): void => setPicktrail(trail), []);

    const togglePicks = useCallback((shows: boolean): void => {
        if (shows) {
            setContent(putAside);
            return;
        }
        focus.current = 'heading';
        setContent((current) => ({...opened(current, 'picks'), asked: true}));
    }, [setContent]);

    const toggleList = useCallback((): void => {
        if (content.filling === 'list') {
            dropList();
        } else if (content.ways.includes('list')) {
            back('list');
        } else {
            open('list');
        }
    }, [content, dropList, back, open]);

    const turnCheck = useCallback<FillingState['turnCheck']>((change) => {
        checkRef.current = change(checkRef.current);
        setCheck(checkRef.current);
    }, []);

    const endCheck = useCallback((): void => {
        turnCheck(() => FRESH_CHECK);
        setContent((current) => without(current, 'checker'));
    }, [setContent, turnCheck]);

    return {
        content, open, toggleList, closeList, leave, back, selected, dropList, clear, pickedOn, togglePicks, picktrail, leavePicks,
        check, checkRef, turnCheck, endCheck,
    };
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
