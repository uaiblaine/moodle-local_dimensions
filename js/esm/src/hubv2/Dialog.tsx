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
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {createPortal} from 'react-dom';
import type {HeldDialogue} from './heldfocus';
import {watchFocus} from './layerfocus';

/** The class of the page's body while a window holds it still, and the property with the room its scroll bar took. */
const HELD = 'local-dimensions-hubv2-held';
const SCROLLBAR = '--local-dimensions-hubv2-scrollbar';

/** What can take the focus inside the dialogue, in the page's order. */
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), '
    + '[tabindex="0"], a[href]';

/** The dialogue's props. */
export type DialogProps = {
    // The id of the element whose text names the dialogue.
    labelledby: string,
    // The id of what is read after the name as the dialogue opens, when it has something to say before anything else.
    describedby?: string,
    // The class of the dialogue's box, written whole by the caller.
    className: string,
    // The element that takes the focus when the dialogue opens.
    initialFocus: RefObject<HTMLElement | null>,
    // Where the focus goes on close: the element that had it at the opening, or straight to onLostFocus.
    returnTo: 'opener' | 'item',
    // A form of core's, or controls of the workspace's own when left out.
    holds?: 'controls' | 'form',
    // Whether it begins near the top of a low window, for what it needs the room of.
    rises?: boolean,
    onClose: () => void,
    onLostFocus: () => void,
    // Keeps the focus inside it (heldfocus.ts), where its controls go as it is drawn.
    held?: HeldDialogue,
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
 * Keep the page behind a window from the focus, the pointer and the scrolling. A class and not a style of the body's:
 * core's modals write that one, and clear it as they close.
 *
 * @param {HTMLElement|null} page The page, null for none.
 * @returns {Function} Lets go of it.
 */
const holdPage = (page: HTMLElement | null): (() => void) => {
    const {body, documentElement} = document;
    const inert = page !== null && !page.hasAttribute('inert');
    if (inert) {
        page.setAttribute('inert', '');
    }
    body.style.setProperty(SCROLLBAR, `${Math.max(0, window.innerWidth - documentElement.clientWidth)}px`);
    body.classList.add(HELD);
    return () => {
        if (inert) {
            page.removeAttribute('inert');
        }
        body.classList.remove(HELD);
        body.style.removeProperty(SCROLLBAR);
    };
};

/**
 * The dialogue.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue, in a portal.
 */
const Dialog = (props: DialogProps): ReactNode => {
    const {labelledby, describedby, className, initialFocus, returnTo, holds = 'controls', rises = false, onClose, onLostFocus,
        held, children} = props;
    const box = useRef<HTMLDivElement>(null);
    const place = useRef<HTMLSpanElement>(null);
    const latest = useRef({onLostFocus, returnTo});
    latest.current = {onLostFocus, returnTo};

    // The focus enters at the caller's element and returns, on close, to where it was.
    useEffect(() => {
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        initialFocus.current?.focus();
        const letgo = holds === 'form' ? [holdPage(pageOf(place.current)), watchFocus(() => initialFocus.current)] : [];
        return () => {
            // Before the focus goes back: nothing in an inert page takes it.
            letgo.forEach((release) => release());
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
        const active = document.activeElement;
        // The title, which has the focus at the opening, and the box itself come before the first control.
        const inside: (Element | null)[] = [box.current, ...box.current.querySelectorAll('*')];
        if (event.shiftKey && inside.indexOf(active) <= inside.indexOf(first)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
        }
    };

    /**
     * A press on the veil itself, not on the dialogue, closes it, unless it holds a form: the focus then stays where it is.
     *
     * @param {object} event The press.
     * @returns {void}
     */
    const onVeil = (event: MouseEvent<HTMLDivElement>): void => {
        if (event.target !== event.currentTarget) {
            return;
        }
        if (holds === 'form') {
            event.preventDefault();
        } else {
            onClose();
        }
    };

    const layer = createPortal(
        <div className={['local-dimensions-hubv2-scrim', ...(holds === 'form' ? ['moodle-has-zindex'] : []),
            ...(rises ? ['local-dimensions-hubv2-scrim--rises'] : [])].join(' ')} onMouseDown={onVeil}>
            <div ref={box} className={className} role="dialog" aria-modal="true" aria-labelledby={labelledby}
                aria-describedby={describedby}
                // The name core's own dialogues go by, for what looks for one by its title.
                data-region={holds === 'form' ? 'modal' : undefined}
                // A press beside the fields gives it the focus, which would fall on the page's body and leave Escape unheard.
                tabIndex={holds === 'form' ? -1 : undefined}
                {...held} onKeyDown={onKeyDown}>
                {children}
            </div>
        </div>,
        document.body
    );
    return holds === 'form' ? <><span ref={place} hidden />{layer}</> : layer;
};

export default Dialog;
