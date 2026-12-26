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
 * Whether core has a dialogue open over the page.
 *
 * Never told by aria-modal: core writes it on the message drawer and on the notifications popover of every page, open or not,
 * and a theme does so on panels of its own. None of them stops the page beside it.
 *
 * @module     local_dimensions/hubv2/overlay
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Whether one of core's dialogues (core/modal) is open.
 *
 * @returns {boolean} Whether one is.
 */
export const coreDialogueOpen = (): boolean => document.querySelector('.modal.show') !== null;

/**
 * Whether one of core's older dialogues (YUI's: the file picker's, an editor's) is open. They stay in the page once closed.
 *
 * @returns {boolean} Whether one is.
 */
export const oldDialogueOpen = (): boolean =>
    document.querySelector('.moodle-dialogue-base .moodle-dialogue:not(.moodle-dialogue-hidden)') !== null;
