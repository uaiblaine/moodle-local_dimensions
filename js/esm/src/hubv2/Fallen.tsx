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
 * What is said in the workspace's place when it did not come or can be drawn no more, with the one button that has it again.
 *
 * @module     local_dimensions/hubv2/Fallen
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode, RefObject} from 'react';

/** Its props. */
export type FallenProps = {
    title: string,
    text?: string,
    button: string,
    // Whether the button was pressed and its answer is waited for.
    busy?: boolean,
    buttonRef?: RefObject<HTMLButtonElement | null>,
    onPress: () => void,
};

/**
 * The words and the button. The alert holds the words alone: with the button in it, its name would be read among them.
 *
 * @param {object} props The props.
 * @returns {ReactNode} Them.
 */
const Fallen = ({title, text, button, busy = false, buttonRef, onPress}: FallenProps): ReactNode => (
    <div className="local-dimensions-hubv2-oempty" data-region="hub-fallen">
        <span className="local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning" aria-hidden="true">
            <i className="fa fa-triangle-exclamation" />
        </span>
        <div role="alert" className="local-dimensions-hubv2-emptysaid">
            <p className="local-dimensions-hubv2-oempty-title">{title}</p>
            {text ? <p className="local-dimensions-hubv2-oempty-text">{text}</p> : null}
        </div>
        <button ref={buttonRef} type="button" className="btn btn-outline-secondary" aria-disabled={busy ? true : undefined}
            onClick={() => (busy ? undefined : onPress())}>
            {busy ? <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
                : <i className="fa fa-rotate me-1" aria-hidden="true" />}
            {button}
        </button>
    </div>
);

export default Fallen;
