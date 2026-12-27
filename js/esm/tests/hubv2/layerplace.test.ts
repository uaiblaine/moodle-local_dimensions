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
 * Tests for putting a layer where it goes: one that is new is laid out there first, and one that is used stays in the page.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {putLayer} from '../../src/hubv2/layerplace';
import {watchLayers} from './layers';

let layer: HTMLElement;
// What the browser was asked to lay out, by its style.
let laid: string[] = [];

beforeEach(() => {
    document.body.innerHTML = '<div id="layer"><button></button></div><button id="beside"></button>';
    layer = document.getElementById('layer') as HTMLElement;
    laid = [];
    layer.getBoundingClientRect = () => {
        laid.push(layer.style.cssText);
        return {} as DOMRect;
    };
});

describe('a layer', () => {
    it('that is new gets its place out of the page, with nothing of it laid out before', () => {
        layer.style.left = '0px';
        const anew = watchLayers();
        putLayer(layer, {left: 153, top: 424.5, width: 220, maxHeight: 300}, true);
        expect(laid).toEqual(['left: 0px; display: none;']);
        expect(anew(layer)).toBe(true);
        expect(layer.style.cssText).toBe('left: 153px; top: 424.5px; width: 220px; max-height: 300px;');
    });

    it('that is there already is moved, and so is a new one that has the focus: out of the page it would lose it', () => {
        const moved = watchLayers();
        putLayer(layer, {left: 10, top: 20}, false);
        expect(moved(layer)).toBe(false);
        layer.querySelector('button')?.focus();
        const held = watchLayers();
        putLayer(layer, {left: 30, top: 40}, true);
        expect(held(layer)).toBe(false);
        expect(layer.style.cssText).toBe('left: 30px; top: 40px;');
        document.getElementById('beside')?.focus();
        const again = watchLayers();
        putLayer(layer, {left: 50, top: 60}, true);
        expect(again(layer)).toBe(true);
    });
});
