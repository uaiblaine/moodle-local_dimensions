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
 * A workspace of the Learning plans tab for the tests of its hooks: two lists with no looks, wired as the real one is, over the
 * server of server.ts.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import type {RenderResult} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import type {HubContext} from '../../src/hubv2/types';
import {PLANS_CHANGED, useChanges} from '../../src/plans/usechanges';
import {useNotice} from '../../src/plans/usenotice';
import type {Notices} from '../../src/plans/usenotice';
import {usePlans} from '../../src/plans/useplans';
import type {Plans} from '../../src/plans/useplans';
import {drawnDetail, rowsOf} from '../../src/plans/store';
import type {Asked, PlansChange, Scope, Start, State} from '../../src/plans/types';
import {useStop} from '../../src/plans/usestop';
import type {Stop} from '../../src/plans/usestop';
import {useVisibility} from '../../src/plans/usevisibility';
import type {Named} from '../../src/plans/usevisibility';
import {useWrites} from '../../src/plans/usewrites';
import type {Writes} from '../../src/plans/usewrites';
import {site} from './server';

/** Every string that what is not drawn asks for. */
export const KEYS = [
    'central_plans_showdisabled', 'hubplans_addcompetencies', 'hubplans_cohortsget', 'hubplans_courses', 'hubplans_created',
    'hubplans_delete', 'hubplans_due_none', 'hubplans_due_on', 'hubplans_due_on_none', 'hubplans_due_on_one', 'hubplans_due_past',
    'hubplans_due_soon', 'hubplans_due_soon_one', 'hubplans_duplicate', 'hubplans_duplicated', 'hubplans_duplicated_nodate',
    'hubplans_edit', 'hubplans_editcompetency', 'hubplans_ended', 'hubplans_exportlist', 'hubplans_exportone', 'hubplans_gone',
    'hubplans_hide', 'hubplans_import', 'hubplans_late', 'hubplans_linkgone', 'hubplans_movetoposition', 'hubplans_notundone',
    'hubplans_nowhidden', 'hubplans_nowvisible', 'hubplans_people', 'hubplans_position', 'hubplans_refused', 'hubplans_remove',
    'hubplans_show', 'hubplans_showit', 'hubplans_sort_due', 'hubplans_sort_name', 'hubplans_until', 'hubplans_using',
    'hubplans_visibility_unknown', 'hubplans_wholesite', 'hubv2_movedown', 'hubv2_moveup', 'hubv2_undo_key',
];

/** The labels: a string is its key without its prefix, with what it is given after it; one that is no string of these throws. */
export const LABELS = new Proxy({} as Record<string, string>, {
    get: (target, key) => {
        if (!KEYS.includes(String(key))) {
            throw new Error(`No string ${String(key)}`);
        }
        return key === 'hubplans_position' ? 'position {$a->at} of {$a->of}'
            : `${String(key).replace(/^(hubplans|hubv2)_/, '')} {$a}`;
    },
});

/** What the tests reach. */
export type Tab = {
    plans: Plans, notice: Notices, list: Stop, competencies: Stop, writes: Writes,
    setVisible: (one: Named, visible: boolean) => void,
};

/** The workspace drawn last. */
export const tab = {} as Tab;

/** What was said to a screen reader, and the states the page was told to keep. */
export const said: string[] = [];
export const kept: State[] = [];

/** Another place, as the bar has it. */
export const contextOf = (contextid: number): HubContext => {
    const place = site.places.find(({id}) => id === contextid);
    return {type: place?.kind ?? 'coursecat', id: place?.categoryid ?? 99, name: place?.name ?? 'Gone', path: place?.name ?? 'Gone',
        hidden: false, locked: false, needscategory: false, cansystem: true, offershidden: false};
};

/** A place as a scope. */
export const placed = (contextid: number): Scope => ({kind: 'context', contextid, context: contextOf(contextid)});

/** The whole site, with no filter, in the order of the names. */
export const WHOLE: Asked = {scope: {kind: 'whole'}, has: [], withhidden: false, sort: 'name'};

const say = (message: string): void => {
    said.push(message);
};

/** The rows of both lists, with a search field and a button before them. */
const Workspace = ({start, linkgone}: {start: Start, linkgone: boolean}): ReactNode => {
    const listpane = useRef<HTMLDivElement>(null);
    const workpane = useRef<HTMLDivElement>(null);
    const notice = useNotice(say);
    const plans = usePlans({labels: LABELS, start, linkgone, notice, onKept: (state) => kept.push(state)});
    const rows = rowsOf(plans.state);
    const detail = drawnDetail(plans.state)?.detail ?? null;
    const competencies = detail?.competencies ?? [];
    const list = useStop({ids: rows.map(({id}) => id), selected: plans.state.detail.id, pane: listpane,
        nameOf: (id) => rows.find((row) => row.id === id)?.shortname ?? ''});
    const work = useStop({ids: competencies.map(({id}) => id), selected: plans.state.competency, pane: workpane,
        nameOf: (id) => competencies.find((row) => row.id === id)?.shortname ?? ''});
    const setVisible = useVisibility({labels: LABELS, plans, notice, back: list.focus});
    const writes = useWrites({labels: LABELS, plans, notice, list, say});
    useChanges({labels: LABELS, plans, notice, list, competencies: work});
    Object.assign(tab, {plans, notice, list, competencies: work, writes, setVisible});
    return (
        <>
            <input aria-label="search" />
            <button type="button">New</button>
            <div ref={listpane} role="tree" aria-label="templates" onFocus={list.onFocus} onBlur={list.onBlur}
                onKeyDown={list.walk}>
                {rows.map(({id, shortname, visible, busy}) => (
                    <div key={id} role="treeitem" data-key={id} tabIndex={list.active === id ? 0 : -1} aria-busy={busy}
                        aria-selected={plans.state.detail.id === id} onClick={() => plans.select(id)}>
                        {shortname}{visible ? '' : ' (hidden)'}
                    </div>
                ))}
            </div>
            <div ref={workpane} role="tree" aria-label="competencies" onFocus={work.onFocus} onBlur={work.onBlur}
                onKeyDown={work.walk}>
                {competencies.map(({id, shortname}) => (
                    <div key={id} role="treeitem" data-key={id} tabIndex={work.active === id ? 0 : -1}
                        aria-selected={plans.state.competency === id} onClick={() => plans.describe(id)}>
                        {shortname}
                    </div>
                ))}
            </div>
        </>
    );
};

/** Let what is on its way come: the answers that are not kept back, and what they ask for. */
export const settle = (): Promise<void> => act(async() => {
    for (let turn = 0; turn < 40; turn++) {
        await Promise.resolve();
    }
});

/** Do something, and let what it asks for come. */
export const does = async(task: () => unknown): Promise<void> => {
    await act(async() => {
        task();
        await Promise.resolve();
    });
    await settle();
};

/** Draw the workspace. What a test does not say is read by it at once, as a page whose server gave nothing. */
export const open = async(start: Partial<Start> = {}, linkgone: boolean = false): Promise<RenderResult> => {
    said.length = 0;
    kept.length = 0;
    // Jsdom has no layout, and so no such function.
    Element.prototype.scrollIntoView = jest.fn();
    const drawn = render(<Workspace start={{asked: WHOLE, page: null, detail: null, ...start}} linkgone={linkgone} />);
    await settle();
    return drawn;
};

/** The names of the rows of a list, as they are drawn. */
export const names = (pane: 'templates' | 'competencies' = 'templates'): string[] =>
    [...document.querySelectorAll(`[aria-label="${pane}"] [role="treeitem"]`)].map((row) => row.textContent ?? '');

/** A row's element. */
export const row = (id: number): HTMLElement => document.querySelector(`[role="treeitem"][data-key="${id}"]`) as HTMLElement;

/** The search field, and the button that makes a template. */
export const field = (): HTMLElement => document.querySelector('input') as HTMLElement;
export const button = (): HTMLElement => document.querySelector('button') as HTMLElement;

/** Give something the focus, and let go of it. */
export const focusOn = (element: HTMLElement): void => act(() => element.focus());
export const blur = (): void => act(() => (document.activeElement as HTMLElement).blur());

/** What a window of the page's script says that it changed. */
export const change = (what: PlansChange['what'], templateid: number, more: Partial<PlansChange> = {}): void => {
    document.dispatchEvent(new CustomEvent(PLANS_CHANGED, {detail: {what, templateid, created: false, token: null, ...more}}));
};
