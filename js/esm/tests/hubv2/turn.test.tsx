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
 * Tests for what becomes of the focus, and of what is open of the bar, as the workspace turns narrow or wide: the table, and the
 * hook that asks it over a page whose parts go and come as they do.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {BarLayer} from '../../src/hubv2/Bar';
import type {Layout} from '../../src/hubv2/selection';
import {
    FOOT_BUTTON, LINE_TOOL, LINK_DONE, LINK_FIELD, MAP_TOOL, afterTurn, focusFirst, layerAfterTurn, menuAfterTurn, spotOf,
} from '../../src/hubv2/turn';
import type {Spot, Target} from '../../src/hubv2/turn';
import {useTurn} from '../../src/hubv2/useturn';

describe('the table of the crossings', () => {
    it.each([
        // The spot, and where the focus goes from it as the page turns narrow, and wide.
        ['pane', 'item', 'item'], ['link', 'link', 'link'], ['line', 'line', 'line'],
        ['maptools', 'maptools', 'maptools'], ['legend', 'legend', 'legend'],
        ['panel', 'foot', null], ['sheet', null, 'panel'], ['peek', null, 'panel'],
        ['tools', 'view', 'tools'], ['viewmenu', null, 'tools'], ['views', 'cell', 'cell'], ['other', null, null],
    ] as [Spot, Target, Target][])('gives the focus on from %s', (spot, narrow, wide) => {
        expect([afterTurn(spot, true), afterTurn(spot, false)]).toEqual([narrow, wide]);
    });

    it.each([
        ['structure', 'stays', 'stays'], ['menu', 'stays', 'stays'], ['search', 'stays', 'stays'], ['dock', 'stays', 'stays'],
        ['context', 'view', 'context'], ['view', 'stays', 'tools'], [null, 'stays', 'stays'],
    ] as [BarLayer | null, string, string][])('closes what lost its button, and says who has the focus: %s', (
        layer, narrow, wide
    ) => {
        expect([layerAfterTurn(layer, true), layerAfterTurn(layer, false)]).toEqual([narrow, wide]);
    });
});

const [onLayer, focus, closeMenu] = [jest.fn(), jest.fn(), jest.fn()];
let openmenu: {key: string, drawn: boolean, holds: boolean} | null;

/** What a page of a test has. */
type Page = {stacked: boolean, layout: Layout, room?: number, barlayer?: BarLayer | null, children: ReactNode};

/**
 * A workspace, with what a test draws in it.
 *
 * @param {object} props The page.
 * @returns {ReactNode} It.
 */
const Holder = ({stacked, layout, room = 0, barlayer = null, children}: Page): ReactNode => {
    useTurn({stacked, layout, room, barlayer, onLayer, menu: () => openmenu, closeMenu, focus});
    return <div className="local-dimensions-hubv2-panes">{children}</div>;
};

const pane = <ul key="pane" className="local-dimensions-hubv2-outline"><li data-key="c5" tabIndex={0}>Row</li></ul>;
const card = (
    <div key="map" className="local-dimensions-hubv2-canvas">
        <p className="react-flow__node" data-id="c7" tabIndex={0}>Card</p>
    </div>
);
// The toolbar of a relation's line, on the map or in its foot, and the list of one that stands for several.
const linebar = (
    <div key="line" data-region="line-tools">
        <button type="button" data-tool="a" tabIndex={-1}>Name</button>
        <button type="button" data-tool="undo" tabIndex={0}>Undo relation</button>
    </div>
);
const linelist = <div key="list" data-region="line-list"><button type="button">Undo of the list</button></div>;
const divider = <div key="split" className="local-dimensions-hubv2-splitter" role="separator" tabIndex={0}>Divider</div>;
const cells = (names: string[]): ReactNode => (
    <div key="cells" className="local-dimensions-hubv2-bar-views">
        {names.map((name) => (
            <button key={name} type="button" className="local-dimensions-central-viewswitch-cell">{name}</button>
        ))}
    </div>
);
const panel = <aside key="panel" id="local-dimensions-hubv2-panel"><button type="button">In the panel</button></aside>;
const peek = <aside key="peek" data-region="peek"><button type="button">Details</button></aside>;
const views = (order: string[]): ReactNode => (
    <div key="bar">{order.map((name) => <button key={name} type="button">{name}</button>)}</div>
);

beforeEach(() => {
    jest.clearAllMocks();
    openmenu = null;
});

it.each(['link-capsule', 'sim-capsule'])('what says that a press links two, or marks, is a spot of its own on the map, and the way'
    + ' out of it is what stands at the foot: %s', (region) => {
    render(<div className="local-dimensions-hubv2-canvas"><div data-region={region}>
        <button type="button" data-action="link-done">Done</button></div></div>);
    const done = screen.getByRole('button', {name: 'Done'});
    expect([spotOf(done), document.querySelector(LINK_DONE), document.querySelector(FOOT_BUTTON)]).toEqual(['link', done, done]);
    // And so is what hangs from it, out of the workspace.
    render(<div>
        <div data-region="link-search"><input /></div><div data-region="made-list"><button type="button">C1</button></div>
        <div data-region="sim-list"><button type="button">C2</button></div>
    </div>);
    const hung = [document.querySelector(LINK_FIELD), ...['C1', 'C2'].map((name) => screen.getByRole('button', {name}))];
    expect(hung.map(spotOf)).toEqual(['link', 'link', 'link']);
});

describe('the two toolbars of the map', () => {
    it('are told apart, though each has one Tab stop among its tools and the line\'s comes first in the page', () => {
        render(<div>{linebar}<div className="local-dimensions-hubv2-maptools">
            <button type="button" data-tool="zoomout" tabIndex={0}>Zoom out</button>
        </div></div>);
        expect([MAP_TOOL, LINE_TOOL].map((tool) => document.querySelector(tool)?.textContent))
            .toEqual(['Zoom out', 'Undo relation']);
    });
});

describe('the workspace as it turns', () => {
    it.each([
        ['a card, the same item in the outline', card, pane, 'Card', true, 'item', 'c7'],
        ['a row, the same item on the map', pane, card, 'Row', false, 'item', 'c5'],
        ['the panel, the peek', [pane, panel], [pane, peek], 'In the panel', true, 'foot', null],
        ['the outline\'s divider, the current item', [pane, divider], pane, 'Divider', true, 'item', null],
        ['the view of both, the one that is shown', cells(['map', 'both']), cells(['map']), 'both', true, 'cell', null],
        ['the peek, the panel', [pane, peek], [pane, panel], 'Details', false, 'panel', null],
        ['the toolbar of a line, drawn anew at the map\'s foot', <div key="map" className="local-dimensions-hubv2-canvas">{linebar}
            </div>, <div key="foot" className="local-dimensions-hubv2-canvas">{linebar}</div>, 'Undo relation', true, 'line', null],
        ['the list of a line, whose map went with it', [card, linelist], pane, 'Undo of the list', true, 'line', null],
    ] as [string, ReactNode, ReactNode, string, boolean, Target, string | null][])('gives the focus on from what goes: %s', (
        what, before, after, had, stacked, target, item
    ) => {
        const {rerender} = render(<Holder stacked={!stacked} layout="both">{before}</Holder>);
        screen.getByText(had).focus();
        rerender(<Holder stacked={stacked} layout="outline">{after}</Holder>);
        expect(focus.mock.calls).toEqual([[target, item]]);
    });

    it('leaves the focus where it is while that is drawn, and with it what is on nothing', () => {
        const {rerender} = render(<Holder stacked={false} layout="both">{[pane, panel]}</Holder>);
        screen.getByText('Row').focus();
        rerender(<Holder stacked layout="outline">{[pane, peek]}</Holder>);
        expect(screen.getByText('Row')).toHaveFocus();
        screen.getByText('Row').blur();
        rerender(<Holder stacked={false} layout="both">{[pane, panel]}</Holder>);
        expect(focus).not.toHaveBeenCalled();
    });

    it('gives it back to what was only moved in the page', () => {
        const {rerender} = render(<Holder stacked layout="outline">{views(['Views', 'Search'])}</Holder>);
        const moved = screen.getByRole('button', {name: 'Views'});
        moved.focus();
        moved.blur = jest.fn();
        rerender(<Holder stacked={false} layout="outline">{views(['Search', 'Views'])}</Holder>);
        expect(moved).toHaveFocus();
        expect(focus).not.toHaveBeenCalled();
    });

    it.each([[true, 'context', 'view'], [false, 'context', 'context'], [false, 'view', 'tools']] as [boolean, BarLayer, Target][])(
        'closes a list of the bar whose button went, narrow or not (%s): %s', (stacked, barlayer, target) => {
            const {rerender} = render(<Holder stacked={!stacked} layout="outline" barlayer={barlayer}>{pane}</Holder>);
            expect(onLayer).not.toHaveBeenCalled();
            rerender(<Holder stacked={stacked} layout="outline" barlayer={barlayer}>{pane}</Holder>);
            expect([onLayer.mock.calls, focus.mock.calls]).toEqual([[[null]], [[target, null]]]);
        });

    it('leaves the structures\' list open, whose button stays', () => {
        const {rerender} = render(<Holder stacked={false} layout="both" barlayer="structure">{pane}</Holder>);
        rerender(<Holder stacked layout="outline" barlayer="structure">{pane}</Holder>);
        expect(onLayer).not.toHaveBeenCalled();
    });

    it('closes the menu of an item whose pane went, and gives the focus to that item', () => {
        const {rerender} = render(<Holder stacked={false} layout="both">{card}</Holder>);
        openmenu = {key: 'c7', drawn: false, holds: true};
        rerender(<Holder stacked layout="outline">{pane}</Holder>);
        expect([focus.mock.calls, closeMenu.mock.calls.length]).toEqual([[['item', 'c7']], 1]);
    });

    it('closes the menu of an item that has nothing left in it on this side, and leaves one that has', () => {
        const {rerender} = render(<Holder stacked layout="outline">{pane}</Holder>);
        openmenu = {key: 'c5', drawn: true, holds: true};
        rerender(<Holder stacked={false} layout="both">{pane}</Holder>);
        expect([focus.mock.calls.length, closeMenu.mock.calls.length]).toEqual([0, 0]);
        openmenu = {key: 'c5', drawn: true, holds: false};
        rerender(<Holder stacked layout="outline">{pane}</Holder>);
        expect([focus.mock.calls, closeMenu.mock.calls.length]).toEqual([[['item', 'c5']], 1]);
    });

    it.each([
        // What the button is of, what is round it and stays, and where the focus goes.
        ['a tool of the map', 'local-dimensions-hubv2-canvas', 'local-dimensions-hubv2-maptools', 'maptools', null],
        ['the current card\'s toolbar at the map\'s foot', 'local-dimensions-hubv2-canvas', 'local-dimensions-hubv2-fartools',
            'item', null],
        ['the legend at the tree\'s foot', 'local-dimensions-hubv2-outline', 'local-dimensions-hubv2-legend', 'legend', null],
        ['a button of a row', 'local-dimensions-hubv2-outline', 'local-dimensions-hubv2-tools', 'item', 'c5'],
    ] as [string, string, string, Target, string | null][])('gives the focus on from what goes alone: %s', (
        what, around, part, target, item
    ) => {
        const round = (inner: ReactNode): ReactNode => (
            <div className={around}><div data-key={item ?? undefined}><p>Stays</p><span className={part}>{inner}</span></div></div>
        );
        const {rerender} = render(
            <Holder stacked={false} layout="map">{round(<button type="button">Goes</button>)}</Holder>);
        screen.getByText('Goes').focus();
        const stays = screen.getByText('Stays');
        rerender(<Holder stacked layout="map">{round(null)}</Holder>);
        expect(stays).toBeInTheDocument();
        expect(focus.mock.calls).toEqual([[target, item]]);
    });

    it('gives the focus on from a button of a row that goes once the row is measured, after the width', () => {
        const row = (button: ReactNode): ReactNode => (
            <ul className="local-dimensions-hubv2-outline"><li data-key="c5" tabIndex={0}>{button}</li></ul>
        );
        const button = <button type="button">Add</button>;
        const {rerender} = render(<Holder stacked={false} layout="both">{row(button)}</Holder>);
        screen.getByText('Add').focus();
        rerender(<Holder stacked layout="outline">{row(button)}</Holder>);
        expect(focus).not.toHaveBeenCalled();
        rerender(<Holder stacked layout="outline" room={350}>{row(null)}</Holder>);
        expect(focus.mock.calls).toEqual([['item', 'c5']]);
    });

    it('gives the focus on from what the stylesheet hides on this side, which the browser has not taken it from yet', () => {
        const {rerender} = render(<Holder stacked={false} layout="outline">{pane}</Holder>);
        const row = screen.getByText('Row');
        row.focus();
        row.checkVisibility = () => true;
        rerender(<Holder stacked layout="outline">{pane}</Holder>);
        expect(focus).not.toHaveBeenCalled();
        row.checkVisibility = () => false;
        rerender(<Holder stacked={false} layout="outline">{pane}</Holder>);
        expect(row).toHaveFocus();
        expect(focus.mock.calls).toEqual([['item', 'c5']]);
    });

    it('gives the focus on from the outline once what was typed there is done with, at the same width', () => {
        const {rerender} = render(<Holder stacked={false} layout="outline">{pane}</Holder>);
        screen.getByText('Row').focus();
        rerender(<Holder stacked={false} layout="map">{card}</Holder>);
        expect(focus.mock.calls).toEqual([['item', 'c5']]);
    });
});

describe('an item\'s menu', () => {
    it('stays with its pane and what it holds, and with one of them gone closes to its item', () => {
        const all = [[true, true], [true, false], [false, true]].map(([drawn, holds]) => menuAfterTurn({key: 'c5', drawn, holds}));
        expect([...all, menuAfterTurn(null)]).toEqual([null, 'c5', 'c5', null]);
    });
});

describe('the first place that takes the focus', () => {
    it('is the one that is drawn, and for an item that is not, the editor in its place', () => {
        render(<><button type="button">Tool</button><input aria-label="Name" /></>);
        const [tool, name] = [screen.getByText('Tool'), screen.getByLabelText('Name')];
        focusFirst([() => tool.focus(), name]);
        expect(tool).toHaveFocus();
        tool.blur();
        // The row of a competency that is being renamed.
        focusFirst([null, () => undefined, name]);
        expect(name).toHaveFocus();
    });
});

describe('a spot', () => {
    it.each([
        ['<section class="local-dimensions-hubv2-outline"><div class="local-dimensions-hubv2-ohead"><button></button></div>'
            + '</section>', 'tools'],
        ['<div data-menu="display"><button></button></div>', 'tools'],
        ['<div data-menu="view"><button></button></div>', 'viewmenu'],
        ['<button data-action="view-options"></button>', 'viewmenu'],
        ['<div data-region="panel-sheet"><aside id="local-dimensions-hubv2-panel"><button></button></aside></div>', 'sheet'],
        ['<div class="local-dimensions-hubv2-canvas"><div class="local-dimensions-hubv2-maptools"><button></button></div></div>',
            'maptools'],
        ['<div class="local-dimensions-hubv2-canvas"><div class="local-dimensions-hubv2-fartools"><button></button></div></div>',
            'pane'],
        ['<section class="local-dimensions-hubv2-outline"><div class="local-dimensions-hubv2-legend"><button></button></div>'
            + '</section>', 'legend'],
        ['<div role="dialog"><button></button></div>', 'other'],
    ])('is known by what stands round it: %s', (html, spot) => {
        const box = document.createElement('div');
        box.innerHTML = html;
        expect(spotOf(box.querySelector('button'))).toBe(spot);
        expect(spotOf(null)).toBe('other');
    });
});
