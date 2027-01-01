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
 * The sign of what an item is in a simulation (simmarks.ts): on a card's corner, at a row's end, in the legend, in the list of what
 * follows and in the panel. One shape each, which holds without its colour and in forced ones.
 *
 * It is drawing: what it says is in the item's name or in the words beside it.
 *
 * @module     local_dimensions/hubv2/SimSign
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import type {SimSign as Sign} from './lenses';

/** The icon of each, written whole for the stylesheet's test. */
const SIGNS: Record<Sign, string> = {
    marked: 'fa fa-circle-check local-dimensions-hubv2-simsign local-dimensions-hubv2-simsign--done',
    byrule: 'fa fa-regular fa-circle-check local-dimensions-hubv2-simsign local-dimensions-hubv2-simsign--done',
    stops: 'fa fa-regular fa-circle-stop local-dimensions-hubv2-simsign',
    lacks: 'fa fa-circle-exclamation local-dimensions-hubv2-simsign',
    open: 'fa fa-regular fa-circle local-dimensions-hubv2-simsign',
};

/**
 * The sign.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const SimSign = ({sign}: {sign: Sign}): ReactNode => <i className={SIGNS[sign]} data-sign={sign} aria-hidden="true" />;

export default SimSign;
