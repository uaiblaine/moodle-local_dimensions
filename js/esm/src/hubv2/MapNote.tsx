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
 * What is written on the map of what it does not show, and why (boardnote.ts).
 *
 * All of it where there is room. On a narrow or a low map it gives way once the current item's toolbar stands beside it: it folds
 * to its few words, a button that unfolds it, and is called by all of it, folded or not. While the board is read it says so, which
 * a screen reader hears from the workspace.
 *
 * @module     local_dimensions/hubv2/MapNote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useState} from 'react';
import type {ReactNode} from 'react';
import type {MapNote as Note} from './boardnote';

/**
 * The note.
 *
 * @param {object} props The note, whether it gives way, and whether to an icon alone: there is no room for its few words either.
 * @returns {ReactNode} It.
 */
const MapNote = ({note, gives, scant = false}: {note: Note, gives: boolean, scant?: boolean}): ReactNode => {
    const [opened, setOpened] = useState(false);
    if ((!gives && !scant) || note.brief === '') {
        return (
            <p className="local-dimensions-hubv2-mapnote" data-region="map-note" aria-hidden={note.waits ? true : undefined}>
                {note.text}
                {note.again ? (
                    <>
                        {' '}
                        <button type="button" className="btn btn-link btn-sm p-0" onClick={note.again.run}>
                            {note.again.words}
                        </button>
                    </>
                ) : null}
            </p>
        );
    }
    return (
        <button type="button" data-region="map-note" aria-label={note.text} title={scant && !opened ? note.text : undefined}
            aria-expanded={opened}
            className="local-dimensions-hubv2-mapnote local-dimensions-hubv2-mapnote--folds" onClick={() => setOpened(!opened)}>
            <span className="local-dimensions-hubv2-mapnote-words">
                {scant && !opened ? <i className="fa fa-circle-info" aria-hidden="true" /> : null}
                {opened ? note.text : !scant && note.brief}{' '}
                <i className={`fa ${opened ? 'fa-chevron-down' : 'fa-chevron-up'}`} aria-hidden="true" />
            </span>
        </button>
    );
};

export default MapNote;
