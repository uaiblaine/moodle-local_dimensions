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
 * Tests for the page's script round the workspace (amd/src/central/structure.js, with preferences.js and deeplink.js as they
 * are): the footer, the view and the place. The page's tabs and its context line are in pagetabs.test.ts.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {LAYOUT_EVENT} from '../../src/hubv2/selection';
import {amdPage} from './amdpage';

const call = jest.fn();
const reloadPane = jest.fn();
const hide = jest.fn();
const watchWorkspace = jest.fn();

const amd = amdPage({
    'core/ajax': {'__esModule': true, 'default': {call: (requests: {args: unknown}[]) => requests.map((one) => call(one))}},
    'core/pending': {'__esModule': true, 'default': class {
        resolve = jest.fn();
    }},
    'local_dimensions/central/errors': {notifyError: jest.fn()},
    'local_dimensions/central/tabs': {
        reloadPane,
        paneArgs: (pane: HTMLElement) => ({...pane.dataset}),
    },
    'local_dimensions/central/action_footer': {hide},
    'local_dimensions/central/context': {watchWorkspace},
});

const {init, showView, showFramework} = amd('local_dimensions/central/structure') as {
    init: () => void,
    showView: (view: string) => void,
    showFramework: (pane: HTMLElement, id: number) => Promise<void>,
};
const {init: seed, saveDisplay} = amd('local_dimensions/central/preferences') as {
    init: (state: unknown) => void,
    saveDisplay: (partial: unknown) => void,
};

const PAGE = '/local/dimensions/central.php';
const pane = (): HTMLElement => document.querySelector<HTMLElement>('[data-tab-content]') as HTMLElement;
const address = (): Record<string, string> => Object.fromEntries(new URL(window.location.href).searchParams);

/**
 * The tab as the page has it: core's pane is one element, with the tab's name and the page's data on it.
 *
 * @param {string} shown Its class when it is the tab shown.
 * @param {string} more What else the pane carries.
 * @returns {void}
 */
const tab = (shown = 'active', more = ''): void => {
    document.body.innerHTML = `<div class="tab-pane ${shown}" data-tab-content="structure" data-view="map" ${more}>
        <div data-region="structure" data-frameworkid="7" data-contexttype="coursecat" data-categoryid="4" data-view="both"></div>
    </div>`;
};

/**
 * The display preferences written since the last time, each as it was sent.
 *
 * @returns {Array} The values.
 */
const written = (): unknown[] => {
    jest.advanceTimersByTime(1000);
    const values = call.mock.calls.map(([{args}]) => JSON.parse(args.preferences[0].value));
    call.mockClear();
    return values;
};

beforeEach(() => {
    jest.useFakeTimers();
    [call, reloadPane, hide, watchWorkspace].forEach((mock) => mock.mockReset());
    call.mockResolvedValue(null);
    window.history.replaceState(null, '', PAGE);
    seed({display: {structure: {view: 'both', lens: 'rules', showhidden: true}, panels: {planslist: false}}});
});
afterEach(() => jest.useRealTimers());

describe('the tab as it is drawn', () => {
    it('hides the footer, which has a learning plan\'s actions, unless the person has left it for that plan', () => {
        tab();
        init();
        expect(hide).toHaveBeenCalledTimes(1);
        tab('');
        init();
        expect(hide).toHaveBeenCalledTimes(1);
    });

    it('takes the framework and the view that the server settled on, and writes the place in the address', () => {
        tab();
        init();
        expect([pane().dataset.frameworkid, pane().dataset.view]).toEqual(['7', 'both']);
        expect(address()).toEqual({frameworkid: '7', contexttype: 'coursecat', categoryid: '4'});
        window.history.replaceState(null, '', PAGE);
        tab('active', 'data-locked="1"');
        init();
        expect(address()).toEqual({frameworkid: '7'});
    });

    it('has the workspace waited for from each drawing of the tab', () => {
        tab();
        init();
        init();
        expect(watchWorkspace).toHaveBeenCalledTimes(2);
    });
});

describe('the view', () => {
    it('is told to the workspace and written down, and nothing is drawn again', () => {
        const heard = jest.fn();
        const hear = (event: Event): void => heard((event as CustomEvent).detail);
        document.addEventListener(LAYOUT_EVENT, hear);
        tab();
        init();
        showView('outline');
        expect(heard.mock.calls).toEqual([[{layout: 'outline'}]]);
        expect([pane().dataset.view, address().view]).toEqual(['outline', 'outline']);
        expect((written()[0] as {structure: {view: string}}).structure.view).toBe('outline');
        // The one shown already, and what is no view, the classic list of before included.
        ['outline', 'list', '', 'canvas'].forEach(showView);
        expect([heard.mock.calls.length, pane().dataset.view, written()]).toEqual([1, 'outline', []]);
        expect(reloadPane).not.toHaveBeenCalled();
        document.removeEventListener(LAYOUT_EVENT, hear);
    });
});

describe('another framework', () => {
    it('is named with the answer: a reload that fails leaves the old one everywhere', async() => {
        tab();
        init();
        reloadPane.mockRejectedValueOnce(new Error('Failed to fetch'));
        await expect(showFramework(pane(), 9)).rejects.toThrow('Failed to fetch');
        expect([pane().dataset.frameworkid, address().frameworkid, written()]).toEqual(['7', '7', []]);
        reloadPane.mockImplementationOnce(async(where, args, {commit}) => commit());
        await showFramework(pane(), 9);
        expect(reloadPane.mock.calls[1][1]).toMatchObject({frameworkid: 9, competencyid: 0});
        expect([pane().dataset.frameworkid, address().frameworkid, written()])
            .toEqual(['9', undefined, [expect.objectContaining({frameworkid: 9})]]);
    });
});

describe('a write of the display', () => {
    it('has what was chosen, and nothing of the classic hub', () => {
        saveDisplay({structure: {showhidden: false}});
        const [sent] = written() as Record<string, Record<string, unknown>>[];
        expect(sent.structure).toEqual({tax: false, id: false, rule: true, showhidden: false, view: 'both'});
        expect(sent.panels).toEqual({planslist: false, plansdetail: true});
        expect(Object.keys(sent)).not.toEqual(expect.arrayContaining(['classic']));
        expect(sent).not.toHaveProperty('frameworksshowhidden');
        // Nobody has closed the line about the classic view: the server keeps its mark.
        expect(sent).not.toHaveProperty('classicgone');
    });

    it('takes the mark of the classic view away once its line is closed', () => {
        saveDisplay({classicgone: false});
        expect(written()).toEqual([expect.objectContaining({classicgone: false})]);
    });
});
