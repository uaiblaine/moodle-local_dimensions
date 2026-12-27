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
 * Tests for the map's toolbar as it is drawn: one Tab stop, its walk, its limits, and what of the map's view it hears.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {Viewport} from '../../src/hubv2/keynav';
import MapTools from '../../src/hubv2/MapTools';
import type {MapToolsProps} from '../../src/hubv2/MapTools';
import type {Labels} from '../../src/hubv2/strings';
import {viewportFeed} from '../../src/hubv2/viewportfeed';

const labels = new Proxy({'hubv2_zoomnow': '{$a}%. Back to 100%', 'hubv2_zoomtip': '{$a}'} as Labels,
    {get: (words, key) => words[key as string] ?? String(key)});
const onRun = jest.fn();
const feed = viewportFeed();
let now: Viewport = {x: 0, y: 0, zoom: 0.5};
const read = (): Viewport => now;

/**
 * The toolbar.
 *
 * @param {object} extra Props to override.
 * @returns {object} The toolbar.
 */
const tools = (extra: Partial<MapToolsProps> = {}) => (
    <MapTools labels={labels} rtl={false} facts={{alone: true, minimap: false, expand: 'enabled', collapse: 'enabled'}} read={read}
        subscribe={feed.subscribe} onRun={onRun} {...extra} />
);

/**
 * The tools that are Tab stops.
 *
 * @returns {Array} Their ids.
 */
const stops = (): (string | undefined)[] => screen.getAllByRole('button').filter((button) => button.tabIndex === 0)
    .map((button) => button.dataset.tool);

beforeEach(() => {
    onRun.mockClear();
    now = {x: 0, y: 0, zoom: 0.5};
});

describe('the map\'s toolbar', () => {
    it('is one Tab stop, which the arrows move, and its keys go no further', () => {
        const outside = jest.fn();
        render(<div onKeyDown={outside}>{tools()}</div>);
        expect(screen.getByRole('toolbar', {name: 'hubv2_a11y_controls'})).toBeInTheDocument();
        expect(stops()).toEqual(['zoomout']);
        const first = screen.getByRole('button', {name: 'hubv2_zoomout'});
        act(() => first.focus());
        fireEvent.keyDown(first, {key: 'ArrowLeft'});
        expect(screen.getByRole('button', {name: 'managecompetencies_collapseall'})).toHaveFocus();
        expect(stops()).toEqual(['collapseall']);
        expect(outside).not.toHaveBeenCalled();
        // The palette's and the checker's keys are heard over it.
        fireEvent.keyDown(document.activeElement as Element, {key: 'k', ctrlKey: true});
        fireEvent.keyDown(document.activeElement as Element, {key: 'F8'});
        expect(outside).toHaveBeenCalledTimes(2);
    });

    it('has a word beside the icon of a tool that has one, which is part of its name', () => {
        render(tools({facts: {alone: true, minimap: false, expand: 'enabled', collapse: 'enabled',
            relate: {on: true, usable: true, worded: true}}}));
        const relate = screen.getByRole('button', {name: 'hubv2_relate'});
        expect(relate).toHaveTextContent('hubv2_relate_short');
        expect(relate).toHaveAttribute('aria-pressed', 'true');
        fireEvent.click(relate);
        expect(onRun).toHaveBeenCalledWith('relate');
    });

    it('keeps a stop when the tool that had it leaves', () => {
        const {rerender} = render(tools());
        act(() => screen.getByRole('button', {name: 'managecompetencies_collapseall'}).focus());
        rerender(tools({facts: {alone: false, minimap: false, expand: 'enabled', collapse: 'enabled'}}));
        expect(stops()).toEqual(['zoomout']);
    });

    it('keeps the focus on a tool that does nothing now', () => {
        now = {x: 0, y: 0, zoom: 0.2};
        render(tools());
        const out = screen.getByRole('button', {name: 'hubv2_zoomout'});
        act(() => out.focus());
        expect(out).toHaveAttribute('aria-disabled', 'true');
        expect(out).toBeEnabled();
        fireEvent.click(out);
        expect(onRun).not.toHaveBeenCalled();
        expect(out).toHaveFocus();
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_zoomin'}));
        expect(onRun).toHaveBeenCalledWith('zoomin');
    });

    it('says the zoom in whole per cent, and is not drawn again by a pan', () => {
        const drawn = jest.fn();
        const counted = new Proxy(labels, {get: (words, key) => {
            if (key === 'hubv2_a11y_controls') {
                drawn();
            }
            return words[key as string];
        }});
        render(tools({labels: counted}));
        expect(screen.getByRole('button', {name: '50%. Back to 100%'})).toHaveTextContent('50%');
        const before = drawn.mock.calls.length;
        act(() => feed.publish({x: 80, y: 9, zoom: 0.5}));
        act(() => feed.publish({x: 90, y: 9, zoom: 0.501}));
        expect(drawn.mock.calls.length).toBe(before);
        act(() => feed.publish({x: 90, y: 9, zoom: 0.9}));
        expect(screen.getByRole('button', {name: '90%. Back to 100%'})).toBeInTheDocument();
    });

    it('names the way back once the map stands over the whole tree, and the way there again once it is moved', () => {
        const whole: Viewport = {x: 5, y: 6, zoom: 0.4};
        render(tools({facts: {alone: true, stacked: true, minimap: false, expand: 'enabled', collapse: 'enabled'},
            isWhole: (view) => view.x === whole.x && view.zoom === whole.zoom}));
        const fit = screen.getByRole('button', {name: 'hubv2_fitview'});
        act(() => fit.focus());
        act(() => feed.publish(whole));
        // The same button, which keeps the focus.
        expect(screen.getByRole('button', {name: 'hubv2_fitback'})).toBe(fit);
        expect(fit).toHaveFocus();
        act(() => feed.publish({...whole, x: 9}));
        expect(screen.getByRole('button', {name: 'hubv2_fitview'})).toBe(fit);
    });
});
