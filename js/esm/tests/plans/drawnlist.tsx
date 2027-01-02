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
 * The list of the plans tab, drawn by its own components over the store, the stop and the server of the tests, as the workspace
 * will wire it, for the tests of its parts.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {RenderResult} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import List, {rowIds} from '../../src/plans/List';
import type {ListMenu} from '../../src/plans/List';
import type {Asked, Start} from '../../src/plans/types';
import {useNotice} from '../../src/plans/usenotice';
import {usePlans} from '../../src/plans/useplans';
import type {Plans} from '../../src/plans/useplans';
import {useStop} from '../../src/plans/usestop';
import {useVisibility} from '../../src/plans/usevisibility';
import {KEYS as HOOKS, WHOLE, settle} from './workspace';

/** Every string the list, its head, its search and its empty state ask for, those of the shared parts they draw among them. */
export const KEYS = [
    ...HOOKS, 'central_plans_removefilter', 'core:loading', 'hubplans_active', 'hubplans_active_one', 'hubplans_allcontexts',
    'hubplans_allhidden', 'hubplans_corepage', 'hubplans_count', 'hubplans_count_one', 'hubplans_counthidden',
    'hubplans_counthidden_one', 'hubplans_empty_reader', 'hubplans_empty_text', 'hubplans_empty_title', 'hubplans_failed',
    'hubplans_failed_text', 'hubplans_list', 'hubplans_loading', 'hubplans_new', 'hubplans_new_where', 'hubplans_new_where_note',
    'hubplans_none_has', 'hubplans_none_here', 'hubplans_options', 'hubplans_search', 'hubplans_search_competencies',
    'hubplans_search_hidden', 'hubplans_search_hidden_one', 'hubplans_search_morefound', 'hubplans_search_none',
    'hubplans_search_templates', 'hubplans_sort', 'hubv2_actionsof', 'hubv2_competencies', 'hubv2_competencies_one',
    'hubv2_context_failed', 'hubv2_context_more', 'hubv2_context_none', 'hubv2_context_search', 'hubv2_fw_hidden',
    'hubv2_insights_retry', 'hubv2_loadmore', 'hubv2_more_failed', 'hubv2_moreactions', 'hubv2_outline_remaining',
    'hubv2_outline_remaining_one', 'hubv2_search_clear', 'hubv2_search_failed', 'hubv2_search_nonehelp', 'hubv2_search_waiting',
    'hubv2_searchresults', 'hubv2_searchresults_one', 'managecompetencies_context', 'managecompetencies_context_system',
];

/** The strings that are given something. */
const FILLED = new RegExp('(_active|_count|_counthidden|_none_here|_search_(hidden|morefound|none)|_actionsof|hubv2_competencies'
    + '|_loadmore|_outline_remaining|_searchresults|_removefilter|_until|_ended|_late|_nowhidden|_nowvisible)(_one)?$');

/** The labels: a string is its key without its prefix, with what it is given after it; one that is no string of these throws. */
export const LABELS = new Proxy({} as Record<string, string>, {
    get: (target, key) => {
        if (!KEYS.includes(String(key))) {
            throw new Error(`No string ${String(key)}`);
        }
        const word = String(key).replace(/^(hubplans|hubv2|central_plans|managecompetencies)_/, '');
        return FILLED.test(String(key)) ? `${word} {$a}` : word;
    },
});

/** What the list told whoever draws it, in its order. */
export const told: string[] = [];

/** The store and the open menu of the list drawn last. */
export const list = {} as {plans: Plans, menu: ListMenu | null};

/** The list, as the workspace draws it. */
const Drawn = ({start, rtl}: {start: Start, rtl: boolean}): ReactNode => {
    const listRef = useRef<HTMLDivElement>(null);
    const [menu, setMenu] = useState<ListMenu | null>(null);
    const notice = useNotice(() => undefined);
    const plans = usePlans({labels: LABELS, start, notice});
    const {state} = plans;
    const stop = useStop({ids: rowIds(state), selected: state.detail.id, pane: listRef,
        nameOf: (id) => state.list.rows.find((row) => row.id === id)?.shortname ?? ''});
    const setVisible = useVisibility({labels: LABELS, plans, notice, back: stop.focus});
    Object.assign(list, {plans, menu});
    return (
        <>
            <button type="button">Elsewhere</button>
            <List labels={LABELS} state={state} plans={plans} stop={stop} listRef={listRef} menu={menu} onMenu={setMenu} rtl={rtl}
                mac={false} onKey={(key, id) => told.push(`${key} ${id}`)} onNew={() => told.push('new')}
                onImport={() => told.push('import')} onExport={() => told.push('export')}
                onAct={(action, row) => {
                    told.push(`${action} ${row.id} from ${(document.activeElement as HTMLElement).dataset.key}`);
                    if (action === 'hide' || action === 'show') {
                        setVisible({id: row.id, name: row.shortname}, action === 'show');
                    }
                }} />
        </>
    );
};

/** Draw the list; what it asks for first is the whole site's, unless a test says so. */
export const drawList = async(asked: Partial<Asked> = {}, rtl: boolean = false): Promise<RenderResult> => {
    told.length = 0;
    // Jsdom has no layout, and so no such function.
    Element.prototype.scrollIntoView = jest.fn();
    const drawn = render(<Drawn start={{asked: {...WHOLE, ...asked}, page: null, detail: null}} rtl={rtl} />);
    await settle();
    return drawn;
};

/** A row, and the rows' names in the order they are drawn. */
export const rowOf = (id: number): HTMLElement => document.querySelector(`[role="treeitem"][data-key="${id}"]`) as HTMLElement;
export const shown = (): string[] => screen.queryAllByRole('treeitem').map((row) => nameOf(row));

/** What something is called, and how it is described, by the elements it names. */
const words = (element: Element, attribute: string): string => (element.getAttribute(attribute) ?? '').split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
export const nameOf = (element: Element): string => words(element, 'aria-labelledby').replace(/\s+/g, ' ').trim();
export const describedBy = (element: Element): string => words(element, 'aria-describedby');

/** The key of the row that has the focus; undefined for anything else. */
export const focused = (): string | undefined => (document.activeElement as HTMLElement).dataset.key;

/** Press a key on a row that has the focus, and let what it asks for come. */
export const key = async(id: number, press: Partial<KeyboardEvent> & {key: string}): Promise<boolean> => {
    let taken = true;
    await act(async() => {
        rowOf(id).focus();
        taken = !fireEvent.keyDown(rowOf(id), press);
    });
    await settle();
    return taken;
};

/** Press something with the mouse. */
export const click = async(element: HTMLElement, detail: number = 1): Promise<void> => {
    await act(async() => {
        fireEvent.click(element, {detail});
    });
    await settle();
};
