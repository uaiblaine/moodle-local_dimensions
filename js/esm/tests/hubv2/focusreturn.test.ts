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
 * Tests for where the focus goes when a menu, the palette or "Move to" closes: never the page's body; and for when an answer
 * may take it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {CAPSULE, drawnPane, focusPlace, focusReturn, mayTakeFocus, stayedPut} from '../../src/hubv2/focusreturn';

const both = {outline: true, map: true};
const maponly = {outline: false, map: true};
const outlineonly = {outline: true, map: false};

describe('focusReturn', () => {
    it('gives a menu opened on an item back to that item, in its own pane', () => {
        expect(focusReturn({kind: 'item', pane: 'map'}, 'outline', both)).toEqual({kind: 'item', pane: 'map'});
        expect(focusReturn({kind: 'item', pane: 'outline'}, 'map', both)).toEqual({kind: 'item', pane: 'outline'});
    });

    it('moves to the pane still drawn when the item\'s pane has gone', () => {
        expect(focusReturn({kind: 'item', pane: 'outline'}, null, maponly)).toEqual({kind: 'item', pane: 'map'});
        expect(focusReturn({kind: 'item', pane: 'map'}, null, outlineonly)).toEqual({kind: 'item', pane: 'outline'});
    });

    it('gives a layer opened by another layer to the selected item of the pane that last had the focus', () => {
        expect(focusReturn({kind: 'layer'}, 'map', both)).toEqual({kind: 'item', pane: 'map'});
        expect(focusReturn({kind: 'layer'}, 'outline', both)).toEqual({kind: 'item', pane: 'outline'});
        expect(focusReturn({kind: 'layer'}, 'map', outlineonly)).toEqual({kind: 'item', pane: 'outline'});
        expect(focusReturn({kind: 'layer'}, null, maponly)).toEqual({kind: 'item', pane: 'map'});
    });

    it('has nowhere to go only when neither pane is drawn', () => {
        expect(focusReturn({kind: 'layer'}, 'map', {outline: false, map: false})).toEqual({kind: 'none'});
    });
});

describe('drawnPane', () => {
    it('prefers the pane asked for, then the outline, then the map', () => {
        expect(drawnPane('map', both)).toBe('map');
        expect(drawnPane(null, both)).toBe('outline');
        expect(drawnPane('outline', maponly)).toBe('map');
        expect(drawnPane(null, {outline: false, map: false})).toBeNull();
    });
});

describe('an answer that comes later', () => {
    /**
     * Give an element the focus in a page with a workspace, and read where it is.
     *
     * @param {string} id The element.
     * @returns {Array} The place, and whether an answer may take the focus from there.
     */
    const from = (id: string): [string, boolean] => {
        document.body.innerHTML = '<button id="page">x</button>'
            + '<ul class="local-dimensions-hubv2-tree"><li id="other" tabindex="0"></li></ul>'
            + '<div id="work"><input id="search"><button id="panel">x</button>'
            + '<ul class="local-dimensions-hubv2-tree"><li id="row" tabindex="0"></li><li><input id="editor"></li></ul>'
            + '<div class="local-dimensions-hubv2-canvas"><div id="card" tabindex="0"></div>'
            + '<div data-region="link-capsule"><button id="done">x</button></div>'
            + '<div data-region="move-toast"><button id="undo">x</button></div></div></div>'
            // A layer hangs from the page's body.
            + '<div role="dialog" data-region="link-search"><input id="find"><button id="hit">x</button></div>'
            + '<div role="dialog" data-region="made-list"><button id="made">x</button></div>'
            + '<div role="dialog" data-region="sim-list"><button id="parent">x</button></div>'
            + '<div role="dialog" data-region="line-list"><button id="pair">x</button></div>';
        document.getElementById(id)?.focus();
        const workspace = document.getElementById('work');
        return [focusPlace(document.activeElement, workspace), mayTakeFocus(document.activeElement, workspace)];
    };

    it('takes the focus from the panes, from its own message and from nothing', () => {
        expect(from('row')).toEqual(['tree', true]);
        expect(from('card')).toEqual(['map', true]);
        expect(from('undo')).toEqual(['toast', true]);
        expect(from('nobody')).toEqual(['nothing', true]);
    });

    it('knows the list of a line\'s relations, and leaves it with who is in it', () => {
        expect(from('pair')).toEqual(['list', false]);
    });

    it('leaves it with who reads what follows from the marks of a simulation', () => {
        expect(from('parent')).toEqual(['list', false]);
    });

    it('knows what links two, over the map too, and leaves it with who asks for the next pair there', () => {
        ['done', 'hit', 'made'].forEach((id) => expect(from(id)).toEqual(['list', false]));
        // What is typed is the browser's to undo.
        expect(from('find')).toEqual(['field', false]);
    });

    it('knows what says that a press marks in a simulation the same way', () => {
        from('done');
        document.querySelector('[data-region="link-capsule"]')?.setAttribute('data-region', 'sim-capsule');
        const workspace = document.getElementById('work');
        expect([focusPlace, mayTakeFocus].map((ask) => ask(document.activeElement, workspace))).toEqual(['list', false]);
        expect(document.activeElement?.closest(CAPSULE)).not.toBeNull();
    });

    it('leaves it where the person went on to: a field, the panel, the rest of the page', () => {
        expect(from('search')).toEqual(['field', false]);
        expect(from('editor')).toEqual(['field', false]);
        expect(from('panel')).toEqual(['elsewhere', false]);
        expect(from('page')).toEqual(['elsewhere', false]);
        // A tree that is not the workspace's own.
        expect(from('other')).toEqual(['elsewhere', false]);
    });
});

describe('the person who asked for something', () => {
    const [asked, other] = [document.createElement('button'), document.createElement('button')];
    beforeEach(() => document.body.append(asked, other));

    it('is still there while the focus is where it was, or on nothing', () => {
        [asked, document.body, null].forEach((now) => expect(stayedPut(asked, now)).toBe(true));
        expect(stayedPut(asked, other)).toBe(false);
        expect(stayedPut(null, other)).toBe(false);
    });

    it('went nowhere when a layer that closed took what had the focus with it', () => {
        asked.remove();
        expect(stayedPut(asked, other)).toBe(true);
    });
});
