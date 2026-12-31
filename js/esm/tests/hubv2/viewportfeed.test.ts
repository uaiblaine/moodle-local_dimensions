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
 * Tests for the feed of the map's view, and for the zoom the stylesheet divides by.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ZOOM} from '../../src/hubv2/toolgroups';
import {NAMES_FROM} from '../../src/hubv2/cardstep';
import {ZOOM_STEPS, viewportFeed, zoomValue} from '../../src/hubv2/viewportfeed';

describe('the feed of the map\'s view', () => {
    it('is heard by every listener, and by the others once one leaves', () => {
        const feed = viewportFeed();
        const heard: string[] = [];
        const stop = feed.subscribe(({zoom}) => heard.push(`one ${zoom}`));
        feed.subscribe(({zoom}) => heard.push(`two ${zoom}`));
        feed.publish({x: 0, y: 0, zoom: 1});
        stop();
        feed.publish({x: 0, y: 0, zoom: 0.5});
        expect(heard).toEqual(['one 1', 'two 1', 'two 0.5']);
    });
});

describe('the zoom the stylesheet divides by', () => {
    it('is one of a few steps, rounded down', () => {
        expect([0.2, 0.24, 0.25, 0.33, 0.34, 0.39, 0.4, 0.49, 0.5, 0.74, 0.996, 1].map(zoomValue)).toEqual(
            ['0.2', '0.2', '0.25', '0.25', '0.34', '0.34', '0.4', '0.4', '0.5', '0.5', '0.75', '1']);
        // What the library fits at 100 % is a hair under it.
        expect(zoomValue(0.99995)).toBe('1');
        expect(ZOOM_STEPS[ZOOM_STEPS.length - 1]).toBe(ZOOM.min);
        // A name's size and whether there is one change at the same zoom, or it would be drawn for one frame at another's.
        expect(ZOOM_STEPS).toContain(NAMES_FROM);
    });

    it('draws two pixels no thinner than at 100 % and less than half as wide again, whatever the zoom', () => {
        for (let percent = 20; percent <= 100; percent++) {
            const drawn = Math.ceil(2 / Number(zoomValue(percent / 100))) * percent / 100;
            expect(drawn).toBeGreaterThanOrEqual(2);
            expect(drawn).toBeLessThan(3);
        }
    });

    it('is 1 at the most, and never nothing', () => {
        expect(zoomValue(1.5)).toBe('1');
        expect(zoomValue(0)).toBe('0.2');
    });
});
