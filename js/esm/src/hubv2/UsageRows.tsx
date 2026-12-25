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
 * The uses of a competency in words, under the panel's numbers and in the usage window: a name each, a link to its page
 * where it has one, and what tells it from another of the same name.
 *
 * A link opens another tab, as the classic list's do, and says so. The table keeps its roles written out: on a narrow page
 * the stylesheet lays its rows out as blocks, and a table that is not drawn as one loses the roles its elements imply.
 *
 * @module     local_dimensions/hubv2/UsageRows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import type {Labels} from './strings';
import type {UsageRow} from './usage';
import type {UsageKind} from './types';

/** The columns of each kind, by their strings; the first is the name. */
export const COLUMNS: Record<UsageKind, [string, string]> = {
    courses: ['central_usage_col_course', 'central_usage_col_shortname'],
    activities: ['central_usage_col_activity', 'central_usage_col_course'],
    templates: ['hubv2_usage_col_template', 'central_usage_col_status'],
};

/**
 * A use's name, a link when it leads somewhere.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The name.
 */
export const UseName = ({labels, row}: {labels: Labels, row: UsageRow}): ReactNode => (row.url === '' ? <bdi>{row.name}</bdi> : (
    <a href={row.url} target="_blank" rel="noopener noreferrer">
        <bdi>{row.name}</bdi>
        <i className="fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab" aria-hidden="true" />
        <span className="visually-hidden"> {labels['core:opensinnewwindow']}</span>
    </a>
));

/**
 * What stands beside the name: a course's short name, an activity's course, a plan template's status.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words.
 */
export const UseDetail = ({labels, kind, row, whole}: {
    labels: Labels,
    kind: UsageKind,
    row: UsageRow,
    // The table has room for an activity's course by its name; a list has not.
    whole: boolean,
}): ReactNode => {
    if (kind === 'templates') {
        return (
            <span className={row.visible
                ? 'local-dimensions-hubv2-status local-dimensions-hubv2-status--success'
                : 'local-dimensions-hubv2-status'}>
                {labels[row.visible ? 'tool_lp:visible' : 'tool_lp:hidden']}
            </span>
        );
    }
    return (
        <>
            {whole && kind === 'activities' ? <><bdi>{row.course}</bdi>{' '}</> : null}
            <bdi className="local-dimensions-hubv2-useshort">{row.code}</bdi>
        </>
    );
};

/** The table's props. */
export type UsageTableProps = {
    labels: Labels,
    kind: UsageKind,
    rows: UsageRow[],
    // What the table is called.
    label: string,
    // The first heading's content when it does more than name its column, the order it says, and whether another is on its
    // way, whose rows will replace these.
    sort?: {head: ReactNode, order: 'ascending' | 'descending' | 'other', busy: boolean},
};

/**
 * The uses in columns.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The table.
 */
export const UsageTable = ({labels, kind, rows, label, sort}: UsageTableProps): ReactNode => {
    const [name, detail] = COLUMNS[kind];
    return (
        // Boost frames the cells of every table that has neither its own class nor this one.
        <table role="table" aria-label={label} aria-busy={sort?.busy ? true : undefined}
            className="table-reboot local-dimensions-hubv2-usetable">
            <thead role="rowgroup">
                <tr role="row">
                    <th role="columnheader" scope="col" aria-sort={sort?.order}>{sort ? sort.head : labels[name]}</th>
                    <th role="columnheader" scope="col">{labels[detail]}</th>
                </tr>
            </thead>
            <tbody role="rowgroup">
                {rows.map((row) => (
                    <tr role="row" key={row.id} data-id={row.id}>
                        <td role="cell"><UseName labels={labels} row={row} /></td>
                        <td role="cell"><UseDetail labels={labels} kind={kind} row={row} whole /></td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

/**
 * The uses one line each, where there is no room for columns.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list.
 */
export const UsageLines = ({labels, kind, rows}: {labels: Labels, kind: UsageKind, rows: UsageRow[]}): ReactNode => (
    <ul className="local-dimensions-hubv2-uselines list-unstyled mb-0">
        {rows.map((row) => (
            <li key={row.id} data-id={row.id}>
                <span className="local-dimensions-hubv2-usename"><UseName labels={labels} row={row} /></span>
                <span className="local-dimensions-hubv2-usedetail">
                    <UseDetail labels={labels} kind={kind} row={row} whole={false} />
                </span>
            </li>
        ))}
    </ul>
);

/**
 * Grey lines where the uses will be, while they are read.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The skeleton.
 */
export const UsageSkeleton = ({labels, lines}: {labels: Labels, lines: number}): ReactNode => (
    <div aria-busy="true">
        <div className="local-dimensions-sk local-dimensions-hubv2-usesk" aria-hidden="true">
            {Array.from({length: lines}, (unused, line) => (
                <span key={line} className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
            ))}
        </div>
        <span className="visually-hidden">{labels.hubv2_usage_loading}</span>
    </div>
);
