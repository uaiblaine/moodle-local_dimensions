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
 * What shows which two cards a line joins: the one under the pointer and the one whose toolbar is open are drawn once more, wider,
 * with an edge round each of their cards, over the other lines and under the cards. The stylesheet draws the rest faint.
 *
 * It is a layer of its own, and what it shows changes nothing else: with the edges or the cards drawn anew for it, a pointer that
 * crosses a large map would take the browser with it.
 *
 * @module     local_dimensions/hubv2/LineMarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect} from 'react';
import type {ReactNode, RefObject} from 'react';
import {EdgeLabelRenderer} from '../../vendor/xyflow/xyflow.js';
import {CARD} from './graph';
import type {Point} from './layout';
import type {PlacedLine} from './relationlines';
import {useLinePointer} from './uselinepointer';
import type {PointerFacts} from './uselinepointer';

/** How far off a card its edge stands, and its corners, in the map's own pixels: the card's radius and that much more. */
const OFF = 4;
const RADIUS = 12 + OFF;

/** What tells the stylesheet that a line is marked, that one is under the pointer, and that the toolbar of one is open. */
const STATES = ['data-line', 'data-line-over', 'data-line-open'];

/** The layer's props. */
export type LineMarksProps = PointerFacts & {
    canvas: RefObject<HTMLElement | null>,
    positions: Record<string, Point>,
    // The line whose toolbar is open.
    open: string | null,
};

/**
 * One line with its two cards.
 *
 * @param {object} props The props.
 * @returns {ReactNode} Its drawing.
 */
const Marked = ({line, on, positions}: {line: PlacedLine, on: boolean, positions: Record<string, Point>}): ReactNode => (
    <g className={`local-dimensions-hubv2-linemark${on ? ' local-dimensions-hubv2-linemark--on' : ''}${
        line.away ? ' local-dimensions-hubv2-linemark--away' : ''}`}>
        <path d={line.curve.path} />
        {[...new Set([line.from, line.to])].filter((key) => positions[key]).map((key) => (
            <rect key={key} x={positions[key].x - OFF} y={positions[key].y - OFF} width={CARD.width + 2 * OFF}
                height={CARD.height + 2 * OFF} rx={RADIUS} />
        ))}
    </g>
);

/**
 * The layer.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The layer, or nothing.
 */
const LineMarks = ({canvas, positions, open, ...pointer}: LineMarksProps): ReactNode => {
    const over = useLinePointer(canvas, pointer);
    const marked = [open, over === open ? null : over]
        .flatMap((key) => (key === null ? [] : pointer.lines.filter((line) => line.key === key)));
    const said = [marked.length > 0, marked.some(({key}) => key === over), marked.some(({key}) => key === open)].join();
    // The map's own element is there only once everything in it is.
    useEffect(() => {
        const box = canvas.current;
        said.split(',').forEach((on, index) => box?.toggleAttribute(STATES[index], on === 'true'));
        return () => STATES.forEach((state) => box?.removeAttribute(state));
    }, [canvas, said]);
    return marked.length === 0 ? null : (
        <EdgeLabelRenderer>
            <svg className="local-dimensions-hubv2-linemarks" aria-hidden="true">
                {marked.map((line) => <Marked key={line.key} line={line} on={line.key === open} positions={positions} />)}
            </svg>
        </EdgeLabelRenderer>
    );
};

export default LineMarks;
