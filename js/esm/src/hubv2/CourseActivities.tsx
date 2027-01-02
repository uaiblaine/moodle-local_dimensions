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
 * What a linked course shows once it is open: what it lacks for its outcome to happen, its linked activities with what completing
 * each does, and the ones that can be linked.
 *
 * The search of the activities is in the page: all of a course's are here. Escape closes it before the window, which does it by
 * its button (LinksWindow.tsx). An activity that is linked goes up into the list, and the focus to the next that can be. The list
 * may be out of sight by then, so the search says what was linked last.
 *
 * @module     local_dimensions/hubv2/CourseActivities
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {neverHappens, offered} from './courselinks';
import type {ActivityLink, CourseLink, Opened} from './courselinks';
import OutcomeSelect, {LinkTrouble, LinkWord} from './OutcomeSelect';
import type {Outcomes} from './OutcomeSelect';
import {IDLE, shownOutcome} from './rowwrites';
import type {Writes} from './rowwrites';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {keyOf} from './uselinks';
import type {Target} from './uselinks';
import {useRested} from './userested';

/** What the rows ask of the window. */
export type LinkActions = {
    onToggle: (course: number) => void,
    onReopen: (course: number) => void,
    onLink: (target: Target, name: string) => void,
    onOutcome: (target: Target, name: string, value: number) => void,
    // Ask whether to remove it.
    onRemove: (target: Target, name: string) => void,
    onResend: (target: Target) => void,
    // The person goes to another tab of the browser, to change what is said here.
    onFollow: () => void,
    // Say something in the window's one line.
    onSay: (words: string) => void,
};

/**
 * A link that opens another tab, and says so.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The link.
 */
const OutLink = ({labels, href, tabIndex, onFollow, children}: {
    labels: Labels, href: string, tabIndex?: number, onFollow?: () => void, children: ReactNode,
}): ReactNode => (
    <a href={href} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex} className="local-dimensions-hubv2-linkout"
        onClick={onFollow}>
        {children}
        <i className="fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab" aria-hidden="true" />
        <span className="visually-hidden"> {labels['core:opensinnewwindow']}</span>
    </a>
);

/**
 * A course's name, which opens the course in another tab: its two names alone do not tell one course from another. It is text
 * where the page was given no address of this site. In a list that is one stop of the Tab key it is none itself (`tabIndex`).
 *
 * @param {object} props The props.
 * @returns {ReactNode} The name.
 */
export const CourseName = ({labels, name, url, tabIndex}: {labels: Labels, name: string, url: string, tabIndex?: number}):
ReactNode => (url === ''
    ? <bdi>{name}</bdi> : <OutLink labels={labels} href={url} tabIndex={tabIndex}><bdi>{name}</bdi></OutLink>);

/**
 * That an outcome can never happen, with the way to mend it for whoever may.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const Never = ({labels, id, url, onFollow}: {labels: Labels, id: string, url: string, onFollow: () => void}): ReactNode => (
    <p className="local-dimensions-hubv2-linktrouble">
        <i className="fa fa-triangle-exclamation" aria-hidden="true" />
        <span id={id}>{labels.hubv2_links_rulemissing}</span>
        {url ? <OutLink labels={labels} href={url} onFollow={onFollow}>{labels.hubv2_links_setrule}</OutLink> : null}
    </p>
);

/**
 * A linked activity.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const ActivityRow = ({labels, course, activity, writes = IDLE, outcomes, actions}: {
    labels: Labels, course: number, activity: ActivityLink, writes: Writes | undefined, outcomes: Outcomes, actions: LinkActions,
}): ReactNode => {
    const {id, name, type, canmanage, gone} = activity;
    const target: Target = {kind: 'activity', id, course};
    const value = shownOutcome(writes, activity.outcome);
    const isending = writes.out?.kind === 'remove' || writes.next?.kind === 'remove';
    const warning = useId();
    const isnever = neverHappens(activity, value);
    return (
        <li className="local-dimensions-hubv2-linkactivity" data-activity={id}>
            <div className="local-dimensions-hubv2-linkmain">
                <span className="local-dimensions-hubv2-linkactivity-name"><bdi>{name}</bdi></span>
                {gone ? null : (
                    <OutcomeSelect outcomes={outcomes} value={value} label={fill(labels.hubv2_links_onactivity_of, name)}
                        heading={labels.hubv2_links_onactivity} fixed={!canmanage} ending={isending}
                        warning={isnever ? warning : undefined} onChoose={(next) => actions.onOutcome(target, name, next)} />
                )}
                {gone || !canmanage ? null : (
                    <button type="button" className="local-dimensions-hubv2-iconbtn" aria-disabled={isending ? true : undefined}
                        aria-label={fill(labels.hubv2_links_remove_of, name)} title={labels.hubv2_links_remove}
                        onClick={() => actions.onRemove(target, name)}>
                        <i className="fa fa-xmark" aria-hidden="true" />
                    </button>
                )}
                <span className="local-dimensions-hubv2-linkmeta">{type}</span>
                <LinkWord labels={labels} writes={writes} />
            </div>
            <LinkTrouble labels={labels} writes={gone ? {...writes, told: {kind: 'gone'}} : writes}
                onAgain={() => actions.onResend(target)} />
            {!gone && isnever
                ? <Never labels={labels} id={warning} url={activity.editurl} onFollow={actions.onFollow} /> : null}
            {!gone && activity.shared > 0 ? (
                <p className="local-dimensions-hubv2-linkfact">
                    <span>{fillCount(labels, 'hubv2_links_shared', activity.shared)}</span>
                    {activity.competenciesurl ? (
                        <OutLink labels={labels} href={activity.competenciesurl} onFollow={actions.onFollow}>
                            {labels.hubv2_links_opencompetencies}
                        </OutLink>
                    ) : null}
                </p>
            ) : null}
        </li>
    );
};

/**
 * The activities that can be linked, found by their names.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The search and what it finds.
 */
const Offers = ({labels, course, opened: {available, linked}, writes, actions: {onLink, onResend, onSay}}: {
    labels: Labels, course: CourseLink, opened: Opened, writes: Record<string, Writes>, actions: LinkActions,
}): ReactNode => {
    const [text, setText] = useState('');
    // What was asked to be linked from here, the last one last.
    const [asked, setAsked] = useState<{id: number, name: string}[]>([]);
    const made = asked.filter(({id}) => linked.some((one) => one.id === id && !one.gone)).at(-1);
    const box = useRef<HTMLDivElement>(null);
    // It opens under its button, often at the list's end, and the focus brings the field alone into sight.
    useEffect(() => {
        box.current?.scrollIntoView?.({block: 'nearest'});
    }, []);
    const {shown, more} = offered(available, text);
    const label = fill(labels.hubv2_links_findactivity, course.name);
    const nomatch = fill(labels.hubv2_usage_nomatch, text.trim());
    const told = useRef('');
    useRested(text, () => {
        // Not as it opens, with no text in it.
        if (text.trim() !== told.current) {
            told.current = text.trim();
            const count = shown.length + more;
            onSay(count === 0 ? nomatch : fillCount(labels, 'hubv2_searchresults', count));
        }
    });
    return (
        <div ref={box} className="local-dimensions-hubv2-linkoffers">
            <span className="local-dimensions-hubv2-usefield">
                <i className="fa fa-magnifying-glass" aria-hidden="true" />
                <input type="search" className="form-control form-control-sm" autoComplete="off" maxLength={100} value={text}
                    data-region="offer-field" aria-label={label} placeholder={label}
                    // What it was opened for.
                    autoFocus onChange={(event) => setText(event.target.value)} />
            </span>
            {made ? (
                <p className="local-dimensions-hubv2-linkmade">
                    <i className="fa fa-check" aria-hidden="true" /><span>{fill(labels.hubv2_links_made, made.name)}</span>
                </p>
            ) : null}
            {shown.length === 0 ? <p className="local-dimensions-hubv2-linkfact">{nomatch}</p> : null}
            <ul className="list-unstyled mb-0">
                {shown.map(({id, name, type}) => {
                    const target: Target = {kind: 'activity', id, course: course.id};
                    const own = writes[keyOf(target)];
                    return (
                        <li key={id} className="local-dimensions-hubv2-linkoffer" data-offer={id}>
                            <span className="local-dimensions-hubv2-linkoffer-name">
                                <bdi>{name}</bdi> <span className="local-dimensions-hubv2-linkmeta">{type}</span>
                            </span>
                            <LinkButton labels={labels} name={name} writes={own} onLink={() => {
                                setAsked([...asked, {id, name}]);
                                onLink(target, name);
                            }} />
                            <LinkTrouble labels={labels} writes={own} onAgain={() => onResend(target)} />
                        </li>
                    );
                })}
            </ul>
            {more > 0 ? (
                <p className="local-dimensions-hubv2-linkfact">{fill(labels.hubv2_links_moreactivities, String(more))}</p>
            ) : null}
        </div>
    );
};

/**
 * The button that links a course or an activity. It keeps its place while the link is being made, and leaves it to "Try again" when
 * nobody answered.
 *
 * An activity's leaves with its press, and the next one's comes under the pointer and has the focus: the second press of a double
 * click, and a key that is held down, would link that one too.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
export const LinkButton = ({labels, name, writes, onLink}: {
    labels: Labels, name: string, writes: Writes | undefined, onLink: () => void,
}): ReactNode => (writes?.told?.kind === 'unknown' ? null : (
    <button type="button" className="btn btn-sm btn-outline-secondary" data-control="link"
        aria-disabled={writes?.out ? true : undefined} aria-label={fill(labels.hubv2_links_link_of, name)}
        onKeyDown={(event) => {
            if (event.repeat && event.key === 'Enter') {
                event.preventDefault();
            }
        }}
        onClick={(event) => {
            if (!writes?.out && event.detail < 2) {
                onLink();
            }
        }}>
        {writes?.out ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
        {labels.hubv2_links_link}
    </button>
));

/**
 * That a course's activities could not be read, or read again, with what tries once more.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const Unread = ({labels, onAgain}: {labels: Labels, onAgain: () => void}): ReactNode => (
    <p className="local-dimensions-hubv2-linktrouble">
        <i className="fa fa-triangle-exclamation" aria-hidden="true" />
        <span>{labels.hubv2_links_unread_activities}</span>
        <button type="button" className="btn btn-sm btn-outline-secondary" data-control="reopen" onClick={onAgain}>
            {labels.hubv2_insights_retry}
        </button>
    </p>
);

/**
 * That no activity of a course is linked, and that none can be when the course has none for whoever could link it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const NoneLinked = ({labels, opened: {canmanage, available}}: {labels: Labels, opened: Opened}): ReactNode => (
    <p className="local-dimensions-hubv2-linkfact">
        <span>{labels.hubv2_links_noactivity}</span>
        {canmanage && available.length === 0 ? <span>{labels.hubv2_links_nonehere}</span> : null}
    </p>
);

/**
 * What an open course shows.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const CourseActivities = ({labels, id, course, warning, opened, writes, outcomes, actions}: {
    labels: Labels, id: string, course: CourseLink,
    // The id of what says that the course's outcome can never happen, when it cannot.
    warning: string | undefined,
    opened: Opened, writes: Record<string, Writes>, outcomes: Outcomes, actions: LinkActions,
}): ReactNode => {
    const [finding, setFinding] = useState(false);
    const heading = useId();
    const canadd = opened.canmanage && opened.available.length > 0;
    // Once the last is linked the search is over: it would open again, and take the focus, when another can be.
    const isover = opened.status === 'ready' && !canadd;
    useEffect(() => {
        if (isover) {
            setFinding(false);
        }
    }, [isover]);
    return (
        <div id={id} className="local-dimensions-hubv2-linkinside">
            {course.canmanage ? null : <p className="local-dimensions-hubv2-linkfact">{labels.hubv2_links_locked}</p>}
            {warning !== undefined
                ? <Never labels={labels} id={warning} url={course.completionurl} onFollow={actions.onFollow} /> : null}
            {course.completes ? <p className="local-dimensions-hubv2-linkfact">{labels.hubv2_links_ruleset}</p> : null}
            {opened.status === 'loading' ? (
                <p className="local-dimensions-hubv2-linkfact">
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />{labels['core:loading']}
                </p>
            ) : null}
            {opened.status === 'failed' || opened.old
                ? <Unread labels={labels} onAgain={() => actions.onReopen(course.id)} /> : null}
            {opened.status === 'ready' ? (
                <>
                    <div className="local-dimensions-hubv2-linkheads">
                        <span id={heading}>{labels.hubv2_links_activities}</span>
                        {opened.linked.length > 0 ? <span aria-hidden="true">{labels.hubv2_links_onactivity}</span> : null}
                    </div>
                    {opened.linked.length > 0 ? (
                        <ul className="list-unstyled mb-0" aria-labelledby={heading}>
                            {opened.linked.map((activity) => (
                                <ActivityRow key={activity.id} labels={labels} course={course.id} activity={activity}
                                    writes={writes[keyOf({kind: 'activity', id: activity.id})]} outcomes={outcomes}
                                    actions={actions} />
                            ))}
                        </ul>
                    ) : <NoneLinked labels={labels} opened={opened} />}
                    {canadd ? (
                        <button type="button" className="btn btn-sm btn-outline-secondary local-dimensions-hubv2-linkadd"
                            data-control="addactivity" aria-expanded={finding} onClick={() => setFinding(!finding)}>
                            <i className="fa fa-plus" aria-hidden="true" />{labels.hubv2_links_addactivity}
                        </button>
                    ) : null}
                    {opened.canmanage && !canadd && opened.linked.length > 0
                        ? <p className="local-dimensions-hubv2-linkfact">{labels.hubv2_links_noneleft}</p> : null}
                    {canadd && finding ? (
                        <Offers labels={labels} course={course} opened={opened} writes={writes} actions={actions} />
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

export default CourseActivities;
