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
 * The competencies picked, in the panel: each with what tells it from another, a name that goes to it and a cross that lets it go.
 *
 * In the tree's order, which is the one a move and a deletion follow. A pick in a closed branch is here too, and says so: its name
 * is how it is found. The panel only reads, and letting one go writes nothing.
 *
 * How many each is used by is not said: it would be a request a row.
 *
 * @module     local_dimensions/hubv2/PicksList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {useHeldFocus} from './heldfocus';
import {LIST_PAGE, ShowMore} from './LensPanel';
import {bandOf} from './Outline';
import {SheetCross} from './Panel';
import type {Trail} from './panelstate';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {StructureNode} from './types';

/** One pick: the competency, how many children it has (null when nobody told), and whether the tree or the map shows it. */
export type PickRow = {node: StructureNode, children: number | null, shown: boolean};

/** The list's props. */
export type PicksListProps = {
    labels: Labels,
    rows: PickRow[],
    // What the panel would describe: its name.
    current: string,
    // Where the list was left, when the person comes back to it.
    trail: Trail | null,
    // Whether one can be let go of now: not while a new parent is being picked.
    usable: boolean,
    // Go to one, noting where the list stands; let one go; describe the current one.
    onName: (id: number, trail: Trail) => void,
    onLetGo: (id: number) => void,
    onCurrent: () => void,
    // Hide the panel; null where it cannot be hidden.
    onHide: (() => void) | null,
    // Puts down the sheet the panel is drawn in; the picks stay. Left out at the workspace's side.
    onClose?: () => void,
    headingRef: RefObject<HTMLHeadingElement | null>,
    hideRef: RefObject<HTMLButtonElement | null>,
};

/** The look of an icon button with its name under it. */
const BUTTON = 'local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom';

/**
 * What tells a pick from another, after its name: its ID number, how many children go with it, and that no pane shows it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line, or nothing.
 */
const Facts = ({labels, row}: {labels: Labels, row: PickRow}): ReactNode => {
    const {node, children, shown} = row;
    const words = [
        ...(children ? [fillCount(labels, 'hubv2_children', children)] : []),
        ...(shown ? [] : [labels.hubv2_bulk_outofsight]),
    ];
    if (!node.idnumber && words.length === 0) {
        return null;
    }
    return (
        <span className="local-dimensions-hubv2-listname-sub">
            {node.idnumber ? <bdi>{node.idnumber}</bdi> : null}
            {words.map((said, index) => (index > 0 || node.idnumber ? ` · ${said}` : said))}
        </span>
    );
};

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel's content.
 */
const PicksList = (props: PicksListProps): ReactNode => {
    const {labels, rows, current, trail, usable, onName, onLetGo, onCurrent, onHide, onClose, headingRef, hideRef} = props;
    const [shown, setShown] = useState(trail?.shown ?? LIST_PAGE);
    const list = useRef<HTMLUListElement>(null);
    // The place in the list that takes the focus from what goes with its own press: a cross, or "Show more".
    const next = useRef(0);
    const held = useHeldFocus((gone) => {
        const rest = list.current?.children;
        if (gone.dataset.control === 'letgo') {
            const row = rest?.[next.current] ?? rest?.[next.current - 1];
            return row?.querySelector<HTMLElement>('[data-control="letgo"]') ?? headingRef.current;
        }
        return (gone.dataset.control === 'more' ? rest?.[next.current]?.querySelector<HTMLElement>('button') : null)
            ?? headingRef.current;
    });
    const visible = rows.slice(0, shown);
    return (
        <section className="local-dimensions-hubv2-sec" data-region="picks" {...held}>
            <div className="local-dimensions-hubv2-head-top">
                <h4 ref={headingRef} tabIndex={-1} className="local-dimensions-hubv2-mainfact local-dimensions-hubv2-pickstitle">
                    {fillCount(labels, 'hubv2_bulk_selected', rows.length)}
                </h4>
                {onHide ? (
                    <button ref={hideRef} type="button" className={BUTTON} data-action="hide-panel"
                        aria-label={labels.hubv2_panel_hide} data-dim-tip={labels.hubv2_panel_hide} onClick={onHide}>
                        <i className="fa fa-angles-right local-dimensions-hubv2-chevron" aria-hidden="true" />
                    </button>
                ) : null}
                {onClose ? <SheetCross labels={labels} onClose={onClose} /> : null}
            </div>
            <button type="button" className="btn btn-link btn-sm local-dimensions-hubv2-pickscurrent" onClick={onCurrent}>
                {fill(labels.hubv2_bulk_current, current)}
            </button>
            <ul ref={list} className="local-dimensions-hubv2-lenslist list-unstyled mb-0">
                {visible.map((row, index) => {
                    const {id, shortname} = row.node;
                    const band = bandOf(row.node);
                    const name = fill(labels.hubv2_bulk_unselect, shortname);
                    return (
                        <li key={id} className="local-dimensions-hubv2-pickrow">
                            <button type="button" className="local-dimensions-hubv2-listname" data-name={id}
                                aria-current={trail?.name === String(id) ? 'true' : undefined}
                                onClick={() => onName(id, {shown, name: String(id)})}>
                                <span className={band.className} style={band.style} aria-hidden="true" />
                                <span className="local-dimensions-hubv2-listname-body">
                                    <span className="local-dimensions-hubv2-listname-text">
                                        <span className="local-dimensions-hubv2-pickname"><bdi>{shortname}</bdi></span>{' '}
                                        <Facts labels={labels} row={row} />
                                    </span>
                                </span>
                            </button>
                            <button type="button" className={BUTTON} data-control="letgo" aria-label={name} data-dim-tip={name}
                                aria-disabled={usable ? undefined : true}
                                onClick={(event) => {
                                    if (usable) {
                                        next.current = index;
                                        // Noted by the list even where a pressed button takes no focus.
                                        event.currentTarget.focus();
                                        onLetGo(id);
                                    }
                                }}>
                                <i className="fa fa-xmark" aria-hidden="true" />
                            </button>
                        </li>
                    );
                })}
            </ul>
            <ShowMore labels={labels} left={rows.length - visible.length} onMore={() => {
                next.current = visible.length;
                setShown(shown + LIST_PAGE);
            }} />
        </section>
    );
};

export default PicksList;
