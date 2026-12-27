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
 * One line for whoever had the classic view on when it went: that it is gone, and where its things are. The actions of a
 * competency are named only to whoever manages the structure shown: for a reader the menu it speaks of does not open.
 *
 * The upgrade leaves a mark in the person's own preference (local\legacy_repair::forget_classic_hub()), and closing the line
 * takes it away, through the page's store. The page may be drawn again before that write is answered, with the mark still in
 * what it was drawn from, so that it was closed is kept for the visit too.
 *
 * @module     local_dimensions/hubv2/ClassicGone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useState} from 'react';
import type {ReactNode} from 'react';
import {load, notifyError} from './amd';
import type {Labels} from './strings';

/** Whether it was closed in this visit. */
let closed = false;

/**
 * Forget that it was closed.
 *
 * @returns {void}
 */
export const forgetClosed = (): void => {
    closed = false;
};

/** The line's props. */
export type ClassicGoneProps = {
    labels: Labels,
    // Whether the person is still to be told, as the page has it.
    told: boolean,
    // Whether they manage the structure shown.
    canmanage: boolean,
    // Whether a finger points: it has no right button, and no Shift+F10.
    touch: boolean,
    // It was closed, with the button that had the focus.
    onClosed: () => void,
};

/**
 * The line.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It, or nothing.
 */
const ClassicGone = ({labels, told, canmanage, touch, onClosed}: ClassicGoneProps): ReactNode => {
    const [shown, setShown] = useState(() => told && !closed);
    if (!shown) {
        return null;
    }

    /**
     * Close it for good.
     *
     * @returns {void}
     */
    const close = (): void => {
        closed = true;
        setShown(false);
        onClosed();
        load('local_dimensions/central/preferences')
            .then((preferences) => preferences.saveDisplay({classicgone: false})).catch(notifyError);
    };
    const managed = touch ? labels.hubv2_classicgone_touch : labels.hubv2_classicgone;
    return (
        <div className="local-dimensions-hubv2-gone" data-region="classic-gone">
            <i className="fa fa-circle-info" aria-hidden="true" />
            <p role="status">{canmanage ? managed : labels.hubv2_classicgone_reader}</p>
            <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                title={labels['core:closebuttontitle']} onClick={close}>
                <i className="fa fa-xmark" aria-hidden="true" />
            </button>
        </div>
    );
};

export default ClassicGone;
