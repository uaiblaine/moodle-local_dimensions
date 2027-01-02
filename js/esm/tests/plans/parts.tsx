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
 * The middle, the panel and the foot of the Learning plans tab for their tests: drawn over the store, with the menu of whatever is
 * asked for, as the workspace has them. What they ask for is noted.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import type {RenderResult} from '@testing-library/react';
import {useReducer, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import Menu from '../../src/hubv2/Menu';
import {toggleFold} from '../../src/hubv2/panelstate';
import type {UsageKind} from '../../src/hubv2/types';
import {startUsage} from '../../src/hubv2/usage';
import type {UsageState} from '../../src/hubv2/usage';
import {competencyItem, menuItems, templateItem} from '../../src/plans/commands';
import Foot, {PlanSheet} from '../../src/plans/Foot';
import Panel from '../../src/plans/Panel';
import {begun, drawnDetail, reduce} from '../../src/plans/store';
import type {Action} from '../../src/plans/store';
import type {State, TemplateDetail} from '../../src/plans/types';
import type {CourseList, RowsBy} from '../../src/plans/types';
import {useWorkStop} from '../../src/plans/useworkstop';
import Work from '../../src/plans/Work';
import type {MenuAsk} from '../../src/plans/Work';
import {strictLabels} from './labels';
import {detailOf, resetServer, site, template} from './server';
import {WHOLE, WHOLE_WORDS} from './workspace';

/** The labels: a string is its key without its prefix, with what it is given after it; one that is no string of these throws. */
export const LABELS = strictLabels((key) => {
    if (key in WHOLE_WORDS) {
        return WHOLE_WORDS[key];
    }
    return key === 'hubv2_appearance_contrast' ? '{$a->verdict} {$a->ratio}' : `${key.replace(/^(hubplans|hubv2)_/, '')} {$a}`;
});

/** What is asked of the workspace, in its order. */
export const asked: string[] = [];

/** What a test says of the template: of itself, of its numbers, and which competencies it has. */
export type Facts = {
    courseaccess?: TemplateDetail['courseaccess'], template?: Partial<TemplateDetail['template']>,
    counts?: Partial<TemplateDetail['counts']>,
    competencies?: Partial<TemplateDetail['competencies'][number]>[],
};

/**
 * A template as the service answers it: a category's, managed, with two active plans and three competencies.
 *
 * @param {object} facts What is its own.
 * @returns {object} It.
 */
export const detailWith = (facts: Facts = {}): TemplateDetail => {
    resetServer();
    site.templates = [template(7, {contextid: 20, shortname: 'Nursing', competencies: [501, 502, 503],
        plans: {active: 2, complete: 1, other: 0}, cohorts: 3})];
    const answer = detailOf(7);
    if (!answer.found) {
        throw new Error('The template is not there');
    }
    const [one] = answer.competencies;
    return {...answer, courseaccess: facts.courseaccess ?? answer.courseaccess,
        template: {...answer.template, ...facts.template}, counts: {...answer.counts, ...facts.counts},
        competencies: facts.competencies?.map((own, index) => ({...one, id: 501 + index, shortname: `C${501 + index}`, ...own}))
            ?? answer.competencies};
};

/** How the parts are drawn. */
export type Drawing = {
    detail?: TemplateDetail | null, before?: Action[], stacked?: boolean, coarse?: boolean, rtl?: boolean, usage?: UsageState,
    narrowpanel?: boolean,
    // How the competencies are drawn, which of them are open, and the courses that were read.
    by?: RowsBy, opened?: number[], lists?: Record<number, CourseList>,
};

/** What changes the store that is drawn. */
export const change = {} as {store: (...actions: Action[]) => void};

/** The competency's uses before anything of them was read. */
export const UNREAD = startUsage({courses: 'all', activities: 'all', templates: 'all'});

const note = (...words: (string | number | null)[]): void => {
    asked.push(words.join(' '));
};

/**
 * The parts.
 *
 * @param {object} props How they are drawn.
 * @returns {ReactNode} Them.
 */
const Parts = (props: Drawing): ReactNode => {
    const {detail = detailWith(), before = [], stacked = false, coarse = false, rtl = false, usage = UNREAD,
        narrowpanel = false, lists = {}} = props;
    const [by, setBy] = useState<RowsBy>(props.by ?? 'plan');
    const [opened, setOpened] = useState(props.opened ?? []);
    const [state, send] = useReducer(reduce, null, (): State => before.reduce(reduce, begun({asked: WHOLE, page: null, detail})));
    change.store = (...actions) => act(() => actions.forEach((action) => send(action)));
    const [menu, setMenu] = useState<MenuAsk | null>(null);
    const [folds, setFolds] = useState<string[]>([]);
    const [list, setList] = useState<UsageKind | null>(null);
    const [sheet, setSheet] = useState(false);
    const pane = useRef<HTMLDivElement>(null);
    const name = useRef<HTMLHeadingElement>(null);
    const open = useRef<HTMLButtonElement>(null);
    const [panelname, hide] = [useRef<HTMLHeadingElement>(null), useRef<HTMLButtonElement>(null)];
    const drawn = drawnDetail(state)?.detail ?? null;
    const {keys} = useWorkStop(state, pane, by, {opened, lists});
    /**
     * Describe something in the panel, and note that it was asked for.
     *
     * @param {number|null} competency The competency, null for the template.
     * @returns {void}
     */
    const describe = (competency: number | null): void => {
        note('describe', competency);
        send({type: 'described', competency});
    };
    const panel = (
        <Panel labels={LABELS} state={state} usage={usage} list={list} folds={folds} canhide={!stacked}
            onClose={stacked ? () => setSheet(false) : undefined} asrows={narrowpanel} astable={false} nameRef={panelname}
            hideRef={hide} actions={{hide: () => note('hide'), fold: (key) => setFolds(toggleFold(folds, key)), list: setList,
                window: (kind) => note('window', kind), retryUsage: () => note('retryusage'), template: note}} />
    );
    return (
        <div onKeyDown={(event) => note('page', event.key)}>
            <Work labels={LABELS} state={state} plans={{describe, retry: () => note('retry')}} stop={keys} pane={pane} name={name}
                menu={menu} stacked={stacked} coarse={coarse} rtl={rtl}
                actions={{template: note, competency: note, menu: setMenu, out: () => note('out'), uses: (id) => note('uses', id),
                    notinplan: () => note('notinplan')}}
                by={by} onBy={setBy} courses={{opened, lists, retry: (id) => note('retrycourses', id), forget: () => undefined,
                    take: () => undefined, toggle: (id, open = !opened.includes(id)) => {
                        note('courses', id, String(open));
                        setOpened(open ? [...opened, id] : opened.filter((one) => one !== id));
                    }}}
                order={{covered: () => false, working: false, held: () => false,
                    place: (id, {after, before}) => note('place', id, after, before), say: () => undefined}}
                onGoing={() => undefined} />
            {stacked ? (
                <Foot labels={LABELS} state={state} menuopen={menu !== null} openRef={open} onOpen={() => setSheet(true)}
                    onMenu={setMenu} onRemove={(id) => note('competency', 'remove', id)} onRoom={() => undefined} />
            ) : panel}
            {stacked && sheet ? (
                <PlanSheet labels={LABELS} state={state} nameRef={panelname} onClose={() => setSheet(false)}
                    onReturn={() => open.current?.focus()}>{panel}</PlanSheet>
            ) : null}
            {menu && drawn ? (
                <Menu label="menu" anchor={menu.anchor} at={menu.at} pane={null} rtl={rtl} mac={false}
                    items={menuItems(LABELS, menu.kind === 'template' ? templateItem(drawn.template, drawn)
                        : competencyItem(drawn, menu.id, by))}
                    onRun={(id) => {
                        note(menu.kind, id, menu.id);
                        setMenu(null);
                    }}
                    onClose={() => setMenu(null)} />
            ) : null}
        </div>
    );
};

/**
 * Draw them.
 *
 * @param {object} drawing How.
 * @returns {object} What was drawn.
 */
export const draw = (drawing: Drawing = {}): RenderResult => {
    asked.length = 0;
    return render(<Parts {...drawing} />);
};

/**
 * A competency's row.
 *
 * @param {number} id The competency.
 * @returns {HTMLElement} It.
 */
export const row = (id: number): HTMLElement => document.querySelector(`[role="treeitem"][data-key="${id}"]`) as HTMLElement;
