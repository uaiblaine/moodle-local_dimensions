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
 * Tests for the hub's two tabs as the page opens and as they are changed: which one is open (templates/central/tab_hash.mustache),
 * the page's context line (amd/src/central/context.js) and the footer (amd/src/central/action_footer.js).
 *
 * The strip is core's: its own amd/src/dynamic_tabs.js and Bootstrap's Tab run over the markup of its template, and only the
 * server is made up.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'fs';
import {join} from 'path';
import {PLUGIN, amdPage} from './amdpage';

jest.requireActual('bootstrap/js/dist/tab');

type Name = 'structure' | 'plans';

const PAGE = '/local/dimensions/central.php';
const NAMES: Name[] = ['structure', 'plans'];

/** What the server answers of a tab, by its name; it rejects for one that cannot be read. */
let getContent: jest.Mock;
const call = jest.fn();
let footer: {show: (html: string, dispatch: () => void) => void};
let structure: {init: () => void};
let tabs: {reloadPane: (pane: HTMLElement, args?: unknown, options?: object) => Promise<void>};
/** How long a tab's own script takes to run once it is drawn, in milliseconds. */
let startsIn = 0;

/** A tab as the server draws it. The workspace has no bar until a test puts one there. */
const DRAWN: Record<Name, string> = {
    structure: '<div data-region="structure" data-frameworkid="7" data-contexttype="system" data-view="both"></div>',
    plans: '<div data-region="plans">Plans</div>',
};

/**
 * What the tab's own script does once it is drawn.
 *
 * @param {string} name The tab.
 * @returns {void}
 */
const start = (name: string): void => {
    if (name === 'structure') {
        structure.init();
    } else if (document.querySelector('.tab-pane.active [data-region="plans"]')) {
        footer.show('<button data-action="delete-template">Delete template</button>', () => undefined);
    }
};

/**
 * Open the page.
 *
 * @param {string} drawn The tab the server drew, by the address or the saved visit.
 * @param {string} hash The fragment of the address.
 * @param {string} disabled The tab the viewer may not open, if any.
 * @returns {Promise<void>}
 */
const open = async(drawn: Name, hash = '', disabled = ''): Promise<void> => {
    window.history.replaceState(null, '', `${PAGE}?x=1${hash}`);
    document.body.innerHTML = `
        <div class="d-flex ${drawn === 'structure' ? 'd-none' : ''}" data-region="contextbar" data-contexttype="system"
            data-systemframeworkcount="3" data-systemtemplatecount="8">
            <div data-region="context-count"><strong data-region="count-value">3</strong>
                <span data-mode="structure">structures</span><span data-mode="plans" hidden>plans</span></div>
            <button data-action="refresh">Refresh</button>
        </div>
        <div class="dynamictabs"><ul class="nav nav-tabs" role="tablist">${NAMES.map((name) => `<li class="nav-item">
            <a class="nav-link ${name === drawn ? 'active' : ''} ${name === disabled ? 'disabled' : ''}" id="${name}-tab"
                data-bs-toggle="tab" href="#${name}" role="tab" aria-controls="${name}">${name}</a></li>`).join('')}</ul>
        <div class="tab-content">${NAMES.map((name) => `<div id="${name}"
            class="tab-pane fade ${name === drawn ? 'show active' : ''}" role="tabpanel"
            aria-labelledby="${name}-tab" data-tab-content="${name}" data-tab-class="${name}"
            >${name === drawn ? DRAWN[name] : ''}</div>`).join('')}</div></div>
        <div role="status" data-region="tab-status" data-loading="Loading"></div>
        <div id="sticky-footer"></div>`;
    const template = readFileSync(join(PLUGIN, 'templates/central/tab_hash.mustache'), 'utf8');
    const [, script] = template.match(/<script>(.*)<\/script>/s) ?? [];
    // eslint-disable-next-line no-new-func
    new Function(script.replace('{{activetab}}', drawn))();

    const amd = amdPage({
        'jquery': {'__esModule': true, 'default': {parseHTML: () => []}},
        'core/ajax': {'__esModule': true, 'default': {call: (requests: {args: unknown}[]) => requests.map((one) => call(one))}},
        'core/form-autocomplete': {enhance: jest.fn()},
        'core/fragment': {processCollectedJavascript: (js: string) => js},
        'core/loadingicon': {addIconToContainer: async(pane: HTMLElement) => pane.prepend(document.createElement('span'))},
        'core/local/repository/dynamic_tabs': {getContent: (name: string) => getContent(name)},
        'core/notification': {'__esModule': true, 'default': {exception: jest.fn()}},
        'core/page_title': {prependPageTitle: jest.fn()},
        'core/pending': {'__esModule': true, 'default': class {
            resolve = jest.fn();
        }},
        'core/sticky-footer': {enableStickyFooter: jest.fn(), disableStickyFooter: jest.fn()},
        'core/str': {getString: async(key: string) => key},
        'core/templates': {'__esModule': true, 'default': {
            renderForPromise: async(name: Name) => ({html: DRAWN[name], js: name}),
            replaceNodeContents: async(pane: HTMLElement, html: string) => {
                pane.innerHTML = html;
                if (startsIn) {
                    setTimeout(() => start(pane.id), startsIn);
                } else {
                    start(pane.id);
                }
            },
        }},
        'core_form/changechecker': {isAnyWatchedFormDirty: () => false, resetAllFormDirtyStates: jest.fn()},
        'local_dimensions/central/category_datasource': {known: () => null},
        'local_dimensions/central/errors': {notifyError: jest.fn()},
    });
    (amd('local_dimensions/central/preferences') as {init: (state: unknown) => void}).init({nav: {tab: drawn}});
    footer = amd('local_dimensions/central/action_footer') as unknown as typeof footer;
    structure = amd('local_dimensions/central/structure') as unknown as typeof structure;
    tabs = amd('local_dimensions/central/tabs') as unknown as typeof tabs;
    ['local_dimensions/central/context', 'local_dimensions/central/action_footer', 'core/dynamic_tabs'].forEach((name) => {
        (amd(name) as {init: () => void}).init();
    });
    start(drawn);
    await jest.advanceTimersByTimeAsync(1000);
};

/**
 * Press a tab, and let what follows come.
 *
 * @param {string} name The tab.
 * @returns {Promise<void>}
 */
const press = async(name: Name): Promise<void> => {
    (document.getElementById(`${name}-tab`) as HTMLElement).click();
    await jest.advanceTimersByTimeAsync(1000);
};

/**
 * The tabs that are open: by the strip, by the panes, and by the address.
 *
 * @returns {string[]} The three.
 */
const opened = (): string[] => [
    [...document.querySelectorAll('.nav-link.active')].map((tab) => tab.id.replace('-tab', '')).join('+'),
    [...document.querySelectorAll('.tab-pane.active.show')].map((pane) => pane.id).join('+'),
    window.location.hash,
];

const line = (): HTMLElement => document.querySelector('[data-region="contextbar"]') as HTMLElement;
const covered = (): boolean => line().classList.contains('d-none');
const actions = (): number => document.querySelectorAll('#sticky-footer [data-action]').length;
const savedTabs = (): string[] => call.mock.calls.map(([{args}]) => JSON.parse(args.preferences[0].value).tab);
const cannotBeRead = (name: Name): void => {
    getContent.mockImplementation((asked: Name) => (asked === name ? Promise.reject(new Error('Failed to fetch')) : answer(asked)));
};

/**
 * What the server answers of a tab that can be read.
 *
 * @param {string} name The tab.
 * @returns {Promise<object>} Its content.
 */
const answer = async(name: Name): Promise<unknown> => ({template: name, content: '{}', javascript: ''});

beforeEach(() => {
    jest.useFakeTimers();
    getContent = jest.fn(answer);
    startsIn = 0;
    call.mockReset();
    call.mockResolvedValue(null);
});
afterEach(() => jest.useRealTimers());

describe('the tab the page opens on', () => {
    it.each<[string, Name, string, string, Name]>([
        ['the one drawn, with no fragment', 'plans', '', '', 'plans'],
        ['the one drawn, which the fragment names too', 'plans', '#plans', '', 'plans'],
        ['the one drawn, with the Structures tab of before in the fragment', 'plans', '#frameworks', '', 'plans'],
        ['the one drawn, with that fragment and Competencies drawn', 'structure', '#frameworks', '', 'structure'],
        ['the one drawn, with an anchor of the page in the fragment', 'plans', '#maincontent', '', 'plans'],
        ['the one drawn, when the fragment names a tab the viewer may not open', 'structure', '#plans', 'plans', 'structure'],
        ['the one the fragment names, with Learning plans drawn', 'plans', '#structure', '', 'structure'],
        ['the one the fragment names, with Competencies drawn', 'structure', '#plans', '', 'plans'],
    ])('is one alone: %s', async(told, drawn, hash, disabled, shown) => {
        await open(drawn, hash, disabled);
        expect(opened()).toEqual([shown, shown, `#${shown}`]);
        expect(window.location.search).toContain('x=1');
        expect(getContent.mock.calls).toEqual([[shown]]);
        // The page's line is covered for the workspace of either, and ready with the number of the one shown.
        expect([covered(), actions()]).toEqual([true, shown === 'plans' ? 1 : 0]);
        expect(document.querySelector('[data-region="count-value"]')).toHaveTextContent(shown === 'plans' ? '8' : '3');
        // The next visit opens on it; nothing is written for the one that was saved.
        expect(savedTabs()).toEqual(shown === drawn ? [] : [shown]);
    });

    it('can be left for the other, and come back to', async() => {
        await open('plans', '#frameworks');
        await press('structure');
        // The address too: core opens the fragment's tab as the page is loaded again.
        expect(opened()).toEqual(['structure', 'structure', '#structure']);
        await press('plans');
        expect(opened()).toEqual(['plans', 'plans', '#plans']);
        expect(savedTabs()).toEqual(['structure', 'plans']);
    });
});

describe('the address of a tab that is left', () => {
    it('keeps nothing that the Learning plans tab wrote, and all that the Competencies tab did', async() => {
        await open('plans', '#plans');
        const own = 'frameworkid=7&contexttype=system&categoryid=0';
        window.history.replaceState(null, '', `${PAGE}?${own}&tab=plans&templateid=9&wholesite=1#plans`);
        await press('structure');
        expect(window.location.search).toBe(`?${own}`);
        // Control: a link to the Competencies tab keeps its name.
        await press('plans');
        window.history.replaceState(null, '', `${PAGE}?${own}&tab=structure#plans`);
        await press('structure');
        expect(window.location.search).toBe(`?${own}&tab=structure`);
    });
});

describe('a Learning plans tab that does not come', () => {
    it('has the page\'s own line back after a while, read or not, and not when its workspace did', async() => {
        await open('structure');
        cannotBeRead('plans');
        await press('plans');
        expect([covered(), document.querySelector('[data-region="plans"]')]).toEqual([true, null]);
        await jest.advanceTimersByTimeAsync(20000);
        expect(covered()).toBe(false);

        const region = (): HTMLElement => document.querySelector('.tab-pane.active [data-region="plans"]') as HTMLElement;
        await open('plans');
        await jest.advanceTimersByTimeAsync(20000);
        expect([covered(), region().dataset.slow, region().dataset.stalled]).toEqual([false, '1', '1']);

        await open('plans');
        region().innerHTML = '<div data-region="hub-bar"></div>';
        await jest.advanceTimersByTimeAsync(60000);
        expect([covered(), region().dataset.slow, region().dataset.stalled]).toEqual([true, undefined, undefined]);
    });
});

describe('a Competencies tab that does not come', () => {
    it('has the page\'s own line back after a while when it could not be read, and is drawn again from there', async() => {
        await open('plans');
        cannotBeRead('structure');
        await press('structure');
        expect(document.querySelector('[data-region="structure"]')).toBeNull();
        expect(covered()).toBe(true);
        await jest.advanceTimersByTimeAsync(20000);
        expect(covered()).toBe(false);

        getContent.mockImplementation(answer);
        (line().querySelector('[data-action="refresh"]') as HTMLElement).click();
        await jest.advanceTimersByTimeAsync(1000);
        expect(document.querySelector('.tab-pane.active [data-region="structure"]')).not.toBeNull();
        expect(covered()).toBe(true);
    });

    it.each([
        ['before', 0], ['after', 50],
    ])('gives the focus to what it drew, when the line is covered %s Refresh is done', async(told, late) => {
        await open('plans');
        cannotBeRead('structure');
        await press('structure');
        await jest.advanceTimersByTimeAsync(20000);
        getContent.mockImplementation(answer);
        startsIn = late;
        const button = line().querySelector('[data-action="refresh"]') as HTMLElement;
        button.focus();
        button.click();
        // A browser takes the focus from a control as it is disabled; jsdom leaves it there, and blurs an enabled one alone.
        button.disabled = false;
        button.blur();
        button.disabled = true;
        expect(document.activeElement).toBe(document.body);
        await jest.advanceTimersByTimeAsync(1000);
        expect(covered()).toBe(true);
        expect(document.activeElement).toBe(document.querySelector('.tab-pane.active [data-region="structure"]'));
    });

    it('is waited for anew each time it is gone to', async() => {
        await open('plans');
        cannotBeRead('structure');
        await press('structure');
        await jest.advanceTimersByTimeAsync(15000);
        await press('plans');
        await press('structure');
        await jest.advanceTimersByTimeAsync(15000);
        expect(covered()).toBe(true);
        await jest.advanceTimersByTimeAsync(5000);
        expect(covered()).toBe(false);
        // Left with the line back, and come back to: it is covered again while the tab is read.
        await press('plans');
        await press('structure');
        expect(covered()).toBe(true);
    });

    it('has the line back when it was read and no workspace came in it, and not when one did', async() => {
        await open('structure');
        const region = (): HTMLElement => document.querySelector('.tab-pane.active [data-region="structure"]') as HTMLElement;
        await jest.advanceTimersByTimeAsync(18000);
        expect([covered(), region().dataset.stalled]).toEqual([true, undefined]);
        await jest.advanceTimersByTimeAsync(2000);
        expect([covered(), region().dataset.stalled]).toEqual([false, '1']);

        await open('structure');
        region().innerHTML = '<div data-region="hub-bar"></div>';
        await jest.advanceTimersByTimeAsync(60000);
        expect([covered(), region().dataset.stalled]).toEqual([true, undefined]);
    });

    it('says that it takes long before the wait is over, where the workspace is and nowhere else', async() => {
        await open('structure');
        const region = (): DOMStringMap =>
            (document.querySelector('.tab-pane.active [data-region="structure"]') as HTMLElement).dataset;
        await jest.advanceTimersByTimeAsync(8000);
        expect(region().slow).toBeUndefined();
        await jest.advanceTimersByTimeAsync(2000);
        expect([region().slow, region().stalled, covered()]).toEqual(['1', undefined, true]);

        await open('structure');
        document.querySelector('[data-region="structure"]')?.insertAdjacentHTML('beforeend', '<div data-region="hub-bar"></div>');
        await jest.advanceTimersByTimeAsync(60000);
        expect(region().slow).toBeUndefined();
    });

    it('leaves nothing of the plan in the footer', async() => {
        await open('plans');
        expect(actions()).toBe(1);
        // A press of the tab shown is no change of tab.
        await press('plans');
        expect(actions()).toBe(1);
        cannotBeRead('structure');
        await press('structure');
        expect(actions()).toBe(0);
        await press('plans');
        expect(actions()).toBe(1);
    });
});

describe('a tab that is read again', () => {
    const status = (): string => document.querySelector('[data-region="tab-status"]')?.textContent ?? '';
    const pane = (name: Name): HTMLElement => document.getElementById(name) as HTMLElement;
    const reload = (name: Name, options = {}): Promise<void> => tabs.reloadPane(pane(name), undefined, options);
    const at = (name: Name): string => pane(name).style.getPropertyValue('--local-dimensions-loading-at');

    /**
     * Have a pane be somewhere in the window, which is 768 px tall.
     *
     * @param {string} name The tab.
     * @param {number} top Its top.
     * @param {number} bottom Its bottom.
     * @returns {void}
     */
    const stands = (name: Name, top: number, bottom: number): void => {
        jest.spyOn(pane(name), 'getBoundingClientRect').mockReturnValue({top, bottom} as DOMRect);
    };

    it.each<Name>(['structure', 'plans'])('says so beside the panes, and no more once it is read: %s', async(name) => {
        await open(name);
        const reading = reload(name);
        expect([status(), pane(name).getAttribute('aria-busy')]).toEqual(['Loading', 'true']);
        // What is in a busy pane may be held back from whoever listens, and goes with what is replaced.
        expect(pane(name).contains(document.querySelector('[data-region="tab-status"]'))).toBe(false);
        await reading;
        expect([status(), pane(name).hasAttribute('aria-busy')]).toEqual(['', false]);
    });

    it('says nothing of one that is read quietly, nor once it could not be read', async() => {
        await open('plans');
        const reading = reload('plans', {quiet: true});
        expect(status()).toBe('');
        await reading;
        getContent.mockRejectedValue(new Error('Failed to fetch'));
        await expect(reload('plans')).rejects.toThrow('Failed to fetch');
        expect([status(), at('plans')]).toEqual(['', '']);
    });

    it('says so of one that is not covered, for a button that turns by itself', async() => {
        await open('plans');
        const reading = reload('plans', {uncovered: true});
        const covered = (): boolean => pane('plans').classList.contains('local-dimensions-central-tab-loading');
        expect([status(), covered(), at('plans'), pane('plans').getAttribute('aria-busy')]).toEqual(['Loading', false, '', 'true']);
        await reading;
        expect([status(), pane('plans').hasAttribute('aria-busy')]).toEqual(['', false]);
        // Control: any other is.
        const other = reload('plans');
        expect(covered()).toBe(true);
        await other;
        expect(covered()).toBe(false);
    });

    it('goes on saying it for the later of two', async() => {
        await open('plans');
        const answers: ((value: unknown) => void)[] = [];
        getContent.mockImplementation(() => new Promise((resolve) => {
            answers.push(resolve);
        }));
        const [first, second] = [reload('plans'), reload('plans')];
        answers[0](await answer('plans'));
        await first;
        expect(status()).toBe('Loading');
        answers[1](await answer('plans'));
        await second;
        expect(status()).toBe('');
    });

    /** Where a pane begins and ends, and where its spinner stands: whole in it; its foot below; its head past; out of it. */
    const PLACES = [[100, 300, '100px'], [168, 1768, '300px'], [-1000, 400, '1200px'], [900, 1500, '0px']] as const;

    it('has its spinner in the middle of what the window shows of it', async() => {
        await open('plans');
        for (const [top, bottom, middle] of PLACES) {
            stands('plans', top, bottom);
            const reading = reload('plans');
            expect(at('plans')).toBe(middle);
            await reading;
            expect(at('plans')).toBe('');
        }
    });
});
