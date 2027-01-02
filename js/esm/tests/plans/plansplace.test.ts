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
 * Tests for what the Learning plans tab keeps as it is drawn again (amd/src/central/plans.js with tabs.js as they are, over the
 * real template): the search of the list, the focus, and the template that was just created.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {amdPage} from '../hubv2/amdpage';
import {coreWindows, last} from './corewindows';
import {drawn, strings, templates} from './templates';

/** A template of the server: its name, its competencies, and whether it is visible. */
type Template = {id: number, name: string, competencies: number[], visible?: boolean};

let server: Template[];
let answer: Promise<void>;
const asked: Record<string, string>[] = [];

/** What the tab tells the page: the template asked for when the list has it, else the first. */
const told = (args: Record<string, string>): object => {
    const filter = (args.competencyids || '').split(',').filter(Boolean).map(Number);
    const listed = server.filter(({competencies}) => filter.every((id) => competencies.includes(id)));
    const chosen = listed.find(({id}) => id === Number(args.templateid)) ?? listed[0];
    return {
        contextid: 1, hastemplates: listed.length > 0, canmanage: 1, competencyids: filter.join(','),
        excludeids: (chosen?.competencies ?? []).join(','), canexport: 1, canassignroles: 1, cancohortpage: 0,
        filteredbycompetency: filter.length > 0, selectedtemplateid: chosen?.id ?? 0, selectedtemplatename: chosen?.name ?? '',
        templates: listed.map(({id, name, visible = true}) =>
            ({id, name, search: name.toLowerCase(), visible, selected: id === chosen?.id, competencycount: 0})),
        showhiddentoggle: {id: 'toggle', label: 'Hidden', action: 'toggle-disabled', checked: false},
        hascompetencies: (chosen?.competencies.length ?? 0) > 0,
        competencies: (chosen?.competencies ?? [])
            .map((id) => ({id, shortname: `Competency ${id}`, frameworkid: 2, canedit: true})),
    };
};

const call = jest.fn();
const notifyError = jest.fn();
const saveNav = jest.fn();
const showBrowser = jest.fn();
const askDelete = jest.fn();
const opened = {participants: jest.fn(), exported: jest.fn(), imported: jest.fn()};
let form: EventTarget & {given: {args: Record<string, number>}};

/** What stands for core's window around a form: the test says what was saved. */
class ModalForm extends EventTarget {
    events = {FORM_SUBMITTED: 'saved'};
    show = jest.fn();
    given: {args: Record<string, number>};

    constructor(given: {args: Record<string, number>}) {
        super();
        this.given = given;
        form = this;
    }
}

/** One press at a time, as the page has it. */
const {oneAtATime} = amdPage({
    ...coreWindows, 'local_dimensions/central/errors': {inTime: jest.fn()},
})('local_dimensions/central/question');

const {init} = amdPage({
    ...coreWindows,
    'jquery': {'__esModule': true, 'default': {parseHTML: () => []}},
    'core/ajax': {'__esModule': true, 'default': {call: (requests: unknown[]) => requests.map((request) => call(request))}},
    'core/form-autocomplete': {enhance: () => Promise.resolve()},
    'core/local/repository/dynamic_tabs': {
        getContent: async(name: string, args: string) => {
            asked.push(JSON.parse(args));
            await answer;
            return {template: 'local_dimensions/central/plans', content: JSON.stringify(told(JSON.parse(args))), javascript: ''};
        },
    },
    'core/str': strings,
    'core/templates': {'__esModule': true, 'default': {
        ...templates,
        // As core does, the page's script runs once the markup is there.
        replaceNodeContents: async(node: HTMLElement, html: string) => {
            await templates.replaceNodeContents(node, html);
            init();
        },
    }},
    'core_form/modalform': {'__esModule': true, 'default': ModalForm},
    // The page's own footer, outside the tab, as action_footer.js fills it.
    'local_dimensions/central/action_footer': {
        show: (html: string, dispatch: (target: Element) => void) => {
            const footer = one('#footer');
            footer.innerHTML = html;
            footer.onclick = ({target}) => dispatch((target as Element).closest('[data-action]') as Element);
        },
        hide: jest.fn(),
    },
    'local_dimensions/central/competency_browser': {show: showBrowser},
    'local_dimensions/central/competency_detail': {openCompetencyDetailModal: jest.fn()},
    'local_dimensions/central/errors': {notifyError},
    'local_dimensions/central/flash': {flashRow: jest.fn()},
    'local_dimensions/central/pane_resizer': {initMasterResizer: jest.fn()},
    'local_dimensions/central/participants_manager': {show: opened.participants},
    'local_dimensions/central/plans_transfer': {openExportModal: opened.exported, openImportModal: opened.imported},
    'local_dimensions/central/preferences': {
        getDisplay: () => ({plansshowdisabled: true, panels: {}}), saveDisplay: jest.fn(), saveNav,
    },
    'local_dimensions/central/question': {askDelete, askSave: () => Promise.resolve(true), oneAtATime},
    'local_dimensions/collapsible_description': {'__esModule': true, 'default': {refresh: jest.fn()}},
})('local_dimensions/central/plans') as {init: () => void};

const one = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector) as T;
const pane = (): HTMLElement => one('[data-tab-content]');
const search = (): HTMLInputElement => one('[data-region="plan-search-input"]');
const row = (id: number): HTMLElement => one(`[data-region="template-row"][data-id="${id}"]`);
/** The templates that the search leaves in the list. */
const listed = (): number[] => [...document.querySelectorAll<HTMLElement>('[data-region="template-row"]')]
    .filter((each) => !each.classList.contains('local-dimensions-central-plan-filtered')).map((each) => Number(each.dataset.id));
const shown = (): string => one('.local-dimensions-central-plans-detail-title').textContent ?? '';

/** Let every answer arrive. */
const settle = async(): Promise<void> => {
    await new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
};

/** Press a control. */
const press = async(element: HTMLElement): Promise<void> => {
    element.focus();
    element.click();
    await settle();
};

/** Type in the search. */
const type = (text: string): void => {
    search().value = text;
    search().dispatchEvent(new Event('input', {bubbles: true}));
};

/** Save what the form that is open asks for. */
const save = async(saved: object): Promise<void> => {
    form.dispatchEvent(new CustomEvent('saved', {detail: saved}));
    await settle();
};

beforeEach(async() => {
    server = [
        {id: 1, name: 'Safety basics', competencies: [11, 12]}, {id: 2, name: 'Safety at sea', competencies: [12]},
        {id: 3, name: 'Management', competencies: [], visible: false},
    ];
    answer = Promise.resolve();
    asked.length = 0;
    [call, notifyError, saveNav, showBrowser, askDelete].forEach((mock) => mock.mockReset());
    Object.values(opened).forEach((mock) => mock.mockReset().mockResolvedValue(undefined));
    call.mockResolvedValue({});
    showBrowser.mockResolvedValue(undefined);
    Element.prototype.scrollIntoView = jest.fn();
    document.body.innerHTML = `<div class="tab-pane active" data-tab-content="plans" data-tab-class="plans"
        data-templateid="1"></div>
        <div id="footer"></div><button id="elsewhere"></button>`;
    pane().innerHTML = drawn('local_dimensions/central/plans', told({}));
    init();
    await settle();
});

describe('choosing a template', () => {
    it('keeps the text of the search, what it leaves in the list, and the focus on the one chosen', async() => {
        type('safety');
        expect(listed()).toEqual([1, 2]);
        await press(row(2));
        expect([shown(), search().value, listed()]).toEqual(['Safety at sea', 'safety', [1, 2]]);
        expect(document.activeElement).toBe(row(2));
        expect(one('[data-region="plan-search-empty"]').hidden).toBe(true);
        // The search goes on working.
        type('');
        expect(listed()).toEqual([1, 2, 3]);
    });

    it('keeps what is typed while the answer is on its way, in the field', async() => {
        let arrive = (): void => undefined;
        answer = new Promise((resolve) => {
            arrive = resolve;
        });
        await press(row(2));
        search().focus();
        type('man');
        arrive();
        await settle();
        expect([shown(), search().value, listed()]).toEqual(['Safety at sea', 'man', [3]]);
        expect(document.activeElement).toBe(search());
    });

    it('takes the focus from nobody who went out of the tab', async() => {
        let arrive = (): void => undefined;
        one('#elsewhere').focus();
        answer = new Promise((resolve) => {
            arrive = resolve;
        });
        row(2).click();
        arrive();
        await settle();
        expect(shown()).toBe('Safety at sea');
        expect(document.activeElement).toBe(one('#elsewhere'));
    });

    it('counts a hidden template that the search finds, and says so when it finds none', async() => {
        type('management');
        await press(row(3));
        expect([listed(), one('[data-region="plan-search-empty"]').hidden]).toEqual([[3], true]);
        type('nothing like it');
        row(3).click();
        await settle();
        expect([listed(), one('[data-region="plan-search-empty"]').hidden]).toEqual([[], false]);
    });
});

describe('the other reloads that keep the place', () => {
    beforeEach(() => type('basics'));

    it('keep the search after an edit', async() => {
        await press(one('[data-action="edit-competency"][data-id="11"]'));
        await save({});
        expect([search().value, listed()]).toEqual(['basics', [1]]);
        // The menu that the form was opened from.
        expect(document.activeElement).toBe(one('[data-competency="11"] .local-dimensions-central-plans-module-menu'));
    });

    it('keep the search after an add', async() => {
        await press(one('[data-action="browse-frameworks"]'));
        server[0].competencies.push(13);
        const [[given]] = showBrowser.mock.calls;
        expect([given.templateid, given.contextid, given.excludeids]).toEqual([1, 1, ['11', '12']]);
        await given.onadded();
        expect(document.querySelector('[data-competency="13"]')).not.toBeNull();
        expect([search().value, listed()]).toEqual(['basics', [1]]);
    });

    it('keep the search after a remove', async() => {
        server[0].competencies = [12];
        await press(one('[data-action="remove-competency"][data-id="11"]'));
        expect(document.querySelector('[data-competency="11"]')).toBeNull();
        expect([search().value, listed()]).toEqual(['basics', [1]]);
    });
});

describe('a template just created', () => {
    /** Create one. */
    const create = async(name: string): Promise<void> => {
        await press(one('[data-action="new-template"]'));
        expect(form.given.args).toEqual({id: 0, contextid: '1'});
        server.push({id: 20, name, competencies: []});
        await save({templateid: 20});
    };

    it('is the one shown, and the tab\'s current one', async() => {
        await create('Zero accidents');
        expect([shown(), pane().dataset.templateid]).toEqual(['Zero accidents', '20']);
        expect(saveNav.mock.calls).toEqual([[{templateid: 20}]]);
        expect(asked.at(-1)?.templateid).toBe('20');
        expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });

    it('is in the list: what would leave it out goes, a search that finds it stays', async() => {
        pane().dataset.competencyids = '12';
        type('safety');
        await create('Zero accidents');
        expect([shown(), search().value, listed()]).toEqual(['Zero accidents', '', [1, 2, 3, 20]]);
        server.pop();
        type('safety');
        await create('Safety on ice');
        expect([shown(), search().value, listed()]).toEqual(['Safety on ice', 'safety', [1, 2, 20]]);
    });

    it('is not taken for the edition of another, which leaves the current one', async() => {
        await press(row(2));
        saveNav.mockReset();
        await press(one('[data-action="edit-template"]'));
        await save({templateid: 2});
        expect([shown(), saveNav.mock.calls]).toEqual(['Safety at sea', []]);
    });
});

describe('a copy of a template', () => {
    /** Make one of the first template. */
    const duplicate = async(name: string): Promise<void> => {
        call.mockImplementation(async() => {
            server.push({id: 30, name, competencies: [11, 12]});
            return {id: 30};
        });
        await press(one('[data-action="duplicate-template"]'));
    };

    it('is the one shown, and the tab\'s current one', async() => {
        pane().dataset.competencyids = '12';
        type('safety');
        await duplicate('Safety basics (copy)');
        expect([shown(), pane().dataset.templateid]).toEqual(['Safety basics (copy)', '30']);
        expect(saveNav.mock.calls).toEqual([[{templateid: 30}]]);
        // It has the competencies of the other, so the filter stays, as does a search that finds it.
        expect([pane().dataset.competencyids, search().value, listed()]).toEqual(['12', 'safety', [1, 2, 30]]);
    });
});

describe('a template that is deleted', () => {
    /** Hold the next answer of the tab. */
    const hold = (): (() => Promise<void>) => {
        let arrive = (): void => undefined;
        answer = new Promise((resolve) => {
            arrive = resolve;
        });
        return () => {
            arrive();
            return settle();
        };
    };

    it('goes from the tab, and its button asks nothing more until it has gone', async() => {
        call.mockResolvedValue({plancount: 0, completedcount: 0});
        askDelete.mockResolvedValue(true);
        const arrive = hold();
        server.shift();
        // The button is in the page's footer, which the cover of the tab leaves in reach.
        await press(one('#footer [data-action="delete-template"]'));
        await press(one('#footer [data-action="delete-template"]'));
        expect(askDelete).toHaveBeenCalledTimes(1);
        await arrive();
        expect([shown(), listed()]).toEqual(['Safety at sea', [2, 3]]);
        await press(one('#footer [data-action="delete-template"]'));
        expect(askDelete).toHaveBeenCalledTimes(2);
    });
});

describe('what the page hands to the windows that are not its own', () => {
    it('is the template, the context and the rights of the participants', async() => {
        await press(one('[data-action="manage-participants"]'));
        expect(opened.participants.mock.calls).toEqual([[{
            templateid: 1, templatename: 'Safety basics', contextid: 1,
            rights: {canassignroles: true, canmanageenrol: true, cancohortpage: false, canuserpage: false, canenrolpage: false},
        }]]);
    });

    it('is every template of the list, those the search leaves out with them, and the one shown', async() => {
        type('sea');
        await press(one('[data-action="export-templates"]'));
        expect(opened.exported.mock.calls).toEqual([[{contextid: 1, selectedids: [1], templates: [
            {id: 1, name: 'Safety basics', idnumber: ''}, {id: 2, name: 'Safety at sea', idnumber: ''},
            {id: 3, name: 'Management', idnumber: ''},
        ]}]]);
    });

    it('draws the tab again after an import', async() => {
        await press(one('[data-action="import-templates"]'));
        const [[{contextid, onapplied}]] = opened.imported.mock.calls;
        server.push({id: 40, name: 'Imported', competencies: []});
        await onapplied();
        expect([contextid, listed()]).toEqual([1, [1, 2, 3, 40]]);
    });
});

it.each([['11', '1', ['12', '11'], 12], ['12', '0', ['12', '11'], 11]])(
    'a competency (%s) moved to a position is written, and stands there with no reading of the tab',
    async(id, place, order, reference) => {
        asked.length = 0;
        await press(one(`[data-competency="${id}"] [data-action="move-competency-to"]`));
        (last().root.querySelector('select') as HTMLSelectElement).value = place;
        last().press('save');
        await settle();
        expect(call.mock.calls.at(-1)).toEqual([{
            methodname: 'core_competency_reorder_template_competency',
            args: {templateid: 1, competencyidfrom: Number(id), competencyidto: reference},
        }]);
        const rows = [...document.querySelectorAll<HTMLElement>('[data-competency]')];
        expect(rows.map(({dataset}) => dataset.competency)).toEqual(order);
        expect(asked).toEqual([]);
    },
);
