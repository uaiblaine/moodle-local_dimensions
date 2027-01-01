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
 * What follows from the marks, a parent at a time: the button that counts them, and its list (Popover.tsx).
 *
 * There is a row for each parent whose rule counts something that is done, each chain from its lowest one up, so that it reads
 * down as it climbs (simulation.touched). A row has the parent's name, which goes there, whom it is under, what came of its
 * rule, and how many of its children are not loaded, since those take no mark. Where the chain stops it says what gets past it,
 * with the button that does that: on a narrow page the panel is under the capsule, and this is the one place that tells. The same
 * button takes the mark off again. Whoever
 * manages the competency has the window of its rule from here: the marks stay under it, and what is saved there is judged at
 * once.
 *
 * The button goes with the last mark, and the list with it.
 *
 * @module     local_dimensions/hubv2/SimList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {heldKey} from './gestures';
import {useHeldFocus} from './heldfocus';
import Popover from './Popover';
import {signOf} from './simmarks';
import SimSign from './SimSign';
import {itsWords, plain} from './simwords';
import type {Simulation} from './simulation';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';

/** How many rows it shows at first, and how many more each time. */
export const PAGE = 25;

/** How much of the list is to be in sight, in pixels: a row where the chain stops, and the one before it. */
const LIST_ROOM = 300;

/** What the list needs of the workspace. */
export type SimListHost = {
    rtl: boolean,
    sim: Simulation,
    nameOf: (id: number) => string,
    // Its parent, null at the top level; and how many of its children are not loaded.
    parentOf: (id: number) => number | null,
    unreadOf: (id: number) => number,
    // Whether its branch is open, so that what brings those is there to be pressed.
    isOpen: (id: number) => boolean,
    // Whether the person may change its rule.
    mayset: (id: number) => boolean,
    onGo: (id: number) => void,
    onMark: (id: number) => void,
    onRule: (id: number) => void,
};

/** What one row needs. */
type RowProps = Omit<SimListHost, 'rtl' | 'onGo'> & {labels: Labels, id: number, nameRef?: RefObject<HTMLButtonElement | null>,
    onGo: () => void, onRule: () => void};

/**
 * What a row says of its parent's rule, whoever completed the parent.
 *
 * @param {object} props The row's.
 * @returns {string} The words.
 */
const saysOf = ({labels, sim, nameOf, id}: Pick<RowProps, 'labels' | 'sim' | 'nameOf' | 'id'>): string => {
    const standing = sim.standingOf(id);
    const words = standing ? plain(itsWords(labels, standing, nameOf)) : '';
    return standing?.marked ? `${labels.hubv2_sim_card_marked}. ${words}` : words;
};

/**
 * One parent.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const Row = (props: RowProps): ReactNode => {
    const {labels, sim, id, nameOf, parentOf, unreadOf, isOpen, mayset, onGo, onMark, onRule, nameRef} = props;
    const own = useId();
    const [parent, unread] = [parentOf(id), unreadOf(id)];
    const name = nameOf(id);
    const stops = sim.standingOf(id)?.stops === true;
    return (
        <li data-item={id}>
            <SimSign sign={signOf(sim, id)} />
            <div className="local-dimensions-hubv2-simlist-text">
                <button ref={nameRef} type="button" id={`${own}-name`} className="local-dimensions-hubv2-simlist-name"
                    aria-describedby={`${own}-says`} onClick={onGo}>
                    <bdi>{name}</bdi>
                </button>
                <span className="local-dimensions-hubv2-simlist-under">
                    <bdi>{parent === null ? labels.hubv2_rootlevel : nameOf(parent)}</bdi>
                </span>
                <p id={`${own}-says`} dir="auto">{saysOf(props)}</p>
                {unread > 0 ? <p>{fillCount(labels, isOpen(id) ? 'hubv2_sim_unreadmore' : 'hubv2_sim_unread', unread)}</p> : null}
                {stops ? <p>{labels.hubv2_sim_hint}</p> : null}
                {/* One button for both, which keeps the focus from the one to the other. */}
                {stops || sim.marked.has(id) ? (
                    <button type="button" id={`${own}-mark`} className="btn btn-sm btn-outline-secondary" data-action="sim-mark"
                        aria-labelledby={`${own}-mark ${own}-name`} onClick={() => onMark(id)}>
                        {stops ? labels.hubv2_sim_markrated : labels.hubv2_sim_takeoff}
                    </button>
                ) : null}
            </div>
            {mayset(id) ? (
                <button type="button" className="local-dimensions-hubv2-iconbtn" data-action="sim-rule"
                    title={fill(labels.hubv2_sim_setrule, name)} aria-label={fill(labels.hubv2_sim_setrule, name)} onClick={onRule}>
                    <i className="fa fa-diagram-project" aria-hidden="true" />
                </button>
            ) : null}
        </li>
    );
};

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list, in a layer of its own.
 */
const List = ({labels, id, anchor, onClose, rtl, onGo, onRule, ...rest}: SimListHost & {labels: Labels, id: string,
    anchor: HTMLElement, onClose: () => void}): ReactNode => {
    const [shown, setShown] = useState(PAGE);
    const list = useRef<HTMLUListElement>(null);
    const first = useRef<HTMLButtonElement>(null);
    const {touched} = rest.sim;
    // Whose row had the focus: the button that marks goes once the chain goes on by itself, and the name is what is left there. A
    // mark may give the row another place.
    const at = useRef<number | null>(null);
    const held = useHeldFocus(() => list.current?.querySelector<HTMLElement>(`[data-item="${at.current}"] button`)
        ?? first.current);
    const left = touched.length - shown;
    return (
        <Popover label={labels.hubv2_sim_list} region="sim-list" id={id} anchor={anchor} width={400} listroom={LIST_ROOM}
            initialFocus={first} rtl={rtl} onClose={onClose} tied
            head={<p className="local-dimensions-hubv2-linelist-title"><bdi>{labels.hubv2_sim_list}</bdi></p>}>
            <div {...held}>
                <ul ref={list} className="local-dimensions-hubv2-simlist list-unstyled mb-0" onKeyDown={heldKey}
                    onFocus={(event) => {
                        at.current = Number(event.target.closest<HTMLElement>('[data-item]')?.dataset.item);
                    }}>
                    {touched.slice(0, shown).map((one, index) => (
                        <Row key={one} {...rest} labels={labels} id={one} nameRef={index === 0 ? first : undefined}
                            onGo={() => {
                                onClose();
                                onGo(one);
                            }}
                            onRule={() => {
                                // The window gives the focus back to what has it as it opens, and this layer goes before that.
                                anchor.focus();
                                onClose();
                                onRule(one);
                            }} />
                    ))}
                </ul>
                {left > 0 ? (
                    <div className="local-dimensions-hubv2-useend">
                        <button type="button" className="btn btn-sm btn-outline-secondary" data-control="more" onClick={() => {
                            at.current = touched[shown];
                            setShown(shown + PAGE);
                        }}>
                            {fill(labels.hubv2_loadmore, String(Math.min(PAGE, left)))}
                        </button>
                    </div>
                ) : null}
                {/* It scrolls with the rows: beside them it would leave a phone room for one. */}
                <p className="local-dimensions-hubv2-simlist-foot" dir="auto">{labels.hubv2_sim_foot}</p>
            </div>
        </Popover>
    );
};

/**
 * The button and, while it is open, the list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The two, or nothing while no rule counts anything that is done.
 */
const SimList = ({labels, ...host}: SimListHost & {labels: Labels}): ReactNode => {
    const id = useId();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const count = host.sim.touched.length;
    const open = anchor !== null;
    // The button goes with the last of them, and the list hangs from none by the time there is one again.
    useEffect(() => {
        if (count === 0) {
            setAnchor(null);
        }
    }, [count]);
    return count === 0 ? null : (
        <>
            <button type="button" className="btn btn-outline-secondary local-dimensions-hubv2-capsule-follow" data-action="sim-list"
                aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} title={labels.hubv2_sim_list}
                onClick={(event) => setAnchor(open ? null : event.currentTarget)}>
                <i className="fa fa-list-ul local-dimensions-hubv2-capsule-followicon" aria-hidden="true" />
                <span className="local-dimensions-hubv2-capsule-followword">{fill(labels.hubv2_sim_follows, String(count))}</span>
                <span className="local-dimensions-hubv2-capsule-followcount" aria-hidden="true">{count}</span>
                <i className="fa fa-chevron-down" aria-hidden="true" />
            </button>
            {anchor ? <List labels={labels} {...host} id={id} anchor={anchor} onClose={() => setAnchor(null)} /> : null}
        </>
    );
};

export default SimList;
