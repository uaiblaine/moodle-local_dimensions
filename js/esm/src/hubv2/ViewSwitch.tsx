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
 * The switch between the workspace's views, in its bar: the tree, the map or both.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few. A narrow workspace shows one pane at a time,
 * so it has the two cells alone, with their words and no icon.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import {BAR_TIP} from './barfit';
import type {Layout} from './selection';
import type {Labels} from './strings';

/** Each view's cell, in the switch's order (structure::WORKSPACE_VIEWS). */
const CELLS: {view: Layout, label: string, icon: string}[] = [
    {view: 'outline', label: 'managecompetencies_view_outline', icon: 'fa-folder-tree'},
    {view: 'map', label: 'managecompetencies_view_map', icon: 'fa-sitemap'},
    {view: 'both', label: 'managecompetencies_view_both', icon: 'fa-table-columns'},
];

/** The switch's props. */
export type ViewSwitchProps = {
    labels: Labels,
    layout: Layout,
    // Whether the workspace is narrow.
    stacked?: boolean,
    onView: (view: Layout) => void,
    // A press on the one that is drawn; nothing when not said.
    onAgain?: (view: Layout) => void,
};

/**
 * The switch.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The switch.
 */
const ViewSwitch = ({labels, layout, stacked = false, onView, onAgain}: ViewSwitchProps): ReactNode => (
    <div className="local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views" role="group"
        aria-label={labels.managecompetencies_view}>
        {CELLS.filter(({view}) => !stacked || view !== 'both').map(({view, label, icon}) => (
            <button
                key={view}
                type="button"
                className={`${stacked ? '' : `${BAR_TIP} `}local-dimensions-central-viewswitch-cell`}
                data-view={view}
                data-dim-tip={stacked ? undefined : labels[label]}
                aria-label={labels[label]}
                aria-pressed={view === layout}
                onClick={() => (view === layout ? onAgain?.(view) : onView(view))}
            >
                {stacked ? labels[label] : (
                    <>
                        <i className={`fa ${icon}`} aria-hidden="true" />
                        <span className="local-dimensions-hubv2-bar-viewword">{labels[label]}</span>
                    </>
                )}
            </button>
        ))}
    </div>
);

export default ViewSwitch;
