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
 * The competency the page's address names and that is not here, told by whichever of the two the page draws: the workspace over a
 * structure, or the hub with none (linkgone.ts says that it is told once, and that the pane and the address forget it).
 *
 * @module     local_dimensions/hubv2/uselinkgone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect} from 'react';
import type {RefObject} from 'react';
import {load, notifyError} from './amd';
import {dropLink} from './linkgone';
import type {Labels} from './strings';

/**
 * Say that a competency is not here, where everybody sees and hears it.
 *
 * @param {object} labels The labels.
 * @returns {void}
 */
export const tellGone = (labels: Labels): void => {
    load('local_dimensions/central/toast')
        .then((toast) => toast.add(labels.hubv2_reveal_gone, {type: 'warning'})).catch(notifyError);
};

/**
 * Tell of the one the address names, once it is drawn.
 *
 * @param {object} root Something in the tab's pane.
 * @param {boolean} gone Whether the server found none to show for the address.
 * @param {object} labels The labels.
 * @returns {void}
 */
export const useLinkGone = (root: RefObject<HTMLElement | null>, gone: boolean, labels: Labels): void => {
    useEffect(() => {
        if (gone && dropLink(root.current?.closest<HTMLElement>('[data-tab-content]') ?? null)) {
            tellGone(labels);
        }
    }, [root, gone, labels]);
};
