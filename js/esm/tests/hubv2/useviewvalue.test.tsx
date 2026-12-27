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
 * Tests for what a part of the workspace takes of the map's view: it is drawn again only as that changes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import type {Viewport} from '../../src/hubv2/keynav';
import {useViewValue} from '../../src/hubv2/useviewvalue';
import {viewportFeed} from '../../src/hubv2/viewportfeed';

it('is told of a pan by nothing, of a zoom that crosses it once, and is asked anew when what is asked changes', () => {
    const feed = viewportFeed();
    let now: Viewport = {x: 0, y: 0, zoom: 1};
    const read = (): Viewport => now;
    const go = (next: Partial<Viewport>): void => act(() => {
        now = {...now, ...next};
        feed.publish(now);
    });
    const under = (view: Viewport): boolean => view.zoom < 0.75;
    let drawn = 0;
    const said: boolean[] = [];
    const {result, rerender} = renderHook(({of}: {of: (view: Viewport) => boolean}) => {
        drawn++;
        const value = useViewValue(read, feed.subscribe, of);
        said.push(value);
        return value;
    }, {initialProps: {of: under}});
    const first = drawn;
    [10, 20, 30].forEach((x) => go({x}));
    expect([result.current, drawn]).toEqual([false, first]);
    go({zoom: 0.5});
    expect(result.current).toBe(true);
    const crossed = drawn;
    // React draws once more for a value that is the same right after one that changed, and then no more.
    [0.4, 0.3, 0.25].forEach((zoom) => go({zoom}));
    expect(drawn - crossed).toBeLessThanOrEqual(1);
    said.length = 0;
    const never = (): boolean => false;
    rerender({of: never});
    // At once, and never the answer to what was asked before: what goes with it goes with the rest of that drawing.
    expect([result.current, said.includes(true)]).toEqual([false, false]);
});
