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
 * A popover of the workspace's bar: a dialogue that is not modal, hung from the button that opened it. The context's list, the
 * structures' and, where the bar has no room for its field, the search.
 *
 * It has three parts: the head, which holds the search and is always in sight; the list, which scrolls; the foot. Where the
 * window is too short for the head, a list worth the name and the foot, the list and the foot scroll together under the head
 * (menukeys.placePopover() says where it goes).
 *
 * Escape closes it and gives the focus back to its button, and so does Tab past either end: what follows it on the page is not
 * what follows its button. A press outside closes it and leaves the focus where the press puts it. A press in a menu that hangs
 * from one of its rows, or in the message about the last action, is not outside. In a short window it lies over its own button:
 * a second press of a mouse that has not moved is meant for that, and closes it, whatever row is there by then.
 *
 * One that is tied to its button (`tied`) stays where it was put while what is done in it moves that button, and is placed again in
 * a window of another size alone: a list that slid under a pointer that did not move would have the next press land on something
 * else. Over its button it ends right at it, however little it holds yet, and once it was taller it stays so, or its field would
 * dance.
 *
 * It keeps every key it hears, but one its content says is the workspace's. React hands a portal's keys to the workspace, whose
 * Escape would release the picks and whose other keys are the tree's. A control inside that uses Escape itself stops it before it
 * gets here.
 *
 * @module     local_dimensions/hubv2/Popover
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {createPortal} from 'react-dom';
import {stands} from './layerfocus';
import {putLayer, useFresh} from './layerplace';
import {placePopover} from './menukeys';
import {inSight, useInSight} from './visibleheight';

/** What can take the focus by Tab inside it, in its order. */
const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), '
    + 'a[href]:not([tabindex="-1"]), [tabindex="0"]';

/** What stands beside the popover and belongs to what is done in it. */
const ALONGSIDE = '.local-dimensions-hubv2-menu, [data-region="move-toast"]';

/** The popover's props. */
export type PopoverProps = {
    // Its accessible name.
    label: string,
    // Its data-region, and the id its button names it by.
    region: string,
    id: string,
    // The button it hangs from.
    anchor: HTMLElement,
    // How wide it is, in pixels, where the window has that much.
    width: number,
    // How much of the list must be in sight, in pixels: where the side under the button has no room for it, it goes elsewhere.
    listroom: number,
    // What takes the focus as it opens. On a touch screen the popover itself does: a keyboard would cover the list.
    initialFocus: RefObject<HTMLElement | null>,
    rtl: boolean,
    // Whether it is tied to its button; it is not when not said.
    tied?: boolean,
    head: ReactNode,
    children: ReactNode,
    foot?: ReactNode,
    // Whether a key pressed in it is the workspace's; none is, when not said.
    passes?: (event: KeyboardEvent) => boolean,
    // It is closing. By a key the focus is back on its button already.
    onClose: () => void,
};

/**
 * The popover.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The popover, in a portal.
 */
const Popover = (props: PopoverProps): ReactNode => {
    const {label, region, id, anchor, width, listroom, initialFocus, rtl, tied = false, head, children, foot, passes,
        onClose} = props;
    const box = useRef<HTMLDivElement>(null);
    const headbox = useRef<HTMLDivElement>(null);
    const footbox = useRef<HTMLDivElement>(null);
    const listbox = useRef<HTMLDivElement>(null);
    // It is given its place before the first paint (the layout effect below).
    const fresh = useFresh();
    const [short, setShort] = useState(false);
    // Whether the pointer is where it was as the popover opened.
    const still = useRef(true);
    // The most it has needed: what an answer takes from the foot does not bring the head down.
    const needed = useRef(0);
    // Where the button was as it was placed, and the tallest it has been since: a tied one goes by these.
    const at = useRef<DOMRect | null>(null);
    const tallest = useRef(0);
    const latest = useRef({onClose, anchor, width, listroom, rtl, tied});
    latest.current = {onClose, anchor, width, listroom, rtl, tied};

    /**
     * Put the popover by its button; it closes when the button is no longer drawn.
     *
     * @returns {void}
     */
    const position = useCallback((): void => {
        const {anchor: from, width: wide, listroom: room, rtl: backwards, tied: holds} = latest.current;
        const element = box.current;
        if (!element) {
            return;
        }
        if (!stands(from)) {
            latest.current.onClose();
            return;
        }
        if (fresh.current) {
            // As wide as it is asked to be, for its parts to be measured.
            putLayer(element, {left: 0, top: 0, bottom: null, width: wide, minHeight: null}, false);
        }
        const frame = element.offsetHeight - element.clientHeight;
        const least = Math.max(needed.current,
            frame + (headbox.current?.offsetHeight ?? 0) + room + (footbox.current?.offsetHeight ?? 0));
        needed.current = least;
        const view = {width: window.innerWidth, height: inSight().height};
        at.current = (holds ? at.current : null) ?? from.getBoundingClientRect();
        const next = placePopover(at.current, {width: wide, least}, view, backwards);
        // It is held by its top, or by its foot when it is tied to a button under it.
        const over = holds ? next.foot : null;
        tallest.current = over === null ? 0 : Math.max(tallest.current, element.offsetHeight);
        putLayer(element, {
            left: next.left,
            top: over === null ? next.top : null,
            bottom: over === null ? null : window.innerHeight - over,
            width: next.width,
            minHeight: over === null ? null : Math.min(tallest.current, next.maxheight),
            maxHeight: next.maxheight,
        }, fresh.current);
        setShort(next.maxheight < least);
    }, [fresh]);

    useLayoutEffect(() => {
        position();
        // The foot comes, goes and wraps with what is answered, and a tied one is held by how tall its list is.
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(position);
        [headbox.current, footbox.current, latest.current.tied ? listbox.current : null]
            .forEach((part) => part && observer?.observe(part));
        /**
         * Place it anew in a window of another size, where its parts may wrap otherwise.
         *
         * @returns {void}
         */
        const onResize = (): void => {
            needed.current = 0;
            at.current = null;
            position();
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('scroll', position, true);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', onResize);
            window.removeEventListener('scroll', position, true);
        };
    }, [position, anchor]);

    // A phone's keyboard comes over the list as the search takes the focus.
    useInSight(position);

    useEffect(() => {
        const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
        (coarse ? box.current : initialFocus.current ?? box.current)?.focus({preventScroll: true});
    }, [initialFocus]);

    useEffect(() => {
        /**
         * Close on a press outside; one on its own button is that button's, which closes it too.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onPointer = (event: PointerEvent): void => {
            const target = event.target as Element | null;
            if (target && (box.current?.contains(target) || latest.current.anchor.contains(target)
                || target.closest(ALONGSIDE))) {
                return;
            }
            latest.current.onClose();
        };
        /**
         * Take note that the pointer moved. A browser may say that it did for what moved under it.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onMove = (event: PointerEvent): void => {
            if (event.movementX || event.movementY) {
                still.current = false;
            }
        };
        document.addEventListener('pointerdown', onPointer, true);
        document.addEventListener('pointermove', onMove, true);
        return () => {
            document.removeEventListener('pointerdown', onPointer, true);
            document.removeEventListener('pointermove', onMove, true);
        };
    }, []);

    /**
     * Close on a second press on the button under the popover, before the row that lies there hears it. A finger does not move
     * between two places either, so this is the mouse's alone.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    const onClickCapture = (event: MouseEvent<HTMLDivElement>): void => {
        const {left, right, top, bottom} = (tied ? at.current : null) ?? anchor.getBoundingClientRect();
        const over = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
        if (still.current && over && (event.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse') {
            event.preventDefault();
            event.stopPropagation();
            anchor.focus();
            onClose();
        }
    };

    /**
     * Whether Tab leaves the popover: from its last control, or backwards from its first or from the popover itself.
     *
     * @param {boolean} backwards Whether Shift is down.
     * @returns {boolean} Whether it does.
     */
    const leaves = (backwards: boolean): boolean => {
        const stops = [...(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(stands);
        const active = document.activeElement;
        return stops.length === 0
            || (backwards ? active === stops[0] || active === box.current : active === stops[stops.length - 1]);
    };

    /**
     * Take every key: Escape closes, and Tab does past either end.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (passes?.(event)) {
            return;
        }
        event.stopPropagation();
        if (event.defaultPrevented || !(event.key === 'Escape' || (event.key === 'Tab' && leaves(event.shiftKey)))) {
            return;
        }
        event.preventDefault();
        // Before it closes: what comes next, a reload of the tab among it, reads where the focus is.
        anchor.focus();
        onClose();
    };

    return createPortal(
        <div
            ref={box}
            id={id}
            className={short ? 'local-dimensions-hubv2-popover local-dimensions-hubv2-popover-short'
                : 'local-dimensions-hubv2-popover'}
            role="dialog"
            aria-label={label}
            data-region={region}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            onClickCapture={onClickCapture}
        >
            <div ref={headbox} className="local-dimensions-hubv2-popover-head">{head}</div>
            <div className="local-dimensions-hubv2-popover-body">
                <div ref={listbox} className="local-dimensions-hubv2-popover-list">{children}</div>
                {foot ? <div ref={footbox} className="local-dimensions-hubv2-popover-foot">{foot}</div> : null}
            </div>
        </div>,
        document.body
    );
};

export default Popover;
