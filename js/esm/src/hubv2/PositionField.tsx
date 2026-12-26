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
 * "Position" in "Move to": the place under the chosen parent, as a list of places or, over a hundred siblings, as a number.
 *
 * A number says nothing of where it is, so the line under it names what stands before that place, and is said as it changes; it
 * also says when a number was brought back to the ends of the branch. Enter in the field moves nothing.
 *
 * Several have the end as a choice of its own, first in the list. What their place costs is said under the field.
 *
 * @module     local_dimensions/hubv2/PositionField
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId} from 'react';
import type {ReactNode} from 'react';
import {END} from './placeoptions';
import type {PlaceOption} from './placeoptions';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import type {Places} from './useplaces';

/**
 * A place of the list in words.
 *
 * @param {object} labels The labels.
 * @param {object} option The place.
 * @returns {string} The words.
 */
const optionWords = (labels: Labels, option: PlaceOption): string => (option.follows === null
    ? labels.hubv2_moveto_first
    : fillObject(labels.hubv2_moveto_after, {position: String(option.number), name: option.follows}));

/**
 * What is said under the number: that it was brought back, and what the place follows.
 *
 * @param {object} labels The labels.
 * @param {object} places The choice.
 * @returns {string} The line, empty while it is not known.
 */
const lineOf = (labels: Labels, places: Places): string => {
    const {corrected, follows} = places;
    const parts: string[] = [];
    if (corrected !== null) {
        parts.push(corrected === 1
            ? labels.hubv2_moveto_firstposition : fill(labels.hubv2_moveto_lastposition, String(corrected)));
    }
    if (follows !== undefined) {
        parts.push(follows === null ? labels.hubv2_moveto_followsnone : fill(labels.hubv2_moveto_follows, follows));
    }
    return parts.join(' ');
};

/**
 * The field.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The field, with its label.
 */
const PositionField = (props: {labels: Labels, places: Places, cost?: string}): ReactNode => {
    const {labels, places, cost = ''} = props;
    const {control} = places;
    const id = useId();
    const isnumber = control?.kind === 'number';
    return (
        <>
            <label className="local-dimensions-hubv2-dialog-label" htmlFor={`${id}-position`}>{labels.hubv2_moveto_position}</label>
            {isnumber ? (
                <div className="local-dimensions-hubv2-placerow">
                    <input
                        id={`${id}-position`}
                        type="number"
                        className="form-control form-control-sm local-dimensions-hubv2-placenumber"
                        min={1}
                        max={control.max}
                        value={places.typed}
                        aria-describedby={`${id}-of ${id}-line${cost === '' ? '' : ` ${id}-cost`}`}
                        onChange={(event) => places.type(event.target.value)}
                        onBlur={places.leave}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                            }
                        }}
                    />
                    <span id={`${id}-of`} className="local-dimensions-hubv2-placeof">
                        {fill(labels.hubv2_moveto_of, String(control.max))}
                    </span>
                </div>
            ) : (
                <select
                    id={`${id}-position`}
                    className="form-select form-select-sm"
                    disabled={control?.kind !== 'list'}
                    aria-busy={places.reading ? true : undefined}
                    aria-describedby={cost === '' ? undefined : `${id}-cost`}
                    value={control?.kind === 'list' ? places.number : ''}
                    onChange={(event) => places.pick(Number(event.target.value))}
                >
                    {control?.kind === 'list' && control.chosen === END
                        ? <option value={END}>{labels.hubv2_moveto_end}</option> : null}
                    {control?.kind === 'list'
                        ? control.options.map((option) => (
                            <option key={option.number} value={option.number}>{optionWords(labels, option)}</option>
                        ))
                        : <option value="">{places.reading ? '' : labels.hubv2_moveto_end}</option>}
                </select>
            )}
            {isnumber ? (
                <p id={`${id}-line`} className="local-dimensions-hubv2-placeline" aria-live="polite">{lineOf(labels, places)}</p>
            ) : null}
            <p id={`${id}-cost`} className="local-dimensions-hubv2-placeline" role="status">{cost}</p>
        </>
    );
};

export default PositionField;
