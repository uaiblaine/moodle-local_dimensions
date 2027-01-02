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
 * The switch between the plan's order and the structures, over the competencies of a template: the Design System's segmented
 * control as a view switch, one pressed cell of two. Its thumb slides under the one that is pressed.
 *
 * @module     local_dimensions/plans/OrderSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import type {Labels} from '../hubv2/strings';
import type {RowsBy} from './types';

/** Each way, with its words, in the switch's order. */
const CELLS: {by: RowsBy, label: string}[] = [{by: 'plan', label: 'hubplans_order_plan'},
    {by: 'structure', label: 'hubplans_order_structure'}];

/**
 * The switch.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const OrderSwitch = ({labels, by, onBy}: {labels: Labels, by: RowsBy, onBy: (next: RowsBy) => void}): ReactNode => (
    <div className="local-dimensions-central-viewswitch local-dimensions-plans-order" role="group"
        aria-label={labels.hubplans_order} data-by={by}>
        {CELLS.map((cell) => (
            <button key={cell.by} type="button" className="local-dimensions-central-viewswitch-cell" data-by={cell.by}
                data-word={labels[cell.label]} aria-pressed={cell.by === by} onClick={() => onBy(cell.by)}>
                {labels[cell.label]}
            </button>
        ))}
    </div>
);

export default OrderSwitch;
