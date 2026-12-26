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
 * The names of the competencies a window for several acts on: the first five, and a button that opens the rest in a box that
 * scrolls.
 *
 * Every name can be read before the press. One that no pane shows, since its branch is closed, says so, and those come first in the
 * box: they are the ones a person may have forgotten.
 *
 * @module     local_dimensions/hubv2/PickedNames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useState} from 'react';
import type {ReactNode} from 'react';
import {preview} from './bulk';
import {fill} from './strings';
import type {Labels} from './strings';

/** One competency: its name, and whether the tree or the map shows it. */
export type NameRow = {id: number, name: string, shown: boolean};

/**
 * Some names.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list.
 */
const Rows = ({labels, rows}: {labels: Labels, rows: NameRow[]}): ReactNode => (
    <ul className="local-dimensions-hubv2-bulknames">
        {rows.map((row) => (
            <li key={row.id}>
                <bdi>{row.name}</bdi>
                {row.shown ? null : (
                    <span className="local-dimensions-hubv2-bulknames-out">{` · ${labels.hubv2_bulk_outofsight}`}</span>
                )}
            </li>
        ))}
    </ul>
);

/**
 * The names.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The lists and the button between them.
 */
const PickedNames = ({labels, rows}: {labels: Labels, rows: NameRow[]}): ReactNode => {
    const [open, setOpen] = useState(false);
    const id = useId();
    const {shown, more} = preview(rows);
    const rest = rows.slice(shown.length);
    return (
        <div className="local-dimensions-hubv2-bulknamed">
            <Rows labels={labels} rows={shown} />
            {more > 0 ? (
                <button type="button" id={`${id}-more`} className="btn btn-link btn-sm local-dimensions-hubv2-bulkmore"
                    aria-expanded={open} aria-controls={open ? `${id}-rest` : undefined} onClick={() => setOpen(!open)}>
                    {fill(labels.hubv2_bulk_more, String(more))}
                    <i className={`fa ${open ? 'fa-chevron-up' : 'fa-chevron-down'} ms-1`} aria-hidden="true" />
                </button>
            ) : null}
            {open ? (
                <div id={`${id}-rest`} className="local-dimensions-hubv2-bulkrest" role="group" aria-labelledby={`${id}-more`}
                    // Reached by the keyboard, which scrolls it.
                    tabIndex={0}>
                    <Rows labels={labels} rows={[...rest.filter((row) => !row.shown), ...rest.filter((row) => row.shown)]} />
                </div>
            ) : null}
        </div>
    );
};

export default PickedNames;
