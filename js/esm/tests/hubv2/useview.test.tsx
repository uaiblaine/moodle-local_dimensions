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
 * Tests for which view a workspace draws: what a narrow page shows and writes nowhere, what a wide one keeps, the words somebody
 * is typing as the page is turned, and where a map that comes back stands.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, renderHook} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import {keepMapLeft, keepMapStood, keepView, mapLeft} from '../../src/hubv2/panelstate';
import type {Narrow} from '../../src/hubv2/panelstate';
import {STACK_BELOW} from '../../src/hubv2/panelwidth';
import {LAYOUT_EVENT} from '../../src/hubv2/selection';
import type {Layout} from '../../src/hubv2/selection';
import type {MapLeftFacts} from '../../src/hubv2/useview';
import {drawnLayout, shapeLeft, useKeptView, useMapLeft, useStackedRoom, useView} from '../../src/hubv2/useview';
import {viewportFeed} from '../../src/hubv2/viewportfeed';
import type {ViewportFeed} from '../../src/hubv2/viewportfeed';

/** What a test says of the page. */
type Page = {opened?: string, stacked?: boolean, holds?: boolean};

const show = jest.fn();
const letGo = jest.fn();

/**
 * The views of a page, whose width and editor a test changes.
 *
 * @param {object} first The page as it opens.
 * @returns {object} The views, and what changes the page.
 */
const views = (first: Page = {}) => renderHook((page: Page) => {
    const {view, keep} = useKeptView();
    return useView({opened: page.opened ?? 'both', stacked: page.stacked ?? false, holds: page.holds ?? false, letGo,
        narrow: view.narrow, keep, show});
}, {initialProps: first});

beforeEach(() => {
    jest.clearAllMocks();
    keepView(null);
    keepMapLeft(null);
    keepMapStood(null);
    // As the page's script does: it writes the view down and tells the workspace.
    show.mockImplementation(async(next: Layout) => {
        document.dispatchEvent(new CustomEvent(LAYOUT_EVENT, {detail: {layout: next}}));
    });
});

describe('the view that is drawn', () => {
    it.each([
        // Chosen, pressed on a narrow page, and what a wide and a narrow page draw.
        ['both', null, 'both', 'outline'],
        ['outline', null, 'outline', 'outline'],
        ['map', null, 'map', 'map'],
        ['both', 'map', 'both', 'map'],
        ['map', 'outline', 'map', 'outline'],
    ] as [Layout, Narrow | null, Layout, Layout][])('with %s chosen and %s pressed is %s, and %s when narrow', (
        chosen, narrow, wide, stacked
    ) => {
        expect([drawnLayout(chosen, narrow, false), drawnLayout(chosen, narrow, true)]).toEqual([wide, stacked]);
    });

    it('is the outline for as long as something is typed there, whatever the width asks for', () => {
        expect([drawnLayout('map', null, false, true), drawnLayout('both', 'map', true, true)]).toEqual(['outline', 'outline']);
        // One that has the outline is not touched.
        expect(drawnLayout('both', null, false, true)).toBe('both');
    });
});

describe('a press on a view', () => {
    it('on a wide page is the page\'s to keep, once', async() => {
        const {result} = views();
        await act(async() => result.current.switchTo('map'));
        expect(show.mock.calls).toEqual([['map']]);
        expect([result.current.chosen, result.current.layout]).toEqual(['map', 'map']);
    });

    it('on a narrow page writes nothing, and a page made wide again draws what was chosen there', async() => {
        const {result, rerender, unmount} = views({stacked: true});
        expect(result.current.layout).toBe('outline');
        await act(async() => result.current.switchTo('map'));
        expect([result.current.layout, result.current.chosen]).toEqual(['map', 'both']);
        expect(show).not.toHaveBeenCalled();
        rerender({stacked: false});
        expect(result.current.layout).toBe('both');
        // The tab drawn again on the narrow page shows what was pressed there.
        unmount();
        expect(views({stacked: true}).result.current.layout).toBe('map');
    });

    it('asks for no two panes on a narrow page', async() => {
        const {result} = views({opened: 'map', stacked: true});
        await act(async() => result.current.switchTo('both'));
        expect([result.current.layout, show.mock.calls.length]).toEqual(['map', 0]);
    });

    it('is drawn though the page\'s script is not there', async() => {
        show.mockRejectedValue(new Error('No script'));
        const {result} = views();
        await act(async() => result.current.switchTo('outline'));
        expect(result.current.layout).toBe('outline');
    });
});

describe('the words typed in the outline', () => {
    it('stay as a page is turned wide whose chosen view has no outline, and the view follows once they are done with', () => {
        const {result, rerender} = views({opened: 'map', stacked: true});
        act(() => result.current.switchTo('outline'));
        rerender({opened: 'map', stacked: true, holds: true});
        rerender({opened: 'map', stacked: false, holds: true});
        expect(result.current.layout).toBe('outline');
        rerender({opened: 'map', stacked: false, holds: false});
        expect(result.current.layout).toBe('map');
        expect(letGo).not.toHaveBeenCalled();
    });

    it('stay as a page is made narrow whose own view is the map', () => {
        const {result, rerender} = views({stacked: true});
        act(() => result.current.switchTo('map'));
        rerender({stacked: false});
        rerender({stacked: false, holds: true});
        rerender({stacked: true, holds: true});
        expect(result.current.layout).toBe('outline');
        rerender({stacked: true});
        expect(result.current.layout).toBe('map');
    });

    it.each([true, false])('go with a press on the map, as ever, narrow or not: %s', async(stacked) => {
        const {result, rerender} = views({stacked, holds: true});
        await act(async() => result.current.switchTo(stacked ? 'map' : 'both'));
        expect(letGo).toHaveBeenCalledTimes(stacked ? 1 : 0);
        await act(async() => result.current.switchTo('map'));
        expect(letGo.mock.calls.length).toBeGreaterThan(0);
        rerender({stacked, holds: false});
        expect(result.current.layout).toBe('map');
    });
});

describe('the workspace\'s width', () => {
    const told: (() => void)[] = [];
    let width = 1200;

    beforeEach(() => {
        told.length = 0;
        width = 1200;
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
        window.ResizeObserver = class {
            /**
             * Keep what is told of a new size.
             *
             * @param {Function} tell What to call.
             */
            constructor(tell: () => void) {
                told.push(tell);
            }

            observe = jest.fn();
            unobserve = jest.fn();
            disconnect = jest.fn();
        } as unknown as typeof ResizeObserver;
    });
    afterEach(() => jest.restoreAllMocks());

    it('is that of what stood in its place at the first drawing, and follows the workspace\'s own', () => {
        const [root, widths] = [createRef<HTMLDivElement>(), [] as number[]];
        /**
         * A workspace.
         *
         * @returns {ReactNode} It.
         */
        const Holder = (): ReactNode => {
            widths.push(useStackedRoom(root, 390));
            return <div ref={root} />;
        };
        width = 390;
        render(<Holder />);
        expect(widths).toEqual([390]);
        width = STACK_BELOW;
        act(() => told.forEach((tell) => tell()));
        expect(widths.at(-1)).toBe(STACK_BELOW);
    });
});

describe('a map that is drawn again', () => {
    // Where the map stands, and whether it rests there.
    let [here, rests] = [{x: 0, y: 0, zoom: 1}, true];
    beforeEach(() => {
        rests = true;
    });
    /**
     * What a map tells of itself.
     *
     * @param {object} feed What tells its views.
     * @param {object} at What is current on it.
     * @returns {object} It.
     */
    const facts = (feed: ViewportFeed, at: {current: string} = {current: 'c5'}): MapLeftFacts => ({frameworkid: 7,
        shape: 'columns', read: () => here, subscribe: feed.subscribe, rests: () => rests, current: () => at.current,
        returns: () => true});
    const goTo = (feed: ViewportFeed, view: typeof here): void => {
        here = view;
        feed.publish(view);
    };
    /**
     * A map of structure 7 that stood somewhere, on a page whose views a test changes.
     *
     * @param {object} page The page.
     * @returns {object} The views, where a map stands now, and what changes them.
     */
    const maps = (page: Page) => {
        const feed = viewportFeed();
        const at = {current: 'c5'};
        const hook = renderHook((now: Page) => {
            const {view, keep} = useKeptView();
            const all = useView({opened: now.opened ?? 'both', stacked: now.stacked ?? false, holds: false, letGo,
                narrow: view.narrow, keep, show});
            return {...all, back: useMapLeft({...facts(feed, at), returns: all.returns})};
        }, {initialProps: page});
        act(() => goTo(feed, {x: -40, y: 12, zoom: 0.9}));
        return {...hook, at};
    };
    const stood = {view: {x: -40, y: 12, zoom: 0.9}, stood: null, follow: false};

    it('stands where it was when the width alone had taken it, and brings what became current since', () => {
        const {result, rerender, at} = maps({});
        rerender({stacked: true});
        rerender({stacked: false});
        expect(result.current.back()).toEqual(stood);
        rests = false;
        at.current = 'c9';
        expect(result.current.back()).toEqual({...stood, follow: true});
    });

    it('is framed anew where a press had taken it from a wide page', async() => {
        const {result} = maps({});
        await act(async() => result.current.switchTo('outline'));
        await act(async() => result.current.switchTo('both'));
        expect(result.current.back()).toBeNull();
    });

    it('stands where it was on a narrow page, whatever took it', async() => {
        const {result} = maps({stacked: true});
        await act(async() => result.current.switchTo('map'));
        await act(async() => result.current.switchTo('outline'));
        await act(async() => result.current.switchTo('map'));
        expect(result.current.back()).toEqual(stood);
    });

    it('comes with how large it was, by which a card that was in sight is told', () => {
        const {result, rerender} = maps({});
        const measure = {view: {width: 604, height: 500}, obstacles: [], sight: {top: 60, bottom: 800}};
        keepMapStood(measure);
        rerender({stacked: true});
        expect(result.current.back()).toEqual({...stood, stood: measure});
    });

    it('stands in each shape exactly where that was left, but for a competency made current since', () => {
        const {at, rerender: again} = maps({});
        expect(['c5', 'c9', 'f'].map((key) => shapeLeft(7, 'columns', key))).toEqual([false, true, false]
            .map((follow) => ({view: stood.view, stood: null, follow})));
        // One that was made current there, where it was in sight and the map did not move for it, is not one made so since.
        at.current = 'c9';
        again({});
        expect([shapeLeft(7, 'columns', 'c9')?.follow, shapeLeft(7, 'columns', 'c5')?.follow]).toEqual([false, true]);
        expect([shapeLeft(7, 'board', 'c5'), shapeLeft(8, 'columns', 'c5')]).toEqual([null, null]);
        const feed = viewportFeed();
        rests = false;
        const {result, rerender} = renderHook(({shape}: {shape: string}) => useMapLeft({...facts(feed), shape}),
            {initialProps: {shape: 'board'}});
        rests = true;
        act(() => goTo(feed, {x: 5, y: 5, zoom: 0.6}));
        expect(result.current()?.view.zoom).toBe(0.6);
        rests = false;
        rerender({shape: 'columns'});
        expect(result.current()?.view).toEqual(stood.view);
    });

    it('brings what is current where it stands elsewhere since, as on a network round another, and not where it does not', () => {
        const feed = viewportFeed();
        let of = '7:7,8 0 0';
        const {result} = renderHook(() => useMapLeft({...facts(feed), shape: 'network', of: () => of}));
        act(() => goTo(feed, {x: -900, y: 3, zoom: 0.75}));
        expect([shapeLeft(7, 'network', 'c5', of)?.follow, result.current()?.follow]).toEqual([false, false]);
        rests = false;
        of = '9:7,9 0 300';
        expect([shapeLeft(7, 'network', 'c5', of)?.follow, result.current()?.follow]).toEqual([true, true]);
        // The structure's own card is nobody's choice.
        expect(shapeLeft(7, 'network', 'f', of)?.follow).toBe(false);
    });

    it('keeps no view of a map that has no card, and has none for it', () => {
        const feed = viewportFeed();
        const {rerender, result} = renderHook(({shape}: {shape: string | null}) => useMapLeft({...facts(feed), shape}),
            {initialProps: {shape: 'columns'} as {shape: string | null}});
        act(() => goTo(feed, {x: 1, y: 1, zoom: 0.9}));
        rerender({shape: null});
        act(() => goTo(feed, {x: 900, y: -250, zoom: 0.9}));
        expect([result.current(), shapeLeft(7, 'columns', 'c5')?.view]).toEqual([null, {x: 1, y: 1, zoom: 0.9}]);
    });

    it('is not where the map only passes by, or is still to be taken from', () => {
        const {result, rerender, at} = maps({});
        const feed = viewportFeed();
        const {rerender: again} = renderHook(() => useMapLeft(facts(feed, at)));
        rests = false;
        at.current = 'c9';
        act(() => goTo(feed, {x: 1, y: 2, zoom: 0.7}));
        again();
        rerender({stacked: true});
        expect(result.current.back()).toEqual({...stood, follow: true});
        // The control: the same view once it rests there.
        rests = true;
        act(() => goTo(feed, here));
        expect(result.current.back()).toEqual({view: here, stood: null, follow: false});
    });

    it('comes with whether it stood over the whole tree, drawn again or arranged so again', () => {
        const feed = viewportFeed();
        const {result} = renderHook(() => useMapLeft({...facts(feed), isWhole: ({zoom}) => zoom < 0.5}));
        for (const zoom of [0.2, 0.9]) {
            act(() => goTo(feed, {x: 1, y: 1, zoom}));
            expect([result.current()?.whole, shapeLeft(7, 'columns', 'c5')?.whole]).toEqual([zoom < 0.5, zoom < 0.5]);
        }
    });

    it('is another map in another structure', () => {
        maps({});
        expect([mapLeft(7) === null, mapLeft(8)]).toEqual([false, null]);
    });

    it('is kept without the workspace being drawn for it', () => {
        const [feed, drawn] = [viewportFeed(), jest.fn()];
        renderHook(() => {
            drawn();
            return useMapLeft(facts(feed));
        });
        act(() => [1, 2, 3].forEach((x) => goTo(feed, {x, y: 0, zoom: 1})));
        expect([drawn.mock.calls.length, mapLeft(7)?.view.x]).toEqual([1, 3]);
    });
});
