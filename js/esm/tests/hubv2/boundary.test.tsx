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

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useEffect, useRef} from 'react';
import type {ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Boundary} from '../../src/hubv2/Boundary';
import Hub from '../../src/hubv2/Hub';
import LinkCapsule from '../../src/hubv2/LinkCapsule';
import LinkSearch from '../../src/hubv2/LinkSearch';
import type {Labels} from '../../src/hubv2/strings';
import type {EmptyProps} from '../../src/hubv2/types';
import {useEscape} from '../../src/hubv2/useescape';
import {useLastInput} from '../../src/hubv2/uselastinput';
import {useLinkMode} from '../../src/hubv2/uselinkmode';
import type {LinkHost} from '../../src/hubv2/uselinkmode';
import {FRAME, WAY} from './frames';

const follow = jest.fn();
const notified = jest.fn();
const reloadPane = jest.fn();
const loadPageAgain = jest.fn();
let words: () => Promise<Labels>;
let breaks = false;
jest.mock('../../vendor/xyflow/xyflow.js', () => ({}), {virtual: true});
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: async(told: unknown) => notified(told),
    load: () => Promise.resolve({follow, reloadPane}),
}));
jest.mock('../../src/hubv2/deeplink', () => ({
    ...jest.requireActual<object>('../../src/hubv2/deeplink'),
    loadPageAgain: () => loadPageAgain(),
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

const PROPS = {
    framework: null, wayout: WAY, frame: FRAME, structures: {}, rtl: false, context: {},
} as unknown as EmptyProps;
const LABELS = {'hubv2_broken': 'cannot be drawn', 'hubv2_broken_safe': 'what was saved is safe'} as unknown as Labels;

/**
 * The tab around what is drawn.
 *
 * @param {object} props The props.
 * @returns {object} The tab.
 */
const Tab = ({children}: {children: ReactNode}): ReactNode => (
    <div data-tab-content="structure" data-testid="pane"><div data-region="structure" data-testid="region">{children}</div></div>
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
const stalled = (): string | undefined => screen.getByTestId('region').dataset.stalled;

let quiet: jest.SpyInstance;
beforeEach(() => {
    [follow, notified, reloadPane, loadPageAgain].forEach((mock) => mock.mockReset());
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
        expect(screen.getByRole('status')).toHaveTextContent('Loading…');
        come({} as Labels);
        await settle();
        expect(screen.getByText('drawn')).toBeInTheDocument();
        expect(way()).toBeNull();
        expect(stalled()).toBeUndefined();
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

    it('comes back when a drawing breaks, with the words for it', async() => {
        words = () => Promise.resolve(LABELS);
        breaks = true;
        render(<Tab><Hub {...PROPS} /></Tab>);
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent('cannot be drawn');
        expect(way()).toHaveAttribute('href', WAY.url);
        expect(screen.queryByText('Loading…')).toBeNull();
    });
});

describe('a workspace whose words never come', () => {
    it('says so and offers the page again when the words never come', async() => {
        words = () => Promise.reject(new Error('Failed to fetch'));
        render(<Tab><Hub {...PROPS} /></Tab>);
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent(/^It could not be opened$/);
        expect(way()).toHaveAttribute('href', WAY.url);
        // It is said once: the wait is over, and the page's own line comes back now, not as a second message later.
        expect(screen.queryByRole('status')).toBeNull();
        expect(document.querySelector('.local-dimensions-sk-block + .local-dimensions-sk-block')).toBeNull();
        expect(notified).not.toHaveBeenCalled();
        expect([stalled(), follow.mock.calls.length]).toEqual(['1', 1]);
        fireEvent.click(screen.getByRole('button', {name: 'Reload the page'}));
        expect(loadPageAgain).toHaveBeenCalledTimes(1);
        expect(reloadPane).not.toHaveBeenCalled();
    });
});

describe('the focus of whoever waits on the way out', () => {
    let come: (labels: Labels) => void;
    let fail: (reason: Error) => void;
    /**
     * The page as the server draws it, somebody on the way out, and the hub mounted over its frame.
     *
     * @param {Function} before What happens before the script comes.
     * @returns {Promise<void>}
     */
    const mount = async(before: () => void = () => way()?.focus()): Promise<void> => {
        words = () => new Promise((resolve, reject) => {
            [come, fail] = [resolve, reject];
        });
        document.body.innerHTML = `<button>elsewhere</button><div data-tab-content="structure"><div data-region="structure"
            data-testid="region"><div data-testid="mount"><a class="local-dimensions-hubv2-frameway" href="/core"
            data-page="1">${WAY.label}</a></div></div></div>`;
        before();
        render(<Hub {...PROPS} />, {container: screen.getByTestId('mount')});
        await settle();
        // The page's own frame is gone.
        expect(way()).not.toHaveAttribute('data-page');
    };
    const elsewhere = (): HTMLElement => screen.getByRole('button', {name: 'elsewhere'});
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('is on the same link of this script\'s frame, and in the workspace\'s tab once it comes', async() => {
        await mount();
        expect(way()).toHaveFocus();
        come(LABELS);
        await settle();
        expect(screen.getByText('drawn')).toBeInTheDocument();
        expect(screen.getByTestId('region')).toHaveFocus();
    });

    it('is on the button that loads the page again when the words are lost, in sight under the page\'s own line', async() => {
        await mount();
        const seen = jest.fn(() => expect(follow).toHaveBeenCalledTimes(1));
        HTMLElement.prototype.scrollIntoView = seen;
        fail(new Error('Failed to fetch'));
        await settle();
        expect(screen.getByRole('button', {name: 'Reload the page'})).toHaveFocus();
        expect(seen).toHaveBeenCalledTimes(1);
    });

    it('stays with whoever is elsewhere, or went there meanwhile, and is given to nobody who had none', async() => {
        await mount(() => elsewhere().focus());
        expect(elsewhere()).toHaveFocus();
        way()?.focus();
        elsewhere().focus();
        come(LABELS);
        await settle();
        expect(elsewhere()).toHaveFocus();
        await mount(() => undefined);
        expect(document.body).toHaveFocus();
        come(LABELS);
        await settle();
        expect(document.body).toHaveFocus();
    });
});

describe('a workspace that breaks', () => {
    const Part = ({broken, over}: {broken: boolean, over?: boolean}): ReactNode => {
        if (broken) {
            throw new Error('no such member');
        }
        return over ? createPortal(<button type="button">inside</button>, document.body) : <button type="button">inside</button>;
    };
    const page = (broken: boolean, over = false): ReactNode => (
        <Tab><Boundary labels={LABELS} wayout={WAY} frame={FRAME}><Part broken={broken} over={over} /></Boundary></Tab>
    );
    const refresh = (): HTMLElement => screen.getByRole('button', {name: 'Refresh the tab'});

    it('says so, and has the page bring its own line back, at the first drawing and at a later one', async() => {
        const {rerender, unmount} = render(page(false));
        await settle();
        expect(screen.getByText('inside')).toBeInTheDocument();
        expect(follow).not.toHaveBeenCalled();
        rerender(page(true));
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent('cannot be drawnwhat was saved is safe');
        expect(stalled()).toBe('1');
        expect(follow).toHaveBeenCalledTimes(1);
        unmount();
        render(page(true));
        await settle();
        expect(follow).toHaveBeenCalledTimes(2);
        // Nobody had been anywhere in it.
        expect(document.body).toHaveFocus();
    });

    it.each([['itself', false], ['one of its windows, which is on the page\'s body', true]])(
        'gives its button the focus that was in %s', async(told, over) => {
            const {rerender} = render(page(false, over));
            screen.getByText('inside').focus();
            rerender(page(true, over));
            // The page's own line comes over it, after which it may be under a low window's end.
            expect(follow).not.toHaveBeenCalled();
            const seen = jest.fn(() => expect(follow).toHaveBeenCalledTimes(1));
            refresh().scrollIntoView = seen;
            await settle();
            expect(refresh()).toHaveFocus();
            expect(seen).toHaveBeenCalledTimes(1);
        }
    );

    it('while a press links two takes the mode and its search with it, and has the focus that was there', async() => {
        const all = new Proxy(LABELS, {get: (known, key) => known[String(key)] ?? String(key)});
        const said = jest.fn();
        const Mode = ({broken}: {broken: boolean}): ReactNode => {
            const host = useRef<LinkHost | null>({
                facts: () => ({may: true, moving: () => false, related: () => false, parentOf: () => 0, inside: () => false}),
                nameOf: String, way: () => 'press',
                say: said, pane: () => 'map', afterwards: (task: () => void) => task(), clear: () => undefined,
                start: () => undefined,
            } as unknown as LinkHost);
            const link = useLinkMode(all, host);
            useEscape(link.mode !== null, {
                uses: () => ({layer: false, field: false, line: false, first: false, mode: link.on(), area: false,
                    picks: false}),
                ends: {mode: link.back},
            });
            const input = useLastInput();
            useEffect(() => {
                link.begin();
                link.search();
                // Once, as it is drawn.
            }, []);
            if (broken) {
                throw new Error('no such member');
            }
            return link.mode === null ? null : (
                <LinkCapsule labels={all} rtl={false} place="map" kind="relate" onKind={said} stacked={false} child={null}
                    name={null} refused={null} note={null} low={false} input={input} draws={false}
                    again={null} made={[]} list={{} as never} onSearch={link.closed} onAgain={link.another} onRetry={said}
                    onDone={said} onRoom={() => undefined}
                    search={(anchor) => (
                        <LinkSearch labels={all} rtl={false} frameworkid={1} anchor={anchor} chosen={null} name={null}
                            related={() => false} onHit={link.hit} onClose={link.closed} />
                    )} />
            );
        };
        const drawn = (broken: boolean): ReactNode => (
            <Tab><Boundary labels={LABELS} wayout={WAY} frame={FRAME}><Mode broken={broken} /></Boundary></Tab>
        );
        const {rerender} = render(drawn(false));
        expect(screen.getByRole('searchbox')).toHaveFocus();
        rerender(drawn(true));
        refresh().scrollIntoView = () => undefined;
        await settle();
        expect(refresh()).toHaveFocus();
        expect([screen.queryByRole('dialog'), document.querySelector('[data-region="link-capsule"]')]).toEqual([null, null]);
        // Nobody of it hears the page any more.
        said.mockClear();
        fireEvent.keyDown(refresh(), {key: 'Escape'});
        expect(said).not.toHaveBeenCalled();
    });

    it('leaves the focus with whoever is elsewhere on the page', async() => {
        const elsewhere = document.body.appendChild(document.createElement('button'));
        const {rerender} = render(page(false));
        elsewhere.focus();
        rerender(page(true));
        const seen = jest.fn();
        refresh().scrollIntoView = seen;
        await settle();
        expect(elsewhere).toHaveFocus();
        expect(seen).not.toHaveBeenCalled();
        elsewhere.remove();
    });

    it('has the tab drawn again, once however often it is pressed, and again after it could not be read', async() => {
        render(page(true));
        await settle();
        let fail: (reason: Error) => void = () => undefined;
        reloadPane.mockReturnValueOnce(new Promise((resolve, reject) => {
            fail = reject;
        }));
        fireEvent.click(refresh());
        fireEvent.click(refresh());
        await settle();
        // The button has the ring: the page's cover would lay another over its name.
        expect(refresh().querySelectorAll('.spinner-border')).toHaveLength(1);
        expect(reloadPane.mock.calls).toEqual([[screen.getByTestId('pane'), null, {uncovered: true}]]);
        expect(refresh()).toHaveAttribute('aria-disabled', 'true');
        const lost = new Error('Failed to fetch');
        fail(lost);
        await settle();
        expect(notified).toHaveBeenCalledWith(lost);
        reloadPane.mockResolvedValueOnce(undefined);
        fireEvent.click(refresh());
        await settle();
        expect(reloadPane).toHaveBeenCalledTimes(2);
    });
});
