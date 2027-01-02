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
 * Tests for the mount of the Learning plans tab: the page's frame until the words are there, one mounted out of the page, and what
 * is said when the words are lost or the drawing breaks. How the frame and the boundary do it is hubv2's boundary.test.tsx.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import PlansHub from '../../src/plans/PlansHub';
import type {PlansProps} from '../../src/plans/props';
import {KEYS, OTHER} from '../../src/plans/strings';
import {FRAME, WAY} from '../hubv2/frames';

const follow = jest.fn();
const loadStrings = jest.fn();
let breaks = false;
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/strings', () => ({
    ...jest.requireActual<object>('../../src/hubv2/strings'),
    loadStrings: (...asked: unknown[]) => loadStrings(...asked),
}));
jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn(), load: () => Promise.resolve({follow})}));
jest.mock('../../src/hubv2/usebarfit', () => ({
    useBarFit: () => {
        if (breaks) {
            throw new Error('no such member');
        }
    },
}));

const PROPS = {
    app: 'plans', wayout: WAY, frame: {...FRAME, layout: 'plans', work: true}, rtl: false,
    context: {type: 'system', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false, cansystem: true,
        offershidden: false},
} as unknown as PlansProps;

/** The tab around what is drawn, as templates/central/plans.mustache has it. */
const Tab = ({children}: {children: ReactNode}): ReactNode => (
    <div data-tab-content="plans"><div data-region="plans" data-testid="region">{children}</div></div>
);

/** Let every answer arrive. */
const settle = (): Promise<void> => act(async() => {
    for (let round = 0; round < 6; round++) {
        await Promise.resolve();
    }
});
const bar = (): Element | null => document.querySelector('[data-region="hub-bar"]');
const way = (): HTMLElement | null => screen.queryByRole('link', {name: WAY.label});
const region = (): HTMLElement => screen.getByTestId('region');

let quiet: jest.SpyInstance;
beforeEach(() => {
    [follow, loadStrings].forEach((mock) => mock.mockReset());
    loadStrings.mockImplementation(async(keys: string[]) => Object.fromEntries(keys.map((key) => [key, key])));
    breaks = false;
    quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => quiet.mockRestore());

describe('the Learning plans tab\'s workspace', () => {
    it('comes with its words, which are read in one call, and the frame goes', async() => {
        render(<Tab><PlansHub {...PROPS} /></Tab>);
        expect([way()?.getAttribute('href'), bar()]).toEqual([WAY.url, null]);
        await settle();
        expect([way(), region().dataset.stalled]).toEqual([null, undefined]);
        expect(bar()).toBeInTheDocument();
        // Nothing in the bar yet: no button that would do nothing.
        expect(screen.queryAllByRole('button')).toEqual([]);
        expect(loadStrings.mock.calls).toEqual([[KEYS, OTHER]]);
    });

    it('stays the frame when it is mounted out of the page, and reads and hears nothing', async() => {
        const out = document.createElement('div');
        const listens = jest.spyOn(document, 'addEventListener');
        const {container} = render(<PlansHub {...PROPS} />, {container: out});
        await settle();
        expect(loadStrings).not.toHaveBeenCalled();
        expect(container.querySelector('[data-region="hub-bar"]')).toBeNull();
        expect(container).toHaveTextContent('Loading…');
        const heard = listens.mock.calls.map(([name]) => name).filter((name) => name.startsWith('local_dimensions'));
        expect(heard).toEqual([]);
        listens.mockRestore();
        // Control: the same one in the page is drawn.
        render(<Tab><PlansHub {...PROPS} /></Tab>);
        await settle();
        expect(bar()).toBeInTheDocument();
    });

    it('says so when its words are lost, marks the tab and has the page\'s own line back', async() => {
        loadStrings.mockRejectedValue(new Error('Failed to fetch'));
        render(<Tab><PlansHub {...PROPS} /></Tab>);
        await settle();
        expect(screen.getByRole('button', {name: 'Reload the page'})).toBeInTheDocument();
        expect([region().dataset.stalled, follow.mock.calls.length, way()?.getAttribute('href')]).toEqual(['1', 1, WAY.url]);
    });

    it('says so when the drawing breaks, marks the tab and has the page\'s own line back', async() => {
        breaks = true;
        render(<Tab><PlansHub {...PROPS} /></Tab>);
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent('hubv2_broken');
        expect(screen.getByRole('button', {name: 'Refresh the tab'})).toBeInTheDocument();
        expect([region().dataset.stalled, follow.mock.calls.length, way()?.getAttribute('href')]).toEqual(['1', 1, WAY.url]);
    });

    it('takes the mark away when it comes late, after the page\'s own line was brought back', async() => {
        render(<Tab><PlansHub {...PROPS} /></Tab>);
        region().dataset.stalled = '1';
        await settle();
        expect([bar() !== null, region().dataset.stalled, follow.mock.calls.length]).toEqual([true, undefined, 1]);
    });
});
