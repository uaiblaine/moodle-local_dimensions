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
 * The frames of the board, one round each domain, under all that is drawn on the map.
 *
 * They are drawing alone: who is under whom is said in each card's name. A frame has its domain's colour, where somebody chose one,
 * and else the quiet line of every edge.
 *
 * @module     local_dimensions/hubv2/BoardFrames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {memo} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {EdgeLabelRenderer} from '../../vendor/xyflow/xyflow.js';
import type {ColouredFrame} from './graph';
import {isHexColour} from './html';
import {LAYERS} from './maplayers';

/** What carries a frame's colour to the stylesheet. */
const COLOUR = '--local-dimensions-hubv2-frame';

/**
 * The frames.
 *
 * @param {object} props The frames.
 * @returns {ReactNode} Their drawing.
 */
const BoardFrames = ({frames}: {frames: ColouredFrame[]}): ReactNode => (
    <EdgeLabelRenderer>
        {frames.map(({key, x, y, width, height, colour}) => (
            // The site's colour goes straight into the style, never through the stylesheet: only a hex value passes.
            <div key={key} className="local-dimensions-hubv2-boardframe" data-frame={key} aria-hidden="true" style={{
                left: x, top: y, width, height, zIndex: LAYERS.frames, ...isHexColour(colour) ? {[COLOUR]: colour} : {},
            } as CSSProperties} />
        ))}
    </EdgeLabelRenderer>
);

export default memo(BoardFrames);
