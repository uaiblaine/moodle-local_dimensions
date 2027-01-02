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
 * A competency of the open template: its place, its colour, its name, its ID number and, when it is of another structure than most
 * of the others, that structure's name.
 *
 * It is named by the competency alone and described by the line under its name; its place is told by the tree. Its toolbar is
 * the pointer's (Toolbar.tsx): it comes as the row is pointed at, stays on the one the panel describes, and never takes the
 * focus. For a finger every row has its menu's button, and nothing else.
 *
 * @module     local_dimensions/plans/CompetencyRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useState} from 'react';
import type {CSSProperties, MouseEvent, ReactNode} from 'react';
import {isHexColour} from '../hubv2/html';
import type {Labels} from '../hubv2/strings';
import {Toolbar} from '../hubv2/Toolbar';
import type {ToolPress} from '../hubv2/Toolbar';
import {rowTools} from './commands';
import type {PlanAction, PlanItem} from './commands';
import type {TemplateCompetency} from './types';

/** What the ids of a row's parts begin with. */
const ID = 'local-dimensions-plans-competency';

/** The row's props. */
export type CompetencyRowProps = {
    labels: Labels,
    competency: TemplateCompetency,
    item: PlanItem & {kind: 'competency'},
    // Whether it is of another structure than most, whose name is drawn then.
    foreign: boolean,
    selected: boolean,
    // Whether it is the list's Tab stop.
    active: boolean,
    // Whether the template it is of is the one that is open: nothing is done to it while another is on its way.
    usable: boolean,
    menuopen: boolean,
    // Whether a finger presses, which points at nothing before it does.
    coarse: boolean,
    rtl: boolean,
    onPress: (id: number) => void,
    onDouble: (id: number) => void,
    // The menu, at the pointer.
    onContext: (id: number, event: MouseEvent<HTMLElement>) => void,
    onTool: (id: number, ...press: Parameters<ToolPress<PlanAction>>) => void,
};

/**
 * The structure most of the competencies are of, the first one's where several have as many.
 *
 * @param {Array} competencies The competencies.
 * @returns {number} Its id, 0 for none.
 */
export const mainStructure = (competencies: TemplateCompetency[]): number => {
    const counts = new Map<number, number>();
    competencies.forEach(({frameworkid}) => counts.set(frameworkid, (counts.get(frameworkid) ?? 0) + 1));
    return [...counts].reduce((most, one) => (one[1] > most[1] ? one : most), [0, 0])[0];
};

/**
 * A colour somebody chose, as the band at the start of a name: a colour nobody chose would pass for one.
 *
 * @param {string} colour The colour.
 * @returns {object} The band's class and style.
 */
export const bandOf = (colour: string): {className: string, style: CSSProperties | undefined} => (isHexColour(colour)
    ? {className: 'local-dimensions-hubv2-mark local-dimensions-hubv2-band', style: {backgroundColor: colour}}
    : {className: 'local-dimensions-hubv2-mark', style: undefined});

/**
 * The row.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const CompetencyRow = (props: CompetencyRowProps): ReactNode => {
    const {labels, competency, item, foreign, selected, active, usable, menuopen, coarse, rtl, onPress, onDouble, onContext,
        onTool} = props;
    const {id, shortname, idnumber} = competency;
    const [hovered, setHovered] = useState(false);
    const structure = foreign ? competency.frameworkname : '';
    const described = idnumber !== '' || structure !== '';
    const band = bandOf(competency.bgcolor);
    const tools = rowTools(item);
    const tooled = usable && (coarse || hovered || selected || menuopen);
    return (
        <div role="treeitem" data-key={id} tabIndex={active ? 0 : -1} aria-level={1} aria-setsize={item.count}
            aria-posinset={item.at + 1} aria-selected={selected} aria-labelledby={`${ID}-${id}-name`}
            aria-describedby={described ? `${ID}-${id}-facts` : undefined}
            className={`local-dimensions-plans-crow${selected ? ' local-dimensions-plans-crow--selected' : ''}`}
            onClick={(event) => {
                event.currentTarget.focus({preventScroll: true});
                onPress(id);
            }}
            onDoubleClick={() => onDouble(id)}
            onContextMenu={(event) => onContext(id, event)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}>
            <span className="local-dimensions-plans-cplace" aria-hidden="true">{item.at + 1}</span>
            <span className={`${band.className} local-dimensions-plans-cband`} style={band.style} aria-hidden="true" />
            <span className="local-dimensions-plans-cwords">
                <span id={`${ID}-${id}-name`} className="local-dimensions-plans-cname" title={shortname}>{shortname}</span>
                {described ? (
                    <span id={`${ID}-${id}-facts`} className="local-dimensions-plans-cfacts"
                        title={[idnumber, structure].filter((part) => part !== '').join(' · ')}>
                        {idnumber === '' ? null : (
                            <><span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{idnumber}</bdi></>
                        )}
                        {idnumber !== '' && structure !== '' ? ' · ' : null}
                        {structure === '' ? null : <bdi>{structure}</bdi>}
                    </span>
                ) : null}
            </span>
            {tooled ? (
                <Toolbar<PlanAction> labels={labels} name={shortname} tools={coarse ? {...tools, actions: []} : tools} row
                    tipbelow={item.at === 0} menuopen={menuopen} rtl={rtl} onPress={(...press) => onTool(id, ...press)} />
            ) : null}
        </div>
    );
};

export default CompetencyRow;
