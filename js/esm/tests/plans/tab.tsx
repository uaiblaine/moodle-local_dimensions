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
 * The whole workspace of the Learning plans tab for its tests, in the page's markup, over the server of server.ts and with the
 * page's own modules noted: what each window was asked, what the page was told to keep and what was saved. A window opens nothing
 * here; what it would change is told by change(), as its event.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {RenderResult} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {AjaxRequest} from '../../src/hubv2/amd';
import {keepView} from '../../src/hubv2/panelstate';
import {FEW} from '../../src/hubv2/usage';
import type {Outcomes} from '../../src/hubv2/OutcomeSelect';
import type {HubContext} from '../../src/hubv2/types';
import type {PlansProps} from '../../src/plans/props';
import type {Asked, Scope} from '../../src/plans/types';
import {keepRowsBy} from '../../src/plans/userowsby';
import Workspace from '../../src/plans/Workspace';
import {FRAME, WAY} from '../hubv2/frames';
import {strictLabels} from './labels';
import {amd as served, asked, detailOf, requests, resetServer, saved, site, template} from './server';
import {addRequests, adding} from './addserver';
import {WHOLE, WHOLE_WORDS, settle} from './workspace';

/** The strings that are given something. */
const FILLED = new RegExp('(_active|_count|_counthidden|_none_here|_search_(hidden|morefound|none)|_actionsof|hubv2_competencies'
    + '|_loadmore|_outline_remaining|_searchresults|_removefilter|_until|_ended|_late|_nowhidden|_nowvisible|_created|_refused'
    + '|_exportlimit|_duplicated|_context_button|_sheet_open|_visibility_unknown|_removecompetency_confirm|_position_title'
    + '|_move_(changed|unknown)|_notin|_stillin|_isback|_putback|_putback_unknown|_remove_unknown|_removed|_removed_plans'
    + '|hubplans_add_(title|go|chosen|most|effect_plans)|hubplans_added|hubplans_addundone|hubplans_addundone_(stillin|unknown)'
    + '|_ifleaves_(active|done)|_coursecount|_courses_open|_nocourse_of|hubv2_links_title|hubv2_links_link_of)(_one)?$');

/** The labels: a string is its key without its prefix, and what it is given; one the page does not bring throws. */
export const LABELS = strictLabels((key) => {
    if (key === 'hubplans_drag_at' || key === 'hubplans_position') {
        return `${key === 'hubplans_position' ? 'competency' : 'at'} {$a->at} of {$a->of}`;
    }
    if (key === 'hubplans_added_some') {
        return 'added {$a->added} not {$a->not}';
    }
    if (key in WHOLE_WORDS) {
        return WHOLE_WORDS[key];
    }
    const word = key.replace(/^(hubplans|hubv2|central_plans|managecompetencies)_/, '');
    return FILLED.test(key) ? `${word} {$a}` : word;
});

/** What the page's windows were asked for, each by its function with what it was given. */
export const windows: [string, unknown][] = [];

/** What became of what a window was asked for: that it is there, or rejects. */
export const answers = {} as Record<string, () => Promise<unknown>>;

/** What the page was told: to keep a place, to follow, or a message of its own. */
export const page: [string, unknown][] = [];

const noting = (to: [string, unknown][], answering: boolean) => new Proxy({}, {
    get: (target, name) => (name === 'then' ? undefined : (given: unknown) => {
        to.push([String(name), given]);
        return answering ? answers[String(name)]?.() ?? Promise.resolve() : undefined;
    }),
});

/** The categories' search, which the server of the tests has not. */
const categories = (): object => ({items: site.places.filter(({kind}) => kind === 'coursecat').map((place) => ({
    id: place.categoryid, name: place.name, ownname: place.name, frameworkcount: 0, templatecount: 0, hidden: place.hidden,
    contextid: place.id, managestemplates: place.manages,
}))});

/** What the window that adds reads, over the structures and the competencies of the site (addserver.ts). */
const READS: Record<string, (args: never) => Promise<unknown>> = {
    'local_dimensions_list_template_structures': ({templateid}: {templateid: number}) => addRequests.structures(templateid),
    'local_dimensions_browse_competencies': addRequests.browse,
    'local_dimensions_search_competencies': addRequests.search,
};
const reading = ({methodname, args}: AjaxRequest): Promise<unknown> => {
    const all = Object.entries(site.competencies).map(([id, one]) => ({id: Number(id), ...one,
        place: one.place ?? {frameworkid: 9, frameworkname: 'F', parentid: 0, path: ''}}));
    const structures = new Map(all.map(({place, hidden = false}) => [place.frameworkid, {
        id: place.frameworkid, name: place.frameworkname, visible: !hidden}]));
    Object.assign(adding, {
        manages: true, told: site.access !== 'none', structures: [...structures.values()],
        competencies: all.map(({id, name, place}) => ({id, name, idnumber: '', structure: place.frameworkid, parent: place.parentid,
            colour: '', courses: Object.keys(site.links[id] ?? {}).length})),
    });
    return READS[methodname](args as never);
};

/** The competencies whose uses the panel asked for. */
export const usesOf = (): unknown[] => asked('usage').filter(({limitnum}) => limitnum === FEW)
    .map(({competencyid}) => competencyid);

/** What stands for hubv2/amd.ts. */
export const amd = {
    notifyError: served.notifyError,
    load: async(name: string): Promise<unknown> => {
        switch (name) {
            case 'core/ajax': {
                const core = await served.load(name) as {call: (calls: AjaxRequest[]) => Promise<unknown>[]};
                return {call: (calls: AjaxRequest[]) => calls.map((one) => {
                    if (one.methodname === 'local_dimensions_search_categories') {
                        return Promise.resolve(categories());
                    }
                    return one.methodname in READS ? reading(one) : core.call([one])[0];
                })};
            }
            case 'local_dimensions/central/plans_windows':
                return noting(windows, true);
            case 'local_dimensions/central/preferences':
                return {isInitialised: () => true, getNav: () => ({showhiddencats: false}), getDisplay: () => ({structure: {}}),
                    saveDisplay: (choice: unknown) => saved.push(choice)};
            default:
                return noting(page, false);
        }
    },
};

/** The site as the tests of the whole have it: three templates of two categories and one of the system's, the last one hidden. */
export const resetTab = (): void => {
    resetServer();
    site.templates = [template(1, {shortname: 'Ethics', competencies: [501, 502]}),
        template(2, {shortname: 'Nursing', contextid: 20, competencies: [501, 502, 503],
            plans: {active: 2, complete: 0, other: 0}}),
        template(3, {shortname: 'Surgery', contextid: 20}),
        template(4, {shortname: 'Contracts', contextid: 30, competencies: [504]}),
        template(5, {shortname: 'Old law', contextid: 30, visible: false})];
    [windows, page, saved].forEach((list) => {
        list.length = 0;
    });
    Object.keys(answers).forEach((name) => delete answers[name]);
    window.sessionStorage.clear();
    window.localStorage.clear();
    keepView(null);
    keepRowsBy('plan');
    // Jsdom has no layout, and so no such function.
    Element.prototype.scrollIntoView = jest.fn();
    watching = [];
    window.ResizeObserver = class {
        constructor(private readonly told: () => void) {
            watching.push(told);
        }
        observe(): void {
            // Each test tells of a width itself.
        }
        unobserve(): void {
            // The same.
        }
        disconnect(): void {
            watching = watching.filter((one) => one !== this.told);
        }
    } as unknown as typeof ResizeObserver;
};

/** The context both tabs share. */
export const CONTEXT: HubContext = {type: 'system', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false,
    cansystem: true, offershidden: false};

/** What a test says of the page. */
export type Page = {open?: number, scope?: Scope, asked?: Partial<Asked>, props?: Partial<PlansProps>, unread?: boolean};

/** What completing something linked may do. */
const OUTCOMES: Outcomes = [{value: 0, label: 'nothing'}, {value: 1, label: 'evidence'}, {value: 3, label: 'completes'}];

/** What the page hands the workspace: the list and the open template as the services answer them. */
export const propsOf = async(what: Page): Promise<PlansProps> => {
    const {open = 2, scope = {kind: 'whole'}, asked: filter = {}, props = {}, unread = false} = what;
    const contextid = scope.kind === 'whole' ? 0 : scope.contextid;
    const question: Asked = {...WHOLE, ...filter, scope};
    const core = await served.load('core/ajax') as {call: (calls: AjaxRequest[]) => Promise<unknown>[]};
    const args = {contextid, children: scope.kind === 'locked', showhidden: question.withhidden, sort: question.sort,
        currentid: open};
    const list = await core.call([{methodname: 'local_dimensions_list_templates', args}])[0];
    const answer = detailOf(open, contextid);
    requests.length = 0;
    return {
        app: 'plans', context: scope.kind === 'whole' ? CONTEXT : scope.context, sitecontextid: 1, managessite: true,
        usageaccess: {courses: site.access, activities: site.access, templates: 'all'}, courseoutcomes: OUTCOMES,
        moduleoutcomes: OUTCOMES, pagesize: 100, linkgone: false,
        panes: {outline: 0, panel: 0, panelhidden: null}, wayout: WAY, frame: {...FRAME, layout: 'plans', work: true}, rtl: false,
        start: {asked: question, page: unread ? null : list as PlansProps['start']['page'], detail: unread || !answer.found ? null
            : answer}, ...props,
    };
};

/** The tab around what is drawn, as templates/central/plans.mustache has it. */
export const Tab = ({children}: {children: ReactNode}): ReactNode => (
    <div data-tab-content="plans"><div data-region="plans" data-testid="region">{children}</div></div>
);

/** The width of everything, by which the workspace knows whether it is narrow, and who is told when it changes. */
let width = 1400;
let watching: (() => void)[] = [];
export const become = async(to: number): Promise<void> => {
    await act(async() => {
        width = to;
        watching.forEach((told) => told());
    });
    await settle();
};

/** Draw the tab, at a width. */
export const openTab = async(what: Page = {}, at: number = 1400): Promise<RenderResult> => {
    width = at;
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
    const props = await propsOf(what);
    const drawn = render(<Tab><Workspace {...props} labels={LABELS} room={at} /></Tab>);
    await settle();
    return drawn;
};

/** A template's row, and a competency's. */
const rowIn = (region: string, id: number): HTMLElement =>
    document.querySelector(`[data-region="${region}"] [data-key="${id}"]`) as HTMLElement;
export const inList = (id: number): HTMLElement => rowIn('plans-list', id);
export const inWork = (id: number): HTMLElement => rowIn('template', id);
export const title = (): string | null => document.querySelector('[data-region="template"] h3')?.textContent ?? null;
export const message = (): string | null => document.querySelector('[data-region="move-toast"] p')?.textContent ?? null;

/** What has the focus, in a few words: a row by its key, else its name. */
export const focus = (): string => {
    const active = document.activeElement as HTMLElement;
    if (active === document.body) {
        return 'nothing';
    }
    if (active.dataset.key) {
        return `${active.closest('[data-region="plans-list"]') ? 'template' : 'competency'} ${active.dataset.key}`;
    }
    return active.getAttribute('aria-label') ?? active.getAttribute('placeholder') ?? active.textContent ?? '';
};

/** Where the last press was: each is elsewhere, or a quick one is taken for the second of a double click (usesecondclick.ts). */
let along = 0;

/** Press something as a mouse does: the focus goes to it, or to what of it takes it. */
export const press = async(element: HTMLElement | null, detail: number = 1): Promise<void> => {
    if (!element) {
        throw new Error('Nothing to press');
    }
    await act(async() => {
        fireEvent.pointerDown(element);
        element.closest<HTMLElement>('button, input, [tabindex]')?.focus();
        fireEvent.click(element, {detail, clientX: along += 20});
    });
    await settle();
};

/** Press something as Safari and a screen reader do: nothing but the click, which gives no focus and closes nothing by itself. */
export const click = async(element: HTMLElement | null): Promise<void> => {
    await act(async() => {
        fireEvent.click(element as HTMLElement, {detail: 1, clientX: along += 20});
    });
    await settle();
};

/** Press a key where the focus is. */
export const hit = async(key: string, more: Partial<KeyboardEvent> = {}): Promise<boolean> => {
    let taken = false;
    await act(async() => {
        taken = !fireEvent.keyDown(document.activeElement ?? document.body, {key, ...more});
    });
    await settle();
    return taken;
};

/** Open the menu of a row by its key, and choose an item of it. */
export const choose = async(row: HTMLElement, item: string): Promise<void> => {
    act(() => row.focus());
    await hit('F10', {shiftKey: true});
    await press(screen.getByRole('menuitem', {name: item}));
};
