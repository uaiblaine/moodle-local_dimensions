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
 * The frame of a window of the workspace's that holds a form: a header with its title and its cross, a body that
 * scrolls, and a footer whose buttons stay in view (board 19 of docs/proposals/2026-12-23-competency-hub-ux-audit).
 *
 * It decides nothing: the cross, Escape and the caller's own Cancel all ask the caller (onDismiss), who closes it or
 * not. Its height does not follow its content, so the buttons stay where they are while a form is drawn and an editor
 * loads; one whose fields are all there as it opens takes theirs. The title takes the focus at the opening, and the focus goes
 * back to the element that had it (Dialog.tsx).
 *
 * @module     local_dimensions/hubv2/Window
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useRef} from 'react';
import type {ReactNode} from 'react';
import Dialog from './Dialog';
import type {Labels} from './strings';

/** The window's props. */
export type WindowProps = {
    labels: Labels,
    title: string,
    // Whether something is being saved: the cross then says it does nothing.
    busy: boolean,
    // Whether it is as tall as what it holds, up to what the page lets it, for fields that are all there as it opens.
    fits?: boolean,
    // How wide it is at most, when that is not a form's width: a small table, or a few fields.
    width?: 'small' | 'medium',
    // The person wants out: Escape or the cross.
    onDismiss: () => void,
    // Where the focus goes on close when the element that had it is gone.
    onLostFocus: () => void,
    // What is wrong with what it holds, over the footer too. In what scrolls it would lie over the control that has the focus.
    fault?: ReactNode,
    // What it warns of, right over the footer: it stays in sight however far the body is scrolled.
    warning?: ReactNode,
    // The id of what it warns of, for the button it is about to be described by.
    warningid?: string,
    // The footer's buttons.
    foot: ReactNode,
    children: ReactNode,
};

/** The class of each width. */
const WIDTHS = {small: 'local-dimensions-hubv2-window--small', medium: 'local-dimensions-hubv2-window--medium'};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const Window = (props: WindowProps): ReactNode => {
    const {labels, title, busy, fits = false, width, onDismiss, onLostFocus, fault, warning, warningid, foot,
        children} = props;
    const heading = useRef<HTMLHeadingElement>(null);
    const id = useId();
    return (
        <Dialog labelledby={`${id}-title`}
            className={['local-dimensions-hubv2-dialog local-dimensions-hubv2-window',
                ...(fits ? ['local-dimensions-hubv2-window--fits'] : []), ...(width ? [WIDTHS[width]] : [])].join(' ')}
            initialFocus={heading} returnTo="opener" holds="form" onClose={onDismiss} onLostFocus={onLostFocus}>
            <div className="local-dimensions-hubv2-dialog-head">
                <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="local-dimensions-hubv2-dialog-title"
                    data-region="title">{title}</h2>
                <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                    aria-disabled={busy ? true : undefined} onClick={onDismiss}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <div className="local-dimensions-hubv2-window-body">{children}</div>
            {fault ? <div className="local-dimensions-hubv2-window-fault">{fault}</div> : null}
            {warning ? (
                <div className="local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss">
                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />
                    <p id={warningid} className="mb-0">{warning}</p>
                </div>
            ) : null}
            <div className="local-dimensions-hubv2-dialog-foot">{foot}</div>
            {/* Core's toasts go to the last region of the page: this one, while the page's own is inert behind the
                window (core/local/toast/wrapper). */}
            <div className="toast-wrapper mx-auto py-0 fixed-top" role="status" aria-live="polite" />
        </Dialog>
    );
};

export default Window;
