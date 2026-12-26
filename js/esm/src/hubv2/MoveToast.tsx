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
 * The message about the last thing done: where the competency moved is now, with "Undo", or what went wrong, with "Read again"
 * when nobody knows; a structure that was hidden or shown is told here too, and the newer message takes the older one's place.
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own.
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import type {Labels} from './strings';
import type {Toast} from './usemoves';
import {useRoom} from './useroom';

/** How long a move that went well is told, in milliseconds. */
export const TOLD = 20000;

/** The message's props. */
export type MoveToastProps = {
    labels: Labels,
    toast: Toast,
    onUndo: () => void,
    onAgain: () => void,
    // Close it; told whether the focus was in it, which then has to go somewhere.
    onClose: (hadfocus: boolean) => void,
    // Told how much room it takes, in pixels, and 0 once it is gone.
    onRoom?: (height: number) => void,
};

/**
 * The class of the message: what went wrong and what became of something else than a move are read whole, over the buttons, or
 * beside the cross when that is all there is.
 *
 * @param {object} toast The message.
 * @returns {string} The classes.
 */
const classOf = ({failed, notice, undo}: Toast): string => {
    if (!failed && !notice) {
        return 'local-dimensions-hubv2-movetoast';
    }
    return failed || undo ? 'local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole'
        : 'local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told';
};

/**
 * The message.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The message.
 */
const MoveToast = (props: MoveToastProps): ReactNode => {
    const {labels, toast, onUndo, onAgain, onClose, onRoom} = props;
    const box = useRef<HTMLDivElement>(null);
    const latest = useRef(onClose);
    latest.current = onClose;
    const [pointed, setPointed] = useState(false);
    const [focused, setFocused] = useState(false);
    const kept = toast.failed || toast.going || pointed || focused;
    const tail = toast.tail ?? '';

    useEffect(() => {
        if (kept) {
            return undefined;
        }
        const timer = window.setTimeout(() => latest.current(false), TOLD);
        return () => window.clearTimeout(timer);
    }, [kept, toast.serial]);

    useRoom(box, onRoom);

    /**
     * Close it on Escape, from any of its buttons.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose(true);
        }
    };

    return (
        <div ref={box} data-region="move-toast"
            className={classOf(toast)}
            onMouseEnter={() => setPointed(true)}
            onMouseLeave={() => setPointed(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={onKeyDown}>
            {tail === '' ? (
                <p className="local-dimensions-hubv2-movetoast-text" title={toast.said}>{toast.text}</p>
            ) : (
                <p className="local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split" title={toast.said}>
                    <span className="local-dimensions-hubv2-movetoast-where">
                        {toast.text.slice(0, -tail.length).trimEnd()}
                    </span>
                    {' '}
                    <span className="local-dimensions-hubv2-movetoast-tail">{tail}</span>
                </p>
            )}
            {toast.undo ? (
                <button type="button" className="local-dimensions-hubv2-movetoast-button" onClick={onUndo}>
                    {labels.hubv2_undo}
                </button>
            ) : null}
            {toast.flight ? (
                <button type="button" className="local-dimensions-hubv2-movetoast-button" onClick={onAgain}>
                    {labels.hubv2_move_readagain}
                </button>
            ) : null}
            {/* What is under way stays told: it is the only sign of it. */}
            {toast.going ? null : (
                <button type="button" className="local-dimensions-hubv2-movetoast-close"
                    aria-label={labels['core:closebuttontitle']} onClick={() => onClose(true)}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            )}
        </div>
    );
};

export default MoveToast;
