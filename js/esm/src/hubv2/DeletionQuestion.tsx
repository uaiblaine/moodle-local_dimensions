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
 * The window of a deletion, of a competency or of a structure: what is about to be lost, or why it is kept.
 *
 * It is there from the press on, saying that what the deletion involves is being checked, and stays while it is carried out. One
 * window changes, with the focus in it: on its title as it opens and whenever it asks again with another number, so that a second
 * Enter agrees to nothing new, and on its title when the button that had it goes.
 *
 * What becomes of it is said in one line that lives as long as the window: words put in the page together with the element that
 * announces them are often not read. As it opens the title says enough.
 *
 * @module     local_dimensions/hubv2/DeletionQuestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {commitWords, lossWords, refusalOf} from './deletion';
import type {Refusal} from './deletion';
import {isOut, mayLeave} from './deletionsteps';
import {QuestionFrame} from './Question';
import {fill} from './strings';
import type {Labels} from './strings';
import type {DeletionLayer, WaysOut} from './usedeletion';

/** The window's props. */
export type DeletionQuestionProps = {
    labels: Labels,
    layer: DeletionLayer,
    onAgain: () => void,
    onAgree: () => void,
    onDismiss: () => void,
    // Close it, and do something in its place.
    onLeaveFor: (act: () => void) => void,
    onLostFocus: () => void,
};

/** What a window says at a step. */
type Said = {title: string, lead: string, reasons: string[], after: string[], warnings: string[]};

/** Nothing but a sentence. */
const PLAIN = {reasons: [], after: [], warnings: []};

/**
 * What the window says.
 *
 * @param {object} labels The labels.
 * @param {object} layer The window.
 * @param {object} ways The ways out of a refusal.
 * @returns {object} The words.
 */
const saidOf = (labels: Labels, {subject, deletion}: DeletionLayer, ways: WaysOut): Said => {
    const {kind, name} = subject;
    const {step, involved, changed, words} = deletion;
    const title = fill(labels.hubv2_delete_title, name);
    if (step === 'refused') {
        const why: Refusal = words ? {lead: words, reasons: [], advice: []} : refusalOf(labels, kind, involved);
        return {
            title: fill(labels.hubv2_delete_blocked_title, name), lead: why.lead, reasons: why.reasons, warnings: [],
            after: ways.hide ? [...why.advice, labels.hubv2_delete_blocked_hide] : why.advice,
        };
    }
    if (step === 'checking' || step === 'unread' || !involved) {
        return {...PLAIN, title, lead: step === 'unread' ? labels.hubv2_delete_unread : labels.hubv2_delete_checking};
    }
    return {
        ...PLAIN, title, lead: lossWords(labels, kind, involved.below),
        warnings: [changed ? labels.hubv2_delete_changed : '', involved.parentrule ? labels.hubv2_delete_parentrule : '']
            .filter((line) => line !== ''),
    };
};

/**
 * What the line of the window says once it is at a step.
 *
 * @param {object} labels The labels.
 * @param {string} step The step.
 * @param {object} said What the window says.
 * @returns {string} The words.
 */
const lineOf = (labels: Labels, step: DeletionLayer['deletion']['step'], said: Said): string => {
    if (step === 'deleting') {
        return labels.hubv2_delete_doing;
    }
    if (step === 'unanswered') {
        return labels.hubv2_delete_unanswered;
    }
    const {title, lead, reasons, after, warnings} = said;
    return [...(step === 'refused' ? [`${title}.`] : []), lead, ...reasons, ...after, ...warnings].join(' ');
};

/** The foot's props. */
type FootProps = Omit<DeletionQuestionProps, 'onLostFocus' | 'onAgain'> & {ways: WaysOut, line: string};

/**
 * The window's buttons, and the line that says what becomes of it, which is seen when the server takes long.
 *
 * The one that deletes stands alone at the end, and nothing else is ever drawn there: it comes when the check is answered, which
 * may be as somebody presses Cancel. The button that checks again is no neighbour of it either: it stands with its sentence.
 *
 * @param {object} props The props.
 * @returns {ReactNode} They.
 */
const Foot = ({labels, layer, ways, line, onAgree, onDismiss, onLeaveFor}: FootProps): ReactNode => {
    const {subject, deletion: {step, involved}} = layer;
    const out = isOut(step);
    const {hide, see} = ways;
    const isover = step === 'refused' || step === 'unanswered';
    return (
        <>
            <span className={step === 'unanswered' ? 'local-dimensions-hubv2-window-status' : 'visually-hidden'} role="status">
                {line}
            </span>
            <div className="d-flex flex-wrap gap-2 me-auto">
                <button type="button" className={step === 'refused' ? 'btn btn-primary' : 'btn btn-outline-secondary'}
                    aria-disabled={mayLeave(step) ? undefined : true} onClick={onDismiss}>
                    {isover ? labels['core:closebuttontitle'] : labels['core:cancel']}
                </button>
                {see ? (
                    <button type="button" className="btn btn-outline-secondary" onClick={() => onLeaveFor(see)}>
                        {labels.hubv2_delete_seeuse}
                    </button>
                ) : null}
                {hide ? (
                    <button type="button" className="btn btn-outline-secondary" onClick={() => onLeaveFor(hide)}>
                        {labels.hubv2_fw_hide}
                    </button>
                ) : null}
            </div>
            {step === 'asks' || out ? (
                <button type="button" className="btn btn-danger" aria-disabled={out ? true : undefined} onClick={onAgree}>
                    {out ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        : <i className="fa fa-trash me-2" aria-hidden="true" />}
                    {commitWords(labels, subject.kind, involved?.below ?? 0)}
                </button>
            ) : null}
        </>
    );
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const DeletionQuestion = ({onLostFocus, onAgain, ...props}: DeletionQuestionProps): ReactNode => {
    const {labels, layer, onDismiss} = props;
    const {step, changed, involved} = layer.deletion;
    const heading = useRef<HTMLHeadingElement>(null);
    const ways = step === 'refused' ? layer.subject.ways(involved) : {hide: null, see: null};
    const said = saidOf(labels, layer, ways);
    const line = lineOf(labels, step, said);
    const [told, setTold] = useState('');
    const opened = useRef(step);
    const asksagain = step === 'asks' && changed;

    // After the line is in the page, and for each change: a change is what is read.
    useEffect(() => {
        if (opened.current !== step) {
            opened.current = step;
            setTold(line);
        }
    }, [step, line]);

    useEffect(() => {
        if (asksagain) {
            heading.current?.focus();
        }
    }, [asksagain]);

    return (
        <QuestionFrame labels={labels} title={said.title} warnings={said.warnings} busy={!mayLeave(step)} headingRef={heading}
            onDismiss={onDismiss} onLostFocus={onLostFocus} foot={<Foot {...props} ways={ways} line={told} />}>
            <p className={step === 'checking' ? 'local-dimensions-hubv2-question-wait' : 'mb-0'}>
                {step === 'checking' ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
                {said.lead}
            </p>
            {step === 'unread' ? (
                <button type="button" className="btn btn-outline-secondary align-self-start" onClick={onAgain}>
                    {labels.hubv2_insights_retry}
                </button>
            ) : null}
            {said.reasons.length > 0 ? <ul>{said.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul> : null}
            {said.after.map((sentence) => <p key={sentence} className="mb-0">{sentence}</p>)}
        </QuestionFrame>
    );
};

export default DeletionQuestion;
