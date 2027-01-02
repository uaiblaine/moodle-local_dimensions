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
 * What the page tells the Learning plans tab's workspace (classes/output/hub_plans.php props()).
 *
 * The list and the detail are the answers of local_dimensions_list_templates and local_dimensions_get_template, so that what came
 * with the page and what is read later are alike. Names are the plain spelling, which React writes as text; the description alone
 * is HTML, formatted by the server.
 *
 * @module     local_dimensions/plans/props
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Outcomes} from '../hubv2/OutcomeSelect';
import type {FrameFacts, HubContext, UsageAccess, WayOut} from '../hubv2/types';
import type {Start} from './types';

/** The props. */
export type PlansProps = {
    app: 'plans',
    start: Start,
    /** The context both tabs share, which is the scope's own unless the whole site is shown. */
    context: HubContext,
    /** The system's context, 0 for whoever may not go to it, and whether the viewer manages its templates. */
    sitecontextid: number,
    managessite: boolean,
    /** What the viewer is told of where a competency is used. */
    usageaccess: UsageAccess,
    /** What completing a linked course, and a linked activity, may do, for the window of the links. */
    courseoutcomes: Outcomes,
    moduleoutcomes: Outcomes,
    pagesize: number,
    /** Whether the address names a template that is not here; which way it is not is never told. */
    linkgone: boolean,
    /** What the panes were saved at, for the first paint: 0 for a width nobody chose, null for a panel nobody hid nor showed. */
    panes: {outline: number, panel: number, panelhidden: boolean | null},
    wayout: WayOut,
    frame: FrameFacts,
    rtl: boolean,
};
