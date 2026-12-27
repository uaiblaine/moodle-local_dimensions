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
 * A relation's line as React Flow draws one of its edges: the path that was worked out for it (relationline.ts), and no band round
 * it that hears the pointer.
 *
 * @module     local_dimensions/hubv2/RelationEdge
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import {BaseEdge} from '../../vendor/xyflow/xyflow.js';
import type {EdgeProps} from '../../vendor/xyflow/xyflow.js';

/**
 * The line.
 *
 * @param {object} props The edge's props.
 * @returns {ReactNode} Its path.
 */
const RelationEdge = ({data}: EdgeProps): ReactNode => <BaseEdge path={(data as {path: string}).path} interactionWidth={0} />;

export default RelationEdge;
