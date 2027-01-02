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
 * The tab a workspace is drawn in, which the page marks and the workspace asks for: the Competencies tab's region or the Learning
 * plans tab's.
 *
 * @module     local_dimensions/hubv2/tabregion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The region of either tab (templates/central/structure.mustache and plans.mustache). */
export const TAB_REGION = '[data-region="structure"], [data-region="plans"]';

/**
 * The region of the tab that something is drawn in, by which the same tab is known again once other content is in it.
 *
 * @param {Element|null} within Something in the tab.
 * @returns {string} Its selector; the Competencies tab's for what is in neither.
 */
export const ownRegion = (within: Element | null): string =>
    `[data-region="${within?.closest(TAB_REGION)?.getAttribute('data-region') ?? 'structure'}"]`;
