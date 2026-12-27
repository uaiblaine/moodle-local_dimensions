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
 * The checker, which fills the panel: what is wrong in the structure, by kind and within a kind by first-level branch, in the
 * order the tree is read in.
 *
 * It leads to the competency and mends nothing: a finding is a button that goes to it, and a line names the action that mends
 * its kind, in the competency's own menu (Design System D201: the item acts, the panel reads).
 *
 * It draws what it is told of where the person left it (usefilling.ts), since the panel draws it anew each time it is gone back
 * to. Only the parts unfolded are drawn, a page of each: there may be a finding for every competency of a structure of
 * thousands, whose names are asked for as they are shown.
 *
 * @module     local_dimensions/hubv2/Checker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {specOf} from './commands';
import {
    FINDINGS_PAGE, absentCodes, codeMeaning, codeTitle, findingFacts, fixFor, openParts, shownBranches, spanOf, togglePart, widen,
} from './findings';
import type {CheckView, FindingPart} from './findings';
import {useHeldFocus} from './heldfocus';
import type {InsightsIndex, InsightsState} from './insights';
import {InsightsStatus, Name, useNames} from './LensPanel';
import type {NameOf} from './LensPanel';
import {showInPart} from './scroller';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import type {InsightCheck} from './types';

/** The look of the two buttons of its head, the Design System's icon button with its name under it. */
const BUTTON = 'local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom';

/** What the checker's panel needs from the workspace. */
export type CheckerProps = {
    labels: Labels,
    state: InsightsState,
    // Whether a lens is on, whose legend tells when they cannot be read.
    told?: boolean,
    // Where the person left it, and what changes that.
    view: CheckView,
    onTurn: (change: (view: CheckView) => CheckView) => void,
    frameworkname: string,
    canmanage: boolean,
    // Whether a finger points, which reaches an item's menu by its button alone.
    touch: boolean,
    nameOf: NameOf,
    need: (ids: number[]) => void,
    // Go to a finding's competency, by the finding's place in the list.
    onFinding: (at: number) => void,
    onAgain: () => void,
    onClose: () => void,
    headingRef: RefObject<HTMLHeadingElement | null>,
};

/**
 * One finding: the button that goes to its competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const Row = ({labels, check, at, chosen, name, onFinding}: {
    labels: Labels,
    check: InsightCheck,
    at: number,
    chosen: boolean,
    name: string | null,
    onFinding: (at: number) => void,
}): ReactNode => {
    const facts = findingFacts(labels, check);
    return (
        <li>
            <button type="button" className="local-dimensions-hubv2-listname" data-finding={at}
                aria-current={chosen ? 'true' : undefined} aria-busy={name === null ? true : undefined}
                onClick={() => onFinding(at)}>
                <span className="local-dimensions-hubv2-listname-body">
                    <span className="local-dimensions-hubv2-listname-text">
                        <bdi><Name name={name} /></bdi>
                        {facts.length > 0 ? (
                            <>{' '}<span className="local-dimensions-hubv2-listname-sub">
                                {facts.map(({words, number}, index) => (
                                    <span key={index}>
                                        {index > 0 ? ' · ' : ''}<bdi dir={number ? 'ltr' : undefined}>{words}</bdi>
                                    </span>
                                ))}
                            </span></>
                        ) : null}
                    </span>
                </span>
                <i className="fa fa-chevron-right local-dimensions-hubv2-chevron" aria-hidden="true" />
            </button>
        </li>
    );
};

/** What a part needs: the checker's props, with the answer read. */
type PartProps = CheckerProps & {
    index: InsightsIndex,
    part: FindingPart,
    open: boolean,
    // Told the finding that has the focus once the button that shows more goes with its own press.
    onWiden: (part: FindingPart, side: 'before' | 'after', next: number) => void,
};

/**
 * The findings of one kind, what they mean, and what mends them.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The part.
 */
const Part = (props: PartProps): ReactNode => {
    const {labels, view, onTurn, frameworkname, canmanage, touch, nameOf, onFinding, index, part, open, onWiden} = props;
    const id = useId();
    const span = spanOf(view, part);
    const fix = fixFor(part.code, canmanage);
    const meaning = codeMeaning(labels, part.code);
    const place = view.place?.on ? view.place.at : null;
    return (
        <section className="local-dimensions-hubv2-fold" data-part={part.code} aria-labelledby={`${id}-heading`}>
            <h5 id={`${id}-heading`} className="local-dimensions-hubv2-fold-head">
                <button type="button" className="local-dimensions-hubv2-fold-row" aria-expanded={open}
                    aria-controls={open ? `${id}-body` : undefined}
                    onClick={() => onTurn((current) => togglePart(current, index.parts, part.code))}>
                    <i className={`fa ${open ? 'fa-chevron-down' : 'fa-chevron-right'} local-dimensions-hubv2-chevron`}
                        aria-hidden="true" />
                    <i className="fa fa-triangle-exclamation local-dimensions-hubv2-checksign" aria-hidden="true" />
                    <span className="local-dimensions-hubv2-checktitle">{codeTitle(labels, part.code)}</span>{' '}
                    <span className="local-dimensions-hubv2-count">{part.count}</span>
                </button>
            </h5>
            {open ? (
                <div id={`${id}-body`} className="local-dimensions-hubv2-checkbody">
                    {meaning ? <p className="local-dimensions-hubv2-subfact">{meaning}</p> : null}
                    {fix ? (
                        <p className="local-dimensions-hubv2-subfact">
                            {fill(touch ? labels.hubv2_check_fix_touch : labels.hubv2_check_fix, labels[specOf(fix).label])}
                        </p>
                    ) : null}
                    {span.from > 0 ? (
                        <button type="button" className="btn btn-link btn-sm p-0 align-self-start" data-control="before"
                            onClick={() => onWiden(part, 'before', part.start + span.from - 1)}>
                            {fill(labels.hubv2_showbefore, String(Math.min(span.from, FINDINGS_PAGE)))}
                        </button>
                    ) : null}
                    {shownBranches(index.findings, part, span).map((group) => (
                        <div key={group.branchid} className="local-dimensions-hubv2-checkbranch">
                            <h6 className="local-dimensions-hubv2-kicker">
                                <bdi>{fillObject(labels.hubv2_check_branch, {
                                    name: index.branches.get(group.branchid) ?? frameworkname, count: String(group.total),
                                })}</bdi>
                            </h6>
                            <ul className="local-dimensions-hubv2-lenslist list-unstyled mb-0">
                                {group.rows.map(({check, at}) => (
                                    <Row key={check.competencyid} labels={labels} check={check} at={at} chosen={at === place}
                                        name={nameOf(check.competencyid)} onFinding={onFinding} />
                                ))}
                            </ul>
                        </div>
                    ))}
                    {span.to < part.count ? (
                        <button type="button" className="btn btn-link btn-sm p-0 align-self-start" data-control="more"
                            onClick={() => onWiden(part, 'after', part.start + span.to)}>
                            {fill(labels.hubv2_showmore, String(Math.min(part.count - span.to, FINDINGS_PAGE)))}
                        </button>
                    ) : null}
                </div>
            ) : null}
        </section>
    );
};

/**
 * What was looked for and found nowhere.
 *
 * @param {object} labels The labels.
 * @param {object} index The insights.
 * @returns {string} The words, empty when each kind was found.
 */
const cleanWords = (labels: Labels, {answer}: InsightsIndex): string => {
    const absent = absentCodes(answer.checks, answer.usagelevel === 'exact');
    return absent.length === 0 ? '' : fill(labels.hubv2_checker_clean, absent.map((code) => codeTitle(labels, code)).join(', '));
};

/**
 * The checker.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel's content.
 */
const Checker = (props: CheckerProps): ReactNode => {
    const {labels, state, told, view, onTurn, need, onAgain, onClose, headingRef} = props;
    const {index} = state;
    const root = useRef<HTMLElement>(null);
    // The finding that takes the focus from a "Show more" that goes with its own press.
    const next = useRef(-1);
    const held = useHeldFocus((gone) => (gone.dataset.control
        ? root.current?.querySelector<HTMLElement>(`[data-finding="${next.current}"]`) ?? headingRef.current : headingRef.current));
    const parts = index?.parts ?? [];
    const open = openParts(view, parts);
    useNames(parts.filter(({code}) => open.includes(code)).flatMap((part) => {
        const {from, to} = spanOf(view, part);
        return index?.findings.slice(part.start + from, part.start + to).map((check) => check.competencyid) ?? [];
    }), need);
    // The one the walk goes to, while the focus is on its competency: under a pointer that pressed it, it is in sight already.
    const {place} = view;
    useEffect(() => {
        const row = place?.on ? root.current?.querySelector<HTMLElement>(`[data-finding="${place.at}"]`) : null;
        if (row) {
            showInPart(row);
        }
    }, [place]);
    const clean = index ? cleanWords(labels, index) : '';
    const reading = state.status === 'loading';
    const nothing = index !== null && parts.length === 0;
    return (
        <section ref={root} data-region="checker" {...held}>
            <div className={nothing || !index ? 'local-dimensions-hubv2-sec local-dimensions-hubv2-checkhead'
                : 'local-dimensions-hubv2-sec'}>
                <div className="local-dimensions-hubv2-head-top">
                    <p className="local-dimensions-hubv2-kicker">{labels.hubv2_checker_title}</p>
                    <button type="button" className={BUTTON}
                        aria-label={labels.hubv2_checker_again} data-dim-tip={labels.hubv2_checker_again}
                        aria-disabled={reading ? true : undefined} onClick={() => (reading ? undefined : onAgain())}>
                        {reading ? <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                            : <i className="fa fa-rotate" aria-hidden="true" />}
                    </button>
                    <button type="button" className={BUTTON}
                        aria-label={labels.hubv2_checker_close} data-dim-tip={labels.hubv2_checker_close} onClick={onClose}>
                        <i className="fa fa-xmark" aria-hidden="true" />
                    </button>
                </div>
                {nothing ? null : (
                    <h4 ref={headingRef} tabIndex={-1} className="local-dimensions-hubv2-mainfact">
                        {index ? fillCount(labels, 'hubv2_findings', index.findings.length) : labels.hubv2_checker_title}
                    </h4>
                )}
                <InsightsStatus labels={labels} state={state} onRetry={onAgain} headingRef={headingRef} told={told} />
            </div>
            {nothing ? (
                <div className="local-dimensions-hubv2-oempty">
                    <span className="local-dimensions-hubv2-oempty-icon" aria-hidden="true">
                        <i className="fa fa-circle-check" />
                    </span>
                    <h4 ref={headingRef} tabIndex={-1} className="local-dimensions-hubv2-oempty-title">
                        {labels.hubv2_checker_none}
                    </h4>
                    <p className="local-dimensions-hubv2-oempty-text">{clean}</p>
                </div>
            ) : null}
            {index ? parts.map((part) => (
                <Part key={part.code} {...props} index={index} part={part} open={open.includes(part.code)}
                    onWiden={(widened, side, finding) => {
                        next.current = finding;
                        onTurn((current) => widen(current, widened, side));
                    }} />
            )) : null}
            {clean && !nothing ? <p className="local-dimensions-hubv2-subfact local-dimensions-hubv2-checkclean">{clean}</p> : null}
        </section>
    );
};

export default Checker;
