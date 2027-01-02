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
 * Tests for the page's script around the Learning plans tab (amd/src/central/plans.js over the real template, with context.js,
 * deeplink.js and preferences.js as they are): where the tab is, in the pane, the address and the saved preference.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {amdPage} from '../hubv2/amdpage';
import {drawn, strings} from './templates';

type Place = {templateid: number, whole?: boolean, contexttype?: string, category?: object | null};

const PAGE = '/local/dimensions/central.php';
const ARTS = {id: 5, name: 'Arts', ownname: 'Arts', frameworkcount: 2, templatecount: 3, hidden: false};
const call = jest.fn();
const reloadPane = jest.fn();
let init: () => void;
let keepPlace: (place: Place) => void;
let showContext: (type: string, category: object | null) => Promise<void>;
let saveNav: (partial: object) => void;
let saveDisplay: (partial: object) => void;
let nav: () => Record<string, unknown>;

const one = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector) as T;
const pane = (name = 'plans'): DOMStringMap => one(`[data-tab-content="${name}"]`).dataset;
const address = (): Record<string, string> => Object.fromEntries(new URL(window.location.href).searchParams);
const covered = (): boolean => one('[data-region="contextbar"]').classList.contains('d-none');

/** What was written of a preference since the last time, the last value sent. */
const written = (name: string): Record<string, unknown> | undefined => {
    jest.advanceTimersByTime(1000);
    const sent = call.mock.calls.map(([{args}]) => args.preferences[0]).filter((each) => each.name.endsWith(name));
    call.mockClear();
    return sent.length ? JSON.parse(sent[sent.length - 1].value) : undefined;
};

/** What the server answers of the tab. */
const answer = (told: object): string => drawn('local_dimensions/central/plans', {
    contexttype: 'system', selectedcategoryid: 0, wholesite: 1, templateid: 9, linkgone: false, plansprops: '{}',
    wayout: {}, frame: {}, react: () => '', ...told,
});

/**
 * Open the page, with the tab drawn.
 *
 * @param {object} asked What its panes carry.
 * @param {object} told What the server answers of the tab.
 * @param {object} seed What the page's store is given besides.
 * @param {string} shown The tab shown.
 * @returns {void}
 */
const open = (asked: Record<string, string | number> = {}, told: object = {}, seed: object = {}, shown = 'plans'): void => {
    const data = {contexttype: 'system', categoryid: 0, locked: 0, frameworkid: 7, templateid: 9, wholesite: 1, ...asked};
    const carried = Object.entries(data).map(([name, value]) => `data-${name}="${value}"`).join(' ');
    document.body.innerHTML = `
        <div class="d-flex" data-region="contextbar" data-contexttype="${data.contexttype}">
            <button data-action="context" data-context="system"></button>
            <button data-action="context" data-context="coursecat"></button>
            <div data-region="category-wrapper"><select data-region="category-select"><option value="0"></option></select></div>
        </div>
        <div class="dynamictabs"><ul role="tablist"></ul>
            ${['structure', 'plans'].map((name) => `<div class="tab-pane ${name === shown ? 'active' : ''}"
                data-tab-content="${name}" ${carried}>${name === 'plans' ? answer(told) : ''}</div>`).join('')}
        </div>`;
    const amd = amdPage({
        'core/ajax': {'__esModule': true, 'default': {call: (requests: unknown[]) => requests.map((request) => call(request))}},
        'core/form-autocomplete': {enhance: () => Promise.resolve()},
        'core/pending': {'__esModule': true, 'default': class {
            resolve = jest.fn();
        }},
        'core/str': strings,
        'local_dimensions/central/category_datasource': {known: () => null},
        'local_dimensions/central/errors': {notifyError: jest.fn()},
        'local_dimensions/central/tabs': {reloadPane, paneArgs: (each: HTMLElement) => ({...each.dataset})},
    });
    const preferences = amd('local_dimensions/central/preferences') as Record<string, (given?: object) => Record<string, unknown>>;
    preferences.init({nav: {tab: shown, templateid: 9, ...data, locked: undefined, wholesite: data.wholesite === 1}, ...seed});
    [saveNav, saveDisplay, nav] = [preferences.saveNav, preferences.saveDisplay, preferences.getNav];
    const context = amd('local_dimensions/central/context');
    showContext = context.showContext as typeof showContext;
    (context.init as () => void)();
    ({init, keepPlace} = amd('local_dimensions/central/plans') as {init: () => void, keepPlace: (place: Place) => void});
    init();
    written('');
};

beforeEach(() => {
    jest.useFakeTimers();
    [call, reloadPane].forEach((mock) => mock.mockReset());
    call.mockResolvedValue(null);
    reloadPane.mockImplementation(async(where, args, options) => options?.commit?.());
    window.history.replaceState(null, '', `${PAGE}#structure`);
});
afterEach(() => jest.useRealTimers());

describe('the tab as it is drawn', () => {
    it('names the whole site and the template the server opened, in the pane and in the address', () => {
        open({templateid: 4}, {templateid: 9});
        expect(pane()).toMatchObject({templateid: '9', wholesite: '1', contexttype: 'system', categoryid: '0'});
        expect(address()).toEqual({tab: 'plans', templateid: '9', wholesite: '1'});
        // Core opens the fragment's tab before any other.
        expect(window.location.hash).toBe('#plans');
        // Nobody chose anything.
        expect(written('nav')).toBeUndefined();
    });

    it('names a context whole, for whoever has another one saved', () => {
        open({wholesite: 0}, {wholesite: 0, contexttype: 'coursecat', selectedcategoryid: 5});
        expect(address()).toEqual({tab: 'plans', templateid: '9', wholesite: '0', contexttype: 'coursecat', categoryid: '5'});
        expect(pane()).toMatchObject({wholesite: '0', contexttype: 'coursecat', categoryid: '5'});
    });

    it('takes the whole site where the category it asked for is none', () => {
        open({wholesite: 0, contexttype: 'coursecat', categoryid: 99}, {contexttype: 'coursecat', selectedcategoryid: 0});
        expect(pane()).toMatchObject({wholesite: '1', categoryid: '0'});
        expect(address()).toEqual({tab: 'plans', templateid: '9', wholesite: '1'});
    });

    it('leaves the context that the Competencies tab wrote in the address, over the whole site', () => {
        window.history.replaceState(null, '', `${PAGE}?frameworkid=7&contexttype=coursecat&categoryid=5`);
        open();
        expect(address()).toEqual({
            frameworkid: '7', contexttype: 'coursecat', categoryid: '5', tab: 'plans', templateid: '9', wholesite: '1',
        });
    });

    it('names the template alone where the page is locked to its category', () => {
        window.history.replaceState(null, '', `${PAGE}?pagecontextid=12`);
        open({locked: 1, wholesite: 0, contexttype: 'coursecat', categoryid: 5},
            {wholesite: 0, contexttype: 'coursecat', selectedcategoryid: 5});
        expect(address()).toEqual({pagecontextid: '12', templateid: '9'});
    });

    it('goes on asking for a template that is not here, so that the page\'s second drawing tells it too', () => {
        open({templateid: 99}, {templateid: 9, linkgone: true});
        expect(pane().templateid).toBe('99');
        expect(address().templateid).toBe('9');
        keepPlace({templateid: 9});
        expect(pane().templateid).toBe('9');
    });

    it('takes the template out of the address where there is none', () => {
        window.history.replaceState(null, '', `${PAGE}?templateid=99`);
        open({templateid: 99}, {templateid: 0});
        expect(address()).toEqual({tab: 'plans', wholesite: '1'});
    });

    it('writes no address once the person has left it', () => {
        open({}, {}, {}, 'structure');
        expect([address(), window.location.hash]).toEqual([{}, '#structure']);
        expect(pane().templateid).toBe('9');
    });

    it('has the page\'s own line covered, until no workspace comes in it', () => {
        open();
        expect(covered()).toBe(true);
        jest.advanceTimersByTime(10000);
        expect([one('[data-region="plans"]').dataset.slow, covered()]).toEqual(['1', true]);
        jest.advanceTimersByTime(10000);
        expect([one('[data-region="plans"]').dataset.stalled, covered()]).toEqual(['1', false]);
        // Control: with a workspace in it.
        open();
        one('[data-region="hubv2"]').innerHTML = '<div data-region="hub-bar"></div>';
        jest.advanceTimersByTime(60000);
        expect([one('[data-region="plans"]').dataset.stalled, covered()]).toEqual([undefined, true]);
    });
});

describe('where the workspace has gone', () => {
    it('is kept of another template, and of nothing else', () => {
        open();
        keepPlace({templateid: 4});
        expect([pane().templateid, pane().wholesite, address().templateid]).toEqual(['4', '1', '4']);
        expect(written('nav')).toMatchObject({templateid: 4, wholesite: true, contexttype: 'system', frameworkid: 7});
        expect(reloadPane).not.toHaveBeenCalled();
    });

    it('is kept of a category, which both tabs then share', () => {
        open();
        keepPlace({templateid: 4, contexttype: 'coursecat', category: ARTS});
        expect(pane()).toMatchObject({wholesite: '0', contexttype: 'coursecat', categoryid: '5', templateid: '4'});
        expect(pane('structure')).toMatchObject({contexttype: 'coursecat', categoryid: '5', frameworkid: '0'});
        expect(one('[data-region="contextbar"]').dataset).toMatchObject({contexttype: 'coursecat', categoryid: '5'});
        expect(address()).toEqual({tab: 'plans', templateid: '4', wholesite: '0', contexttype: 'coursecat', categoryid: '5'});
        expect(written('nav')).toMatchObject({
            templateid: 4, wholesite: false, contexttype: 'coursecat', categoryid: 5, frameworkid: 0,
        });
        expect(reloadPane).not.toHaveBeenCalled();
    });

    it('is kept of the whole site, and leaves the context of the other tab as it is', () => {
        open({wholesite: 0, contexttype: 'coursecat', categoryid: 5},
            {wholesite: 0, contexttype: 'coursecat', selectedcategoryid: 5});
        keepPlace({templateid: 4, whole: true});
        expect(pane()).toMatchObject({wholesite: '1', contexttype: 'coursecat', categoryid: '5', templateid: '4'});
        expect(pane('structure')).toMatchObject({contexttype: 'coursecat', categoryid: '5', frameworkid: '7'});
        expect(address()).toMatchObject({wholesite: '1', templateid: '4'});
        expect(written('nav')).toMatchObject({wholesite: true, contexttype: 'coursecat', categoryid: 5, frameworkid: 7});
    });

    it('is never the whole site, nor another context, where the page is locked, and what was saved before stays', () => {
        const before = {contexttype: 'system', categoryid: 0, wholesite: true};
        open({locked: 1, wholesite: 0, contexttype: 'coursecat', categoryid: 5},
            {wholesite: 0, contexttype: 'coursecat', selectedcategoryid: 5}, {lockedcontext: true, storedcontext: before});
        keepPlace({templateid: 4, whole: true});
        keepPlace({templateid: 4, contexttype: 'system', category: null});
        expect(pane()).toMatchObject({wholesite: '0', contexttype: 'coursecat', categoryid: '5', templateid: '4'});
        expect(nav()).toMatchObject({wholesite: false, contexttype: 'coursecat'});
        expect(written('nav')).toMatchObject({templateid: 4, ...before});
        saveNav({tab: 'structure'});
        expect(written('nav')).toMatchObject(before);
        // Control: another saved before.
        open({locked: 1, wholesite: 0}, {wholesite: 0}, {lockedcontext: true, storedcontext: {...before, wholesite: false}});
        keepPlace({templateid: 4});
        expect(written('nav')).toMatchObject({wholesite: false});
    });
});

describe('another context', () => {
    it('chosen in the Competencies tab leaves the template open over the whole site, and no other', async() => {
        open({}, {}, {}, 'structure');
        await showContext('coursecat', ARTS);
        expect(pane()).toMatchObject({wholesite: '1', templateid: '9', contexttype: 'coursecat', categoryid: '5'});
        expect(written('nav')).toMatchObject({wholesite: true, templateid: 9, contexttype: 'coursecat', frameworkid: 0});

        open({wholesite: 0}, {wholesite: 0}, {}, 'structure');
        await showContext('coursecat', ARTS);
        expect(pane()).toMatchObject({wholesite: '0', templateid: '0', categoryid: '5'});
        expect(written('nav')).toMatchObject({wholesite: false, templateid: 0, categoryid: 5});
    });

    it('is written nowhere when the tab it was asked for in refuses it', async() => {
        open({}, {}, {}, 'structure');
        reloadPane.mockRejectedValue(new Error('refused'));
        await expect(showContext('coursecat', ARTS)).rejects.toThrow('refused');
        expect([pane().categoryid, written('nav')]).toEqual(['0', undefined]);
    });

    it('chosen in the page\'s own line is what the Learning plans tab shows, when it is the one shown', () => {
        open();
        one('[data-context="coursecat"]').click();
        expect(pane()).toMatchObject({wholesite: '0', contexttype: 'coursecat', templateid: '0'});
        expect(written('nav')).toMatchObject({wholesite: false, contexttype: 'coursecat', templateid: 0});
        // Control: under the other tab, the whole site stays.
        open({}, {}, {}, 'structure');
        one('[data-context="coursecat"]').click();
        expect(pane()).toMatchObject({wholesite: '1', contexttype: 'coursecat', templateid: '9'});
        expect(written('nav')).toMatchObject({wholesite: true, templateid: 9});
    });
});

describe('the choices of the tab', () => {
    const CHOSEN = {sort: 'due', outlinewidth: 300, panelwidth: 500, panelhidden: false};

    it('are written only by the write that follows each, in a section of their own', () => {
        open({}, {}, {display: {plans: CHOSEN, structure: {lens: 'rules'}}});
        saveDisplay({plansshowdisabled: true});
        expect(written('display')).toMatchObject({plansshowdisabled: true, plans: {}});
        saveDisplay({plansshowdisabled: false});
        expect(Object.keys(written('display')?.plans as object)).toEqual([]);
        saveDisplay({plans: {outlinewidth: 320}});
        const sent = written('display') as Record<string, object>;
        expect(sent.plans).toEqual({outlinewidth: 320});
        // The other tab's width of the same name was not chosen.
        expect(sent.structure).not.toHaveProperty('outlinewidth');
        saveDisplay({structure: {panelwidth: 400}});
        expect((written('display') as Record<string, object>).plans).toEqual({});
    });

    it('know no order but two, and nothing of the switches that are gone', () => {
        open({}, {}, {display: {plans: {sort: 'date'}, panels: {planslist: false}, planslist: {id: true}}});
        saveDisplay({plans: {panelhidden: true}});
        const sent = written('display') as Record<string, object>;
        expect(sent.plans).toEqual({panelhidden: true});
        ['panels', 'planslist', 'plansdetail'].forEach((name) => expect(sent).not.toHaveProperty(name));
    });
});
