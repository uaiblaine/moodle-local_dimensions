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
 * The switch between the workspace's views, in its bar: the tree, the map or both, and in classic mode the classic list too.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few. It has the classes and the attributes of
 * the switch the page draws over the classic list (templates/central/structure.mustache), but none of its
 * `data-action="switch-view"`: the page's script binds every button that carries it, and a press here would act twice.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import {BAR_TIP} from './barfit';
import type {Layout} from './selection';
import type {Labels} from './strings';

/** A view of the tab (structure::VIEWS): one of the workspace's, or the classic list. */
export type TabView = Layout | 'list';

/** Each view's cell, in the switch's order (structure::view_cells()). */
const CELLS: {view: TabView, label: string, icon: string}[] = [
    {view: 'list', label: 'managecompetencies_view_list', icon: 'fa-list'},
    {view: 'outline', label: 'managecompetencies_view_outline', icon: 'fa-folder-tree'},
    {view: 'map', label: 'managecompetencies_view_map', icon: 'fa-sitemap'},
    {view: 'both', label: 'managecompetencies_view_both', icon: 'fa-table-columns'},
];

/** The switch's props. */
export type ViewSwitchProps = {
    labels: Labels,
    layout: Layout,
    // Whether the hub is in classic mode, where the classic list has a cell.
    classic: boolean,
    onView: (view: TabView) => void,
};

/**
 * The switch.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The switch.
 */
const ViewSwitch = ({labels, layout, classic, onView}: ViewSwitchProps): ReactNode => (
    <div className="local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views" role="group"
        aria-label={labels.managecompetencies_view}>
        {CELLS.filter(({view}) => classic || view !== 'list').map(({view, label, icon}) => (
            <button
                key={view}
                type="button"
                className={`${BAR_TIP} local-dimensions-central-viewswitch-cell`}
                data-view={view}
                data-dim-tip={labels[label]}
                aria-label={labels[label]}
                aria-pressed={view === layout}
                onClick={() => (view === layout ? undefined : onView(view))}
            >
                <i className={`fa ${icon}`} aria-hidden="true" />
                <span className="local-dimensions-hubv2-bar-viewword">{labels[label]}</span>
            </button>
        ))}
    </div>
);

export default ViewSwitch;
