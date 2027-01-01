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
 * Tests for what a zoom leaves of a card.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {CARD} from '../../src/hubv2/layout';
import {BOARD} from '../../src/hubv2/boardlayout';
import {ROW_OPENS_FROM, WHOLE_FROM, opensOnCard, opensOnRow, stepAt, stepOf} from '../../src/hubv2/cardstep';

describe('what a zoom leaves of a card', () => {
    it('is all of it from 62 per cent, its name from 34, and then its colour', () => {
        expect([1.5, 1, 0.62, 0.619, 0.34, 0.339, 0.2].map(stepOf))
            .toEqual(['whole', 'whole', 'whole', 'names', 'names', 'blocks', 'blocks']);
        expect(stepAt({x: 9, y: 9, zoom: 0.5})).toBe('names');
    });

    it('counts a view that the library fitted a hair under one of them', () => {
        expect([stepOf(0.61995), stepOf(0.33995)]).toEqual(['whole', 'names']);
    });
});

describe('the button that opens a card', () => {
    it('is on it for as long as it can be pressed there: a finger\'s goes with the rest of the card', () => {
        expect((['whole', 'names', 'blocks'] as const).map((step) => [opensOnCard(step, false), opensOnCard(step, true)]))
            .toEqual([[true, true], [true, false], [false, false]]);
        // As tall as the card: 44 px of the screen for a finger, 24 for a mouse.
        expect(CARD.height * WHOLE_FROM).toBeGreaterThanOrEqual(44);
        expect(CARD.height * 0.34).toBeGreaterThanOrEqual(24);
    });
});

it('has the button of a row, 48 pixels tall, for as long as it is 24 of the screen, and 44 for a finger', () => {
    expect([[0.5, false], [0.499, false], [0.92, true], [0.919, true]].map(([zoom, coarse]) => opensOnRow(zoom as number,
        coarse as boolean)))
        .toEqual([true, false, true, false]);
    expect([BOARD.row * ROW_OPENS_FROM.fine, BOARD.row * ROW_OPENS_FROM.coarse >= 44]).toEqual([24, true]);
});
