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
 * What a page tells of the frame that stands in the workspace's place, for the tests that draw it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {FrameFacts, WayOut} from '../../src/hubv2/types';

/** The words and the way out (hub_map::way_out()). */
export const WAY: WayOut = {
    url: 'https://example.com/admin/tool/lp/competencyframeworks.php?pagecontextid=12',
    label: 'Competency frameworks',
    waiting: 'Loading…',
    slow: 'It takes long',
    lost: 'It could not be opened',
    reload: 'Reload the page',
    refresh: 'Refresh the tab',
};

/** What is coming (hub_map::frame()): both panes and the panel, at their first widths. */
export const FRAME: FrameFacts = {
    context: 'System', contexticon: 'fa-globe', structure: 'Teaching', view: 'Both', narrowview: 'Outline', layout: 'both',
    outline: true, map: true, panel: true, rail: false, none: false, outlinewidth: 0, panelwidth: 0,
};
