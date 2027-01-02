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
 * The focus of whoever waits on the way out, the one thing in the frame that takes it (Skeleton.tsx), as that frame goes: the
 * page's own gives way to this script's, and this one to the workspace, or to the words that say that it did not come.
 *
 * What goes with the focus leaves it on the page's body, and a screen reader at the top of the page. It is given to the same link,
 * to the tab's region, as the page's script does with its own line (amd/src/central/context.js focusPane()), or to the button that
 * loads the page again. Somebody who has moved on meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/useframefocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {TAB_REGION} from './tabregion';

/** The way out, and what is in the frame's place once its words are lost. */
const WAY = '.local-dimensions-hubv2-frameway';
const BUTTON = '[data-region="hub-fallen"] button';

/** What is drawn in the workspace's place, and at last the workspace. */
export type Stage = 'frame' | 'lost' | 'workspace';

/**
 * What is drawn.
 *
 * @param {boolean} words Whether the words are there.
 * @param {boolean} lost Whether they were lost.
 * @returns {string} The stage.
 */
export const stageOf = (words: boolean, lost: boolean): Stage => {
    if (words) {
        return 'workspace';
    }
    return lost ? 'lost' : 'frame';
};

/**
 * Whether the way out has the focus.
 *
 * @returns {boolean} Whether it does.
 */
const onWayOut = (): boolean => document.activeElement?.matches(WAY) ?? false;

/**
 * Give the focus on as the frame goes.
 *
 * @param {object} place This script's own frame.
 * @param {string} stage What is drawn.
 * @returns {Function} Notes where the focus is; called right before the stage changes, while the frame is still there.
 */
export const useFrameFocus = (place: RefObject<HTMLElement | null>, stage: Stage): (() => void) => {
    // The page's frame is still there as this is first drawn: React empties the mount as it puts its own in.
    const [came] = useState(onWayOut);
    const stood = useRef(came);
    const region = useRef<HTMLElement | null>(null);
    useLayoutEffect(() => {
        const free = document.activeElement === null || document.activeElement === document.body;
        const gives = stood.current && free;
        stood.current = false;
        if (!gives) {
            return;
        }
        if (stage === 'workspace') {
            region.current?.setAttribute('tabindex', '-1');
        }
        const target = {
            frame: place.current?.querySelector<HTMLElement>(WAY),
            lost: region.current?.querySelector<HTMLElement>(BUTTON),
            workspace: region.current,
        }[stage];
        target?.focus({preventScroll: true});
    }, [place, stage]);
    return useCallback(() => {
        stood.current = onWayOut() && (place.current?.contains(document.activeElement) ?? false);
        region.current = place.current?.closest<HTMLElement>(TAB_REGION) ?? null;
    }, [place]);
};
