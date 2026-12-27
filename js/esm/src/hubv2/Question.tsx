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
 * A question: a small window that says what is about to happen and has one way on.
 *
 * The focus is on its title and its words are read after it (D135): no button has the focus, so an Enter pressed out of habit
 * answers nothing. Escape, the cross and a press on the veil are "no".
 *
 * What it warns of stands right over its buttons, outside the part that scrolls. Every word is drawn as text, so a name goes into
 * it as it is.
 *
 * The frame is one for the questions with two answers (usequestion.ts) and for a deletion (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/Question
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import Dialog from './Dialog';
import {useHeldDialogue} from './heldfocus';
import type {Labels} from './strings';

/** What a question says. */
export type Asked = {
    title: string,
    body: string,
    // The button that says yes, and the one that says no: Cancel when left out.
    yes: string,
    no?: string,
    // Whether a yes takes something away: its button is red then.
    danger?: boolean,
};

/** The frame's props. */
export type QuestionFrameProps = {
    labels: Labels,
    title: string,
    // What it warns of, a line each.
    warnings?: string[],
    // Whether it cannot be closed now: the cross then says that it does nothing.
    busy?: boolean,
    // The title, for whoever gives it the focus again.
    headingRef?: RefObject<HTMLHeadingElement | null>,
    onDismiss: () => void,
    // Where the focus goes on close when the element that had it is gone.
    onLostFocus: () => void,
    foot: ReactNode,
    children: ReactNode,
};

/**
 * The frame of a question.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue.
 */
export const QuestionFrame = (props: QuestionFrameProps): ReactNode => {
    const {labels, title, warnings = [], busy = false, headingRef, onDismiss, onLostFocus, foot, children} = props;
    const own = useRef<HTMLHeadingElement>(null);
    const heading = headingRef ?? own;
    const held = useHeldDialogue(() => heading.current);
    const id = useId();
    return (
        <Dialog labelledby={`${id}-title`} describedby={warnings.length > 0 ? `${id}-body ${id}-note` : `${id}-body`}
            className="local-dimensions-hubv2-dialog local-dimensions-hubv2-question"
            initialFocus={heading} returnTo="opener" onClose={onDismiss} onLostFocus={onLostFocus} held={held}>
            <div className="local-dimensions-hubv2-dialog-head">
                <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="local-dimensions-hubv2-dialog-title"
                    data-region="title">{title}</h2>
                <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                    aria-disabled={busy ? true : undefined} onClick={onDismiss}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <div id={`${id}-body`} className="local-dimensions-hubv2-dialog-body">{children}</div>
            {warnings.length > 0 ? (
                <div id={`${id}-note`} className="local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss">
                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />
                    <div>{warnings.map((line) => <p key={line} className="mb-0">{line}</p>)}</div>
                </div>
            ) : null}
            <div className="local-dimensions-hubv2-dialog-foot">{foot}</div>
        </Dialog>
    );
};

/** The question's props. */
export type QuestionProps = {
    labels: Labels,
    asked: Asked,
    onAnswer: (yes: boolean) => void,
    onLostFocus: () => void,
};

/**
 * A question with two answers.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue.
 */
const Question = ({labels, asked, onAnswer, onLostFocus}: QuestionProps): ReactNode => (
    <QuestionFrame labels={labels} title={asked.title} onDismiss={() => onAnswer(false)} onLostFocus={onLostFocus} foot={(
        <>
            <button type="button" className="btn btn-outline-secondary" onClick={() => onAnswer(false)}>
                {asked.no ?? labels['core:cancel']}
            </button>
            <button type="button" className={asked.danger ? 'btn btn-danger' : 'btn btn-primary'}
                onClick={() => onAnswer(true)}>{asked.yes}</button>
        </>
    )}>
        <p className="mb-0">{asked.body}</p>
    </QuestionFrame>
);

export default Question;
