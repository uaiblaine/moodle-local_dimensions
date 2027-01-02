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
 * Where the focus goes when what had it in the workspace is gone: a button that went with its own press, the message as it was
 * closed, the panel's part of a competency once the template is described. Left alone it would be on the page's body, where no key
 * is heard.
 *
 * Each region of the workspace has a place of its own for it. Which one it was in is noted while it is there: out of the page
 * nothing is around it. The rows of the two lists look after themselves before this does (usestop.ts), and so does the middle.
 *
 * @module     local_dimensions/plans/usefocushome
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {FocusEvent, RefObject} from 'react';
import {stayedPut} from '../hubv2/focusreturn';
import {useHeldFocus} from '../hubv2/heldfocus';
import type {HeldFocus} from '../hubv2/heldfocus';

/** The regions that have a place of their own; the message lies in the list's, and its place is the workspace's. */
const REGIONS = '[data-region="move-toast"], [data-region="panel"], [data-region="peek"], [data-region="template"], '
    + '[data-region="plans-list"]';

/** What the hook works with. */
export type FocusHomeHost = {
    // Gives the focus to where it goes from a region, by its name; '' for none of them.
    place: (region: string) => void,
    // Told of the region something has the focus in.
    onRegion: (region: string) => void,
    // Whether one thing stands in the place of all of them, and its words.
    alone: boolean,
    words: RefObject<HTMLElement | null>,
};

/**
 * Keep the focus in the workspace.
 *
 * @param {object} host What the hook works with.
 * @returns {object} What notes the focus, for the workspace's root.
 */
export const useFocusHome = ({place, onRegion, alone, words}: FocusHomeHost): HeldFocus => {
    const region = useRef('');
    const held = useHeldFocus(() => {
        place(region.current);
        return null;
    });
    const was = useRef(alone);
    useEffect(() => {
        // The rows went some time before it was known that there is no other.
        if (alone && !was.current && stayedPut(null, document.activeElement)) {
            words.current?.focus();
        }
        was.current = alone;
    }, [alone, words]);
    return {
        ...held,
        /**
         * Note what has the focus, and where that is.
         *
         * @param {object} event The focus event.
         * @returns {void}
         */
        onFocus: (event: FocusEvent): void => {
            region.current = (event.target as HTMLElement).closest<HTMLElement>(REGIONS)?.dataset.region ?? '';
            onRegion(region.current);
            held.onFocus(event);
        },
    };
};
