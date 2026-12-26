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
 * The checker's panel mode (its heading and count, the codes present, "Check again", the findings, the codes found nowhere), the
 * "Check" button of the workspace's bar, and what the checker shares with a lens's list (LensList.tsx): the insights' states, a
 * name that may not be known yet, and a list's pages.
 *
 * A list names competencies the tree may not have loaded: a name the workspace does not know yet is a grey block until it
 * does (the component asks for the names it shows, a page at a time, through `need`). Every competency is a button that reveals
 * it in both panes.
 *
 * @module     local_dimensions/hubv2/LensPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {BAR_TIP} from './barfit';
import type {ActionId, ActionState} from './commands';
import {absentCodes, codeTitle, findingGroups, findingSentence, fixFor} from './findings';
import type {InsightsState} from './insights';
import {useHeldFocus} from './heldfocus';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {InsightCheck} from './types';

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
};

/**
 * The insights' loading and failure states, shared by a lens's list, the checker and the framework's summary.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The skeleton, the failure with its retry, or nothing once read.
 */
export const InsightsStatus = ({labels, state, onRetry, headingRef, quiet = false}: InsightsStatusProps): ReactNode => {
    const held = useHeldFocus(() => headingRef?.current);
    if (state.status === 'failed') {
        return (
            <div className={quiet ? 'local-dimensions-hubv2-failed' : 'local-dimensions-hubv2-insights-failed'}
                role={quiet ? 'status' : 'alert'} {...held}>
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

/** What the checker's panel needs from the workspace. */
export type CheckerProps = {
    labels: Labels,
    state: InsightsState,
    // The findings in the list's order (findings.orderFindings).
    findings: InsightCheck[],
    // The finding chosen last, by the list or by F8.
    current: number | null,
    frameworkname: string,
    canmanage: boolean,
    nameOf: NameOf,
    need: (ids: number[]) => void,
    // The registry's decision on an action for a competency.
    actionFor: (action: ActionId, id: number) => ActionState,
    onReveal: (index: number) => void,
    onFix: (action: ActionId, id: number) => void,
    onAgain: () => void,
    onClose: () => void,
    headingRef: RefObject<HTMLHeadingElement | null>,
};

/**
 * The checker's panel mode: the findings of the framework's structure, each with what fixes it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel's content.
 */
export const Checker = (props: CheckerProps): ReactNode => {
    const {labels, state, findings, current, frameworkname, canmanage, nameOf, need, actionFor, onReveal, onFix, onAgain,
        onClose, headingRef} = props;
    const [shown, setShown] = useState(LIST_PAGE);
    // The chosen finding is always shown, past the first page if need be.
    const limit = Math.max(shown, current !== null ? current + 1 : 0);
    const visible = findings.slice(0, limit);
    useNames(visible.map((check) => check.competencyid).filter((id) => id > 0), need);
    const index = state.index;
    const absent = index ? absentCodes(index.answer.checks, index.answer.usagelevel === 'exact') : [];
    return (
        <section className="local-dimensions-hubv2-sec local-dimensions-hubv2-checker" data-region="checker">
            <div className="local-dimensions-hubv2-checker-head">
                <p className="local-dimensions-hubv2-kicker mb-0">{labels.hubv2_checker_title}</p>
                <button type="button" className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                    aria-label={labels.hubv2_checker_close} data-dim-tip={labels.hubv2_checker_close} onClick={onClose}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <h4 ref={headingRef} tabIndex={-1} className="h5 mb-1">
                {index ? fillCount(labels, 'hubv2_findings', index.answer.checks.length) : labels.hubv2_checker_title}
            </h4>
            <InsightsStatus labels={labels} state={state} onRetry={onAgain} headingRef={headingRef} />
            {index ? (
                <>
                    <p className="text-muted small mb-2">{labels.hubv2_checker_intro}</p>
                    {findings.length > 0 ? (
                        <ul className="local-dimensions-hubv2-codes list-unstyled mb-2">
                            {findingGroups(findings).map((group) => (
                                <li key={group.code} className="local-dimensions-hubv2-status">
                                    {codeTitle(labels, group.code)}
                                    <span className="local-dimensions-hubv2-count">{group.count}</span>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                    <button type="button" className="btn btn-sm btn-outline-secondary mb-2" onClick={onAgain}
                        disabled={state.status === 'loading'}>
                        <i className="fa fa-rotate me-1" aria-hidden="true" />{labels.hubv2_checker_again}
                    </button>
                    {findings.length === 0 ? (
                        <p className="local-dimensions-hubv2-empty--compact mb-0">{labels.hubv2_checker_none}</p>
                    ) : null}
                    <ol className="local-dimensions-hubv2-findings list-unstyled mb-0">
                        {visible.map((check, position) => {
                            const fix = fixFor(check, canmanage);
                            const fixstate = fix ? actionFor(fix, check.competencyid) : 'hidden';
                            const chosen = position === current;
                            const name = check.competencyid > 0 ? nameOf(check.competencyid) : frameworkname;
                            const sentence = findingSentence(labels, check);
                            return (
                                <li key={`${check.code}-${check.competencyid}`}
                                    className={chosen ? 'local-dimensions-hubv2-finding local-dimensions-hubv2-finding--chosen'
                                        : 'local-dimensions-hubv2-finding'}
                                    aria-current={chosen ? 'true' : undefined}>
                                    <p className="local-dimensions-hubv2-finding-title mb-0">
                                        <i className="fa fa-triangle-exclamation me-1" aria-hidden="true" />
                                        {codeTitle(labels, check.code)}
                                    </p>
                                    <p className="local-dimensions-hubv2-finding-name mb-1"><Name name={name} /></p>
                                    {sentence ? <p className="small mb-1">{sentence}</p> : null}
                                    <div className="d-flex flex-wrap gap-2">
                                        {fix && fixstate !== 'hidden' ? (
                                            <button type="button" className="btn btn-sm btn-outline-secondary"
                                                disabled={fixstate === 'disabled'}
                                                title={fixstate === 'disabled' ? labels.central_rule_nochildren : undefined}
                                                onClick={() => onFix(fix, check.competencyid)}>
                                                {fix === 'rule' ? labels.hubv2_cmd_rule : null}
                                                {fix === 'edit' ? labels.hubv2_edit : null}
                                                {fix === 'links' ? labels.hubv2_cmd_links : null}
                                            </button>
                                        ) : null}
                                        <button type="button" className="btn btn-sm btn-outline-secondary" aria-pressed={chosen}
                                            aria-label={name !== null ? fill(labels.hubv2_checker_revealname, name) : undefined}
                                            onClick={() => onReveal(position)}>
                                            {labels.hubv2_checker_reveal}
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                    <ShowMore labels={labels} left={findings.length - visible.length} onMore={() => setShown(limit + LIST_PAGE)} />
                    {absent.length > 0 ? (
                        <p className="text-muted small mt-2 mb-0">
                            {fill(labels.hubv2_checker_clean, absent.map((code) => codeTitle(labels, code)).join(', '))}
                        </p>
                    ) : null}
                </>
            ) : null}
        </section>
    );
};
