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
 * The workspace over the whole page: what is under it out of reach (coverpage.ts), and the Escape that gives the page back.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, and the page comes back only if the key was
 * nobody else's and nobody took it. A key held down goes on being pressed after what it closed: it does not count.
 *
 * Only a workspace on the screen covers anything. The tab may be drawn after the person has gone to another one, and what it
 * would put out of reach is then what they are looking at.
 *
 * @module     local_dimensions/hubv2/useexpanded
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useLayoutEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {coverPage} from './coverpage';
import {escapeUse} from './escape';
import type {EscapeFacts, EscapeUse} from './escape';
import {keepView, keptView} from './panelstate';

/** A tab's pane that is not the one shown. */
const HIDDEN_PANE = '.tab-pane:not(.active)';

/** The tab drawn as the workspace, with a structure or with none (templates/central/structure.mustache). */
const WORKSPACE_REGION = '[data-region="structure"]:not([data-view="list"])';

/** What the workspace says of itself. */
export type ExpandedHost = {
    // What an Escape could be for now, asked as one is pressed.
    uses: () => Omit<EscapeFacts, 'expanded'>,
    // Give the page back.
    leave: () => void,
};

/**
 * Cover the page while the workspace is expanded.
 *
 * @param {object} root The workspace.
 * @param {boolean} expanded Whether it is.
 * @param {object} host What it says of itself.
 * @returns {void}
 */
export const useExpanded = (root: RefObject<HTMLElement | null>, expanded: boolean, host: ExpandedHost): void => {
    const latest = useRef(host);
    latest.current = host;

    // Before the paint, and before what the focus is given to at the mount.
    useLayoutEffect(() => {
        if (!expanded || !root.current) {
            return undefined;
        }
        if (root.current.closest(HIDDEN_PANE)) {
            latest.current.leave();
            return undefined;
        }
        return coverPage(root.current);
    }, [root, expanded]);

    useEffect(() => {
        if (!expanded) {
            return undefined;
        }
        let noted: EscapeUse | null = null;
        /**
         * Note whose the key is.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const note = (event: KeyboardEvent): void => {
            noted = event.key === 'Escape' && !event.repeat ? escapeUse({...latest.current.uses(), expanded: true}) : null;
        };
        /**
         * Give the page back on a key that was nobody's.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const take = (event: KeyboardEvent): void => {
            if (noted === 'expanded' && !event.defaultPrevented) {
                event.preventDefault();
                latest.current.leave();
            }
        };
        document.addEventListener('keydown', note, true);
        document.addEventListener('keydown', take);
        return () => {
            document.removeEventListener('keydown', note, true);
            document.removeEventListener('keydown', take);
        };
    }, [expanded]);
};

/**
 * Forget that the workspace covers the page once what comes after it is none: the classic list, or another tab. It is kept from
 * one structure to the next, by way of a context that has none.
 *
 * @param {object} root The workspace, or the hub with no structure.
 * @returns {void}
 */
export const useExpandedVisit = (root: RefObject<HTMLElement | null>): void => {
    useEffect(() => {
        // The tab outlives what is drawn in it, and holds what comes next as this goes.
        const tab = root.current?.closest('[data-tab-content]') ?? null;
        return () => {
            if (tab && !tab.querySelector(WORKSPACE_REGION)) {
                keepView({...keptView(), expanded: false});
            }
        };
    }, [root]);
};
