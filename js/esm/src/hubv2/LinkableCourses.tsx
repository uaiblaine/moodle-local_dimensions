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
 * The courses a competency can still be linked to, a row each. One that is linked from here keeps its place and has its outcome in
 * place of the button, so several can be linked and set in a row; its activities are in the other list, a press away.
 *
 * @module     local_dimensions/hubv2/LinkableCourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {memo, useId} from 'react';
import type {ReactNode, RefObject} from 'react';
import {CourseName, LinkButton} from './CourseActivities';
import type {LinkActions} from './CourseActivities';
import {isLinked, neverHappens} from './courselinks';
import type {CourseLink, Linked} from './courselinks';
import type {Linkables} from './linkables';
import {ListEnd, ListHeads, ListSearch, NoRows, Nothing} from './ListParts';
import OutcomeSelect, {LinkTrouble, LinkWord} from './OutcomeSelect';
import type {Outcomes} from './OutcomeSelect';
import {IDLE, shownOutcome} from './rowwrites';
import type {Writes} from './rowwrites';
import {fill} from './strings';
import type {Labels} from './strings';
import type {CourseChoice} from './types';
import {UsageSkeleton} from './UsageRows';
import {keyOf} from './uselinks';
import type {Target} from './uselinks';

/** The row's props. */
type LinkableRowProps = {
    labels: Labels,
    course: CourseChoice,
    // Its link, once it has one.
    link: CourseLink | null,
    writes: Writes | undefined,
    outcomes: Outcomes,
    actions: Pick<LinkActions, 'onLink' | 'onOutcome' | 'onResend'>,
    // Go to it in the other list.
    onSee: (course: number) => void,
};

/**
 * A course that can be linked, or was just now.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const LinkableRow = memo(({labels, course: {id, name, code, url}, link, writes = IDLE, outcomes, actions, onSee}:
LinkableRowProps): ReactNode => {
    const target: Target = {kind: 'course', id};
    const value = shownOutcome(writes, link?.outcome ?? 0);
    const warning = useId();
    const isnever = link !== null && neverHappens(link, value);
    const isending = writes.out?.kind === 'remove' || writes.next?.kind === 'remove';
    return (
        <li className="local-dimensions-hubv2-linkrow" data-choice={id}>
            <div className="local-dimensions-hubv2-linkmain">
                <span className="local-dimensions-hubv2-linkname"><CourseName labels={labels} name={name} url={url} /></span>
                {link ? (
                    <OutcomeSelect outcomes={outcomes} value={value} label={fill(labels.hubv2_links_oncourse_of, name)}
                        heading={labels.hubv2_links_oncourse} fixed={!link.canmanage} ending={isending}
                        warning={isnever ? warning : undefined} onChoose={(next) => actions.onOutcome(target, name, next)} />
                ) : (
                    <span className="local-dimensions-hubv2-linkoutcome local-dimensions-hubv2-linkoutcome--button">
                        <LinkButton labels={labels} name={name} writes={writes} onLink={() => actions.onLink(target, name)} />
                    </span>
                )}
                <span className="local-dimensions-hubv2-linkmeta">
                    <bdi>{code}</bdi>
                    {link ? (
                        <>
                            <span className="local-dimensions-hubv2-linksaved">
                                <i className="fa fa-check" aria-hidden="true" />{labels.hubv2_links_islinked}
                            </span>
                            {isnever ? (
                                <span id={warning} className="local-dimensions-hubv2-linknever">
                                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />{labels.hubv2_links_never}
                                </span>
                            ) : null}
                            <button type="button" className="local-dimensions-hubv2-linksee"
                                aria-label={fill(labels.hubv2_links_see_of, name)} onClick={() => onSee(id)}>
                                {labels.hubv2_links_see}
                            </button>
                        </>
                    ) : null}
                </span>
                {link ? <LinkWord labels={labels} writes={writes} /> : null}
            </div>
            <LinkTrouble labels={labels} writes={writes} onAgain={() => actions.onResend(target)} />
        </li>
    );
});
LinkableRow.displayName = 'LinkableRow';

/** The list's props. */
export type LinkableCoursesProps = {
    labels: Labels,
    // The window's id, which the list's come from.
    id: string,
    list: Linkables,
    // The linked courses, which say whether one of these is linked by now.
    linked: Linked,
    writes: Record<string, Writes>,
    outcomes: Outcomes,
    actions: LinkableRowProps['actions'],
    // How many the next page brings, 0 when all is here.
    next: number,
    boxRef: RefObject<HTMLDivElement | null>,
    onType: (text: string) => void,
    onMore: () => void,
    onSee: (course: number) => void,
};

/**
 * The list. A hidden structure has none: core takes no new link of its competencies.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The search and the rows.
 */
const LinkableCourses = (props: LinkableCoursesProps): ReactNode => {
    const {labels, id, list, linked, writes, outcomes, actions, next, boxRef, onType, onMore, onSee} = props;
    const panel = {
        id: `${id}-list-add`, className: 'local-dimensions-hubv2-uselist', role: 'tabpanel', tabIndex: 0,
        'aria-labelledby': `${id}-add`,
    };
    if (linked.canlink === false) {
        return <div ref={boxRef} {...panel}><Nothing icon="fa-eye-slash" words={labels.hubv2_links_hiddenfw} /></div>;
    }
    const search = `${id}-search-add`;
    const isreading = list.reading === 'first' || (list.total === null && !list.failed);
    return (
        <>
            <ListSearch id={search} label={labels.hubv2_links_findnew} text={list.typed} onType={onType} />
            <div ref={boxRef} {...panel} aria-busy={list.reading ? true : undefined}>
                {list.rows.length > 0 ? <ListHeads labels={labels} /> : null}
                {list.rows.length > 0 ? (
                    <ul className="list-unstyled mb-0" aria-label={labels.hubv2_links_add}>
                        {list.rows.map((course) => (
                            <LinkableRow key={course.id} labels={labels} course={course} outcomes={outcomes} actions={actions}
                                link={isLinked(linked, course.id) ? linked.links[course.id] : null} onSee={onSee}
                                writes={writes[keyOf({kind: 'course', id: course.id})]} />
                        ))}
                    </ul>
                ) : null}
                {isreading ? <UsageSkeleton labels={labels} lines={6} /> : null}
                {!isreading && !list.failed && list.rows.length === 0 && next === 0 ? (
                    <NoRows labels={labels} query={list.query} words={labels.hubv2_links_nochoice} onClear={() => {
                        onType('');
                        document.getElementById(search)?.focus();
                    }} />
                ) : null}
                {isreading ? null : (
                    <ListEnd labels={labels} reading={list.reading} failed={list.failed} next={next} onMore={onMore} />
                )}
            </div>
        </>
    );
};

export default LinkableCourses;
