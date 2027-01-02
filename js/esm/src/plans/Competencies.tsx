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
 * The competencies of the open template, in the middle of the Learning plans tab: in the plan's order, where they are dragged and
 * moved by key, or under their structures, where they are only looked at; and under each that is open its courses.
 *
 * What a row does, by a press or by a key, is asked of commands.ts first, so that no key does what the menu refuses.
 *
 * @module     local_dimensions/plans/Competencies
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useId, useLayoutEffect, useRef} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode} from 'react';
import {DropLine} from '../hubv2/DragLayer';
import {fill} from '../hubv2/strings';
import {EDITS, STEPS, actionState, competencyItem, keyCommand} from './commands';
import type {CompetencyAction, PlanAction, PlanItem} from './commands';
import CompetencyRow, {mainStructure} from './CompetencyRow';
import CourseRows from './CourseRows';
import {competencyOf, endOf, isUnder, keysUnder} from './courses';
import {useRowDrag} from './RowDrag';
import {byStructure} from './structures';
import type {Structure} from './structures';
import type {TemplateCompetency} from './types';
import type {MenuAsk, PartProps} from './Work';

/** How far the row that is brought into sight stays from the pane's edge, in pixels. */
const CLEAR = 8;

/** Where the line of a drop begins: with the number's column. */
const LINE_FROM = '0.5rem';

/** The list's classes, while a row is dragged and else. */
const ROWS = {
    still: 'local-dimensions-plans-rows',
    dragging: 'local-dimensions-plans-rows local-dimensions-plans-rows--dragging',
};

/**
 * The competencies of one structure, under its name and the names they stand under in it. The headings are no stops.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The group.
 */
const Under = ({structure: {name, count, parts}, row}: {structure: Structure, row: (competency: TemplateCompetency) => ReactNode}):
ReactNode => {
    const named = useId();
    /**
     * The rows of a part.
     *
     * @param {Array} rows The competencies.
     * @returns {Array} The rows.
     */
    const all = (rows: TemplateCompetency[]): ReactNode[] =>
        rows.map((competency) => <Fragment key={competency.id}>{row(competency)}</Fragment>);
    return (
        <div role="group" aria-labelledby={named} className="local-dimensions-plans-structure">
            <div id={named} className="local-dimensions-plans-structurename">
                <bdi>{name}</bdi> <span className="local-dimensions-hubv2-count">{count}</span>
            </div>
            {parts.map(({parentid, path, rows}) => (path === '' ? <Fragment key={parentid}>{all(rows)}</Fragment> : (
                <div key={parentid} role="group" aria-labelledby={`${named}-${parentid}`}>
                    <div id={`${named}-${parentid}`} className="local-dimensions-plans-structurepath" title={path}>{path}</div>
                    {all(rows)}
                </div>
            )))}
        </div>
    );
};

/**
 * The competencies, as a tree: of one level, and of two where the courses of one are open. A listbox's option may hold no button.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The rows.
 */
const Competencies = (props: PartProps): ReactNode => {
    const {labels, state, plans, stop, pane, menu, coarse, stacked, rtl, actions, order, by, courses, onGoing, drawn} = props;
    const {detail, waiting} = drawn;
    const main = mainStructure(detail.competencies);
    /**
     * Do something to a competency, if its menu would.
     *
     * @param {string} action The action.
     * @param {number} id The competency.
     * @returns {void}
     */
    const act = (action: PlanAction, id: number): void => {
        if (!waiting && actionState(action, competencyItem(detail, id, by)) === 'enabled') {
            actions.competency(action as CompetencyAction, id);
        }
    };
    /**
     * Have the panel describe a competency. By the time another template comes this one is none of its own.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const describe = (id: number): void => {
        if (!waiting) {
            plans.describe(id);
        }
    };
    const drag = useRowDrag({labels, drawn, pane, rtl, order, by, describe});
    const dragging = drag.dragged !== null;
    const line = <DropLine indent={LINE_FROM} boxed={false} />;
    /**
     * Ask for a competency's menu.
     *
     * @param {number} id The competency.
     * @param {HTMLElement} anchor What it hangs from.
     * @param {object} at Where a right click was on that.
     * @returns {void}
     */
    const ask = (id: number, anchor: HTMLElement, at?: MenuAsk['at']): void => {
        if (!waiting) {
            actions.menu({kind: 'competency', id, anchor, ...(at ? {at} : {})});
        }
    };
    /**
     * Whether a competency has courses, and they are shown.
     *
     * @param {object} competency The competency.
     * @returns {boolean} Whether they are.
     */
    const isOpen = (competency: TemplateCompetency): boolean =>
        courses.opened.includes(competency.id) && endOf(detail.courseaccess, competency)?.kind === 'some';
    /**
     * Go on from a competency to its courses, which are opened first; or back: from one of them to it, then out of it.
     *
     * @param {string} command Which.
     * @param {string} key The row the focus is on.
     * @returns {void}
     */
    const walkCourses = (command: 'courses' | 'back', key: string): void => {
        const id = competencyOf(key);
        const competency = detail.competencies.find((one) => one.id === id);
        const open = competency !== undefined && isOpen(competency);
        if (command === 'back') {
            if (isUnder(key)) {
                stop.focus(String(id));
            } else if (open) {
                courses.toggle(id, false);
            } else {
                actions.out();
            }
        } else if (open) {
            keysUnder(id, courses.lists[id]).slice(0, 1).forEach(stop.focus);
        } else if (competency && !waiting && endOf(detail.courseaccess, competency)?.kind === 'some') {
            courses.toggle(id, true);
        }
    };
    /**
     * Take a key on a row. What is the whole tab's, the undo and the list of the keys, goes on to it.
     *
     * @param {object} event The key.
     * @returns {void}
     */
    const onKey = (event: KeyboardEvent<HTMLElement>): void => {
        const row = (event.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]');
        const key = row?.dataset.key ?? '';
        const command = keyCommand(event, isUnder(key) ? 'courses' : 'competencies', rtl);
        if (!row || command === 'undo' || command === 'keys') {
            return;
        }
        if (command === null) {
            stop.walk(event);
            return;
        }
        event.preventDefault();
        const id = Number(key);
        if (command === 'courses' || command === 'back') {
            walkCourses(command, key);
        } else if (command === 'follow') {
            // By its own click, which the browser takes for the person's.
            row.querySelector<HTMLElement>('a[href], button')?.click();
        } else if (command === 'select') {
            describe(id);
        } else if (command === 'menu') {
            ask(id, row);
        } else if (command === 'out') {
            if (event.key === 'Escape') {
                // Nobody else gives something back by the same key.
                event.stopPropagation();
                plans.describe(null);
            }
            actions.out();
        } else if (command !== 'held' && command !== 'into') {
            if (by === 'structure' && STEPS.includes(command) && !event.repeat
                && actionState(command, competencyItem(detail, id, by)) === 'disabled') {
                actions.notinplan();
            }
            act(command, id);
        }
    };
    // In another order the row one goes on from is elsewhere: the pane is scrolled to it, and never the page.
    const drawnby = useRef(by);
    useLayoutEffect(() => {
        const box = pane.current;
        if (drawnby.current === by || !box) {
            return;
        }
        drawnby.current = by;
        const row = [...box.querySelectorAll<HTMLElement>('[role="treeitem"]')].find(({dataset}) => dataset.key === stop.active);
        if (row) {
            const [inside, own] = [box.getBoundingClientRect(), row.getBoundingClientRect()];
            box.scrollTop += Math.min(0, own.top - inside.top - CLEAR) || Math.max(0, own.bottom - inside.bottom + CLEAR);
        }
    }, [by, pane, stop.active]);
    /**
     * A competency's row, with its courses under it while it is open.
     *
     * @param {object} competency The competency.
     * @param {boolean} foreign Whether its structure's name is to be said in it.
     * @returns {ReactNode} They.
     */
    const rowOf = (competency: TemplateCompetency, foreign: boolean): ReactNode => {
        const {id} = competency;
        const end = endOf(detail.courseaccess, competency);
        const open = isOpen(competency);
        return (
            <>
                <CompetencyRow labels={labels} competency={competency} foreign={foreign}
                    item={competencyItem(detail, id, by) as PlanItem & {kind: 'competency'}}
                    selected={state.competency === id} active={stop.active === String(id)} usable={!waiting}
                    menuopen={menu?.kind === 'competency' && menu.id === id} coarse={coarse} stacked={stacked} rtl={rtl}
                    grips={drag.offered} dragging={dragging} inhand={drag.dragged === id} onGrab={drag.press}
                    end={end} open={open} onPress={describe} onDouble={() => act(EDITS.competencies, id)}
                    onContext={(key, event: MouseEvent<HTMLElement>) => {
                        event.preventDefault();
                        const {left, top} = event.currentTarget.getBoundingClientRect();
                        event.currentTarget.focus({preventScroll: true});
                        ask(key, event.currentTarget, {x: event.clientX - left, y: event.clientY - top});
                    }}
                    onTool={(key, action, event) => {
                        // The row has the focus before anything opens: the button may be gone as that closes.
                        event.currentTarget.closest<HTMLElement>('[role="treeitem"]')?.focus({preventScroll: true});
                        if (action === 'menu') {
                            ask(key, event.currentTarget);
                        } else {
                            if (action === 'remove') {
                                onGoing(event);
                            }
                            act(action, key);
                        }
                    }}
                    onEnd={(key, event) => {
                        // The same: what it opens may leave another button in its place.
                        event.currentTarget.parentElement?.focus({preventScroll: true});
                        if (end?.kind === 'none') {
                            act('links', key);
                        } else if (!waiting) {
                            courses.toggle(key);
                        }
                    }} />
                {open ? (
                    <CourseRows labels={labels} competency={competency} list={courses.lists[id]} active={stop.active}
                        onRetry={() => courses.retry(id)} onAll={() => {
                            if (!waiting) {
                                actions.uses(id);
                            }
                        }} />
                ) : null}
            </>
        );
    };
    const rows = (
        <div ref={pane} role="tree" aria-label={fill(labels.hubplans_competencies, detail.template.shortname)}
            className={ROWS[dragging ? 'dragging' : 'still']}
            onFocus={stop.onFocus} onBlur={stop.onBlur} onKeyDown={onKey}>
            {drag.line === -1 ? line : null}
            {by === 'plan' ? detail.competencies.map((competency, index) => (
                <Fragment key={competency.id}>
                    {rowOf(competency, competency.frameworkid !== main)}
                    {drag.line === index ? line : null}
                </Fragment>
            )) : byStructure(detail.competencies).map((structure) => (
                <Under key={structure.frameworkid} structure={structure} row={(competency) => rowOf(competency, false)} />
            ))}
        </div>
    );
    return <>{rows}{drag.layer}</>;
};

export default Competencies;
