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
import {afterTurn, layerAfterTurn, spotOf} from '../../src/hubv2/turn';
import type {Spot, Target} from '../../src/hubv2/turn';
import {useTurn} from '../../src/hubv2/useturn';

describe('the table of the crossings', () => {
    it.each([
        // The spot, and where the focus goes from it as the page turns narrow, and wide.
        ['pane', 'item', 'item'], ['panel', 'foot', null], ['sheet', null, 'panel'], ['peek', null, 'panel'],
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

const [onLayer, focus] = [jest.fn(), jest.fn()];
let openmenu: string | null;

/** What a page of a test has. */
type Page = {stacked: boolean, layout: Layout, barlayer?: BarLayer | null, children: ReactNode};

/**
 * A workspace, with what a test draws in it.
 *
 * @param {object} props The page.
 * @returns {ReactNode} It.
 */
const Holder = ({stacked, layout, barlayer = null, children}: Page): ReactNode => {
    useTurn({stacked, layout, barlayer, onLayer, closeMenu: () => openmenu, focus});
    return <div className="local-dimensions-hubv2-panes">{children}</div>;
};

const pane = <ul key="pane" className="local-dimensions-hubv2-outline"><li data-key="c5" tabIndex={0}>Row</li></ul>;
const card = (
    <div key="map" className="local-dimensions-hubv2-canvas">
        <p className="react-flow__node" data-id="c7" tabIndex={0}>Card</p>
    </div>
);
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

describe('the workspace as it turns', () => {
    it.each([
        ['a card, the same item in the outline', card, pane, 'Card', true, 'item', 'c7'],
        ['a row, the same item on the map', pane, card, 'Row', false, 'item', 'c5'],
        ['the panel, the peek', [pane, panel], [pane, peek], 'In the panel', true, 'foot', null],
        ['the outline\'s divider, the current item', [pane, divider], pane, 'Divider', true, 'item', null],
        ['the view of both, the one that is shown', cells(['map', 'both']), cells(['map']), 'both', true, 'cell', null],
        ['the peek, the panel', [pane, peek], [pane, panel], 'Details', false, 'panel', null],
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
        openmenu = 'c7';
        rerender(<Holder stacked layout="outline">{pane}</Holder>);
        expect(focus.mock.calls).toEqual([['item', 'c7']]);
    });

    it('gives the focus on from the outline once what was typed there is done with, at the same width', () => {
        const {rerender} = render(<Holder stacked={false} layout="outline">{pane}</Holder>);
        screen.getByText('Row').focus();
        rerender(<Holder stacked={false} layout="map">{card}</Holder>);
        expect(focus.mock.calls).toEqual([['item', 'c5']]);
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
        ['<div role="dialog"><button></button></div>', 'other'],
    ])('is known by what stands round it: %s', (html, spot) => {
        const box = document.createElement('div');
        box.innerHTML = html;
        expect(spotOf(box.querySelector('button'))).toBe(spot);
        expect(spotOf(null)).toBe('other');
    });
});
