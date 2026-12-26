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
 * Goes to the hub's other view, the classic one or the workspace, by the page's own link.
 *
 * The link stands in the page's context line, which the workspace covers, and carries the session key that saves the choice:
 * the key is not handed to the workspace. A press on it makes the page bring its address up to date first
 * (amd/src/central/context.js).
 *
 * @module     local_dimensions/hubv2/modelink
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Press the page's link.
 *
 * @returns {void}
 */
export const followModeLink = (): void => document.querySelector<HTMLAnchorElement>('[data-region="mode-link"]')?.click();
