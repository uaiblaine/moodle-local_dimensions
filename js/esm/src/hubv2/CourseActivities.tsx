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
 * What a linked course shows once it is open: what it lacks for its outcome to happen, the way to it, its linked activities with
 * what completing each does, and the ones that can be linked.
 *
 * The search of the activities is in the page: all of a course's are here. Escape in it closes it, and not the window. An activity
 * that is linked goes up into the list, and the focus to the next that can be (LinksWindow.tsx).
 *
 * @module     local_dimensions/hubv2/CourseActivities
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import {neverHappens, offered} from './courselinks';
import type {ActivityLink, CourseLink, Opened} from './courselinks';
import OutcomeSelect, {LinkTrouble, LinkWord} from './OutcomeSelect';
import type {Outcomes} from './OutcomeSelect';
import {IDLE, shownOutcome} from './rowwrites';
import type {Writes} from './rowwrites';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {ActivityChoice} from './types';
import {keyOf} from './uselinks';
import type {Target} from './uselinks';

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
};

/**
 * A link that opens another tab, and says so.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The link.
 */
const OutLink = ({labels, href, onFollow, children}: {
    labels: Labels, href: string, onFollow?: () => void, children: ReactNode,
}): ReactNode => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="local-dimensions-hubv2-linkout" onClick={onFollow}>
        {children}
        <i className="fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab" aria-hidden="true" />
        <span className="visually-hidden"> {labels['core:opensinnewwindow']}</span>
    </a>
);

/**
 * That an outcome can never happen, with the way to mend it for whoever may.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const Never = ({labels, url, onFollow}: {labels: Labels, url: string, onFollow: () => void}): ReactNode => (
    <p className="local-dimensions-hubv2-linktrouble">
        <i className="fa fa-triangle-exclamation" aria-hidden="true" />
        <span>{labels.hubv2_links_rulemissing}</span>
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
    return (
        <li className="local-dimensions-hubv2-linkactivity" data-activity={id}>
            <div className="local-dimensions-hubv2-linkmain">
                <span className="local-dimensions-hubv2-linkactivity-name"><bdi>{name}</bdi></span>
                {gone ? null : (
                    <OutcomeSelect outcomes={outcomes} value={value} label={fill(labels.hubv2_links_onactivity_of, name)}
                        heading={labels.hubv2_links_onactivity} fixed={!canmanage} ending={isending}
                        onChoose={(next) => actions.onOutcome(target, name, next)} />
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
            {!gone && neverHappens(activity, value)
                ? <Never labels={labels} url={activity.editurl} onFollow={actions.onFollow} /> : null}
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
const Offers = ({labels, course, available, writes, onLink, onResend, onClose}: {
    labels: Labels, course: CourseLink, available: ActivityChoice[], writes: Record<string, Writes>, onLink: LinkActions['onLink'],
    onResend: LinkActions['onResend'], onClose: () => void,
}): ReactNode => {
    const [text, setText] = useState('');
    const box = useRef<HTMLDivElement>(null);
    // It opens under its button, often at the list's end, and the focus brings the field alone into sight.
    useEffect(() => {
        box.current?.scrollIntoView?.({block: 'nearest'});
    }, []);
    const {shown, more} = offered(available, text);
    const label = fill(labels.hubv2_links_findactivity, course.name);
    /**
     * Escape closes it, and not the window.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
        }
    };
    return (
        <div ref={box} className="local-dimensions-hubv2-linkoffers" onKeyDown={onKeyDown}>
            <span className="local-dimensions-hubv2-usefield">
                <i className="fa fa-magnifying-glass" aria-hidden="true" />
                <input type="search" className="form-control form-control-sm" autoComplete="off" maxLength={100} value={text}
                    data-region="offer-field" aria-label={label} placeholder={label}
                    // What it was opened for.
                    autoFocus onChange={(event) => setText(event.target.value)} />
            </span>
            {shown.length === 0 ? (
                <p className="local-dimensions-hubv2-linkfact" role="status">{fill(labels.hubv2_usage_nomatch, text.trim())}</p>
            ) : null}
            <ul className="list-unstyled mb-0">
                {shown.map(({id, name, type}) => {
                    const target: Target = {kind: 'activity', id, course: course.id};
                    const own = writes[keyOf(target)];
                    return (
                        <li key={id} className="local-dimensions-hubv2-linkoffer" data-offer={id}>
                            <span className="local-dimensions-hubv2-linkoffer-name">
                                <bdi>{name}</bdi> <span className="local-dimensions-hubv2-linkmeta">{type}</span>
                            </span>
                            <LinkButton labels={labels} name={name} writes={own} onLink={() => onLink(target, name)} />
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
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
export const LinkButton = ({labels, name, writes, onLink}: {
    labels: Labels, name: string, writes: Writes | undefined, onLink: () => void,
}): ReactNode => (writes?.told?.kind === 'unknown' ? null : (
    <button type="button" className="btn btn-sm btn-outline-secondary" data-control="link"
        aria-disabled={writes?.out ? true : undefined} aria-label={fill(labels.hubv2_links_link_of, name)}
        onClick={writes?.out ? undefined : onLink}>
        {writes?.out ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
        {labels.hubv2_links_link}
    </button>
));

/**
 * What an open course shows.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const CourseActivities = ({labels, id, course, outcome, opened, writes, outcomes, actions}: {
    labels: Labels, id: string, course: CourseLink,
    // What its select shows.
    outcome: number,
    opened: Opened, writes: Record<string, Writes>, outcomes: Outcomes, actions: LinkActions,
}): ReactNode => {
    const [finding, setFinding] = useState(false);
    const add = useRef<HTMLButtonElement>(null);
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
            {neverHappens(course, outcome)
                ? <Never labels={labels} url={course.completionurl} onFollow={actions.onFollow} /> : null}
            <p className="local-dimensions-hubv2-linkfact">
                {course.completes ? <span>{labels.hubv2_links_ruleset}</span> : null}
                {course.url ? <OutLink labels={labels} href={course.url}>{labels.hubv2_links_open}</OutLink> : null}
            </p>
            {opened.status === 'loading' ? (
                <p className="local-dimensions-hubv2-linkfact">
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />{labels['core:loading']}
                </p>
            ) : null}
            {opened.status === 'failed' ? (
                <p className="local-dimensions-hubv2-linktrouble">
                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />
                    <span>{labels.hubv2_links_unread_activities}</span>
                    <button type="button" className="btn btn-sm btn-outline-secondary" data-control="reopen"
                        onClick={() => actions.onReopen(course.id)}>
                        {labels.hubv2_insights_retry}
                    </button>
                </p>
            ) : null}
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
                    ) : <p className="local-dimensions-hubv2-linkfact">{labels.hubv2_links_noactivity}</p>}
                    {canadd ? (
                        <button ref={add} type="button" className="btn btn-sm btn-outline-secondary local-dimensions-hubv2-linkadd"
                            data-control="addactivity" aria-expanded={finding} onClick={() => setFinding(!finding)}>
                            <i className="fa fa-plus" aria-hidden="true" />{labels.hubv2_links_addactivity}
                        </button>
                    ) : null}
                    {opened.canmanage && !canadd && opened.linked.length > 0
                        ? <p className="local-dimensions-hubv2-linkfact">{labels.hubv2_links_noneleft}</p> : null}
                    {canadd && finding ? (
                        <Offers labels={labels} course={course} available={opened.available} writes={writes} onLink={actions.onLink}
                            onResend={actions.onResend} onClose={() => {
                                setFinding(false);
                                add.current?.focus();
                            }} />
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

export default CourseActivities;
