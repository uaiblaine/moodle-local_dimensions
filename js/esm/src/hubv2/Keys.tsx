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
 * A shortcut's caps, one for each key. They are read left to right in every language: a page written right to left would show
 * "K ⌘". What they say is told in words beside them, or by aria-keyshortcuts, since a screen reader has no name for half of them.
 *
 * @module     local_dimensions/hubv2/Keys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';

/**
 * The caps.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The caps.
 */
const Keys = ({caps}: {caps: string[]}): ReactNode => (
    <span className="local-dimensions-hubv2-keys" dir="ltr" aria-hidden="true">
        {caps.map((cap) => <kbd key={cap}>{cap}</kbd>)}
    </span>
);

export default Keys;
