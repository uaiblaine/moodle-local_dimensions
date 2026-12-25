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

import {viewportFeed, zoomValue} from '../../src/hubv2/viewportfeed';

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
    it('is in whole per cent, rounded down', () => {
        expect([0.2, 0.29, 0.5, 0.996, 1].map(zoomValue)).toEqual(['0.2', '0.29', '0.5', '0.99', '1']);
        // What the library fits at 100 % is a hair under it.
        expect(zoomValue(0.99995)).toBe('1');
        expect(zoomValue(0.50001)).toBe(zoomValue(0.5049));
    });

    it('is 1 at the most, so nothing is thinner than at 100 %, and never nothing', () => {
        expect(zoomValue(1.5)).toBe('1');
        expect(zoomValue(0)).toBe('0.01');
    });
});
