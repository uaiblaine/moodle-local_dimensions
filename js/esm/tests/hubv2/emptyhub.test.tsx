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
 * Tests for the hub that cannot be drawn, and for the hub with no structure to show.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import {noteFocus, takeFocus} from '../../src/hubv2/barfocus';
import {Boundary} from '../../src/hubv2/Boundary';
import EmptyHub from '../../src/hubv2/EmptyHub';
import type {FormWindowProps} from '../../src/hubv2/FormWindow';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import type {Labels} from '../../src/hubv2/strings';
import type {EmptyProps} from '../../src/hubv2/types';

const follow = jest.fn();
const showFramework = jest.fn().mockResolvedValue(undefined);
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({CATEGORY_PAGE: 25, searchCategories: jest.fn().mockResolvedValue([])}));
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: (name: string) => Promise.resolve({
        'local_dimensions/central/context': {follow},
        'local_dimensions/central/preferences': {getNav: () => ({showhiddencats: false})},
        'local_dimensions/central/structure': {showFramework, whenNothingIsOpen: (task: () => void) => task()},
        'local_dimensions/central/frameworks': {listenForScale: jest.fn()},
        'local_dimensions/central/toast': {add: jest.fn().mockResolvedValue(undefined)},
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

const labels = new Proxy({} as Labels, {get: (words, key) => String(key)});

/**
 * The tab around what is drawn.
 *
 * @param {object} props The props.
 * @returns {object} The tab.
 */
const Tab = ({children, stalled}: {children: ReactNode, stalled?: string}): ReactNode => (
    <div data-tab-content="structure">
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
    [follow, showFramework].forEach((mock) => mock.mockClear());
    window.matchMedia = jest.fn().mockReturnValue({matches: false});
    takeFocus();
});

describe('a workspace that breaks', () => {
    it('says so, and has the page bring its own line back, at the first drawing and at a later one', async() => {
        const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        const Part = ({broken}: {broken: boolean}): ReactNode => {
            if (broken) {
                throw new Error('no such member');
            }
            return <p>drawn</p>;
        };
        const page = (broken: boolean): ReactNode => (
            <Tab><Boundary words="cannot be drawn"><Part broken={broken} /></Boundary></Tab>
        );
        const {rerender, unmount} = render(page(false));
        await settle();
        expect(screen.getByText('drawn')).toBeInTheDocument();
        expect(follow).not.toHaveBeenCalled();
        rerender(page(true));
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent('cannot be drawn');
        expect(screen.getByTestId('region')).toHaveAttribute('data-stalled', '1');
        expect(follow).toHaveBeenCalledTimes(1);
        unmount();
        render(page(true));
        await settle();
        expect(follow).toHaveBeenCalledTimes(2);
        quiet.mockRestore();
    });
});

describe('the hub with no structure', () => {
    const SITE = {type: 'system' as const, id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false,
        cansystem: true, offershidden: false};
    const STRUCTURES = {contextid: 12, children: false, cancreate: true, canscalespage: true, scalesurl: '/scales'};
    const hub = (extra: Partial<EmptyProps> = {}, stalled?: string): ReactNode => (
        <Tab stalled={stalled}>
            <EmptyHub framework={null} context={SITE} classic={false} structures={STRUCTURES} rtl={false} labels={labels}
                {...extra} />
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
        expect(named('central_view_classic')).toBeInTheDocument();
        rerender(hub({classic: true}));
        expect(named('central_view_workspace')).toBeInTheDocument();
    });

    it('makes it in the context shown and shows it', async() => {
        render(hub());
        fireEvent.click(named('central_frameworks_new') as HTMLElement);
        await settle();
        expect(shownform?.args).toEqual({id: 0, contextid: 12});
        act(() => shownform?.onSaved({frameworkid: 42}));
        await settle();
        expect(showFramework).toHaveBeenCalledWith(expect.anything(), 42);
    });

    it('holds a drawing of the tab back while its form is open', async() => {
        render(hub());
        fireEvent.click(named('central_frameworks_new') as HTMLElement);
        await settle();
        const task = jest.fn();
        document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}));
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
        const ask = (): boolean =>
            document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}));
        expect(ask()).toBe(false);
        expect(task).toHaveBeenCalledTimes(1);
        fireEvent.click(document.querySelector('[data-region="bar-context"]') as HTMLElement);
        await settle();
        expect(ask()).toBe(false);
        expect(task).toHaveBeenCalledTimes(1);
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        expect(task).toHaveBeenCalledTimes(2);
    });

    it('gives the focus to the context, whichever button asked, or to its title where that is no button', () => {
        noteFocus('structure');
        const {unmount} = render(hub());
        expect(document.querySelector('[data-region="bar-context"]')).toHaveFocus();
        unmount();
        noteFocus('structure');
        render(hub({context: {...SITE, type: 'coursecat', id: 4, name: 'Arts', path: 'Arts', locked: true}}));
        expect(document.activeElement).toHaveTextContent('noframeworks');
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
