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
 * The workspace's modal dialogue: the frame of the command palette, of "Move to" and of the windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace.
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go. The
 * veil carries the class by which core's dialogues find what they must stand above, and a press on it closes nothing,
 * as in core's dialogues with a form.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {createPortal} from 'react-dom';

/** What can take the focus inside the dialogue, in the page's order. */
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), '
    + '[tabindex="0"], a[href]';

/** The dialogue's props. */
export type DialogProps = {
    // The id of the element whose text names the dialogue.
    labelledby: string,
    // The class of the dialogue's box, written whole by the caller.
    className: string,
    // The element that takes the focus when the dialogue opens.
    initialFocus: RefObject<HTMLElement | null>,
    // Where the focus goes on close: the element that had it at the opening, or straight to onLostFocus.
    returnTo: 'opener' | 'item',
    // A form of core's, or controls of the workspace's own when left out.
    holds?: 'controls' | 'form',
    onClose: () => void,
    onLostFocus: () => void,
    children: ReactNode,
};

/**
 * The child of the page's body an element is in: the whole page around the workspace, without the layers core and the
 * workspace draw beside it.
 *
 * @param {HTMLElement|null} element The element.
 * @returns {HTMLElement|null} The child, null for none.
 */
const pageOf = (element: HTMLElement | null): HTMLElement | null => {
    let page = element;
    while (page && page.parentElement !== document.body) {
        page = page.parentElement;
    }
    return page;
};

/**
 * The dialogue.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue, in a portal.
 */
const Dialog = (props: DialogProps): ReactNode => {
    const {labelledby, className, initialFocus, returnTo, holds = 'controls', onClose, onLostFocus, children} = props;
    const box = useRef<HTMLDivElement>(null);
    const place = useRef<HTMLSpanElement>(null);
    const latest = useRef({onLostFocus, returnTo});
    latest.current = {onLostFocus, returnTo};

    // The focus enters at the caller's element and returns, on close, to where it was.
    useEffect(() => {
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        initialFocus.current?.focus();
        const page = holds === 'form' ? pageOf(place.current) : null;
        const inert = page !== null && !page.hasAttribute('inert');
        if (inert) {
            page.setAttribute('inert', '');
        }
        return () => {
            // Before the focus goes back: nothing in an inert page takes it.
            if (inert) {
                page.removeAttribute('inert');
            }
            if (latest.current.returnTo === 'opener' && opener && opener !== document.body && opener.isConnected) {
                opener.focus({preventScroll: true});
            } else {
                latest.current.onLostFocus();
            }
        };
    }, [initialFocus, holds]);

    /**
     * Escape closes, unless a control inside has used it; Tab and Shift+Tab wrap inside the dialogue.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (event.key === 'Escape') {
            if (event.defaultPrevented) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            onClose();
            return;
        }
        if (event.key !== 'Tab' || !box.current) {
            return;
        }
        const focusable = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => !element.hidden);
        if (focusable.length === 0) {
            event.preventDefault();
            return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    /**
     * A press on the veil itself, not on the dialogue, closes it, unless it holds a form.
     *
     * @param {object} event The press.
     * @returns {void}
     */
    const onVeil = (event: MouseEvent<HTMLDivElement>): void => {
        if (holds !== 'form' && event.target === event.currentTarget) {
            onClose();
        }
    };

    const layer = createPortal(
        <div className={`local-dimensions-hubv2-scrim${holds === 'form' ? ' moodle-has-zindex' : ''}`} onMouseDown={onVeil}>
            <div ref={box} className={className} role="dialog" aria-modal="true" aria-labelledby={labelledby}
                // The name core's own dialogues go by, for what looks for one by its title.
                data-region={holds === 'form' ? 'modal' : undefined}
                onKeyDown={onKeyDown}>
                {children}
            </div>
        </div>,
        document.body
    );
    return holds === 'form' ? <><span ref={place} hidden />{layer}</> : layer;
};

export default Dialog;
