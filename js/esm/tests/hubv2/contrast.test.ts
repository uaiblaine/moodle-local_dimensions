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
 * Tests for what the contrast panel decides: the ratio in words and figures, and the colour that would do.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {contrastRatio, lowestRatio, nearestReadable, ratioText, suggestionsFor, verdictOf} from '../../src/hubv2/contrast';

describe('the ratio in figures', () => {
    it('is cut, never rounded up, with the language\'s separator', () => {
        expect(ratioText(4.499, 2)).toBe('4.49');
        expect(ratioText(4.5, 2, ',')).toBe('4,50');
        expect(ratioText(21, 2)).toBe('21.00');
        // Whole tenths whose binary spelling is a hair below.
        expect(ratioText(5.8999999999999995)).toBe('5.9');
    });
});

describe('the verdict', () => {
    it('changes at 3, 4.5 and 7', () => {
        expect([7, 6.99, 4.5, 4.49, 3, 2.99].map(verdictOf)).toEqual(['excellent', 'pass', 'pass', 'attention', 'attention', 'fail']);
    });
});

describe('the lowest ratio', () => {
    it('is the least readable pair\'s', () => {
        const pairs = [{background: '#000', text: '#fff'}, {background: '#777777', text: '#fff'}, {background: '#333', text: '#fff'}];
        expect(lowestRatio(pairs)).toBeCloseTo(4.48, 2);
    });

    it('is none without pairs, or while any lacks a colour, wherever it stands', () => {
        const whole = {background: '#000', text: '#fff'};
        const half = {background: '', text: '#fff'};
        expect(lowestRatio([])).toBeNull();
        expect(lowestRatio([half, whole])).toBeNull();
        expect(lowestRatio([whole, half, whole])).toBeNull();
    });
});

describe('the nearest readable colour', () => {
    it('keeps the hue and stops at the first lightness that passes, on the side the colour is on', () => {
        // An orange under white: darker, still orange.
        const found = nearestReadable('#d08a2a', ['#ffffff']);
        expect(found?.ratio).toBeGreaterThanOrEqual(4.5);
        expect(found?.ratio).toBeLessThan(4.8);
        expect(contrastRatio(found?.colour ?? '', '#ffffff')).toBeCloseTo(found?.ratio ?? 0, 8);
        const [red, green, blue] = (found?.colour.slice(1).match(/../g) ?? []).map((digits) => parseInt(digits, 16));
        expect(red).toBeGreaterThan(green);
        expect(green).toBeGreaterThan(blue);
        // A grey on black, a little lighter: not white, though white would pass too.
        const grey = nearestReadable('#666666', ['#000000']);
        expect(grey?.colour).toBe('#757575');
    });

    it('serves every colour it meets, or none', () => {
        const both = nearestReadable('#ffffff', ['#52b08a', '#c98a2b']);
        expect(contrastRatio(both?.colour ?? '', '#52b08a')).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(both?.colour ?? '', '#c98a2b')).toBeGreaterThanOrEqual(4.5);
        // Nothing is readable on black and on white and on the grey between them.
        expect(nearestReadable('#ff0000', ['#000000', '#ffffff', '#777777'])).toBeNull();
        expect(nearestReadable('red', ['#ffffff'])).toBeNull();
    });
});

describe('the suggestions', () => {
    it('are the text and then the background while AA fails, and none once it passes or a colour is missing', () => {
        const suggestions = suggestionsFor([{background: '#c98a2b', text: '#ffffff'}]);
        expect(suggestions.map(({part}) => part)).toEqual(['text', 'background']);
        suggestions.forEach(({ratio}) => expect(ratio).toBeGreaterThanOrEqual(4.5));
        expect(suggestionsFor([{background: '#000', text: '#fff'}])).toEqual([]);
        expect(suggestionsFor([{background: '', text: '#fff'}])).toEqual([]);
    });

    it('change only a colour that all the pairs have', () => {
        const pairs = [{background: '#52b08a', text: '#ffffff'}, {background: '#c98a2b', text: '#ffffff'}];
        expect(suggestionsFor(pairs).map(({part}) => part)).toEqual(['text']);
    });
});
