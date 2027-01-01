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
 * Who has the Escape pressed in the workspace: the first of its uses that is there to be had.
 *
 * Expanded, the workspace gives the page back on one. So everything else that ends on an Escape is asked first, and asked before
 * anybody acts on the key: the one that ends a mode would otherwise find nothing more to end, and take the page as well.
 *
 * Pure: Jest pins the order without a DOM.
 *
 * @module     local_dimensions/hubv2/escape
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The uses of an Escape, the first one first. */
const USES = ['layer', 'field', 'line', 'first', 'mode', 'area', 'picks', 'branch', 'expanded'] as const;

/** One of them. */
export type EscapeUse = typeof USES[number];

/** What of them is there to be had as the key goes down. */
export type EscapeFacts = {
    // Something is open over the workspace, its own or core's, or the focus is outside it.
    layer: boolean,
    // The focus is in a text field.
    field: boolean,
    // The toolbar of a relation's line is open.
    line: boolean,
    // While two are being linked, the first of them is chosen; and that mode itself is on.
    first: boolean,
    mode: boolean,
    // Picking by area is on.
    area: boolean,
    // Competencies are picked for the dock, or a press picks.
    picks: boolean,
    // One branch stands alone on the map that is drawn.
    branch: boolean,
    // The workspace covers the page.
    expanded: boolean,
};

/**
 * What an Escape is for.
 *
 * @param {object} facts What is there to be had.
 * @returns {string|null} The use, null for none.
 */
export const escapeUse = (facts: EscapeFacts): EscapeUse | null => USES.find((use) => facts[use]) ?? null;
