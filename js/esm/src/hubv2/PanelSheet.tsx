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
 * The panel as a sheet, on a workspace too narrow for it at its side (usesheet.ts): a dialogue of the workspace's at the window's
 * foot, as tall whatever it holds, so that a list opened in it moves nothing under the finger.
 *
 * It holds the panel and nothing else, and reads as the panel does: no action, no foot. The grip and the panel's head are what it
 * is dragged down by; what a drag does its cross does, and so do Escape and a press on what is behind it.
 *
 * @module     local_dimensions/hubv2/PanelSheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useRef} from 'react';
import type {PointerEvent, ReactNode} from 'react';
import Dialog from './Dialog';
import type {Sheet} from './usesheet';
import {useSheetDrag} from './usesheetdrag';

/** What of the sheet it is dragged by: its grip, and the head of whatever is in the panel. */
const HEAD = '.local-dimensions-hubv2-sheet-band, .local-dimensions-hubv2-head, .local-dimensions-hubv2-head-top, '
    + '.local-dimensions-hubv2-checker-head';

/** The sheet's props. */
export type PanelSheetProps = {
    // The panel's name, which is what is described or what fills it.
    label: string,
    sheet: Pick<Sheet, 'first' | 'back' | 'box'>,
    onClose: () => void,
    children: ReactNode,
};

/**
 * The sheet.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The sheet.
 */
const PanelSheet = ({label, sheet, onClose, children}: PanelSheetProps): ReactNode => {
    const id = useId();
    const inner = useRef<HTMLDivElement | null>(null);
    const drag = useSheetDrag({
        from: 'sheet',
        /**
         * The dialogue's box goes down with the finger.
         *
         * @returns {HTMLElement|null} The box.
         */
        follows: () => inner.current?.parentElement ?? null,
        onEnd: onClose,
    });
    return (
        <Dialog sheet labelledby={`${id}-title`} className="local-dimensions-hubv2-sheet" initialFocus={sheet.first} returnTo="item"
            onClose={onClose} onLostFocus={sheet.back}>
            <div
                ref={(element) => {
                    inner.current = element;
                    sheet.box.current = element;
                }}
                className="local-dimensions-hubv2-sheet-inner"
                data-region="panel-sheet"
                {...drag}
                onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
                    if ((event.target as Element).closest(HEAD)) {
                        drag.onPointerDown(event);
                    }
                }}
            >
                <h2 id={`${id}-title`} data-region="title" className="visually-hidden">{label}</h2>
                <div className="local-dimensions-hubv2-sheet-band" aria-hidden="true">
                    <span className="local-dimensions-hubv2-grip" />
                </div>
                {children}
            </div>
        </Dialog>
    );
};

export default PanelSheet;
