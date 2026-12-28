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
 * The relations' lines while there are too many for each to be an element: one path for all of them, under the lines that keep
 * their own look (relationlines.ts says which) and over the tree's. Those that lead to what is not drawn are a second one, since
 * they are fainter.
 *
 * A press on one is found by its place, as on any other, so nothing is lost with the elements.
 *
 * @module     local_dimensions/hubv2/LineCrowd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {memo} from 'react';
import type {ReactNode} from 'react';
import {EdgeLabelRenderer} from '../../vendor/xyflow/xyflow.js';
import {LAYERS} from './maplayers';
import type {Crowd} from './relationlines';

/** Under the lines of their own. */
const PLACE = {zIndex: LAYERS.crowd};

/**
 * The crowd.
 *
 * @param {object} props The two paths, '' for one that has no line.
 * @returns {ReactNode} Its drawing.
 */
const LineCrowd = ({drawn, away}: Crowd): ReactNode => (
    <EdgeLabelRenderer>
        <svg className="local-dimensions-hubv2-linecrowd" style={PLACE} data-region="line-crowd" aria-hidden="true">
            {drawn ? <path d={drawn} /> : null}
            {away ? <path className="local-dimensions-hubv2-linecrowd-away" d={away} /> : null}
        </svg>
    </EdgeLabelRenderer>
);

export default memo(LineCrowd);
