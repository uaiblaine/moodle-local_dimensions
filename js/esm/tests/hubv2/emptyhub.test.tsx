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
 * Tests for the hub with no structure to show.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import {noteFocus, takeFocus} from '../../src/hubv2/barfocus';
import EmptyHub from '../../src/hubv2/EmptyHub';
import type {FormWindowProps} from '../../src/hubv2/FormWindow';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import type {Labels} from '../../src/hubv2/strings';
import type {EmptyProps} from '../../src/hubv2/types';
import {FRAME, WAY} from './frames';

const follow = jest.fn();
const showFramework = jest.fn().mockResolvedValue(undefined);
const toast = jest.fn().mockResolvedValue(undefined);
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({CATEGORY_PAGE: 25, searchCategories: jest.fn().mockResolvedValue([])}));
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: (name: string) => Promise.resolve({
        'local_dimensions/central/context': {follow},
        'local_dimensions/central/preferences': {getNav: () => ({showhiddencats: false})},
        'local_dimensions/central/structure': {showFramework, whenNothingIsOpen: (task: () => void) => task()},
        'local_dimensions/central/toast': {add: (...said: unknown[]) => toast(...said)},
    }[name] ?? {}),
}));

// The window over core's form has its own tests: here only what it is given, and what it hands on, count.
let shownform: FormWindowProps | null = null;
jest.mock('../../src/hubv2/FormWindow', () => ({
    __esModule: true,
    'default': (props: FormWindowProps) => {
        shownform = props;
        return null;
    },
}));

const labels = new Proxy({} as Labels, {
    get: (words, key) => (key === 'hubv2_empty_context' ? 'in {$a}' : String(key)),
});

/**
 * The tab around what is drawn.
 *
 * @param {object} props The props.
 * @returns {object} The tab.
 */
const Tab = ({children, stalled, competencyid}: {children: ReactNode, stalled?: string, competencyid?: string}): ReactNode => (
    <div data-tab-content="structure" data-competencyid={competencyid}>
        <div data-region="structure" data-testid="region" data-stalled={stalled}>{children}</div>
    </div>
);

/**
 * Let every answer arrive.
 *
 * @returns {Promise<void>}
 */
const settle = (): Promise<void> => act(async() => {
    for (let round = 0; round < 6; round++) {
        await Promise.resolve();
    }
});

beforeEach(() => {
    [follow, showFramework, toast].forEach((mock) => mock.mockClear());
    window.matchMedia = jest.fn().mockReturnValue({matches: false});
    takeFocus();
});

describe('the hub with no structure', () => {
    const SITE = {type: 'system' as const, id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false,
        cansystem: true, offershidden: false};
    const STRUCTURES = {contextid: 12, children: false, cancreate: true, canscalespage: true, scalesurl: '/scales'};
    const hub = (extra: Partial<EmptyProps> = {}, stalled?: string, competencyid?: string): ReactNode => (
        <Tab stalled={stalled} competencyid={competencyid}>
            <EmptyHub framework={null} context={SITE} wayout={WAY} frame={FRAME}
                structures={STRUCTURES} rtl={false} linkgone={false} labels={labels} {...extra} />
        </Tab>
    );
    const named = (name: string): HTMLElement | null => screen.queryByRole('button', {name});

    it('offers the first structure to whoever may make it, and to everybody the way on', async() => {
        const {rerender} = render(hub());
        expect(named('central_frameworks_new')).toBeInTheDocument();
        expect(named('hubv2_structures_import')).toBeInTheDocument();
        expect(screen.getByRole('link', {name: 'hubv2_structures_scales'})).toHaveAttribute('href', '/scales');
        rerender(hub({structures: {...STRUCTURES, cancreate: false, canscalespage: false}}));
        expect(named('central_frameworks_new')).toBeNull();
        expect(screen.queryByRole('link')).toBeNull();
        fireEvent.click(named('core:refresh') as HTMLElement);
        await settle();
        expect(showFramework).toHaveBeenCalledWith(expect.anything(), 0);
        // Its button goes with the drawing: the next workspace gives the focus to the structure there is, or says there is none.
        expect(takeFocus()).toBe('structure');
    });

    it('forgets that the list of the structures was asked for, having none', () => {
        render((
            <div className="tab-pane active" data-tab-content="structure" data-openlist="1" data-testid="pane">{hub()}</div>
        ));
        expect(screen.getByTestId('pane')).not.toHaveAttribute('data-openlist');
    });

    it('makes it in the context shown and shows it', async() => {
        render(hub());
        fireEvent.click(named('central_frameworks_new') as HTMLElement);
        await settle();
        expect(shownform?.args).toEqual({id: 0, contextid: 12});
        act(() => shownform?.onSaved({frameworkid: 42}, false));
        await settle();
        expect(showFramework).toHaveBeenCalledWith(expect.anything(), 42);
    });

    it('imports it in the same window, and says that one goes on whose window was closed', async() => {
        render(hub());
        fireEvent.click(named('hubv2_structures_import') as HTMLElement);
        await settle();
        expect([shownform?.args, shownform?.submit]).toEqual([{contextid: 12}, 'core:import']);
        const line = screen.getByRole('status');
        expect(line).toHaveTextContent(/^noframeworks$/);
        let ended: (() => void) | undefined;
        act(() => {
            ended = shownform?.onLeft?.();
            shownform?.onClose();
        });
        expect(line).toHaveTextContent('central_frameworks_importing');
        act(() => ended?.());
        expect(line).toHaveTextContent(/^noframeworks$/);
    });

    it('says that the import it was left with is over, in the line that said it went on, with the way to see it', async() => {
        render(hub());
        fireEvent.click(named('hubv2_structures_import') as HTMLElement);
        await settle();
        const imported = shownform as unknown as FormWindowProps;
        expect(named('hubv2_import_show')).toBeNull();
        act(() => imported.onClose());
        act(() => imported.onSaved({frameworkid: 31, competencycount: 3}, true));
        await settle();
        const line = screen.getByRole('status');
        expect(line).toHaveTextContent(/^central_frameworks_import_done$/);
        // Nobody is taken anywhere until they press it.
        expect(showFramework).not.toHaveBeenCalled();
        fireEvent.click(named('hubv2_import_show') as HTMLElement);
        await settle();
        expect(showFramework).toHaveBeenCalledWith(expect.anything(), 31);
    });

    it('holds a drawing of the tab back while its form is open', async() => {
        render(hub());
        fireEvent.click(named('central_frameworks_new') as HTMLElement);
        await settle();
        const task = jest.fn();
        act(() => {
            document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}));
        });
        expect(task).not.toHaveBeenCalled();
        act(() => shownform?.onClose());
        expect(task).toHaveBeenCalledTimes(1);
    });

    it('asks for a category where one is wanted, and offers nothing to make there', async() => {
        render(hub({context: {...SITE, type: 'coursecat', needscategory: true}}));
        expect(named('central_frameworks_new')).toBeNull();
        fireEvent.click(screen.getAllByRole('button', {name: 'hubv2_context_choose'})[1]);
        expect(screen.getByRole('dialog', {name: 'managecompetencies_context'})).toBeInTheDocument();
        await settle();
    });

    it('holds a drawing of the tab back while its list is open', async() => {
        render(hub());
        const task = jest.fn();
        const ask = (): boolean => {
            let free = true;
            act(() => {
                free = document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}));
            });
            return free;
        };
        expect(ask()).toBe(false);
        expect(task).toHaveBeenCalledTimes(1);
        fireEvent.click(document.querySelector('[data-region="bar-context"]') as HTMLElement);
        await settle();
        expect(ask()).toBe(false);
        expect(task).toHaveBeenCalledTimes(1);
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        expect(task).toHaveBeenCalledTimes(2);
    });

    it('gives the focus to the context where that was changed, else to its title: what was asked for led there', () => {
        noteFocus('context');
        const {unmount} = render(hub());
        expect(document.querySelector('[data-region="bar-context"]')).toHaveFocus();
        unmount();
        noteFocus('structure');
        const {unmount: leave} = render(hub());
        expect(document.activeElement).toHaveTextContent(/^noframeworks$/);
        leave();
        noteFocus('context');
        render(hub({context: {...SITE, type: 'coursecat', id: 4, name: 'Arts', path: 'Arts', locked: true}}));
        expect(document.activeElement).toHaveTextContent(/^noframeworks$/);
    });

    it('says where it looked, and has whoever can make nothing there look elsewhere', async() => {
        const reads = {...STRUCTURES, cancreate: false, canscalespage: false};
        const arts = {...SITE, type: 'coursecat' as const, id: 4, name: 'Arts', path: 'Arts'};
        const {rerender} = render(hub({context: arts, structures: reads}));
        expect(screen.getByText('in Arts')).toBeInTheDocument();
        fireEvent.click(named('hubv2_empty_change') as HTMLElement);
        expect(screen.getByRole('dialog', {name: 'managecompetencies_context'})).toBeInTheDocument();
        await settle();
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        // Whoever stays in the category they came from has nowhere to go, and whoever may make one makes it.
        rerender(hub({context: {...arts, locked: true}, structures: reads}));
        expect([named('hubv2_empty_change'), screen.queryByText(/^in /)]).toEqual([null, null]);
        expect(screen.getByText('Arts')).toBeInTheDocument();
        rerender(hub({context: arts}));
        expect([named('hubv2_empty_change'), named('central_frameworks_new') !== null]).toEqual([null, true]);
        // Where a category is still to be chosen nothing was looked at.
        rerender(hub({context: {...arts, id: 0, name: '', needscategory: true}, structures: reads}));
        expect(screen.queryByText(/^in /)).toBeNull();
    });

    it('tells of the competency the address names, which is not here either, once however often it is drawn', async() => {
        const tell = async(linkgone: boolean, competencyid: string): Promise<string | undefined> => {
            const {unmount} = render(hub({linkgone}, undefined, competencyid));
            await settle();
            const {competencyid: names} = (screen.getByTestId('region').parentElement as HTMLElement).dataset;
            unmount();
            return names;
        };
        // Control: a category is still to be chosen, so the server found nothing out.
        expect([await tell(false, '905'), toast.mock.calls]).toEqual(['905', []]);
        expect([await tell(true, '905'), toast.mock.calls]).toEqual(['0', [['hubv2_reveal_gone', {type: 'warning'}]]]);
        await tell(true, '905');
        expect(toast).toHaveBeenCalledTimes(1);
    });

    it('covers the page\'s line again when it comes late, and leaves it alone when it does not', async() => {
        const {unmount} = render(hub());
        await settle();
        expect(follow).not.toHaveBeenCalled();
        unmount();
        render(hub({}, '1'));
        await settle();
        expect(screen.getByTestId('region')).not.toHaveAttribute('data-stalled');
        expect(follow).toHaveBeenCalledTimes(1);
    });
});
