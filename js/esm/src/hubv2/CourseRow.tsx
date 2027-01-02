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
 * A course a competency is linked to: what opens the row, its name, which leads to the course in another tab, what completing it
 * does, and what removes it. Four stops for the Tab key while it is closed; the ways to its other pages are inside.
 *
 * What can never happen is seen while it is closed, and said whole once it is open. What it holds is brought into sight as it
 * opens, which at the list's end would change nothing one sees but the chevron. One that somebody unlinked meanwhile says so and
 * has nothing to press; it leaves with the next reading.
 *
 * @module     local_dimensions/hubv2/CourseRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {memo, useEffect, useId, useRef} from 'react';
import type {ReactNode} from 'react';
import CourseActivities, {CourseName} from './CourseActivities';
import type {LinkActions} from './CourseActivities';
import {neverHappens} from './courselinks';
import type {CourseLink, Opened} from './courselinks';
import OutcomeSelect, {LinkTrouble, LinkWord} from './OutcomeSelect';
import type {Outcomes} from './OutcomeSelect';
import {IDLE, shownOutcome} from './rowwrites';
import type {Writes} from './rowwrites';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {Target} from './uselinks';

/** What is said beside a course's name. */
type CourseFactsProps = {
    labels: Labels,
    id: string,
    link: Pick<CourseLink, 'code' | 'hidden' | 'count'>,
    // Whether the viewer sees every activity there is.
    seesall: boolean,
    // The id of what says that the outcome can never happen; null while the course is open, and says it whole, and when it can.
    warning: string | null,
};

/**
 * The second line of a course: its short name, how many of its activities are linked, that it is hidden, and that its outcome can
 * never happen.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const CourseFacts = ({labels, id, link, seesall, warning}: CourseFactsProps): ReactNode => (
    <span id={id} className="local-dimensions-hubv2-linkmeta">
        <bdi>{link.code}</bdi>
        {link.count === null ? null : (
            <span>
                {link.count > 0 ? fillCount(labels, 'hubv2_links_count', link.count)
                    : labels[seesall ? 'hubv2_links_whole' : 'hubv2_links_noneseen']}
            </span>
        )}
        {link.hidden ? <span className="local-dimensions-hubv2-status">{labels.hubv2_links_hidden}</span> : null}
        {warning !== null ? (
            <span id={warning} className="local-dimensions-hubv2-linknever">
                <i className="fa fa-triangle-exclamation" aria-hidden="true" />{labels.hubv2_links_never}
            </span>
        ) : null}
    </span>
);

/** The row's props. */
export type CourseRowProps = {
    labels: Labels,
    link: CourseLink,
    opened: Opened | undefined,
    // The course's own writes, and, for one that is open, every one: its activities' are among them.
    own: Writes | undefined,
    writes: Record<string, Writes> | null,
    courseoutcomes: Outcomes,
    moduleoutcomes: Outcomes,
    seesall: boolean,
    actions: LinkActions,
};

/**
 * The row.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const CourseRow = memo((props: CourseRowProps): ReactNode => {
    const {labels, link, opened, own = IDLE, writes, courseoutcomes, moduleoutcomes, seesall, actions} = props;
    const id = useId();
    const {id: course, name, canmanage} = link;
    const target: Target = {kind: 'course', id: course};
    const value = shownOutcome(own, link.outcome);
    const row = useRef<HTMLLIElement>(null);
    const isshown = opened !== undefined && opened.status !== 'loading';
    const wasshown = useRef(isshown);
    // Once, as its activities come, and for a person who is still in the row: whoever went on is not scrolled away from there.
    useEffect(() => {
        if (isshown && !wasshown.current && row.current?.contains(document.activeElement)) {
            row.current.scrollIntoView?.({block: 'nearest'});
        }
        wasshown.current = isshown;
    }, [isshown]);
    if (link.gone) {
        return (
            <li className="local-dimensions-hubv2-linkrow" data-course={course}>
                <div className="local-dimensions-hubv2-linkmain">
                    <span className="local-dimensions-hubv2-linkname local-dimensions-hubv2-linkname--gone"><bdi>{name}</bdi></span>
                    <span className="local-dimensions-hubv2-linkmeta"><bdi>{link.code}</bdi></span>
                </div>
                <LinkTrouble labels={labels} writes={{...IDLE, told: {kind: 'gone'}}} onAgain={() => undefined} />
            </li>
        );
    }
    const isending = own.out?.kind === 'remove' || own.next?.kind === 'remove';
    const warning = neverHappens(link, value) ? `${id}-never` : undefined;
    return (
        <li ref={row} className="local-dimensions-hubv2-linkrow" data-course={course}>
            <div className="local-dimensions-hubv2-linkmain">
                <span className="local-dimensions-hubv2-linkname">
                    <button type="button" className="local-dimensions-hubv2-linktoggle" data-control="course"
                        aria-expanded={opened !== undefined} aria-controls={opened ? `${id}-inside` : undefined}
                        aria-label={fill(labels.hubv2_links_activities_of, name)} title={labels.hubv2_links_activities}
                        aria-describedby={`${id}-facts`} onClick={() => actions.onToggle(course)}>
                        <i className={`fa ${opened ? 'fa-chevron-down' : 'fa-chevron-right'} local-dimensions-hubv2-chevron`}
                            aria-hidden="true" />
                    </button>
                    <CourseName labels={labels} name={name} url={link.url} />
                </span>
                <OutcomeSelect outcomes={courseoutcomes} value={value} label={fill(labels.hubv2_links_oncourse_of, name)}
                    heading={labels.hubv2_links_oncourse} fixed={!canmanage} ending={isending} warning={warning}
                    onChoose={(next) => actions.onOutcome(target, name, next)} />
                {canmanage ? (
                    <button type="button" className="local-dimensions-hubv2-iconbtn" aria-disabled={isending ? true : undefined}
                        aria-label={fill(labels.hubv2_links_remove_of, name)} title={labels.hubv2_links_remove}
                        onClick={() => actions.onRemove(target, name)}>
                        <i className="fa fa-xmark" aria-hidden="true" />
                    </button>
                ) : null}
                <CourseFacts labels={labels} id={`${id}-facts`} link={link} seesall={seesall}
                    warning={opened ? null : warning ?? null} />
                <LinkWord labels={labels} writes={own} />
            </div>
            <LinkTrouble labels={labels} writes={own} onAgain={() => actions.onResend(target)} />
            {opened ? (
                <CourseActivities labels={labels} id={`${id}-inside`} course={link} warning={warning} opened={opened}
                    writes={writes ?? {}} outcomes={moduleoutcomes} actions={actions} />
            ) : null}
        </li>
    );
});
CourseRow.displayName = 'CourseRow';

export default CourseRow;
