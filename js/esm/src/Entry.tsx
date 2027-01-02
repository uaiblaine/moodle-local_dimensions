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
 * The entry of the bundle (js/esm/bundle.json): the Competencies tab's workspace, or the Learning plans tab's by the prop `app`.
 *
 * One bundle serves both tabs, since the build step makes one. Nothing but this file and the marker knows of it.
 *
 * @module     local_dimensions/Entry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ComponentProps, ReactNode} from 'react';
import Hub from './hubv2/Hub';
import PlansHub from './plans/PlansHub';

/** The props of the workspace that is drawn, and which one; the Competencies tab's says nothing. */
export type EntryProps = (ComponentProps<typeof Hub> & {app?: undefined}) | (ComponentProps<typeof PlansHub> & {app: 'plans'});

/**
 * The workspace of the tab.
 *
 * @param {object} props The page's props.
 * @returns {ReactNode} The workspace.
 */
const Entry = (props: EntryProps): ReactNode => (props.app === 'plans' ? <PlansHub /> : <Hub {...props} />);

export default Entry;
