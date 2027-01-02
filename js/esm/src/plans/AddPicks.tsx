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
 * The chosen, in the place of the rows they were picked from: those an adding left out first, each with its reason, and then the
 * others, with the structure each is of. Each has a cross that lets go of it.
 *
 * @module     local_dimensions/plans/AddPicks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {reasonWords} from './addlists';
import type {Choice} from './addlists';
import {bandOf} from './CompetencyRow';
import type {AddState} from './useadd';

/** The list's props. */
export type AddPicksProps = Pick<AddState, 'picked' | 'known' | 'refused'> & {
    labels: Labels,
    id: string,
    name: string,
    // Whether none can be let go of now.
    still: boolean,
    onLetGo: (id: number) => void,
};

/**
 * One of them.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The item.
 */
const PickRow = ({labels, choice, reason, still, onLetGo}: {
    labels: Labels, choice: Choice, reason: string, still: boolean, onLetGo: (id: number) => void,
}): ReactNode => {
    const {id, shortname, idnumber, structurename, bgcolor} = choice;
    const band = bandOf(bgcolor);
    return (
        <li className="local-dimensions-plans-addrow local-dimensions-plans-addpick">
            <span className={`${band.className} local-dimensions-plans-cband`} style={band.style} aria-hidden="true" />
            <span className="local-dimensions-plans-addtext">
                <span className="local-dimensions-plans-addname">{shortname}</span>
                <span className="local-dimensions-plans-addfacts">
                    {idnumber === '' ? null : <><bdi>{idnumber}</bdi>{' · '}</>}
                    <bdi>{structurename}</bdi>
                </span>
                {reason === '' ? null : (
                    <span className="local-dimensions-plans-addreason">
                        <i className="fa fa-triangle-exclamation" aria-hidden="true" /> {reason}
                    </span>
                )}
            </span>
            <button type="button" className="local-dimensions-hubv2-iconbtn" data-control="letgo" aria-disabled={still || undefined}
                aria-label={fill(labels.hubv2_bulk_unselect, shortname)} title={fill(labels.hubv2_bulk_unselect, shortname)}
                onClick={() => onLetGo(id)}>
                <i className="fa fa-xmark" aria-hidden="true" />
            </button>
        </li>
    );
};

/**
 * The chosen.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list.
 */
const AddPicks = ({labels, id, name, picked, known, refused, still, onLetGo}: AddPicksProps): ReactNode => (
    <ul id={id} aria-label={name} className="list-unstyled mb-0">
        {refused.map((one) => (
            <PickRow key={one.id} labels={labels} choice={known[one.id]} reason={reasonWords(labels, one.why)} still={still}
                onLetGo={onLetGo} />
        ))}
        {picked.ids.map((one) => (
            <PickRow key={one} labels={labels} choice={known[one]} reason="" still={still} onLetGo={onLetGo} />
        ))}
    </ul>
);

export default AddPicks;
