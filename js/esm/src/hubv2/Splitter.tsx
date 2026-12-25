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
 * The divider between two panes: an APG Window Splitter, moved by the arrow keys, Home and End, or a drag; a double click
 * goes back to the first width. Enter hides the pane it sizes, where the pane can be hidden.
 *
 * The widths and the keys are panewidth.ts's; the width lives in the workspace, which hands it to the stylesheet. The
 * workspace does not draw a divider while its panes stand one under the other.
 *
 * @module     local_dimensions/hubv2/Splitter
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import type {KeyboardEvent, PointerEvent, ReactNode, RefObject} from 'react';
import {dragWidth, keyWidth, upperBound} from './panewidth';
import type {PaneBounds, PaneSide} from './panewidth';

/** The divider's props. */
export type SplitterProps = {
    label: string,
    // The id of the pane the divider sizes, and which side of the page it is at.
    controls: string,
    side: PaneSide,
    // What other code finds the divider by.
    region?: string,
    width: number,
    // The widths the pane may take, read when they are needed.
    bounds: () => PaneBounds,
    rtl: boolean,
    // A new width; final when the key or the drop that made it ends.
    onWidth: (width: number, final: boolean) => void,
    onReset: () => void,
    // Hide the pane, where it can be hidden.
    onToggle?: () => void,
    dividerRef?: RefObject<HTMLDivElement | null>,
};

/**
 * The divider.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The separator.
 */
const Splitter = (props: SplitterProps): ReactNode => {
    const {label, controls, side, region, width, bounds, rtl, onWidth, onReset, onToggle, dividerRef} = props;
    const drag = useRef<{x: number, width: number, last: number} | null>(null);
    const way = {side, rtl};

    /**
     * Move it by the keyboard.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }
        if (event.key === 'Enter' && onToggle) {
            event.preventDefault();
            // A key held down would hide the pane and show it again.
            if (!event.repeat) {
                onToggle();
            }
            return;
        }
        const next = keyWidth(bounds(), way, event.key, width);
        if (next === null) {
            return;
        }
        event.preventDefault();
        onWidth(next, true);
    };

    /**
     * Start a drag from the grab point, so the divider never jumps.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
        event.preventDefault();
        drag.current = {x: event.clientX, width, last: width};
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    /**
     * Follow the pointer.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
        const state = drag.current;
        if (!state) {
            return;
        }
        state.last = dragWidth(bounds(), way, state, event.clientX);
        onWidth(state.last, false);
    };

    /**
     * End a drag at the width it last showed: a cancelled pointer's coordinates are no drop point. A press that moved
     * nothing chose no width.
     *
     * @returns {void}
     */
    const onPointerEnd = (): void => {
        const state = drag.current;
        if (!state) {
            return;
        }
        drag.current = null;
        if (state.last !== state.width) {
            onWidth(state.last, true);
        }
    };

    const {minimum} = bounds();
    return (
        <div
            ref={dividerRef}
            className="local-dimensions-hubv2-splitter"
            role="separator"
            data-region={region}
            aria-orientation="vertical"
            aria-label={label}
            aria-controls={controls}
            aria-valuenow={width}
            aria-valuemin={minimum}
            aria-valuemax={upperBound(bounds())}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onLostPointerCapture={onPointerEnd}
            onDoubleClick={onReset}
        >
            <span className="local-dimensions-hubv2-splitter-grip" aria-hidden="true" />
        </div>
    );
};

export default Splitter;
