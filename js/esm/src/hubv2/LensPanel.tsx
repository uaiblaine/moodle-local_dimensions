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
 * The "Check" button of the workspace's bar, and what the checker (Checker.tsx) shares with a lens's list (LensList.tsx): the
 * insights' states, a name that may not be known yet, and a list's pages.
 *
 * A list names competencies the tree may not have loaded: a name the workspace does not know yet is a grey block until it
 * does (the component asks for the names it shows, a page at a time, through `need`).
 *
 * @module     local_dimensions/hubv2/LensPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect} from 'react';
import type {ReactNode, RefObject} from 'react';
import {BAR_TIP} from './barfit';
import type {InsightsState} from './insights';
import {useHeldFocus} from './heldfocus';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';

/** How many entries a list shows at first, and how many more each "Show more" adds. */
export const LIST_PAGE = 50;

/** A competency's name, or null while the workspace does not know it yet. */
export type NameOf = (id: number) => string | null;

/**
 * A name, or a grey block standing for it while it loads.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The name.
 */
export const Name = ({name}: {name: string | null}): ReactNode => (name !== null ? <>{name}</> : (
    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-name" aria-hidden="true" />
));

/**
 * Ask for the names a list shows, once they change.
 *
 * @param {Array} ids The competencies shown.
 * @param {Function} need Asks the workspace for the names it does not know.
 * @returns {void}
 */
export const useNames = (ids: number[], need: (ids: number[]) => void): void => {
    const key = ids.join(',');
    useEffect(() => {
        if (key !== '') {
            need(key.split(',').map(Number));
        }
    }, [key, need]);
};

/**
 * The "Show N more" button after a list cut at a page.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button, or nothing when the list is whole.
 */
export const ShowMore = ({labels, left, onMore}: {labels: Labels, left: number, onMore: () => void}): ReactNode => (left > 0 ? (
    <button type="button" className="btn btn-link btn-sm p-0 align-self-start" data-control="more" onClick={onMore}>
        {fill(labels.hubv2_showmore, String(Math.min(left, LIST_PAGE)))}
    </button>
) : null);

/** The "Check" button's props. */
export type CheckButtonProps = {
    labels: Labels,
    // The findings' count once read, else null.
    findings: number | null,
    open: boolean,
    buttonRef: RefObject<HTMLButtonElement | null>,
    onToggle: () => void,
};

/**
 * The "Check" button of the workspace's bar, with the quiet counter of findings after its word, above zero (the
 * Design System's counter: the loud one sits on a corner, over the word it counts). Its count is in its name.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
export const CheckButton = ({labels, findings, open, buttonRef, onToggle}: CheckButtonProps): ReactNode => (
    <button
        ref={buttonRef}
        type="button"
        className={`${BAR_TIP} local-dimensions-hubv2-checkbtn local-dimensions-hubv2-bartool local-dimensions-hubv2-iconbtn`}
        data-dim-tip={labels.hubv2_checker}
        aria-label={[labels.hubv2_checker, ...(findings ? [fillCount(labels, 'hubv2_findings', findings)] : [])].join(', ')}
        aria-pressed={open}
        onClick={onToggle}
    >
        <i className="fa fa-list-check" aria-hidden="true" />
        <span className="local-dimensions-hubv2-bar-toolword">{labels.hubv2_checker}</span>
        {findings ? <span className="local-dimensions-hubv2-checkcount">{findings}</span> : null}
    </button>
);

/** What the insights' loading and failure states need. */
export type InsightsStatusProps = {
    labels: Labels,
    state: InsightsState,
    onRetry: () => void,
    // The heading over it, which takes the focus of the button that tries again as it goes.
    headingRef?: RefObject<HTMLElement | null>,
    // Nobody asked for this reading by a press: its failure is a status that interrupts nothing, one line like the panel's
    // other ones.
    quiet?: boolean,
    // Whether the legend of a lens tells the failure already: two would say it twice.
    told?: boolean,
};

/**
 * The insights' loading and failure states, shared by a lens's list, the checker and the framework's summary.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The skeleton, the failure with its retry, or nothing once read.
 */
export const InsightsStatus = (props: InsightsStatusProps): ReactNode => {
    const {labels, state, onRetry, headingRef, quiet = false, told = false} = props;
    const held = useHeldFocus(() => headingRef?.current);
    const role = quiet ? 'status' : 'alert';
    if (state.status === 'failed') {
        return (
            <div className={quiet ? 'local-dimensions-hubv2-failed' : 'local-dimensions-hubv2-insights-failed'}
                role={told ? undefined : role} {...held}>
                <p className={quiet ? 'mb-0' : 'mb-2'}>{labels.hubv2_insights_failed}</p>
                <button type="button" onClick={onRetry}
                    className={quiet ? 'btn btn-link btn-sm p-0 text-start' : 'btn btn-sm btn-outline-secondary'}>
                    {labels.hubv2_insights_retry}
                </button>
            </div>
        );
    }
    if (state.index === null) {
        return (
            <div className="local-dimensions-hubv2-insights-loading" aria-busy="true">
                <div className="local-dimensions-sk" aria-hidden="true">
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                </div>
                <span className="visually-hidden" role="status">{labels.hubv2_insights_loading}</span>
            </div>
        );
    }
    return null;
};
