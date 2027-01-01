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
 * The workspace's modal dialogue: the frame of the command palette, of "Move to", of the questions (Question.tsx) and of the
 * windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace. One over another is written beside it, and makes it inert (dialogstack.ts).
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * A press on the veil of a question that comes by itself (sudden) closes nothing either: it comes while the person presses one item
 * after another, and the press was meant for the one under it.
 *
 * One that is a sheet (PanelSheet.tsx) stands at the window's foot, and keeps the page behind it from scrolling, though not from
 * the focus: nothing takes it there.
 *
 * It is as tall as what is in sight of the window, and stands there: a phone's keyboard would lie over its foot (visibleheight.ts).
 * As that gets less, what has the focus in it is brought back into sight. And the page behind it is put back where that keyboard
 * took it from, before the focus returns (pagekept.ts).
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {createPortal} from 'react-dom';
import {enter} from './dialogstack';
import type {HeldDialogue} from './heldfocus';
import {watchFocus} from './layerfocus';
import {keepPage} from './pagekept';
import {WINDOW, markLow, useBroughtBack, useInSight} from './visibleheight';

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
    // Whether it comes by itself, over what the person is doing: a press beside it was not meant for it, and closes nothing.
    sudden?: boolean,
    // Whether it begins near the top of a low window, for what it needs the room of.
    rises?: boolean,
    // Whether it stands at the window's foot.
    sheet?: boolean,
    onClose: () => void,
    // What an Escape ends before the dialogue, wherever in it the focus is; answers whether there was anything.
    onEscape?: () => boolean,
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
 * The dialogue.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue, in a portal.
 */
const Dialog = (props: DialogProps): ReactNode => {
    const {labelledby, describedby, className, initialFocus, returnTo, holds = 'controls', sudden = false, rises = false,
        sheet = false, onClose, onEscape, onLostFocus, held, children} = props;
    const veil = useRef<HTMLDivElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const place = useRef<HTMLSpanElement>(null);
    const latest = useRef({onLostFocus, returnTo});
    latest.current = {onLostFocus, returnTo};

    const {ask, moved} = useBroughtBack(() => {
        const active = document.activeElement;
        if (box.current?.contains(active)) {
            active?.scrollIntoView?.({block: 'nearest'});
        }
    });
    const tall = useRef(Infinity);
    useInSight(({height, top}) => {
        const layer = veil.current;
        if (!layer) {
            return;
        }
        layer.style.setProperty(WINDOW, `${height}px`);
        layer.style.setProperty('top', `${top}px`);
        const another = markLow(layer, height);
        // The keyboard comes for the field just pressed. In more room what the person scrolled to stands, unless something else
        // scrolls now.
        if ((another || height < tall.current) && box.current?.contains(document.activeElement)) {
            ask();
        } else {
            moved();
        }
        tall.current = height;
    });

    // The focus enters at the caller's element and returns, on close, to where it was.
    useEffect(() => {
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const back = keepPage();
        initialFocus.current?.focus();
        const inform = holds === 'form';
        const page = sheet ? null : undefined;
        const leave = enter(veil.current as HTMLElement, inform ? pageOf(place.current) : page);
        const unwatch = inform ? watchFocus(() => initialFocus.current) : undefined;
        return () => {
            leave();
            unwatch?.();
            back();
            if (latest.current.returnTo === 'opener' && opener && opener !== document.body && opener.isConnected) {
                opener.focus({preventScroll: true});
            } else {
                latest.current.onLostFocus();
            }
        };
    }, [initialFocus, holds, sheet]);

    /**
     * Escape closes, unless a control inside has used it or something is to end first; Tab and Shift+Tab wrap inside the dialogue.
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
            if (!onEscape?.()) {
                onClose();
            }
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
     * A press on the veil itself, not on the dialogue, closes it, unless it holds a form or came by itself. The browser would then
     * take the focus to the page's body, from the dialogue that stays or from what has it back.
     *
     * @param {object} event The press.
     * @returns {void}
     */
    const onVeil = (event: MouseEvent<HTMLDivElement>): void => {
        if (event.target !== event.currentTarget) {
            return;
        }
        event.preventDefault();
        if (holds !== 'form' && !sudden) {
            onClose();
        }
    };

    const layer = createPortal(
        <div ref={veil} className={['local-dimensions-hubv2-scrim', ...(holds === 'form' ? ['moodle-has-zindex'] : []),
            ...(rises ? ['local-dimensions-hubv2-scrim--rises'] : []),
            ...(sheet ? ['local-dimensions-hubv2-scrim--sheet'] : [])].join(' ')} onMouseDown={onVeil}>
            <div ref={box} className={className} role="dialog" aria-modal="true" aria-labelledby={labelledby}
                aria-describedby={describedby}
                // The name core's own dialogues go by, for what looks for one by its title (data-region="title").
                data-region="modal"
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
