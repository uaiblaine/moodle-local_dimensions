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
 * The button that opens or closes a card's children: what it is called, which way it points, and where it stands. On a board
 * nothing closes, so one is there only for children that are not read, which come under it.
 *
 * It is on the card for as long as it can be pressed there (cardstep.opensOnCard()), and the current card's is in the toolbar at
 * the map's foot from then on.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardopens
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {opensOnCard} from './cardstep';
import type {CardStep} from './cardstep';
import {cardCount} from './graph';
import type {CompetencyData} from './graph';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {ToolOpens} from './Toolbar';

/**
 * The chevron of a card's expand button: towards the children to open them, back to close them.
 *
 * @param {boolean} expanded Whether the children are shown.
 * @param {boolean} rtl Whether the tree grows right to left.
 * @returns {string} The Font Awesome class.
 */
export const chevron = (expanded: boolean, rtl: boolean): string =>
    (expanded !== rtl ? 'fa-chevron-left' : 'fa-chevron-right');

/** The same on a board. */
export const CHEVRON_UNDER = 'fa-chevron-down';

/**
 * Whether there is anything the button would do. A branch that stands alone is open for as long as it does.
 *
 * @param {object} data The node's data.
 * @returns {boolean} Whether there is.
 */
export const isOpenable = ({node, place, unread, expanded, top}: CompetencyData): boolean =>
    node.haschildren && top !== true && (place === undefined || (unread === true && !expanded));

/**
 * What the button is called: what it does to whom, and how many there are.
 *
 * @param {object} labels The labels.
 * @param {object} data The node's data.
 * @returns {string} The name.
 */
export const opensLabel = (labels: Labels, {node, expanded, childcount}: CompetencyData): string => {
    const count = cardCount(node, childcount);
    const name = fill(labels[expanded ? 'hubv2_collapse' : 'hubv2_expand'], node.shortname);
    return count === null ? name : `${name}, ${fillCount(labels, 'hubv2_children', count)}`;
};

/** What decides where the button is. */
export type OpensFacts = {
    step: CardStep,
    coarse: boolean,
    rtl: boolean,
    // Whether a row of a board has the button at this zoom (cardstep.opensOnRow()); not when not said.
    onrow?: boolean,
    // Whether what stands at the foot leaves the cards to something else: a press that picks or that links.
    busy: boolean,
};

/**
 * The button as the toolbar at the map's foot has it.
 *
 * @param {object} labels The labels.
 * @param {object|undefined} data The current card's data, undefined for one that is not a competency's or is not drawn.
 * @param {object} facts What decides where the button is.
 * @param {Function} toggle Opens or closes a competency's children.
 * @returns {object|null} It, null where the card has it, or there is nothing to open.
 */
export const farOpens = (labels: Labels, data: CompetencyData | undefined, facts: OpensFacts, toggle: (id: number) => void):
    ToolOpens | null => {
    const {step, coarse, rtl, onrow = false, busy} = facts;
    if (!data || !isOpenable(data) || busy || (data.place === 'row' ? onrow : opensOnCard(step, coarse))) {
        return null;
    }
    return {
        label: opensLabel(labels, data), count: cardCount(data.node, data.childcount), expanded: data.expanded,
        icon: data.place === undefined ? chevron(data.expanded, rtl) : CHEVRON_UNDER,
        /**
         * Open or close them.
         *
         * @returns {void}
         */
        run: () => toggle(data.node.id),
    };
};
