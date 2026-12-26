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
 * The bulk dock's "Delete…" ("Move under…" is MoveDialog.tsx with several subjects, "Set appearance…" AppearanceWindow.tsx).
 *
 * The workspace's Dialog (labelled by its title, modal, Tab kept inside, Escape and the veil close it), its title naming the
 * action and the count and taking the focus, its body naming the competencies acted on, its foot Cancel and the commit, which is
 * the confirmation, names the count and acts once; the focus goes back to the dock's button on close (the Design System's data
 * report, "Bulk dock", D135).
 *
 * The workspace asks core's refusal reasons first (local_dimensions_competency_delete_check, one per topmost competency); the
 * dialogue then says how many core will delete, what goes with them, which it will refuse and why, and how many are gone or
 * elsewhere already. Its commit deletes only those the check allowed.
 *
 * @module     local_dimensions/hubv2/BulkDialogs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import type {DeletionSummary} from './bulk';
import Dialog from './Dialog';
import PickedNames from './PickedNames';
import type {NameRow} from './PickedNames';
import {fillCount} from './strings';
import type {Labels} from './strings';

/**
 * The dialogue's frame: the title, focused at the opening, its close button, the body that scrolls, what is lost and the foot.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue.
 */
const Frame = (props: {title: string, onClose: () => void, onLostFocus: () => void, body: ReactNode, loss: ReactNode,
    foot: ReactNode, labels: Labels}): ReactNode => {
    const {title, onClose, onLostFocus, body, loss, foot, labels} = props;
    const heading = useRef<HTMLHeadingElement>(null);
    const id = useId();
    return (
        <Dialog labelledby={`${id}-title`} className="local-dimensions-hubv2-dialog local-dimensions-hubv2-bulkdialog"
            initialFocus={heading} returnTo="opener" onClose={onClose} onLostFocus={onLostFocus}>
            <div className="local-dimensions-hubv2-dialog-head">
                <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="local-dimensions-hubv2-dialog-title"
                    data-region="title">{title}</h2>
                <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                    onClick={onClose}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <div className="local-dimensions-hubv2-dialog-body">{body}</div>
            {loss}
            <div className="local-dimensions-hubv2-dialog-foot">{foot}</div>
        </Dialog>
    );
};

/** The class of a line under the names. */
const LINE = 'local-dimensions-hubv2-bulkline';

/** The delete dialogue's props. */
export type DeleteDialogProps = {
    labels: Labels,
    // The competencies acted on, in order; how many of the picks are inside them, how many were found to be gone, and how many
    // have left the tree since somebody moved them.
    names: NameRow[],
    along: number,
    gone: number,
    away: number,
    onClose: () => void,
    onLostFocus: () => void,
    // Null while core's reasons are being read.
    summary: DeletionSummary | null,
    onCommit: () => void,
};

/**
 * "Delete…": what core will delete, what goes with it, what core will refuse and why, then the one commit.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dialogue.
 */
export const DeleteDialog = (props: DeleteDialogProps): ReactNode => {
    const {labels, names, along, gone, away, summary, onCommit, onClose, onLostFocus} = props;
    const [busy, setBusy] = useState(false);
    const allowed = summary ? summary.allowed.length : 0;
    let verdict: ReactNode = <p className="mb-0" role="status">{labels.hubv2_bulk_delete_checking}</p>;
    if (summary) {
        verdict = (
            <>
                {allowed === 0 ? <p className="mb-0">{labels.hubv2_bulk_delete_none}</p> : null}
                {summary.refused.length > 0 ? (
                    <>
                        <p className="local-dimensions-hubv2-dialog-label">
                            {fillCount(labels, 'hubv2_bulk_delete_refused', summary.refused.length)}
                        </p>
                        <ul className="local-dimensions-hubv2-bulkrefused">
                            {summary.refused.map((item) => (
                                <li key={item.id}>
                                    <span className="local-dimensions-hubv2-bulkrefused-name">{item.name}</span>
                                    {item.reasons.length > 0 ? `: ${item.reasons.join(' ')}` : ''}
                                </li>
                            ))}
                        </ul>
                    </>
                ) : null}
            </>
        );
    }
    const loss = summary && allowed > 0 ? (
        <div className="alert alert-danger local-dimensions-hubv2-dialog-loss">
            <p className="mb-0">{fillCount(labels, 'hubv2_bulk_delete_can', allowed)}</p>
            {summary.descendants > 0
                ? <p className="mb-0">{fillCount(labels, 'hubv2_bulk_delete_with', summary.descendants)}</p> : null}
            {summary.parentrule ? <p className="mb-0">{labels.hubv2_delete_parentrule}</p> : null}
        </div>
    ) : null;
    const foot = (
        <>
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>{labels['core:cancel']}</button>
            <button type="button" className="btn btn-danger" disabled={allowed === 0 || busy}
                onClick={() => {
                    if (!busy) {
                        setBusy(true);
                        onCommit();
                    }
                }}>
                <i className="fa fa-trash me-2" aria-hidden="true" />
                {fillCount(labels, 'hubv2_bulk_delete_commit', allowed)}
            </button>
        </>
    );
    return <Frame labels={labels} title={fillCount(labels, 'hubv2_bulk_delete_title', names.length)}
        onClose={onClose} onLostFocus={onLostFocus} loss={loss} foot={foot} body={(
            <>
                <PickedNames labels={labels} rows={names} />
                {along > 0 ? <p className={LINE}>{fillCount(labels, 'hubv2_bulk_move_along', along)}</p> : null}
                {gone > 0 ? <p className={LINE} role="status">{fillCount(labels, 'hubv2_bulk_gone', gone)}</p> : null}
                {away > 0 ? <p className={LINE} role="status">{fillCount(labels, 'hubv2_bulk_away', away)}</p> : null}
                {verdict}
            </>
        )} />;
};
