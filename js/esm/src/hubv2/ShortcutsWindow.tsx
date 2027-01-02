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
 * The window with the workspace's keys, and what the mouse does beside them (shortcuts.ts says which, and for whom).
 *
 * It changes nothing and asks nothing, so the page behind it stays as it is. Its body takes the focus too, since nothing in it
 * does and a keyboard would have no way to scroll it.
 *
 * @module     local_dimensions/hubv2/ShortcutsWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useRef} from 'react';
import type {ReactNode} from 'react';
import Dialog from './Dialog';
import Keys from './Keys';
import {GROUPS, chordWords, keyRows} from './shortcuts';
import type {KeyRow, Viewer} from './shortcuts';
import {fill} from './strings';
import type {Labels} from './strings';

/** A group of rows: a name of its own, its heading's string and what it holds. */
export type KeysGroup = {id: string, words: string, rows: Pick<KeyRow, 'id' | 'words' | 'of' | 'chords'>[]};

/** The window's props. */
export type ShortcutsWindowProps = {
    labels: Labels,
    viewer: Viewer,
    // The rows, and the string that says where they work; the canvas's own (shortcuts.ts) when not given.
    groups?: KeysGroup[],
    where?: string,
    onClose: () => void,
    // Where the focus goes when what opened the window is gone.
    onLostFocus: () => void,
};

/**
 * One row: what it does, and how.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const Row = ({labels, row, mac}: {labels: Labels, row: KeysGroup['rows'][number], mac: boolean}): ReactNode => (
    <tr role="row">
        <th scope="row" role="rowheader">{row.of ? fill(labels[row.words], labels[row.of]) : labels[row.words]}</th>
        <td role="cell">
            <span className="local-dimensions-hubv2-keyways">
                {row.chords.map((chord, index) => {
                    const {caps, said} = chordWords(chord, mac, labels);
                    return (
                        <span key={said} className="local-dimensions-hubv2-keyway">
                            {index > 0 ? <span>{labels.hubv2_keys_or}</span> : null}
                            <Keys caps={caps} />
                            <span className="visually-hidden">{said}</span>
                        </span>
                    );
                })}
            </span>
        </td>
    </tr>
);

/**
 * The canvas's own rows, in their groups; a group with nothing in it is none.
 *
 * @param {object} viewer For whom.
 * @returns {Array} The groups.
 */
const ownGroups = (viewer: Viewer): KeysGroup[] => {
    const rows = keyRows(viewer);
    return GROUPS.filter((group) => rows.some((row) => row.group === group))
        .map((group) => ({id: group, words: `hubv2_keys_group_${group}`, rows: rows.filter((row) => row.group === group)}));
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const ShortcutsWindow = (props: ShortcutsWindowProps): ReactNode => {
    const {labels, viewer, groups = ownGroups(viewer), where = 'hubv2_keys_where', onClose, onLostFocus} = props;
    const heading = useRef<HTMLHeadingElement>(null);
    const id = useId();
    return (
        <Dialog labelledby={`${id}-title`} className="local-dimensions-hubv2-dialog local-dimensions-hubv2-keyswin"
            initialFocus={heading} returnTo="opener" onClose={onClose} onLostFocus={onLostFocus}>
            <div className="local-dimensions-hubv2-dialog-head">
                <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="local-dimensions-hubv2-dialog-title"
                    data-region="title">{labels.hubv2_keys}</h2>
                <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                    onClick={onClose}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <div className="local-dimensions-hubv2-keysbody" role="group" aria-labelledby={`${id}-title`} tabIndex={0}>
                <div className="local-dimensions-hubv2-keyscolumns">
                    {groups.map((group) => (
                        <section key={group.id} className="local-dimensions-hubv2-keysgroup">
                            <h3 id={`${id}-${group.id}`} className="local-dimensions-hubv2-keyshead">
                                {labels[group.words]}
                            </h3>
                            {/* Each row shares its own width out, or the longest way would narrow every row's words. The roles are
                                said because a browser takes them from what is not drawn as a table; the class keeps core's
                                edges out. */}
                            <table className="table-reboot" role="table" aria-labelledby={`${id}-${group.id}`}>
                                <tbody role="rowgroup">
                                    {group.rows.map((row) => (
                                        <Row key={row.id} labels={labels} row={row} mac={viewer.mac} />
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    ))}
                </div>
                <p className="local-dimensions-hubv2-keysnote">{labels[where]}</p>
                {viewer.mac ? <p className="local-dimensions-hubv2-keysnote">{labels.hubv2_keys_fn}</p> : null}
            </div>
        </Dialog>
    );
};

export default ShortcutsWindow;
