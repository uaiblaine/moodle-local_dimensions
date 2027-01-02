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
 * "Change position…": the place a competency is to have in the plan, chosen from a list of them all.
 *
 * Each place is named by who has it, and the number chosen is the number it gets. The list is the one that was drawn as the window
 * opened: what somebody changed since is for the server to settle, by the two neighbours of the place.
 *
 * @module     local_dimensions/plans/PositionWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useState} from 'react';
import type {ReactNode} from 'react';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import Window from '../hubv2/Window';
import {spotAt} from './order';
import type {Spot, TemplateCompetency} from './types';

/** The window's props. */
export type PositionWindowProps = {
    labels: Labels,
    // The template's competencies in their order, as they are as it opens, and the one that moves.
    competencies: TemplateCompetency[],
    id: number,
    onMove: (spot: Spot) => void,
    onClose: () => void,
    // Where the focus goes as it closes when what opened it is gone.
    onLostFocus: () => void,
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const PositionWindow = ({labels, competencies, id, onMove, onClose, onLostFocus}: PositionWindowProps): ReactNode => {
    const field = useId();
    const [places] = useState(competencies);
    const now = places.findIndex((one) => one.id === id);
    const [chosen, setChosen] = useState(now);
    /**
     * Move it there, once the window is gone.
     *
     * @returns {void}
     */
    const move = (): void => {
        const spot = spotAt(places.map((one) => one.id), id, chosen);
        onClose();
        if (spot) {
            onMove(spot);
        }
    };
    return (
        <Window labels={labels} title={fill(labels.hubplans_position_title, places[now]?.shortname ?? '')} busy={false} fits
            width="small" onDismiss={onClose} onLostFocus={onLostFocus} foot={(
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose}>{labels['core:cancel']}</button>
                    <button type="button" className="btn btn-primary" disabled={chosen === now} onClick={move}>
                        {labels.hubplans_position_go}
                    </button>
                </>
            )}>
            <label className="local-dimensions-hubv2-dialog-label" htmlFor={field}>{labels.hubplans_position_field}</label>
            <select id={field} className="form-select w-100" value={chosen}
                onChange={(event) => setChosen(Number(event.target.value))}>
                {places.map((one, index) => <option key={one.id} value={index}>{`${index + 1}. ${one.shortname}`}</option>)}
            </select>
        </Window>
    );
};

export default PositionWindow;
