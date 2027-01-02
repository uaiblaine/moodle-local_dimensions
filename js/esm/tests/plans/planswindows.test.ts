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
 * Tests for the windows of the Learning plans tab (amd/src/central/plans_windows.js over the modules it opens, as they are, with
 * their real templates). Each is opened with arguments on a page that has nothing of the tab, and what it ends by is what the
 * document hears.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {PlansWindowsModule} from '../../src/hubv2/amd';
import {amdPage} from '../hubv2/amdpage';
import {coreWindows, forms, last, opened, settle} from './corewindows';
import {strings, templates} from './templates';

type Request = {methodname: string, args: Record<string, unknown>};

/** What the server does with a call; a service without an entry answers nothing. */
let services: Record<string, (args: Record<string, unknown>) => unknown>;
const serve = (methodname: string, answer: (args: Record<string, unknown>) => unknown): void => {
    services[methodname] = answer;
};
/** The requests that reached the server, each with its calls. */
const sent: Request[][] = [];
/** What the windows told the page. */
const heard: Record<string, unknown>[] = [];
const notifyError = jest.fn();
const mounts = {cohorts: jest.fn(), users: jest.fn(), roles: jest.fn(), enrol: jest.fn()};
const triggerDownload = jest.fn();

/** As core has it: the calls run in order, and those after one that is refused never run and end as it did. */
const call = (requests: Request[]): Promise<unknown>[] => {
    sent.push(requests);
    let before: Promise<unknown> = Promise.resolve();
    return requests.map(({methodname, args}) => {
        const answer = before.then(() => services[methodname]?.(args));
        before = answer;
        answer.catch(() => null);
        return answer;
    });
};

/** Load the windows as they are, each time a page of its own. */
const windows = amdPage({
    ...coreWindows,
    'core/ajax': {'__esModule': true, 'default': {call}},
    'core/str': strings,
    'core/templates': {'__esModule': true, 'default': {
        ...templates,
        render: async(name: string, context: object) => (await templates.renderForPromise(name, context)).html,
        replaceNode: async(node: HTMLElement, html: string) => {
            node.outerHTML = html;
        },
    }},
    'local_dimensions/central/errors': {notifyError, inTime: (work: unknown) => work},
    'local_dimensions/central/flash': {flashRow: jest.fn()},
    'local_dimensions/central/toast': {add: jest.fn(), addToastRegion: async() => undefined},
    'local_dimensions/central/download': {triggerDownload, makeSpinner: () => document.createElement('i')},
    'local_dimensions/learner_cues': {focusFirst: jest.fn(), focusWasLost: () => false},
    'local_dimensions/central/modal_expander': {attach: async() => undefined},
    'local_dimensions/central/modal_refresh': {attach: async() => undefined},
    'local_dimensions/central/cohort_manager': {mount: mounts.cohorts},
    'local_dimensions/central/participants_users': {mount: mounts.users},
    'local_dimensions/central/roles_manager': {mount: mounts.roles},
    'local_dimensions/central/enrol_methods': {mount: mounts.enrol},
})('local_dimensions/central/plans_windows') as unknown as PlansWindowsModule & {CHANGED_EVENT: string};

/** The calls that reached a service, by their arguments. */
const asked = (methodname: string): unknown[] => sent.flat().filter((one) => one.methodname === methodname).map(({args}) => args);
const body = <T extends HTMLElement>(selector: string): T => last().root.querySelector<T>(`.modal-body ${selector}`) as T;
/** An event of a window about a template that was there. */
const change = (what: string, templateid = 7): object => ({what, templateid, created: false, token: null});
/** What core answers when it refuses a call. */
const refusal = (message: string): object => ({message, errorcode: 'refused'});

beforeAll(() => {
    expect(windows.CHANGED_EVENT).toBe('local_dimensions:plans-changed');
    document.addEventListener('local_dimensions:plans-changed', (event) => heard.push((event as CustomEvent).detail));
    window.IntersectionObserver = class {
        observe = jest.fn();
        disconnect = jest.fn();
    } as unknown as typeof IntersectionObserver;
});
beforeEach(() => {
    document.body.innerHTML = '';
    services = {};
    [sent, heard, opened, forms].forEach((list) => {
        list.length = 0;
    });
    notifyError.mockReset();
    Object.values(mounts).forEach((mount) => mount.mockReset().mockResolvedValue({}));
    Element.prototype.scrollIntoView = jest.fn();
});

describe('the form of a template', () => {
    it('of a new one lives in the context it was given, and tells the new one with its token', async() => {
        await windows.openTemplate({contextid: 31, token: 4});
        const [{given}] = forms;
        expect([given.formClass, given.args, given.modalConfig.title])
            .toEqual(['local_dimensions\\form\\template_dynamic_form', {id: 0, contextid: 31}, 'managetemplates_addtemplate']);
        expect(heard).toEqual([]);
        forms[0].save({templateid: 50});
        expect(heard).toEqual([{what: 'saved', templateid: 50, created: true, token: 4}]);
    });

    it('of one that is there tells an edit, and nothing when it is closed', async() => {
        await windows.openTemplate({templateid: 7, token: 5});
        expect([forms[0].given.args, forms[0].given.modalConfig.title]).toEqual([{id: 7}, 'edittemplate']);
        last().close();
        expect(heard).toEqual([]);
        await windows.openTemplate({templateid: 7, token: 6});
        forms[1].save({templateid: 7});
        expect(heard).toEqual([{what: 'saved', templateid: 7, created: false, token: 6}]);
    });
});

it('opens a competency in its framework, and tells the template it was edited from', async() => {
    await windows.openCompetency({templateid: 7, competencyid: 11, frameworkid: 2});
    const [{given}] = forms;
    expect([given.formClass, given.args, given.modalConfig.title]).toEqual([
        'local_dimensions\\form\\competency_dynamic_form', {id: 11, competencyframeworkid: 2}, 'editcompetency',
    ]);
    forms[0].save({});
    expect(heard).toEqual([change('competency')]);
});

describe('the deletion of a template', () => {
    const remove = async(plancount: number, completedcount = 0): Promise<void> => {
        serve('local_dimensions_template_delete_check', () => ({plancount, completedcount}));
        windows.deleteTemplate({templateid: 7, name: 'A <b> & co'});
        await settle();
    };

    it('asks with the name as text, and tells it once it is done', async() => {
        await remove(0);
        expect([asked('local_dimensions_template_delete_check'), body('b')]).toEqual([[{templateid: 7}], null]);
        expect(last().root.textContent).toContain('deletetemplate A <b> & co');
        expect(asked('core_competency_delete_template')).toEqual([]);
        last().press('delete');
        await settle();
        expect([asked('core_competency_delete_template'), heard]).toEqual([[{id: 7, deleteplans: false}], [change('deleted')]]);
    });

    it.each([0, 2])('with %s plans changes and tells nothing when it is closed, and can be asked again', async(plancount) => {
        await remove(plancount);
        last().close();
        await settle();
        expect([asked('core_competency_delete_template'), heard]).toEqual([[], []]);
        await remove(plancount);
        expect(opened).toHaveLength(2);
        last().close();
        await settle();
    });

    it('with plans does what was chosen of them', async() => {
        await remove(3);
        body<HTMLInputElement>('input[value="delete"]').checked = true;
        last().press('delete');
        await settle();
        expect([asked('core_competency_delete_template'), heard]).toEqual([[{id: 7, deleteplans: true}], [change('deleted')]]);
    });

    it('with a completed plan waits for a choice', async() => {
        await remove(3, 1);
        last().press('delete');
        await settle();
        expect([body('[role="alert"]').textContent, asked('core_competency_delete_template')])
            .toEqual(['managetemplates_delete_choose', []]);
        last().close();
        await settle();
    });

    it('that is refused is told as an error, and not as a change', async() => {
        const refused = refusal('No');
        serve('core_competency_delete_template', () => Promise.reject(refused));
        await remove(0);
        last().press('delete');
        await settle();
        expect([notifyError.mock.calls, heard]).toEqual([[[refused]], []]);
    });

    it('is asked once for two presses', async() => {
        await remove(0);
        await remove(0);
        expect(opened).toHaveLength(1);
        last().close();
        await settle();
    });
});

describe('the removal of a competency', () => {
    it('asks with the name as text, removes it from the template it was given, and tells it', async() => {
        const done = windows.removeCompetency({templateid: 7, competencyid: 11, name: '<b>Alpha</b>'});
        await settle();
        expect(body('b')).toBeNull();
        expect(last().root.textContent).toContain('central_removecompetency_confirm <b>Alpha</b>');
        last().press('save');
        await done;
        expect(asked('core_competency_remove_competency_from_template')).toEqual([{templateid: 7, competencyid: 11}]);
        expect(heard).toEqual([change('competencies')]);
    });

    it('does nothing when it is closed, and hands a refusal to its caller', async() => {
        const closed = windows.removeCompetency({templateid: 7, competencyid: 11, name: 'Alpha'});
        await settle();
        last().close();
        await closed;
        expect(sent).toEqual([]);
        serve('core_competency_remove_competency_from_template', () => Promise.reject(refusal('No')));
        const refused = windows.removeCompetency({templateid: 7, competencyid: 11, name: 'Alpha'});
        await settle();
        last().press('save');
        await expect(refused).rejects.toEqual(refusal('No'));
        expect(heard).toEqual([]);
    });
});

describe('the position of a competency', () => {
    const items = [{id: 11, name: 'Alpha'}, {id: 12, name: '<b>Beta</b>'}, {id: 13, name: 'Gamma'}];
    const places = (): HTMLSelectElement => body('select');

    /** Open it for the second and press or close. */
    const answer = async(end: () => void): Promise<number | null> => {
        const given = windows.askPosition({items, competencyid: 12});
        await settle();
        expect([places().value, [...places().options].map(({text}) => text)])
            .toEqual(['1', ['1. Alpha', '2. <b>Beta</b>', '3. Gamma']]);
        end();
        return given;
    };

    it('is the competency whose place was chosen, and is written by nobody here', async() => {
        expect(await answer(() => {
            places().value = '2';
            last().press('save');
        })).toBe(13);
        expect([sent, heard]).toEqual([[], []]);
    });

    it('is none when it is its own, or when the window is closed', async() => {
        expect(await answer(() => last().press('save'))).toBeNull();
        expect(await answer(() => {
            places().value = '2';
            last().close();
        })).toBeNull();
    });

    it('is not asked with nowhere to go', async() => {
        expect(await windows.askPosition({items: items.slice(0, 1), competencyid: 11})).toBeNull();
        expect(opened).toEqual([]);
    });
});

describe('adding competencies', () => {
    /** Open the browser over a template that has one of them, and choose these. */
    const choose = async(ids: number[]): Promise<void> => {
        serve('core_competency_list_competency_frameworks', () => [{id: 2, shortname: 'A &amp; B'}]);
        serve('local_dimensions_browse_competencies', () => ({
            total: 5,
            items: [11, 12, 13, 14, 15].map((id) => ({id, shortname: `C${id}`, idnumber: '', haschildren: false, path: ''})),
        }));
        await windows.addCompetencies({templateid: 7, contextid: 31, excludeids: [11]});
        ids.forEach((id) => body<HTMLInputElement>(`input[value="${id}"]`).click());
        sent.splice(0, sent.length, ...sent.filter(([{methodname}]) => methodname.includes('list_competency_frameworks')));
    };
    const add = async(): Promise<void> => {
        last().press('save');
        await settle();
    };
    const ADD = 'core_competency_add_competency_to_template';
    /** The competencies of each request that was made to add them. */
    const requests = (): unknown[] => sent.filter(([{methodname}]) => methodname === ADD)
        .map((calls) => calls.map(({args}) => args.competencyid));

    it('offers the structures of the context it was given, without what the template has', async() => {
        await choose([12, 13]);
        expect(asked('core_competency_list_competency_frameworks')).toEqual([expect.objectContaining({context: {contextid: 31}})]);
        expect([...last().root.querySelectorAll<HTMLInputElement>('input[value]')].filter(({disabled}) => disabled)
            .map(({value}) => value)).toEqual(['11']);
        await add();
        expect(asked(ADD)).toEqual([{templateid: 7, competencyid: 12}, {templateid: 7, competencyid: 13}]);
        expect([heard, notifyError.mock.calls]).toEqual([[change('competencies')], []]);
    });

    it('goes on without one that fails, which is told, and has the others shown', async() => {
        const refused = refusal('Hidden');
        const added: unknown[] = [];
        services[ADD] = ({competencyid}) => (competencyid === 13 || competencyid === 14
            ? Promise.reject(refused) : added.push(competencyid));
        await choose([12, 13, 14, 15]);
        await add();
        expect(added).toEqual([12, 15]);
        expect(requests()).toEqual([[12, 13, 14, 15], [14, 15], [15]]);
        // Two were refused for one reason, which is said once.
        expect([notifyError.mock.calls, heard]).toEqual([[[refused]], [change('competencies')]]);
    });

    it('says nothing of a change when all of them fail', async() => {
        services[ADD] = ({competencyid}) => Promise.reject(refusal(`No ${competencyid}`));
        await choose([12, 13]);
        await add();
        expect([notifyError.mock.calls, heard]).toEqual([[[refusal('No 12')], [refusal('No 13')]], []]);
    });

    it('asks for no more once the connection was lost, and has the template read, which may have got some', async() => {
        services[ADD] = () => Promise.reject(new TypeError('Failed to fetch'));
        await choose([12, 13]);
        await add();
        expect([requests(), notifyError.mock.calls.length, heard]).toEqual([[[12, 13]], 1, [change('competencies')]]);
    });
});

describe('the participants', () => {
    const rights = {canassignroles: true, canmanageenrol: true, cancohortpage: true, canuserpage: false, canenrolpage: true};
    const all = {templateid: 7, templatename: 'A & <b>', contextid: 31, rights};
    const active = (): (string | undefined)[] =>
        [...last().root.querySelectorAll<HTMLElement>('.nav-link.active, .tab-pane.active')].map(({dataset}) => dataset.region);
    const mounted = (): string[] => Object.entries(mounts).filter(([, mount]) => mount.mock.calls.length > 0).map(([name]) => name);
    const link = (): string[] => [...last().root.querySelectorAll<HTMLAnchorElement>('.modal-footer a:not(.d-none)')]
        .map(({href}) => href.replace(M.cfg.wwwroot, ''));

    it('open on the cohorts of the template and the context they were given', async() => {
        await windows.manageParticipants(all);
        expect([active(), mounted()]).toEqual([['tab-cohorts', 'pane-cohorts'], ['cohorts']]);
        expect(mounts.cohorts.mock.calls).toEqual([[body('[data-region="pane-cohorts"]'), {templateid: 7, contextid: 31}]]);
        expect([body('h5').textContent, link()]).toEqual(['A & <b>', ['/cohort/index.php?contextid=31']]);
    });

    it.each(['users', 'roles', 'enrol'] as const)('open on the tab asked for (%s), and read that one alone', async(tab) => {
        await windows.manageParticipants({...all, tab});
        expect([active(), mounted()]).toEqual([[`tab-${tab}`, `pane-${tab}`], [tab]]);
        expect([...last().root.querySelectorAll<HTMLElement>('.nav-link[tabindex="0"]')].map(({dataset}) => dataset.region))
            .toEqual([`tab-${tab}`]);
        // The link of the users' page needs a right that is not there.
        expect(link()).toHaveLength(tab === 'users' ? 0 : 1);
    });

    it('open on the cohorts when the tab asked for is not theirs to see', async() => {
        await windows.manageParticipants({...all, tab: 'roles', rights: {...rights, canassignroles: false}});
        expect([active(), mounted()]).toEqual([['tab-cohorts', 'pane-cohorts'], ['cohorts']]);
    });

    it('are told once, as the window closes', async() => {
        await windows.manageParticipants(all);
        expect(heard).toEqual([]);
        last().close();
        last().close();
        expect(heard).toEqual([change('people')]);
    });
});

describe('the export', () => {
    it('offers what it was given, with those chosen, and asks in the context it was given', async() => {
        serve('local_dimensions_export_templates', () => ({filename: 'f.csv', content: 'x', frameworks: []}));
        await windows.exportTemplates({
            contextid: 31, selectedids: [9],
            templates: [{id: 7, name: '<b>Alpha</b>', idnumber: ''}, {id: 9, name: 'Beta', idnumber: 'B9'}],
        });
        expect([...body<HTMLSelectElement>('select').options].map(({value, text, selected}) => [value, text, selected]))
            .toEqual([['7', '<b>Alpha</b>', false], ['9', 'Beta (B9)', true]]);
        body('[data-action="download"]').click();
        await settle();
        expect(asked('local_dimensions_export_templates')).toEqual([{templateids: '9', contextid: 31}]);
        expect([triggerDownload.mock.calls, heard]).toEqual([[['f.csv', 'x']], []]);
    });
});

describe('the import', () => {
    /** Upload a file, see its preview, tick its row and apply, which ends in this. */
    const apply = async(outcome: 'created' | 'skipped'): Promise<void> => {
        const row = `<div data-region="import-row" data-itemkey="t0" data-verdict="create" data-fingerprint="f">
            <input type="checkbox" data-region="item-check" checked></div>`;
        serve('local_dimensions_preview_import_templates', () => ({html: row}));
        serve('local_dimensions_apply_import_templates', () => ({
            results: [{itemkey: 't0', outcome, html: ''}],
            counts: {created: 0, updated: 0, skipped: 0, changed: 0, gone: 0, failed: 0, [outcome]: 1},
        }));
        await windows.importTemplates({contextid: 31});
        expect(forms[0].given.args).toEqual({contextid: 31});
        forms[0].save({draftitemid: 3});
        await settle();
        last().press('save');
        await settle();
    };

    it('tells what was written, while its window stays', async() => {
        await apply('created');
        expect(asked('local_dimensions_apply_import_templates')).toEqual([expect.objectContaining({draftitemid: 3})]);
        expect([heard, last().root.isConnected]).toEqual([[change('imported', 0)], true]);
    });

    it('tells nothing when nothing was', async() => {
        await apply('skipped');
        expect([asked('local_dimensions_apply_import_templates').length, heard]).toEqual([1, []]);
    });
});
