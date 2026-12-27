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
 * What completing a course or an activity does for the competency, and what is said of its link: that it is being saved, that it
 * is, or why it is not.
 *
 * The outcomes and their numbers are the page's, a list for the courses and one for the activities: they are not those of a
 * competency's own rule, where the same number means another outcome.
 *
 * @module     local_dimensions/hubv2/OutcomeSelect
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import type {Writes} from './rowwrites';
import {fill} from './strings';
import type {Labels} from './strings';

/** What a link can do, by its number. */
export type Outcomes = {value: number, label: string}[];

/** The select's props. */
export type OutcomeSelectProps = {
    outcomes: Outcomes,
    value: number,
    // What it is for, with the name of the course or the activity.
    label: string,
    // The same without the name, drawn where the page has no room for a heading over the selects.
    heading: string,
    // The outcome in words alone, for who may not change it.
    fixed: boolean,
    // The link is being removed: nothing can be chosen of it any more.
    ending: boolean,
    // The id of what says that the outcome can never happen, when it cannot: beside the select it is out of its name.
    warning?: string,
    onChoose: (value: number) => void,
};

/**
 * The outcome.
 *
 * @param {object} props The props.
 * @returns {ReactNode} A select, or its words.
 */
const OutcomeSelect = ({outcomes, value, label, heading, fixed, ending, warning, onChoose}:
OutcomeSelectProps): ReactNode => (
    <span className="local-dimensions-hubv2-linkoutcome">
        <span className="local-dimensions-hubv2-linkword" aria-hidden={fixed ? undefined : true}>{heading}</span>
        {fixed ? <span>{outcomes.find((outcome) => outcome.value === value)?.label}</span> : (
            <select className="form-select form-select-sm" aria-label={label} value={value} disabled={ending}
                aria-describedby={warning} onChange={(event) => onChoose(Number(event.target.value))}>
                {outcomes.map((outcome) => <option key={outcome.value} value={outcome.value}>{outcome.label}</option>)}
            </select>
        )}
    </span>
);

/**
 * What is said in a word of a link that is being written, or was: in the row's second line, whose height does not change with it.
 * The window's own line says it aloud.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The word.
 */
export const LinkWord = ({labels, writes}: {labels: Labels, writes: Writes | undefined}): ReactNode => (
    <span className="local-dimensions-hubv2-linkword-state">
        {writes?.out ? (
            <><span className="spinner-border spinner-border-sm" aria-hidden="true" />{labels.hubv2_links_saving}</>
        ) : null}
        {writes?.told?.kind === 'saved' ? (
            <span className="local-dimensions-hubv2-linksaved">
                <i className="fa fa-check" aria-hidden="true" />{labels.hubv2_links_saved}
            </span>
        ) : null}
    </span>
);

/**
 * Why what was asked of a link was not done, or that it is not known, with what sends it again.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line, nothing when all went well.
 */
export const LinkTrouble = ({labels, writes, onAgain}: {
    labels: Labels, writes: Writes | undefined, onAgain: () => void,
}): ReactNode => {
    const told = writes?.told;
    if (!told || told.kind === 'saved') {
        return null;
    }
    const isrefused = told.kind === 'refused';
    return (
        <p className={isrefused ? 'local-dimensions-hubv2-linktrouble local-dimensions-hubv2-linktrouble--refused'
            : 'local-dimensions-hubv2-linktrouble'}>
            <i className={`fa ${isrefused ? 'fa-circle-exclamation' : 'fa-triangle-exclamation'}`} aria-hidden="true" />
            <span>
                {isrefused ? fill(labels.hubv2_links_notsaved, told.words)
                    : labels[told.kind === 'gone' ? 'hubv2_links_gone' : 'hubv2_links_unknown']}
            </span>
            {told.kind === 'unknown' ? (
                <button type="button" className="btn btn-sm btn-outline-secondary" data-control="resend" onClick={onAgain}>
                    {labels.hubv2_insights_retry}
                </button>
            ) : null}
        </p>
    );
};

export default OutcomeSelect;
