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
 * of the others, that structure's name; and at its end its courses (courses.ts).
 *
 * It is named by the competency alone and described by the line under its name and by what its end says; its place is told by the
 * tree. Its toolbar is
 * the pointer's (Toolbar.tsx): it comes as the row is pointed at, stays on the one the panel describes, and never takes the
 * focus. For a finger every row has its menu's button, and nothing else, but on a narrow page, whose foot has it.
 *
 * The end is a button of the same kind and always there, so nothing of it moves as the toolbar comes: a number opens the courses
 * under the row, and where there is none it opens the window that links some.
 *
 * Whoever orders the competencies takes the row by any part of it that is no control (RowDrag.tsx). The grip that stands for its
 * number under the pointer is the sign of it, and no handle.
 *
 * @module     local_dimensions/plans/CompetencyRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {CSSProperties, MouseEvent, PointerEvent, ReactNode} from 'react';
import {isHexColour} from '../hubv2/html';
import {fill, fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {Toolbar} from '../hubv2/Toolbar';
import type {ToolPress} from '../hubv2/Toolbar';
import {rowTools} from './commands';
import type {PlanAction, PlanItem} from './commands';
import type {CourseEnd, TemplateCompetency} from './types';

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
    // Whether a finger presses, which points at nothing before it does, and whether the page is narrow: its foot has the menu of
    // the one that was pressed, and the names need the room.
    coarse: boolean,
    stacked: boolean,
    rtl: boolean,
    // Whether it can be dragged, whether any row is in hand, and whether this one is.
    grips: boolean,
    dragging: boolean,
    inhand: boolean,
    // What its end says of its courses, and whether they are open under it.
    end: CourseEnd,
    open: boolean,
    onGrab: (id: number, event: PointerEvent<HTMLElement>) => void,
    onPress: (id: number) => void,
    onDouble: (id: number) => void,
    // The menu, at the pointer.
    onContext: (id: number, event: MouseEvent<HTMLElement>) => void,
    onTool: (id: number, ...press: Parameters<ToolPress<PlanAction>>) => void,
    // Its end was pressed.
    onEnd: (id: number, event: MouseEvent<HTMLElement>) => void,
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
 * Its place, with the grip that takes the number's under the pointer where the row can be dragged.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The number.
 */
const Numbered = ({place, grips}: {place: number, grips: boolean}): ReactNode => (
    <span className="local-dimensions-plans-cplace" aria-hidden="true">
        <span className="local-dimensions-plans-cnumber">{place}</span>
        {grips ? <i className="fa fa-grip-vertical local-dimensions-plans-cgrip" /> : null}
    </span>
);

/**
 * What stands at the row's end of its courses.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button, nothing for who is told of none.
 */
const End = ({labels, competency: {id, shortname}, end, open, onEnd}: CompetencyRowProps): ReactNode => {
    if (end === null) {
        return null;
    }
    const some = end.kind === 'some';
    const alert = !some && end.alert;
    return (
        <button type="button" tabIndex={-1} data-action={some ? 'courses' : 'link-courses'} aria-expanded={some ? open : undefined}
            aria-haspopup={some ? undefined : 'dialog'}
            className={`local-dimensions-plans-cend${alert ? ' local-dimensions-plans-cend--alert' : ''}`}
            onClick={(event) => {
                event.stopPropagation();
                onEnd(id, event);
            }}
            onDoubleClick={(event) => event.stopPropagation()}>
            {alert ? <i className="fa fa-triangle-exclamation" aria-hidden="true" /> : null}
            <span id={`${ID}-${id}-courses`}>
                {some ? fillCount(labels, 'hubplans_coursecount', end.count) : labels[end.words]}
            </span>
            {some ? <i className={`fa fa-chevron-${open ? 'up' : 'down'}`} aria-hidden="true" /> : (
                <>
                    <span className="visually-hidden">. {fill(labels.hubplans_nocourse_of, shortname)}</span>
                    <i className="fa-regular fa-window-maximize" aria-hidden="true" />
                </>
            )}
        </button>
    );
};

/**
 * What a row is described by: the line under its name, and what its end says.
 *
 * @param {number} id The competency.
 * @param {boolean} facts Whether there is such a line.
 * @param {object|null} end What its end says.
 * @returns {string|undefined} The ids of these, undefined for nothing.
 */
const describedBy = (id: number, facts: boolean, end: CourseEnd): string | undefined =>
    [...(facts ? [`${ID}-${id}-facts`] : []), ...(end ? [`${ID}-${id}-courses`] : [])].join(' ') || undefined;

/**
 * The row's classes.
 *
 * @param {object} props The row's props.
 * @returns {string} They.
 */
const looksOf = ({selected, open, grips, dragging, inhand}: CompetencyRowProps): string => ['local-dimensions-plans-crow',
    ...(selected ? ['local-dimensions-plans-crow--selected'] : []),
    ...(open ? ['local-dimensions-plans-crow--open'] : []),
    ...(grips && !dragging ? ['local-dimensions-plans-crow--grips'] : []),
    ...(inhand ? ['local-dimensions-plans-crow--inhand'] : [])].join(' ');

/**
 * The row.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const CompetencyRow = (props: CompetencyRowProps): ReactNode => {
    const {labels, competency, item, foreign, selected, active, usable, menuopen, coarse, stacked, rtl, grips, dragging, end, open,
        onGrab, onPress, onDouble, onContext, onTool} = props;
    const {id, shortname, idnumber} = competency;
    const [hovered, setHovered] = useState(false);
    // The list holds the pointer during a drag, and the row it began on may not hear that it left.
    useEffect(() => {
        if (dragging) {
            setHovered(false);
        }
    }, [dragging]);
    const structure = foreign ? competency.frameworkname : '';
    const facts = idnumber !== '' || structure !== '';
    const band = bandOf(competency.bgcolor);
    const tools = rowTools(item);
    const tooled = usable && !dragging && (coarse ? !stacked : hovered || selected || menuopen);
    return (
        <div role="treeitem" data-key={id} tabIndex={active ? 0 : -1} aria-level={1} aria-setsize={item.count}
            aria-posinset={item.at + 1} aria-selected={selected} aria-labelledby={`${ID}-${id}-name`}
            aria-describedby={describedBy(id, facts, end)}
            aria-expanded={end?.kind === 'some' ? open : undefined}
            className={looksOf(props)}
            onPointerDown={grips ? (event) => onGrab(id, event) : undefined}
            onClick={(event) => {
                event.currentTarget.focus({preventScroll: true});
                onPress(id);
            }}
            onDoubleClick={() => onDouble(id)}
            onContextMenu={(event) => onContext(id, event)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}>
            <Numbered place={item.at + 1} grips={grips} />
            <span className={`${band.className} local-dimensions-plans-cband`} style={band.style} aria-hidden="true" />
            <span className="local-dimensions-plans-cwords">
                <span id={`${ID}-${id}-name`} className="local-dimensions-plans-cname" title={shortname}>{shortname}</span>
                {facts ? (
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
            <End {...props} />
        </div>
    );
};

export default CompetencyRow;
