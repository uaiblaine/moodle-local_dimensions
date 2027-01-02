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
 * The courses of a competency, under its row: the second level of the tree. Each row has one thing in it, a link or a button, which
 * the keyboard presses by the row's own Enter: none of them is a stop of the Tab key.
 *
 * What could not be read is said here, with the way to ask again, and is never "no course". The grey lines of a wait come after a
 * moment, or every row that is opened would flicker.
 *
 * @module     local_dimensions/plans/CourseRows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import {CourseName} from '../hubv2/CourseActivities';
import {ownsPress} from '../hubv2/gestures';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useSlowly} from '../hubv2/useslowly';
import {AGAIN, ALL, NO_COURSES, keyUnder, keysUnder} from './courses';
import type {CourseList, CourseRow} from './types';

/** The most grey lines. */
const GREY = 3;

/** The props. */
export type CourseRowsProps = {
    labels: Labels,
    competency: {id: number, shortname: string, coursecount: number | null},
    list: CourseList | undefined,
    // The key of the row that is the pane's Tab stop.
    active: string | null,
    onAll: () => void,
    onRetry: () => void,
};

/**
 * A row under the competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const Under = ({id, at, of, active, children}: {id: string, at: number, of: number, active: string | null, children: ReactNode}):
ReactNode => (
    <div role="treeitem" data-key={id} tabIndex={active === id ? 0 : -1} aria-level={2} aria-posinset={at} aria-setsize={of}
        className="local-dimensions-plans-course" onClick={(event) => {
            if (!ownsPress(event.target as Element)) {
                event.currentTarget.focus({preventScroll: true});
            }
        }}>
        {children}
    </div>
);

/**
 * A course: its name, which opens it in another window, and its short name beside it where another here is called the same.
 *
 * @param {object} props The props.
 * @returns {ReactNode} What its row holds.
 */
const Course = ({labels, course: {name, code, url, hidden}, twin}: {labels: Labels, course: CourseRow, twin: boolean}):
ReactNode => (
    <>
        <span className="local-dimensions-plans-coursename">
            <CourseName labels={labels} name={name} url={url} tabIndex={-1} />
        </span>
        {twin ? <bdi className="local-dimensions-plans-coursecode">{code}</bdi> : null}
        {hidden ? (
            <span className="local-dimensions-hubv2-status">
                <i className="fa fa-eye-slash" aria-hidden="true" />{labels.hubv2_links_hidden}
            </span>
        ) : null}
    </>
);

/**
 * The courses.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The group.
 */
const CourseRows = (props: CourseRowsProps): ReactNode => {
    const {labels, competency: {id, shortname, coursecount}, list = NO_COURSES, active, onAll, onRetry} = props;
    const {status, rows} = list;
    const grey = useSlowly(status === 'reading' && rows.length === 0 ? labels.hubv2_usage_loading : '') !== '';
    const keys = keysUnder(id, list);
    const names = rows.map(({name}) => name);
    return (
        <div role="group" data-after={id} aria-label={fill(labels.hubplans_courses_open, shortname)}
            className="local-dimensions-plans-courses">
            {keys.map((key, index) => {
                const course = rows[index];
                return (
                    <Under key={key} id={key} at={index + 1} of={keys.length} active={active}>
                        {course && key === keyUnder(id, course.id)
                            ? <Course labels={labels} course={course}
                                twin={names.filter((name) => name === course.name).length > 1} />
                            : null}
                        {key === keyUnder(id, AGAIN) ? (
                            <>
                                <i className="fa fa-triangle-exclamation local-dimensions-plans-courseslost" aria-hidden="true" />
                                <span>{labels.hubplans_courses_failed}</span>
                                <button type="button" tabIndex={-1} className="local-dimensions-hubv2-quiet"
                                    aria-disabled={status === 'again' ? true : undefined} onClick={onRetry}>
                                    {status === 'again'
                                        ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
                                    {labels.hubv2_insights_retry}
                                </button>
                            </>
                        ) : null}
                        {key === keyUnder(id, ALL) ? (
                            <button type="button" tabIndex={-1} className="local-dimensions-hubv2-quiet" aria-haspopup="dialog"
                                onClick={onAll}>
                                {labels.hubplans_courses_all}<i className="fa-regular fa-window-maximize" aria-hidden="true" />
                            </button>
                        ) : null}
                    </Under>
                );
            })}
            {grey ? (
                <div className="local-dimensions-plans-coursessk local-dimensions-sk" aria-hidden="true" aria-busy="true">
                    {Array.from({length: Math.min(GREY, coursecount ?? 1)}, (_, index) => (
                        <span key={index} className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                    ))}
                </div>
            ) : null}
        </div>
    );
};

export default CourseRows;
