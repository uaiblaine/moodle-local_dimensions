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
 * A template in the list: its colour, its name, and a line of facts, with its toolbar at the end.
 *
 * A row is named by its template alone and described by its facts, a hidden one's label among them. Each fact is drawn whole or not
 * at all: as the room ends the first ones go and the date goes last, and only the name is cut, which is whole in its tooltip, as
 * the line of facts is. The toolbar is the pointer's (hubv2/Toolbar.tsx): on the row under it and on the open one; where nothing
 * hovers each row has the button of its menu.
 *
 * @module     local_dimensions/plans/Row
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {memo, useId, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode} from 'react';
import {isHexColour} from '../hubv2/html';
import {fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {Toolbar} from '../hubv2/Toolbar';
import type {ToolPress} from '../hubv2/Toolbar';
import {useSlowly} from '../hubv2/useslowly';
import {menuItems, rowTools} from './commands';
import type {PlanAction, PlanItem} from './commands';
import {rowDate} from './dates';
import type {DrawnRow} from './store';

/** What a row tells the list. */
export type RowActions = {
    select: (id: number) => void,
    doubleClick: (id: number) => void,
    rightClick: (id: number, event: MouseEvent<HTMLElement>) => void,
    press: (id: number, ...pressed: Parameters<ToolPress<PlanAction>>) => void,
    keyDown: (id: number, event: KeyboardEvent<HTMLElement>) => void,
};

/** The row's props. */
export type RowProps = {
    labels: Labels,
    row: DrawnRow,
    // What it lives in, where no heading says it; empty else.
    place: string,
    // Whether the template is open, and whether the viewer may export it, which only the open one tells.
    open: boolean,
    canread: boolean | undefined,
    // Whether it is the list's Tab stop, and its place, from 1, among how many.
    active: boolean,
    at: number,
    of: number,
    // Whether nothing hovers, whether the list has room for its menu's button alone, and whether that menu is open.
    touch: boolean,
    narrow: boolean,
    menuopen: boolean,
    rtl: boolean,
    actions: RowActions,
};

/** A fact of the line under the name. */
export type Fact = {key: 'place' | 'competencies' | 'active' | 'date', text: string, late?: boolean};

/**
 * Whether a template's date has passed with plans still active.
 *
 * @param {object} row The template.
 * @returns {boolean} Whether it has.
 */
const isLate = ({past, activeplans}: DrawnRow): boolean => past && activeplans > 0;

/**
 * The facts of a template, in the order they are read.
 *
 * @param {object} labels The labels.
 * @param {object} row The template.
 * @param {string} place What it lives in, empty where that is said elsewhere.
 * @returns {Array} The facts.
 */
export const factsOf = (labels: Labels, row: DrawnRow, place: string): Fact[] => {
    const facts: Fact[] = [
        {key: 'place', text: place},
        {key: 'competencies', text: fillCount(labels, 'hubv2_competencies', row.competencycount)},
        {key: 'active', text: row.activeplans > 0 ? fillCount(labels, 'hubplans_active', row.activeplans) : ''},
        {key: 'date', text: rowDate(labels, row), late: isLate(row)},
    ];
    return facts.filter(({text}) => text !== '');
};

/**
 * The colour somebody chose, or its room alone: one that nobody chose would pass for a choice.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The band.
 */
export const Band = ({colour}: {colour: string}): ReactNode => (isHexColour(colour)
    ? <span className="local-dimensions-plans-band local-dimensions-hubv2-band" style={{backgroundColor: colour}}
        aria-hidden="true" />
    : <span className="local-dimensions-plans-band" aria-hidden="true" />);

/**
 * The row.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const Row = (props: RowProps): ReactNode => {
    const {labels, row, place, open, canread, active, at, of, touch, narrow, menuopen, rtl, actions} = props;
    const {id, shortname, visible, canmanage, busy, bgcolor} = row;
    const [hovered, setHovered] = useState(false);
    const named = useId();
    const slow = useSlowly(busy ? shortname : '') !== '';
    const item: PlanItem = {kind: 'template', visible, canmanage, canread};
    const shown = (touch || hovered || open || menuopen) && menuItems(labels, item).length > 0;
    const tools = rowTools(item);
    const facts = factsOf(labels, row, place);
    const said = [...(visible ? [] : [labels.hubv2_fw_hidden]), ...facts.map(({text}) => text)].join(', ');
    const classes = ['local-dimensions-hubv2-orow local-dimensions-plans-row', ...(open ? ['local-dimensions-plans-row-open'] : []),
        ...(shown ? ['local-dimensions-hubv2-orow-tooled'] : [])];
    return (
        <div
            role="treeitem"
            data-key={id}
            className={classes.join(' ')}
            tabIndex={active ? 0 : -1}
            aria-level={1}
            aria-posinset={at}
            aria-setsize={of}
            aria-selected={open}
            aria-busy={busy ? true : undefined}
            aria-labelledby={`${named}-name`}
            aria-describedby={`${named}-facts`}
            onClick={() => actions.select(id)}
            onDoubleClick={() => actions.doubleClick(id)}
            onContextMenu={(event) => actions.rightClick(id, event)}
            onKeyDown={(event) => actions.keyDown(id, event)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <Band colour={bgcolor} />
            <span className="local-dimensions-plans-text">
                <span id={`${named}-name`} className="local-dimensions-plans-name" title={shortname}>{shortname}</span>
                <span className="local-dimensions-plans-line" title={said} aria-hidden="true">
                    {visible ? null : (
                        <span className="local-dimensions-hubv2-status">
                            <i className="fa fa-eye-slash" />{labels.hubv2_fw_hidden}
                        </span>
                    )}
                    {/* Before the facts and not in them: beside a toolbar the words may find no room, and the sign stays. */}
                    {isLate(row) ? <i className="fa fa-clock local-dimensions-plans-late" /> : null}
                    {slow ? <span className="spinner-border spinner-border-sm" /> : null}
                    {/* The last one first: it is the last to go (styles.css). */}
                    <span className="local-dimensions-plans-facts">
                        {[...facts].reverse().map(({key, text, late}) => (
                            <span key={key} className={late ? 'local-dimensions-plans-fact local-dimensions-plans-fact-late'
                                : 'local-dimensions-plans-fact'}>
                                <bdi>{text}</bdi>
                            </span>
                        ))}
                    </span>
                </span>
            </span>
            {shown ? (
                <Toolbar<PlanAction> labels={labels} name={shortname} tools={touch || narrow ? {...tools, actions: []} : tools} row
                    tipbelow={at === 1} menuopen={menuopen} rtl={rtl}
                    onPress={(action, event) => actions.press(id, action, event)} />
            ) : null}
            <span id={`${named}-facts`} className="visually-hidden">{said}</span>
        </div>
    );
};

export default memo(Row);
