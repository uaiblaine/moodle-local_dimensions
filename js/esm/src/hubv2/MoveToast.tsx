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
 * What went wrong is the exception: until it is closed it stands over what is told after it, each with its own "Read again".
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed, also once the time of what is told under it is up. So does what leads somewhere else than back.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own. What became of two is read
 * whole; in a low window while they are related one pair after another it is one line, whose names are cut (the stylesheet).
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useEffect, useRef, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode} from 'react';
import type {Labels} from './strings';
import type {Lost, Standing, Toast} from './usemoves';
import {useRoom} from './useroom';

/** How long a move that went well is told, in milliseconds. */
export const TOLD = 20000;

/** The message's props. */
export type MoveToastProps = {
    labels: Labels,
    toast: Toast,
    onUndo: () => void,
    // Read a move, or a relation, again whose end is not known.
    onAgain: (flight: Lost) => void,
    // Close it, by the person; the focus may have been in it, and then has to go somewhere.
    onClose: () => void,
    // The time of what went well is up.
    onTold: () => void,
    // Told how much room it takes, in pixels, and 0 once it is gone.
    onRoom?: (height: number) => void,
    // The person pressed one of its buttons, which may close it: a second click there is not for what was under it
    // (usesecondclick.ts).
    onPressed?: (event: MouseEvent) => void,
};

/**
 * The class of the message: what went wrong and what became of something else than a move are read whole, over the buttons, or
 * beside the cross when that is all there is.
 *
 * @param {object} toast The message.
 * @returns {string} The classes.
 */
const classOf = ({failed, notice, undo, standing, whole, parts}: Toast): string => {
    const wrong = failed || standing.length > 0;
    if (!wrong && !notice && !whole) {
        return 'local-dimensions-hubv2-movetoast';
    }
    const read = wrong || undo ? 'local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole'
        : 'local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told';
    return !wrong && parts ? `${read} local-dimensions-hubv2-movetoast--named` : read;
};

/**
 * One thing that is told, with what reads it again when it is a move nobody knows the end of.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words and the button.
 */
const Told = ({labels, item, tail = '', onAgain}: {labels: Labels, item: Standing, tail?: string,
    onAgain: (flight: Lost) => void}): ReactNode => {
    const {text, said, flight, parts} = item;
    return (
        <>
            {tail === '' ? (
                <p className="local-dimensions-hubv2-movetoast-text" title={said}>
                    {parts ? parts.map((part, index) => (
                        <span key={index} className={part.name ? 'local-dimensions-hubv2-movetoast-name' : undefined}>
                            {part.text}
                        </span>
                    )) : text}
                </p>
            ) : (
                <p className="local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split" title={said}>
                    <span className="local-dimensions-hubv2-movetoast-where">
                        {text.slice(0, -tail.length).trimEnd()}
                    </span>
                    {' '}
                    <span className="local-dimensions-hubv2-movetoast-tail">{tail}</span>
                </p>
            )}
            {flight ? (
                <button type="button" className="local-dimensions-hubv2-movetoast-button" onClick={() => onAgain(flight)}>
                    {labels.hubv2_move_readagain}
                </button>
            ) : null}
        </>
    );
};

/**
 * The message.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The message.
 */
const MoveToast = (props: MoveToastProps): ReactNode => {
    const {labels, toast, onUndo, onAgain, onClose, onTold, onRoom, onPressed} = props;
    const box = useRef<HTMLDivElement>(null);
    const latest = useRef(onTold);
    latest.current = onTold;
    const [pointed, setPointed] = useState(false);
    const [focused, setFocused] = useState(false);
    const kept = toast.failed || toast.going || toast.notice?.way !== undefined || pointed || focused;

    useEffect(() => {
        if (kept) {
            return undefined;
        }
        const timer = window.setTimeout(() => latest.current(), TOLD);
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
            onClose();
        }
    };

    return (
        <div ref={box} data-region="move-toast"
            className={classOf(toast)}
            onMouseEnter={() => setPointed(true)}
            onMouseLeave={() => setPointed(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onClickCapture={onPressed}
            onKeyDown={onKeyDown}>
            {/* By their own numbers: one keeps its button, and the focus on it, when something is told under it. */}
            {[...toast.standing, toast].map((item) => (
                <Fragment key={item.serial}>
                    <Told labels={labels} item={item} tail={item === toast ? toast.tail : ''} onAgain={onAgain} />
                </Fragment>
            ))}
            {toast.undo ? (
                <button type="button" className="local-dimensions-hubv2-movetoast-button" onClick={onUndo}>
                    {toast.notice?.way ?? labels.hubv2_undo}
                </button>
            ) : null}
            {/* What is under way stays told, as the only sign of it: there is nothing to close but what went wrong. */}
            {toast.going && toast.standing.length === 0 ? null : (
                <button type="button" className="local-dimensions-hubv2-movetoast-close"
                    aria-label={labels['core:closebuttontitle']} onClick={onClose}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            )}
        </div>
    );
};

export default MoveToast;
