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
 * Tests for what stands in the workspace's place: while its words are read, for good when they never come, and when a drawing
 * breaks. The way out is there each time.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Boundary} from '../../src/hubv2/Boundary';
import Hub from '../../src/hubv2/Hub';
import type {Labels} from '../../src/hubv2/strings';
import type {EmptyProps} from '../../src/hubv2/types';

const follow = jest.fn();
const notified = jest.fn();
let words: () => Promise<Labels>;
let breaks = false;
jest.mock('../../vendor/xyflow/xyflow.js', () => ({}), {virtual: true});
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: async(told: unknown) => notified(told),
    load: () => Promise.resolve({follow}),
}));
jest.mock('../../src/hubv2/strings', () => ({
    ...jest.requireActual<object>('../../src/hubv2/strings'),
    loadLabels: () => words(),
}));
jest.mock('../../src/hubv2/EmptyHub', () => ({
    __esModule: true,
    'default': () => {
        if (breaks) {
            throw new Error('no such member');
        }
        return <p>drawn</p>;
    },
}));

const WAY = {
    url: 'https://example.com/admin/tool/lp/competencyframeworks.php?pagecontextid=12',
    label: 'Competency frameworks',
    waiting: 'Loading…',
};
const PROPS = {
    framework: null, wayout: WAY, structures: {}, rtl: false, context: {},
} as unknown as EmptyProps;

/**
 * The tab around what is drawn.
 *
 * @param {object} props The props.
 * @returns {object} The tab.
 */
const Tab = ({children}: {children: ReactNode}): ReactNode => (
    <div data-tab-content="structure"><div data-region="structure" data-testid="region">{children}</div></div>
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
const way = (): HTMLElement | null => screen.queryByRole('link', {name: WAY.label});

let quiet: jest.SpyInstance;
beforeEach(() => {
    [follow, notified].forEach((mock) => mock.mockClear());
    breaks = false;
    quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => quiet.mockRestore());

describe('the way out', () => {
    it('is there while the words are read, and goes with the workspace\'s coming', async() => {
        let come: (labels: Labels) => void = () => undefined;
        words = () => new Promise((resolve) => {
            come = resolve;
        });
        render(<Tab><Hub {...PROPS} /></Tab>);
        await settle();
        expect(way()).toHaveAttribute('href', WAY.url);
        expect(screen.getByText('Loading…')).toBeInTheDocument();
        come({} as Labels);
        await settle();
        expect(screen.getByText('drawn')).toBeInTheDocument();
        expect(way()).toBeNull();
    });

    it('is all there is of one mounted out of the page, which reads nothing and never comes to hear the page', async() => {
        words = jest.fn(() => Promise.resolve({} as Labels));
        const out = document.createElement('div');
        const {container} = render(<Hub {...PROPS} />, {container: out});
        await settle();
        expect(words).not.toHaveBeenCalled();
        expect(container).toHaveTextContent('Loading…');
        expect(container).not.toHaveTextContent('drawn');
        // Control: the same one in the page is drawn.
        render(<Hub {...PROPS} />);
        await settle();
        expect(words).toHaveBeenCalledTimes(1);
        expect(screen.getByText('drawn')).toBeInTheDocument();
    });

    it('stays when the words never come', async() => {
        const lost = new Error('Failed to fetch');
        words = () => Promise.reject(lost);
        render(<Tab><Hub {...PROPS} /></Tab>);
        await settle();
        expect(notified).toHaveBeenCalledWith(lost);
        expect(way()).toHaveAttribute('href', WAY.url);
        expect(screen.getByText('Loading…')).toBeInTheDocument();
    });

    it('comes back when a drawing breaks, with the words for it', async() => {
        words = () => Promise.resolve({'hubv2_broken': 'cannot be drawn'} as unknown as Labels);
        breaks = true;
        render(<Tab><Hub {...PROPS} /></Tab>);
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent('cannot be drawn');
        expect(way()).toHaveAttribute('href', WAY.url);
        expect(screen.queryByText('Loading…')).toBeNull();
    });
});

describe('a workspace that breaks', () => {
    it('says so, and has the page bring its own line back, at the first drawing and at a later one', async() => {
        const Part = ({broken}: {broken: boolean}): ReactNode => {
            if (broken) {
                throw new Error('no such member');
            }
            return <p>drawn</p>;
        };
        const page = (broken: boolean): ReactNode => (
            <Tab><Boundary words="cannot be drawn" wayout={WAY}><Part broken={broken} /></Boundary></Tab>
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
    });
});
