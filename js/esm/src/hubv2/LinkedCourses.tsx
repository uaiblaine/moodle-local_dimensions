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
 * The list of the courses a competency is linked to, with its search: those linked while the window is open first, under a heading
 * of their own, and the pages read of the others.
 *
 * @module     local_dimensions/hubv2/LinkedCourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode, RefObject} from 'react';
import type {LinkActions} from './CourseActivities';
import {countsOf, freshShown, shownCourses} from './courselinks';
import type {Linked} from './courselinks';
import CourseRow from './CourseRow';
import {ListEnd, ListHeads, ListSearch, NoRows} from './ListParts';
import type {Outcomes} from './OutcomeSelect';
import type {Writes} from './rowwrites';
import type {Labels} from './strings';
import {UsageSkeleton} from './UsageRows';
import {keyOf} from './uselinks';

/** The list's props. */
export type LinkedCoursesProps = {
    labels: Labels,
    // The window's id, which the list's come from.
    id: string,
    linked: Linked,
    writes: Record<string, Writes>,
    outcomes: Outcomes,
    moduleoutcomes: Outcomes,
    seesall: boolean,
    actions: LinkActions,
    // How many the next page brings, 0 when all is here.
    next: number,
    boxRef: RefObject<HTMLDivElement | null>,
    // The end of the list, whose coming into view reads the next page.
    endRef: RefObject<HTMLDivElement | null>,
    onType: (text: string) => void,
    onMore: () => void,
    // Go to what can be linked.
    onAdd: () => void,
};

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The search and the rows.
 */
const LinkedCourses = (props: LinkedCoursesProps): ReactNode => {
    const {labels, id, linked, writes, outcomes, moduleoutcomes, seesall, actions, next, boxRef, endRef, onType, onMore,
        onAdd} = props;
    const isreading = linked.reading === 'first' || (linked.whole === null && linked.query === '' && !linked.failed);
    const isbare = !isreading && !linked.failed && shownCourses(linked).length === 0 && countsOf(linked).left === 0;
    const search = `${id}-search-linked`;
    const groups = [{ids: freshShown(linked), label: labels.hubv2_links_now}, {ids: linked.rows, label: labels.hubv2_links_linked}]
        .filter(({ids}) => ids.length > 0);
    const isparted = freshShown(linked).length > 0;
    return (
        <>
            <ListSearch id={search} label={labels.hubv2_links_find} text={linked.typed} onType={onType} />
            <div ref={boxRef} id={`${id}-list-linked`} className="local-dimensions-hubv2-uselist" role="tabpanel" tabIndex={0}
                aria-labelledby={`${id}-linked`} aria-busy={linked.reading ? true : undefined}>
                {groups.length > 0 ? <ListHeads labels={labels} /> : null}
                {groups.map(({ids, label}) => (
                    <div key={label}>
                        {isparted ? <p className="local-dimensions-hubv2-linkgroup" aria-hidden="true">{label}</p> : null}
                        <ul className="list-unstyled mb-0" aria-label={label}>
                            {ids.map((course) => (
                                <CourseRow key={course} labels={labels} link={linked.links[course]} opened={linked.open[course]}
                                    own={writes[keyOf({kind: 'course', id: course})]} writes={linked.open[course] ? writes : null}
                                    courseoutcomes={outcomes} moduleoutcomes={moduleoutcomes} seesall={seesall} actions={actions} />
                            ))}
                        </ul>
                    </div>
                ))}
                {isreading ? <UsageSkeleton labels={labels} lines={6} /> : null}
                {isbare ? (
                    <NoRows labels={labels} query={linked.query} words={labels.central_links_nocourses} onClear={() => {
                        onType('');
                        document.getElementById(search)?.focus();
                    }}>
                        {linked.canlink === false ? null : (
                            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onAdd}>
                                {labels.hubv2_links_add}
                            </button>
                        )}
                    </NoRows>
                ) : null}
                {isreading ? null : (
                    <div ref={endRef}>
                        <ListEnd labels={labels} reading={linked.reading} failed={linked.failed} next={next} onMore={onMore} />
                    </div>
                )}
            </div>
        </>
    );
};

export default LinkedCourses;
