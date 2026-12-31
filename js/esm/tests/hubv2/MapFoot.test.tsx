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
 * Tests for what stands at the map's foot: its order, the overview map outside the canvas, the legend's fold on a narrow map,
 * and the room it tells, whenever the map comes and goes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createRef, useState} from 'react';
import type {ReactNode} from 'react';
import type {MapNote} from '../../src/hubv2/boardnote';
import type {LegendView} from '../../src/hubv2/legendview';
import MapFoot, {NARROW, WORDED} from '../../src/hubv2/MapFoot';
import {TIGHT} from '../../src/hubv2/toolgroups';
import {specOf} from '../../src/hubv2/commands';
import type {ItemTools} from '../../src/hubv2/itemtools';
import type {Labels} from '../../src/hubv2/strings';
import type {ToolOpens} from '../../src/hubv2/Toolbar';

jest.mock('../../vendor/xyflow/xyflow.js', () => ({MiniMap: () => <div data-testid="minimap" />}));

const labels = new Proxy({}, {get: (words, key) => String(key)}) as unknown as Labels;
const VIEW: LegendView = {title: 'Rules', about: '', entries: [], notice: 'A notice', status: 'ready', list: null};
const onRoom = jest.fn();
const onRun = jest.fn();
const onPress = jest.fn();
let width = 1000;
let resized: (() => void)[] = [];

/**
 * A map with its foot, which keeps whether the overview map is drawn.
 *
 * @param {object} props Whether the map is drawn, whether a lens is on, whether the workspace is narrow, and whether the card's
 *     toolbar or a line's stands here.
 * @returns {ReactNode} The foot.
 */
const Canvas = ({drawn = true, lens = true, stacked = false, far = false, line = false, overview: shown = false, opens,
    low, note, tools = {actions: [{spec: specOf('edit'), state: 'enabled'}], primary: 'edit', replaces: true}}:
    {drawn?: boolean, lens?: boolean, low?: boolean, note?: MapNote, stacked?: boolean, far?: boolean, line?: boolean,
        overview?: boolean, opens?: ToolOpens, tools?: ItemTools | null}): ReactNode => {
    const [minimap, setMinimap] = useState(shown);
    const lensRef = createRef<HTMLButtonElement>();
    return drawn ? (
        <div>
            <MapFoot labels={labels} rtl={false}
                facts={{stacked, arrange: {now: 'columns', usable: true}, relate: {on: false, usable: true}}} low={low} note={note}
                read={() => ({x: 0, y: 0, zoom: 1})} subscribe={() => () => undefined} onRun={onRun} minimap={minimap}
                onMinimap={setMinimap} onRoom={onRoom}
                far={far ? {name: 'Resources', menuopen: false, onPress, tools, opens} : null}
                line={line ? <div role="toolbar" aria-label="A line" /> : null}
                legend={lens ? {labels, view: VIEW, onList: jest.fn(), onRetry: jest.fn(), lensRef} : null} />
        </div>
    ) : null;
};

const overview = (): HTMLElement => screen.getByRole('button', {name: 'hubv2_minimap'});
const title = (): HTMLElement => screen.getByRole('button', {name: 'Rules'});
const isOpen = (): boolean => screen.queryByText('A notice') !== null;

beforeEach(() => {
    width = 1000;
    resized = [];
    onRoom.mockClear();
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
    window.ResizeObserver = class {
        constructor(callback: () => void) {
            resized.push(callback);
        }
        observe = jest.fn();
        unobserve = jest.fn();
        disconnect = jest.fn();
    };
});
afterEach(() => jest.restoreAllMocks());

describe('the map\'s foot', () => {
    it('has the toolbar first, and at its end the overview map over the legend', () => {
        const {container} = render(<Canvas />);
        expect(screen.queryByTestId('minimap')).toBeNull();
        fireEvent.click(overview());
        expect(overview()).toHaveAttribute('aria-pressed', 'true');
        const foot = container.querySelector('.local-dimensions-hubv2-mapfoot') as HTMLElement;
        expect([...foot.children].map((part) => part.className))
            .toEqual(['local-dimensions-hubv2-maptools', 'local-dimensions-hubv2-mapend']);
        expect([...foot.children[1].children]).toEqual([screen.getByTestId('minimap'), screen.getByRole('group')]);
        // The overview map is the foot's own tool.
        expect(onRun).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_fitview'}));
        expect(onRun).toHaveBeenCalledWith('fit');
    });

    it('has nothing at its end without a lens and an overview map: an empty box would take a line', () => {
        const {container} = render(<Canvas lens={false} />);
        expect(container.querySelector('.local-dimensions-hubv2-mapend')).toBeNull();
    });

    it('tells its height each time the map comes, though the page opened without one, and 0 as it goes', () => {
        const {rerender} = render(<Canvas drawn={false} />);
        expect(onRoom).not.toHaveBeenCalled();
        rerender(<Canvas />);
        expect(onRoom).toHaveBeenLastCalledWith(40);
        rerender(<Canvas drawn={false} />);
        expect(onRoom).toHaveBeenLastCalledWith(0);
        rerender(<Canvas />);
        expect(onRoom).toHaveBeenLastCalledWith(40);
    });
});

describe('the foot on a narrow workspace', () => {
    it('folds the legend whatever the map\'s width, and has no overview map, though one was asked for on a wide page', () => {
        const {rerender} = render(<Canvas stacked overview />);
        expect([isOpen(), screen.queryByTestId('minimap')]).toEqual([false, null]);
        fireEvent.click(title());
        expect(isOpen()).toBe(true);
        // It is back with the width.
        rerender(<Canvas overview />);
        expect(screen.getByTestId('minimap')).toBeInTheDocument();
    });

    it('has the current card\'s toolbar over the map\'s own, while the card cannot carry it', () => {
        const {container, rerender} = render(<Canvas stacked far />);
        const foot = container.querySelector('.local-dimensions-hubv2-mapfoot') as HTMLElement;
        expect([...foot.children].map((part) => part.className)).toEqual(['local-dimensions-hubv2-maptools',
            'local-dimensions-hubv2-fartools', 'local-dimensions-hubv2-mapend']);
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_edit'}));
        expect(onPress.mock.calls.map(([action]) => action)).toEqual(['edit']);
        rerender(<Canvas stacked />);
        expect(foot.children).toHaveLength(2);
    });

    it('has there what opens the card alone for who has no action on it', () => {
        const run = jest.fn();
        render(<Canvas far tools={null} opens={{label: 'Expand it', count: 2, expanded: false, icon: 'x', run}} />);
        const bar = screen.getByRole('toolbar', {name: 'hubv2_actionsof'});
        expect(bar.querySelectorAll('button')).toHaveLength(1);
        fireEvent.click(screen.getByRole('button', {name: 'Expand it'}));
        expect(run).toHaveBeenCalledTimes(1);
    });
});

describe('the toolbar of a relation\'s line at the foot', () => {
    it('has the place of the card\'s, between the map\'s own and the legend, and gives it back as it goes', () => {
        const order = (): (string | null)[] => screen.getAllByRole('toolbar').map((bar) => bar.getAttribute('aria-label'));
        const {rerender} = render(<Canvas stacked={true} far={true} />);
        const both = order();
        expect(both).toHaveLength(2);
        rerender(<Canvas stacked={true} far={true} line={true} />);
        expect(order()).toEqual([both[0], 'A line']);
        // What comes later in the page stands higher: the legend is over it (styles.css, wrap-reverse).
        expect(screen.getByRole('toolbar', {name: 'A line'}).compareDocumentPosition(title()))
            .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        rerender(<Canvas stacked={true} far={true} />);
        expect(order()).toEqual(both);
    });
});

it('has the words of its tools together while the map is as wide as they take, and their icons alone under that', () => {
    width = WORDED;
    render(<Canvas />);
    const [relate, arrange] = ['hubv2_relate', 'hubv2_arrange_now'].map((name) => screen.getByRole('button', {name}));
    expect([relate.textContent, arrange.textContent]).toEqual(['hubv2_relate_short', 'hubv2_arrange_columns']);
    width = WORDED - 1;
    act(() => resized.forEach((tell) => tell()));
    expect([relate.textContent, arrange.textContent]).toEqual(['', '']);
    expect([relate.querySelector('.fa-share-nodes'), arrange.querySelector('.fa-bars-staggered')]).not.toContain(null);
});

describe('the foot of a low window', () => {
    const ACTIONS: ItemTools = {actions: (['edit', 'addchild', 'links'] as const).map((id) =>
        ({spec: specOf(id), state: 'enabled'})), primary: 'edit', replaces: true};
    const opener: ToolOpens = {label: 'Expand it', count: 2, expanded: false, icon: 'x', run: jest.fn()};
    const inCard = (): number => screen.getByRole('toolbar', {name: 'hubv2_actionsof'}).querySelectorAll('button').length;
    const has = (name: string): boolean => screen.queryByRole('button', {name}) !== null;

    it('has both toolbars on one line: each gives up what is reached another way, and no word has room', () => {
        width = TIGHT - 1;
        const {rerender} = render(<Canvas far low tools={ACTIONS} />);
        // The first two and the menu, which has the others.
        expect(inCard()).toBe(3);
        expect([has('hubv2_minimap'), has('hubv2_fitview'), has('hubv2_arrange_now'), has('hubv2_relate')])
            .toEqual([false, true, true, true]);
        expect(screen.getByRole('button', {name: 'hubv2_relate'})).toHaveTextContent('');
        rerender(<Canvas far low tools={ACTIONS} opens={opener} />);
        expect([inCard(), has('Expand it'), has('hubv2_edit')]).toEqual([3, true, true]);
        // The control: a window that is not low, as wide.
        rerender(<Canvas far tools={ACTIONS} />);
        expect([inCard(), has('hubv2_minimap')]).toEqual([4, true]);
    });

    it('has the card\'s toolbar give way on a narrow workspace too, whose foot has the sheet\'s button on the same line', () => {
        width = TIGHT - 1;
        const {rerender} = render(<Canvas far low stacked tools={ACTIONS} />);
        expect(inCard()).toBe(3);
        rerender(<Canvas far stacked tools={ACTIONS} />);
        expect(inCard()).toBe(4);
    });

    it('draws no overview map that was asked for in a higher one, and has it back there', () => {
        width = TIGHT - 1;
        const {rerender} = render(<Canvas low overview />);
        expect(screen.queryByTestId('minimap')).toBeNull();
        rerender(<Canvas overview />);
        expect(screen.getByTestId('minimap')).toBeInTheDocument();
    });
});

describe('the legend of a narrow map', () => {
    it('is folded under the width, and not at it', () => {
        width = NARROW;
        render(<Canvas />);
        expect(screen.queryByRole('button', {name: 'Rules'})).toBeNull();
        expect(isOpen()).toBe(true);
        width = NARROW - 1;
        act(() => resized.forEach((tell) => tell()));
        expect(title()).toHaveAttribute('aria-expanded', 'false');
        expect(isOpen()).toBe(false);
    });

    it('and the overview map are not both open: opening one closes the other', () => {
        width = 312;
        render(<Canvas />);
        fireEvent.click(title());
        expect(isOpen()).toBe(true);
        fireEvent.click(overview());
        expect([isOpen(), screen.queryByTestId('minimap') !== null]).toEqual([false, true]);
        fireEvent.click(title());
        expect([isOpen(), screen.queryByTestId('minimap') !== null]).toEqual([true, false]);
        fireEvent.click(title());
        expect([isOpen(), screen.queryByTestId('minimap') !== null]).toEqual([false, false]);
    });
});

describe('what the map does not show', () => {
    const NOTE: MapNote = {text: '103 of 2001. One at a time.', brief: '103 of 2001', waits: false};
    const noted = (): HTMLElement | null => document.querySelector('[data-region="map-note"]');

    it('is written before the legend, whole, and nothing where there is nothing to say', () => {
        const {rerender} = render(<Canvas far note={NOTE} />);
        expect([noted()?.tagName, noted()?.textContent, noted()?.nextElementSibling?.className])
            .toEqual(['P', NOTE.text, 'local-dimensions-hubv2-mapend']);
        rerender(<Canvas far />);
        expect(noted()).toBeNull();
    });

    it('folds on a narrow map once the current card\'s toolbar is there, is called by all of it, and unfolds at a press', () => {
        width = NARROW - 1;
        const {rerender} = render(<Canvas stacked note={NOTE} />);
        expect(noted()?.textContent).toBe(NOTE.text);
        rerender(<Canvas stacked far note={NOTE} />);
        const fold = screen.getByRole('button', {name: NOTE.text});
        expect([fold.textContent?.trim(), fold.getAttribute('aria-expanded')]).toEqual([NOTE.brief, 'false']);
        fireEvent.click(fold);
        expect([fold.textContent?.trim(), fold.getAttribute('aria-expanded')]).toEqual([NOTE.text, 'true']);
        fireEvent.click(fold);
        expect(fold.textContent?.trim()).toBe(NOTE.brief);
        // Another map with the room keeps it whole.
        width = NARROW;
        act(() => resized.forEach((tell) => tell()));
        expect(noted()?.textContent).toBe(NOTE.text);
    });

    it('folds in a low window too, whatever its width', () => {
        render(<Canvas far low note={NOTE} />);
        expect(screen.getByRole('button', {name: NOTE.text})).toHaveTextContent(NOTE.brief);
    });

    it('is never folded while it tells of a wait, which only the workspace says to a screen reader', () => {
        width = NARROW - 1;
        render(<Canvas stacked far note={{text: 'Reading', brief: '', waits: true}} />);
        expect([noted()?.tagName, noted()?.getAttribute('aria-hidden')]).toEqual(['P', 'true']);
    });
});
