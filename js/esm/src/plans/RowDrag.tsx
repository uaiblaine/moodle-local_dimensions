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
 * A competency of the open template dragged by its row to another place of the plan, with the mouse.
 *
 * How a press becomes a drag, what a release means and what the edges do are the tree's (usetreedrag.ts). What is this list's is
 * here: who may drag, which is asked of the command that *Move to position* is; what waits, which is a row while anything of its
 * template is being written; and that a place between two rows is asked for as that command asks: by the one whose place is taken.
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import type {PointerEvent, ReactNode, RefObject} from 'react';
import DragLayer from '../hubv2/DragLayer';
import type {Target} from '../hubv2/droptarget';
import type {Place} from '../hubv2/movesteps';
import {fillObject} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useTreeDrag} from '../hubv2/usetreedrag';
import type {DragHost} from '../hubv2/usetreedrag';
import {actionState, competencyItem} from './commands';
import {bandOf} from './CompetencyRow';
import type {DrawnDetail} from './store';
import type {Plans} from './useplans';
import type {Writes} from './usewrites';

/** What the drag asks of the workspace. */
export type RowOrder = {
    // Whether anything lies over the page.
    covered: () => boolean,
    // Whether anything of the open template is being written: as drawn, and as of this moment.
    working: boolean,
    held: () => boolean,
    // Put a competency where another one is, drawn there at once.
    place: (competency: number, other: number) => void,
    // Says something to a screen reader.
    say: (message: string) => void,
};

/**
 * What the drag asks, of the workspace's own parts. Something else may be on its way as the template's writes end, so the lane says
 * what is, each time the workspace is drawn for one that ended.
 *
 * @param {object} parts The store, what writes, whether anything does, what lies over the page and what speaks.
 * @returns {object} It.
 */
export const orderOf = ({plans, writes, working, covered, say}: Pick<RowOrder, 'covered' | 'say'>
    & {plans: Plans, writes: Writes, working: boolean}): RowOrder => {
    /**
     * Whether anything of the open template is being written.
     *
     * @returns {boolean} Whether it is.
     */
    const held = (): boolean => plans.laneOf(plans.now().detail.id).busy();
    return {
        covered, say, held, working: working && held(),
        /**
         * Put a competency where another one is.
         *
         * @param {number} competency The competency.
         * @param {number} other The other one.
         * @returns {void}
         */
        place: (competency, other) => writes.moveTo(competency, other, true),
    };
};

/** What the hook works with. */
export type RowDragHost = {
    labels: Labels,
    drawn: DrawnDetail,
    // The element around the rows.
    pane: RefObject<HTMLDivElement | null>,
    rtl: boolean,
    order: RowOrder,
    // The press was a click after all.
    describe: (competency: number) => void,
};

/** The drag. */
export type RowDrag = {
    // The competency in hand, null for none, and the row its line is under, -1 for over the first one; null for no line.
    dragged: number | null,
    line: number | null,
    // Whether the rows can be taken hold of.
    offered: boolean,
    press: (competency: number, event: PointerEvent<HTMLElement>) => void,
    // What follows the pointer.
    layer: ReactNode,
};

/**
 * Do nothing.
 *
 * @returns {void}
 */
const nothing = (): void => undefined;

/** No row. */
const NOBODY: number[] = [];

/**
 * The one whose place a drop takes, as core counts: going down it is the one it lands after, going up the one it lands before.
 *
 * @param {Array} ids The competencies in their order.
 * @param {number} competency The one dropped.
 * @param {object} place Between which two.
 * @returns {number|null} It.
 */
export const takenBy = (ids: number[], competency: number, {after, before}: Pick<Place, 'after' | 'before'>): number | null => {
    const down = after !== null && ids.indexOf(after) > ids.indexOf(competency);
    return down ? after : before;
};

/**
 * What is said beside the pointer of where the row would land.
 *
 * @param {object} labels The labels.
 * @param {object} target Where.
 * @returns {string} The words, empty where letting go changes nothing.
 */
const placeWords = (labels: Labels, target: Target): string => (target.kind === 'place' ? fillObject(labels.hubplans_drag_at,
    {at: String(Number(target.place.position) + 1), of: String(target.total)}) : '');

/**
 * The drag of the competencies.
 *
 * @param {object} host What it works with.
 * @returns {object} The drag.
 */
export const useRowDrag = ({labels, drawn, pane, rtl, order, describe}: RowDragHost): RowDrag => {
    const {detail, waiting} = drawn;
    const {competencies} = detail;
    // Nobody is in the place of a row in hand whose template gives way to another: the drag ends there.
    const ids = useMemo(() => (waiting ? NOBODY : competencies.map(({id}) => id)), [waiting, competencies]);
    const offered = ids.length > 0 && actionState('moveto', competencyItem(detail, ids[0])) === 'enabled';
    const layer = useRef<HTMLDivElement>(null);
    const host = useRef<DragHost | null>(null);
    const {dragged, barred, press, place} = useTreeDrag(pane, layer, host, ids, order.working);
    host.current = {
        flat: ids, rtl,
        /**
         * What keeps a row from being dragged now.
         *
         * @returns {string|null} Which, or null.
         */
        bar: () => {
            if (!offered || order.covered()) {
                return 'silent';
            }
            return order.held() ? 'moves' : null;
        },
        /**
         * Give the row the focus, which it keeps wherever it lands. What was said last goes, or the same words would not be read
         * again.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        began: (id) => {
            order.say('');
            pane.current?.querySelector<HTMLElement>(`[data-key="${id}"]`)?.focus({preventScroll: true});
        },
        ended: nothing,
        select: describe,
        /**
         * Put the row where it was let go of, unless something opened over the page, or is being written, by then.
         *
         * @param {number} id The competency.
         * @param {object} where Between which two.
         * @returns {void}
         */
        drop: (id, where) => {
            const other = takenBy(ids, id, where);
            if (other !== null && !order.covered() && !order.held()) {
                order.place(id, other);
            }
        },
        /**
         * Say that the drag was given up.
         *
         * @returns {void}
         */
        cancelled: () => order.say(labels.hubv2_movecancelled),
    };
    const source = competencies.find(({id}) => id === dragged?.id);
    /**
     * What follows the pointer: the row in hand, or why none can be.
     *
     * @returns {ReactNode} It, nothing while nothing is dragged.
     */
    const follows = (): ReactNode => {
        if (dragged && source) {
            return <DragLayer labels={labels} layerRef={layer} place={place} refused={false}
                copy={{name: source.shortname, band: bandOf(source.bgcolor), children: 0}}
                words={placeWords(labels, dragged.target)} />;
        }
        return barred ? <DragLayer labels={labels} layerRef={layer} place={place} refused={false} copy={null}
            words={labels.hubv2_moving} /> : null;
    };
    return {
        dragged: dragged?.id ?? null,
        line: dragged?.target.kind === 'place' ? dragged.target.line?.row ?? null : null,
        offered, press, layer: follows(),
    };
};
