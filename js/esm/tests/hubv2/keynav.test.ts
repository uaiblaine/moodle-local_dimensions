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
 * Tests for the workspace's keyboard, shared by the outline and the map: the walk, the keys (right to
 * left too, and repeated faster than the panes draw), type-ahead, where the focus enters and lands,
 * the map's names and when the map pans.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    blockTarget, branchTarget, entryKey, isTypeAheadKey, keyAction, lostTarget, mapOrder, middleTarget, navOrder, nodeName,
    panTarget, survivorKey, typeAhead, underTarget,
} from '../../src/hubv2/keynav';
import type {NavItem, Rect, Viewport} from '../../src/hubv2/keynav';
import {mapItems} from '../../src/hubv2/mapview';
import type {MapView} from '../../src/hubv2/mapview';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT, createTree, failBranch, insertChildren, removeNode, setExpanded} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

/**
 * A node with the fields the walk reads.
 *
 * @param {number} id The id.
 * @param {number} parentid The parent.
 * @param {boolean} haschildren Whether it has children.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number = ROOT, haschildren: boolean = false): StructureNode => ({
    id, parentid, shortname: `C${id}`, idnumber: `ID${id}`, taxonomy: 'Competency', scale: '', description: '',
    coursecount: 0, activitycount: 0, templatecount: 0, depth: 0, indent: 0, haschildren, canmanage: true,
    ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '', bgcolor: '', textcolor: '',
});

/**
 * Roots 1 (open: children 11, and 12 which is closed with child 121 loaded; one more page) and 2 (a
 * leaf), and 3 (closed, nothing loaded).
 *
 * @returns {object} The tree.
 */
const sample = () => {
    let tree = createTree({items: [node(1, ROOT, true), node(2), node(3, ROOT, true)], total: 3});
    tree = insertChildren(tree, 1, {items: [node(11, 1), node(12, 1, true)], total: 30});
    tree = insertChildren(tree, 12, {items: [node(121, 12)], total: 1});
    return setExpanded(tree, 1, true);
};

/**
 * The action of a key without modifiers.
 *
 * @param {string} current The focused node.
 * @param {string} key The key.
 * @param {boolean} rtl Whether Left and Right swap.
 * @returns {object|null} The action.
 */
const press = (current: string, key: string, rtl: boolean = false) => keyAction(navOrder(sample()), current, {key}, rtl);

describe('the keyboard walk', () => {
    it('visits the framework, then what the canvas draws in tree order, "load more" included', () => {
        expect(navOrder(sample()).map((item) => `${item.key}<${item.parent}`)).toEqual([
            'f<null', 'c1<f', 'c11<c1', 'c12<c1', 'm1<c1', 'c2<f', 'c3<f',
        ]);
        expect(navOrder(sample()).find((item) => item.key === 'c12')).toMatchObject({expandable: true, expanded: false});
    });

    it('moves Down and Up through the visible items and stops at either end', () => {
        expect(press('c11', 'ArrowDown')).toEqual({type: 'focus', key: 'c12'});
        expect(press('c12', 'ArrowDown')).toEqual({type: 'focus', key: 'm1'});
        expect(press('m1', 'ArrowDown')).toEqual({type: 'focus', key: 'c2'});
        expect(press('c2', 'ArrowUp')).toEqual({type: 'focus', key: 'm1'});
        expect(press('f', 'ArrowUp')).toEqual({type: 'none'});
        expect(press('c3', 'ArrowDown')).toEqual({type: 'none'});
    });

    it('stops at a branch that was lost, which asks again', () => {
        const order = navOrder(failBranch(sample(), 3));
        expect(order.map((item) => item.key).slice(-2)).toEqual(['c3', 'm3']);
        expect(keyAction(order, 'c3', {key: 'ArrowRight'})).toEqual({type: 'focus', key: 'm3'});
        expect(keyAction(order, 'm3', {key: 'Enter'})).toEqual({type: 'loadmore', parent: 3});
        expect(keyAction(order, 'm3', {key: 'ArrowLeft'})).toEqual({type: 'focus', key: 'c3'});
        // Closed, it is opened again, which asks as well.
        expect(keyAction(order, 'c3', {key: 'ArrowLeft'})).toEqual({type: 'collapse', id: 3});
    });

    it('jumps Home to the framework and End to the last visible item', () => {
        expect(press('c12', 'Home')).toEqual({type: 'focus', key: 'f'});
        expect(press('c11', 'End')).toEqual({type: 'focus', key: 'c3'});
    });

    it('opens a closed parent with Right, then goes to its first child', () => {
        expect(press('c12', 'ArrowRight')).toEqual({type: 'expand', id: 12});
        expect(press('c3', 'ArrowRight')).toEqual({type: 'expand', id: 3});
        expect(press('c1', 'ArrowRight')).toEqual({type: 'focus', key: 'c11'});
        expect(press('f', 'ArrowRight')).toEqual({type: 'focus', key: 'c1'});
    });

    it('does nothing with Right on a leaf, a "load more" node or an open parent with nothing drawn', () => {
        expect(press('c11', 'ArrowRight')).toEqual({type: 'none'});
        expect(press('m1', 'ArrowRight')).toEqual({type: 'none'});
        const empty = setExpanded(insertChildren(sample(), 3, {items: [], total: 0}), 3, true);
        expect(keyAction(navOrder(empty), 'c3', {key: 'ArrowRight'})).toEqual({type: 'none'});
    });

    it('closes an open parent with Left, otherwise goes to the parent', () => {
        expect(press('c1', 'ArrowLeft')).toEqual({type: 'collapse', id: 1});
        expect(press('c12', 'ArrowLeft')).toEqual({type: 'focus', key: 'c1'});
        expect(press('c11', 'ArrowLeft')).toEqual({type: 'focus', key: 'c1'});
        expect(press('m1', 'ArrowLeft')).toEqual({type: 'focus', key: 'c1'});
        expect(press('c2', 'ArrowLeft')).toEqual({type: 'focus', key: 'f'});
        // The framework is always open and has no parent.
        expect(press('f', 'ArrowLeft')).toEqual({type: 'none'});
    });

    it('selects with Enter and Space, and loads the next page on a "load more" node', () => {
        expect(press('c12', 'Enter')).toEqual({type: 'select', id: 12});
        expect(press('c12', ' ')).toEqual({type: 'select', id: 12});
        expect(press('f', 'Enter')).toEqual({type: 'select', id: ROOT});
        expect(press('m1', 'Enter')).toEqual({type: 'loadmore', parent: 1});
        expect(press('m1', ' ')).toEqual({type: 'loadmore', parent: 1});
    });

    it('swaps Left and Right when asked, as core/tree does in a right-to-left language', () => {
        expect(press('c12', 'ArrowLeft', true)).toEqual({type: 'expand', id: 12});
        expect(press('c1', 'ArrowRight', true)).toEqual({type: 'collapse', id: 1});
        expect(press('c12', 'ArrowRight', true)).toEqual({type: 'focus', key: 'c1'});
        // Left, towards the children in a right-to-left tree, enters an open parent.
        expect(press('c1', 'ArrowLeft', true)).toEqual({type: 'focus', key: 'c11'});
        expect(press('f', 'ArrowLeft', true)).toEqual({type: 'focus', key: 'c1'});
        expect(press('f', 'ArrowRight', true)).toEqual({type: 'none'});
        // Up, Down, Home, End, Enter do not swap.
        expect(press('c11', 'ArrowDown', true)).toEqual({type: 'focus', key: 'c12'});
        expect(press('c12', 'Home', true)).toEqual({type: 'focus', key: 'f'});
        expect(press('m1', 'Enter', true)).toEqual({type: 'loadmore', parent: 1});
        // The control: the same keys left to right do the opposite.
        expect(press('c1', 'ArrowLeft')).toEqual({type: 'collapse', id: 1});
        expect(press('f', 'ArrowRight')).toEqual({type: 'focus', key: 'c1'});
    });

    it('leaves to the browser any other key and any key held with a modifier', () => {
        expect(press('c12', 'Tab')).toBeNull();
        expect(press('c12', 'a')).toBeNull();
        expect(press('c12', 'Escape')).toBeNull();
        const order = navOrder(sample());
        expect(keyAction(order, 'c12', {key: 'ArrowDown', shiftKey: true})).toBeNull();
        expect(keyAction(order, 'c12', {key: 'ArrowDown', altKey: true})).toBeNull();
        expect(keyAction(order, 'c12', {key: 'ArrowDown', ctrlKey: true})).toBeNull();
        expect(keyAction(order, 'c12', {key: 'ArrowDown', metaKey: true})).toBeNull();
        // The control: the same key without a modifier moves.
        expect(keyAction(order, 'c12', {key: 'ArrowDown'})).toEqual({type: 'focus', key: 'm1'});
    });

    it('starts again from the framework when the focused node is no longer in the walk', () => {
        expect(press('c999', 'ArrowDown')).toEqual({type: 'focus', key: 'f'});
        expect(press('c999', 'Tab')).toBeNull();
    });
});

describe('keys repeated faster than the panes draw', () => {
    /**
     * Press keys one after another, each read against the tree the previous one left, as the
     * workspace does (it reads its latest tree, not the last render), and apply what each asks.
     *
     * @param {Array} keys The keys.
     * @param {string} from The focused item.
     * @returns {Array} Where the focus is after each key, and the tree at the end.
     */
    const run = (keys: string[], from: string) => {
        let tree = sample();
        let current = from;
        const trail: string[] = [];
        keys.forEach((key) => {
            const action = keyAction(navOrder(tree), current, {key});
            if (action?.type === 'focus') {
                current = action.key;
            } else if (action?.type === 'collapse') {
                tree = setExpanded(tree, action.id, false);
            } else if (action?.type === 'expand') {
                tree = setExpanded(tree, action.id, true);
            }
            trail.push(current);
        });
        return {trail, tree};
    };

    it('walks one item a press', () => {
        expect(run(['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'], 'f').trail).toEqual(['c1', 'c11', 'c12', 'm1']);
    });

    it('closes a branch on the first Left and goes to its parent on the second, never opening it again', () => {
        const {trail, tree} = run(['ArrowLeft', 'ArrowLeft', 'ArrowLeft'], 'c1');
        expect(trail).toEqual(['c1', 'f', 'f']);
        expect(tree.expanded).not.toContain(1);
    });

    it('opens a branch on the first Right and enters it on the second', () => {
        expect(run(['ArrowRight', 'ArrowRight', 'ArrowDown'], 'c12').trail).toEqual(['c12', 'c121', 'm1']);
    });

    it('asks to open a branch again while its first page is still loading: the store must make that a no-op', () => {
        // Nothing loaded under 3: the tree does not change until the page arrives.
        const order = navOrder(sample());
        expect(keyAction(order, 'c3', {key: 'ArrowRight'})).toEqual({type: 'expand', id: 3});
        expect(keyAction(order, 'c3', {key: 'ArrowRight'})).toEqual({type: 'expand', id: 3});
    });
});

describe('type-ahead in the outline', () => {
    const names = [
        {key: 'f', name: 'Framework'},
        {key: 'c1', name: 'Alpha'},
        {key: 'c11', name: 'Beta'},
        {key: 'c12', name: 'alphabet'},
        {key: 'm1', name: ''},
        {key: 'c2', name: 'Álgebra'},
        {key: 'c3', name: 'Bravo'},
    ];

    it('moves to the next name that starts with the character, after the focused one, and wraps', () => {
        expect(typeAhead(names, 'f', 'b')).toBe('c11');
        expect(typeAhead(names, 'c11', 'b')).toBe('c3');
        expect(typeAhead(names, 'c3', 'b')).toBe('c11');
        expect(typeAhead(names, 'c1', 'a')).toBe('c12');
    });

    it('cycles through the names a repeated character starts', () => {
        expect(typeAhead(names, 'c1', 'aa')).toBe('c12');
        expect(typeAhead(names, 'c12', 'aaa')).toBe('c1');
    });

    it('refines from the focused item with several characters, and ignores case', () => {
        expect(typeAhead(names, 'c1', 'alphab')).toBe('c12');
        expect(typeAhead(names, 'c12', 'ALPHAB')).toBe('c12');
        expect(typeAhead(names, 'c1', 'alp')).toBe('c1');
    });

    it('keeps accents as typed, skips "load more" items, and finds nothing without a match', () => {
        expect(typeAhead(names, 'f', 'á')).toBe('c2');
        expect(typeAhead(names, 'f', 'z')).toBeNull();
        expect(typeAhead(names, 'f', '')).toBeNull();
        expect(typeAhead(names, 'c999', 'b')).toBe('c11');
    });

    it('takes one printable character with no modifier but Shift, and never Space', () => {
        expect(isTypeAheadKey({key: 'a'})).toBe(true);
        expect(isTypeAheadKey({key: 'A', shiftKey: true})).toBe(true);
        expect(isTypeAheadKey({key: ' '})).toBe(false);
        expect(isTypeAheadKey({key: 'a', ctrlKey: true})).toBe(false);
        expect(isTypeAheadKey({key: 'a', metaKey: true})).toBe(false);
        expect(isTypeAheadKey({key: 'a', altKey: true})).toBe(false);
        expect(isTypeAheadKey({key: 'ArrowDown'})).toBe(false);
    });
});

describe('where Tab enters the canvas', () => {
    it('is the framework when nothing is selected', () => {
        expect(entryKey(sample(), navOrder(sample()), null)).toBe('f');
    });

    it('is the selected competency when it is drawn', () => {
        expect(entryKey(sample(), navOrder(sample()), 11)).toBe('c11');
    });

    it('is the nearest drawn ancestor of a selected competency under a closed parent', () => {
        expect(entryKey(sample(), navOrder(sample()), 121)).toBe('c12');
        const closed = setExpanded(sample(), 1, false);
        expect(entryKey(closed, navOrder(closed), 121)).toBe('c1');
    });

    it('is the framework for a competency the tree does not know', () => {
        expect(entryKey(sample(), navOrder(sample()), 999)).toBe('f');
    });
});

describe('where the focus lands when its node leaves the canvas', () => {
    it('is the parent that was closed over it', () => {
        const before = navOrder(sample());
        expect(survivorKey(before, navOrder(setExpanded(sample(), 1, false)), 'c11')).toBe('c1');
    });

    it('is the parent of a deleted competency', () => {
        const before = navOrder(sample());
        expect(survivorKey(before, navOrder(removeNode(sample(), 11)), 'c11')).toBe('c1');
    });

    it('is the nearest survivor two levels up', () => {
        const open = setExpanded(sample(), 12, true);
        expect(survivorKey(navOrder(open), navOrder(setExpanded(open, 1, false)), 'c121')).toBe('c1');
    });

    it('is the node itself while it is still drawn, and the framework for one never seen', () => {
        const before = navOrder(sample());
        expect(survivorKey(before, before, 'c12')).toBe('c12');
        expect(survivorKey(before, navOrder(sample()), 'c999')).toBe('f');
    });

    it('is on the network the first it was related to that stays, else the first card there is', () => {
        const card = (key: string, beside: string[]): NavItem => ({key, parent: null, kind: 'competency', id: Number(key.slice(1)),
            expandable: false, expanded: false, beside});
        const before = [card('c1', ['c5']), card('c5', ['c1', 'c7', 'c9']), card('c7', ['c5']), card('c9', ['c5'])];
        // The one it was related to first, and not the first there is.
        const after = [before[3], before[2]];
        expect([survivorKey(before, after, 'c5'), survivorKey(before, after, 'c1')]).toEqual(['c7', 'c9']);
        expect(survivorKey(before, [], 'c1')).toBe('f');
    });

    it('is the first that a "load more" node brought, which stands in its place, and its parent when it brought none', () => {
        const before = navOrder(sample());
        const loaded = insertChildren(sample(), 1, {items: [node(13, 1)], total: 3}, true);
        expect(survivorKey(before, navOrder(loaded), 'm1')).toBe('c13');
        expect(survivorKey(before, navOrder(setExpanded(sample(), 1, false)), 'm1')).toBe('c1');
        // One that is still there keeps it.
        const some = insertChildren(sample(), 1, {items: [node(13, 1)], total: 9}, true);
        expect(survivorKey(before, navOrder(some), 'm1')).toBe('m1');
    });
});

describe('a competency node\'s name', () => {
    const labels: Labels = {
        'hubv2_a11y_collapsed': 'collapsed',
        'hubv2_a11y_expanded': 'expanded',
        'hubv2_a11y_level': 'level {$a}',
        'hubv2_a11y_position': '{$a->position} of {$a->total}',
        'hubv2_a11y_related': 'related to {$a}',
        'hubv2_a11y_rule': 'rule: {$a}',
        'hubv2_children': '{$a} children',
        'hubv2_children_one': '1 child',
    };
    const base = {name: 'Domain 1', level: 1, position: 1, total: 8, expandable: false, expanded: false, children: null,
        rule: '', relatedto: null};

    it('says a leaf\'s place', () => {
        expect(nodeName(labels, base)).toBe('Domain 1, level 1, 1 of 8');
    });

    it('says on the network its domain, its relations and its group, and nothing of a level or a parent that are not drawn', () => {
        const network = {domain: 'Assessment', where: '', related: 'related to A, B', group: 'group 1 of 3'};
        const info = {...base, idnumber: 'D1', expandable: true, children: 4, rule: 'All', relatedto: 'Domain 2',
            related: '2 related', network};
        expect(nodeName({...labels, 'core:idnumber': 'ID number'}, info))
            .toBe('Domain 1, ID number D1, Assessment, related to A, B, group 1 of 3, rule: All');
        expect(nodeName(labels, {...base, network: {...network, domain: '', where: 'outside'}}))
            .toBe('Domain 1, outside, related to A, B, group 1 of 3');
    });

    it('says whether a parent is open, how many children it has once known, and its rule', () => {
        expect(nodeName(labels, {...base, expandable: true, rule: 'All'})).toBe('Domain 1, level 1, 1 of 8, collapsed, rule: All');
        expect(nodeName(labels, {...base, expandable: true, expanded: true, children: 10}))
            .toBe('Domain 1, level 1, 1 of 8, expanded, 10 children');
        expect(nodeName(labels, {...base, expandable: true, children: 1})).toBe('Domain 1, level 1, 1 of 8, collapsed, 1 child');
    });

    it('says the relation to the selected competency', () => {
        expect(nodeName(labels, {...base, relatedto: 'Domain 2'})).toBe('Domain 1, level 1, 1 of 8, related to Domain 2');
        // The ID number after the place, so that the name stays first; the related ones after the rule; a lens's words last.
        expect(nodeName({...labels, 'core:idnumber': 'ID number'}, {...base, idnumber: 'D1', expandable: true, rule: 'All',
            related: '2 related', lens: '4 courses'}))
            .toBe('Domain 1, level 1, 1 of 8, ID number D1, collapsed, rule: All, 2 related, 4 courses');
    });
});

describe('when the view pans to a focused node', () => {
    const card = {x: 100, y: 100, width: 240, height: 76};
    const view = {width: 800, height: 600};
    const minimap = {x: 645, y: 489, width: 140, height: 96};

    it('does not pan to a node wholly visible and clear of the overlays', () => {
        expect(panTarget(card, {x: 0, y: 0, zoom: 1}, view, [minimap])).toBeNull();
    });

    it('centres on a node outside the view', () => {
        expect(panTarget(card, {x: -400, y: 0, zoom: 1}, view, [])).toEqual({x: 220, y: 138});
        expect(panTarget({...card, x: 600}, {x: 0, y: 0, zoom: 1}, view, [])).toEqual({x: 720, y: 138});
    });

    it('centres on a node under the overview map, and the control: the same node beside it does not pan', () => {
        expect(panTarget({...card, x: 500, y: 480}, {x: 0, y: 0, zoom: 1}, view, [minimap])).toEqual({x: 620, y: 518});
        expect(panTarget({...card, x: 500, y: 480}, {x: 0, y: 0, zoom: 1}, {width: 800, height: 600}, [])).toBeNull();
    });

    it('keeps a node clear of the overlays on a short canvas, where the centre falls under them', () => {
        // 360 by 240: the centred card (60..300, 82..158) meets the overview map (205..345, 129..225).
        const short = {width: 360, height: 240};
        const overlays = [{x: 205, y: 129, width: 140, height: 96}, {x: 15, y: 129, width: 32, height: 96}];
        const target = panTarget({...card, x: 1000, y: 1000}, {x: 0, y: 0, zoom: 1}, short, overlays);
        expect(target).not.toBeNull();
        // Where the card lands: the flow point at the view's centre, read back to the card's corner.
        const left = short.width / 2 - ((target?.x ?? 0) - 1000);
        const top = short.height / 2 - ((target?.y ?? 0) - 1000);
        expect({left, top}).toEqual({left: 60, top: 16});
        const box = {x: left, y: top, width: card.width, height: card.height};
        overlays.forEach((overlay) => {
            const apart = box.x + box.width <= overlay.x || overlay.x + overlay.width <= box.x
                || box.y + box.height <= overlay.y || overlay.y + overlay.height <= box.y;
            expect(apart).toBe(true);
        });
        // The control: on a tall canvas the same card is centred.
        expect(panTarget({...card, x: 1000, y: 1000}, {x: 0, y: 0, zoom: 1}, view, [minimap])).toEqual({x: 1120, y: 1038});
    });

    it('keeps a node whole at the top start corner when no spot is clear', () => {
        const tiny = {width: 300, height: 120};
        const target = panTarget({...card, x: 0, y: 0}, {x: 500, y: 500, zoom: 1}, tiny, [{x: 0, y: 0, width: 300, height: 120}]);
        expect(target).toEqual({x: 150 - 16, y: 60 - 16});
    });

    it('keeps a node off a strip across the top, the column headings, at its spot as at the last resort', () => {
        const strip = {x: 0, y: 0, width: 800, height: 32};
        const small = {...card, height: 14};
        const viewport = {x: 0, y: 0, zoom: 1};
        expect(panTarget({...small, y: 16}, viewport, view, [strip])).toEqual({x: 220, y: 23});
        expect(panTarget({...small, y: 16}, viewport, view, [])).toBeNull();
        expect(panTarget({...small, y: 40}, viewport, view, [strip])).toBeNull();
        // The centre is under the overview map, and the top is under the strip: just below the strip.
        const target = panTarget({...card, x: 1000, y: 1000}, viewport, {width: 800, height: 240},
            [strip, {x: 200, y: 129, width: 400, height: 96}]);
        expect(target).toEqual({x: 1120, y: 1000 + 120 - 40});
    });

    it('takes the middle of what the page shows of the map, and none of what is past the window\'s end', () => {
        // The window ends 300 px down a map of 600, and the site's bar covers its first 40.
        const seen = {...view, from: 40, to: 300};
        // Between 40 and 300 the card of 76 stands at 132; it is centred on the point 300 px down, 168 under its top.
        expect(middleTarget(card, 1, seen, [])).toEqual({x: 220, y: 100 - 132 + 300});
        expect(middleTarget(card, 1, view, [])).toEqual({x: 220, y: 138});
        // Whole on the map and under the window's end; whole and under the bar; and in sight.
        expect(panTarget({...card, y: 240}, {x: 0, y: 0, zoom: 1}, view, [])).toBeNull();
        expect(panTarget({...card, y: 240}, {x: 0, y: 0, zoom: 1}, seen, [])).toEqual({x: 220, y: 240 - 132 + 300});
        expect(panTarget({...card, y: 30}, {x: 0, y: 0, zoom: 1}, seen, [])).toEqual({x: 220, y: 30 - 132 + 300});
        expect(panTarget({...card, y: 60}, {x: 0, y: 0, zoom: 1}, seen, [])).toBeNull();
        // The least move, of a card that what stands there came over: up to 16 px off the window's end.
        expect(branchTarget({...card, y: 240}, [], {x: 0, y: 0, zoom: 1}, seen, [])).toEqual({x: 400, y: 300 + 240 + 76 - 284});
    });

    it('brings the card alone into a map with no room for its toolbar as well, and both where there is', () => {
        const [bare, both] = [{x: 0, y: 0, width: 200, height: 60}, {x: 0, y: -40, width: 200, height: 100}];
        const tools = {x: 0, y: 90, width: 400, height: 40};
        const [low, tall] = [{width: 400, height: 130}, {width: 400, height: 330}];
        // The card stands from 16 to 76, over the tools at 90; with its toolbar it would be from 56 to 116.
        expect(middleTarget(both, 1, low, [tools], 16, bare)).toEqual({x: 100, y: 65 - 16});
        expect(middleTarget(both, 1, low, [tools])).toEqual({x: 184, y: 65 - 16 - 40});
        expect(middleTarget(both, 1, tall, [{...tools, y: 290}], 16, bare)).toEqual({x: 100, y: 10});
        expect(panTarget(both, {x: 0, y: 0, zoom: 1}, low, [tools], 16, bare)).toEqual({x: 100, y: 65 - 16});
    });

    it('reads the node through the zoom and the pan', () => {
        // At zoom 2 the card is 480 pixels wide: from x 200 it ends at 680, inside 800 less the margin.
        expect(panTarget(card, {x: 0, y: 0, zoom: 2}, view, [])).toBeNull();
        expect(panTarget(card, {x: 200, y: 0, zoom: 2}, view, [])).toEqual({x: 220, y: 138});
    });
});

describe('when the map moves after a branch opens on it', () => {
    const size = {width: 240, height: 76};
    const view = {width: 800, height: 600};
    const at = (x: number, y: number) => ({x, y, ...size});

    /**
     * Where a box lands on the canvas once the map is centred on a point, at zoom 1.
     *
     * @param {object} box The box, in flow coordinates.
     * @param {object} centre The point centred on.
     * @param {object} canvas The canvas's size.
     * @returns {object} The box, in pixels.
     */
    const landed = (box: {x: number, y: number}, centre: {x: number, y: number}, canvas = view) =>
        ({x: box.x + canvas.width / 2 - centre.x, y: box.y + canvas.height / 2 - centre.y});

    it('does not move when the parent and its children already fit', () => {
        expect(branchTarget(at(100, 262), [at(420, 212), at(420, 312)], {x: 0, y: 0, zoom: 1}, view, [])).toBeNull();
    });

    it('moves the least that shows the parent and its children when they open off to the right', () => {
        const target = branchTarget(at(500, 262), [at(820, 212), at(820, 312)], {x: 0, y: 0, zoom: 1}, view, []);
        expect(target).toEqual({x: 676, y: 300});
        // The children's column ends at the margin, and the parent stays in view.
        const child = landed({x: 820, y: 212}, target as {x: number, y: number});
        expect(child.x + size.width).toBe(view.width - 16);
        expect(landed({x: 500, y: 262}, target as {x: number, y: number}).x).toBe(224);
    });

    it('mirrors right to left, where the children grow to the left of the parent', () => {
        const target = branchTarget(at(60, 262), [at(-260, 212), at(-260, 312)], {x: 0, y: 0, zoom: 1}, view, [], true);
        expect(target).toEqual({x: 124, y: 300});
        expect(landed({x: -260, y: 212}, target as {x: number, y: number}).x).toBe(16);
        // The control: the same boxes read left to right move the same way, since only their place counts.
        expect(branchTarget(at(60, 262), [at(-260, 212)], {x: 0, y: 0, zoom: 1}, view, [], false)).toEqual({x: 124, y: 300});
    });

    it('keeps the parent\'s side on a canvas narrower than parent and children together', () => {
        const narrow = {width: 500, height: 600};
        const ltr = branchTarget(at(500, 262), [at(820, 262)], {x: 0, y: 0, zoom: 1}, narrow, []);
        expect(landed({x: 500, y: 262}, ltr as {x: number, y: number}, narrow).x).toBe(16);
        const rtl = branchTarget(at(500, 262), [at(180, 262)], {x: 0, y: 0, zoom: 1}, narrow, [], true);
        expect(landed({x: 500, y: 262}, rtl as {x: number, y: number}, narrow).x + size.width).toBe(500 - 16);
    });

    it('brings in whole the card of a branch that was lost, where a phone has no room for its parent beside it', () => {
        const phone = {width: 390, height: 600};
        const [origin, parent, card] = [{x: 0, y: 0, zoom: 1}, at(16, 262), at(336, 262)];
        const lost = lostTarget(parent, [card], origin, phone, []) as {x: number, y: number};
        expect(lost).not.toBeNull();
        expect(landed(card, lost, phone).x + size.width).toBe(390 - 16);
        // Control: of a branch that was read the parent stays, and the children are cut.
        expect(branchTarget(parent, [card], origin, phone, [])).toBeNull();
        const mirrored = lostTarget(at(134, 262), [at(-186, 262)], origin, phone, [], true) as {x: number, y: number};
        expect(landed({x: -186, y: 262}, mirrored, phone).x).toBe(16);
        // Where both fit neither is lost sight of, and nothing moves for one that is in view.
        expect(lostTarget(at(500, 262), [at(820, 262)], origin, view, [])).toEqual({x: 676, y: 300});
        expect(lostTarget(at(100, 262), [at(420, 262)], origin, view, [])).toBeNull();
        expect(lostTarget(at(100, 262), [], origin, view, [])).toBeNull();
    });

    it('lifts the boxes off the overview map', () => {
        const minimap = {x: 645, y: 489, width: 140, height: 96};
        const target = branchTarget(at(300, 470), [at(620, 420), at(620, 520)], {x: 0, y: 0, zoom: 1}, view, [minimap]);
        expect(target).toEqual({x: 476, y: 407});
        const child = landed({x: 620, y: 520}, target as {x: number, y: number});
        expect(child.y + size.height).toBeLessThanOrEqual(minimap.y);
    });

    it('brings a box down from under what stands at the head, where neither side has room for it', () => {
        const origin = {x: 0, y: 0, zoom: 1};
        const told = (width: number) => ({x: 12, y: 12, width, height: 40});
        const target = branchTarget(at(300, 20), [], origin, view, [told(776)]) as {x: number, y: number};
        expect(target).not.toBeNull();
        expect(landed({x: 300, y: 20}, target)).toEqual({x: 300, y: 52});
        // Beside it there is room: it goes there, and no further down.
        expect(landed({x: 300, y: 20}, branchTarget(at(300, 20), [], origin, view, [told(500)]) as {x: number, y: number}))
            .toEqual({x: 512, y: 20});
        // Nor down where the map ends before the box would.
        const low = {width: 800, height: 52 + 76 + 15};
        expect(branchTarget(at(300, 20), [], origin, low, [told(776)])).toBeNull();
        expect(branchTarget(at(300, 20), [], origin, {...low, height: low.height + 1}, [told(776)])).not.toBeNull();
    });

    it('puts nothing under the column headings, a strip across the top', () => {
        const strip = {x: 0, y: 0, width: 800, height: 32};
        const viewport = {x: 0, y: 0, zoom: 1};
        expect(branchTarget(at(100, 20), [], viewport, view, [])).toBeNull();
        expect(branchTarget(at(100, 20), [], viewport, view, [strip])).toEqual({x: 400, y: 280});
        expect(branchTarget(at(100, 40), [], viewport, view, [strip])).toBeNull();
    });

    it('shows the children nearest a parent of a long branch, the column reached even when the height is short', () => {
        // 25 children 100 px apart, the parent level with the middle one, the branch far to the right.
        const children = Array.from({length: 25}, (_, index) => at(1320, index * 100));
        const target = branchTarget(at(1000, 1200), children, {x: 0, y: 0, zoom: 1}, view, []) as {x: number, y: number};
        const parent = landed({x: 1000, y: 1200}, target);
        expect(parent.x).toBeGreaterThanOrEqual(16);
        expect(parent.y).toBeGreaterThanOrEqual(16);
        expect(parent.y + size.height).toBeLessThanOrEqual(view.height - 16);
        const middle = landed({x: 1320, y: 1200}, target);
        expect(middle.x + size.width).toBeLessThanOrEqual(view.width - 16);
    });
});

describe('when a branch opens on a board, whose children stand under it', () => {
    const view = {width: 972, height: 512};
    const under = (index: number): Rect => ({x: 18, y: 104 + 54 * index, width: 214, height: 48});
    // The third row of a column, with twenty under it.
    const [parent, children] = [{x: 0, y: 104, width: 232, height: 48}, Array.from({length: 20}, (_, index) => under(index + 1))];
    // The map's tools at its start and the note at its end, side by side at its foot.
    const foot = [{x: 16, y: 456, width: 524, height: 40}, {x: 560, y: 456, width: 396, height: 40}];
    const ends = (at: Viewport, obstacles = foot, kids = children): Viewport => {
        const to = underTarget(parent, kids, at, view, obstacles);
        return to ? {x: view.width / 2 - to.x * at.zoom, y: view.height / 2 - to.y * at.zoom, zoom: at.zoom} : at;
    };

    it('stays where it is while the first of them are in sight, however many go on under the foot', () => {
        const at = {x: 32, y: 23, zoom: 0.75};
        expect(ends(at)).toBe(at);
        // Control: what has the children beside it takes as many as the height holds, and dodges what stands there.
        expect(branchTarget(parent, children, at, view, foot)).not.toBeNull();
        // At the last pixel that has the third clear of the tools, and not one lower.
        const last = {...at, y: 448 - (under(3).y + 48) * 0.75};
        expect(ends(last)).toBe(last);
        const lower = ends({...last, y: last.y + 1});
        expect(lower.y).toBeCloseTo(last.y, 9);
    });

    it('goes up alone, by the least that has the first three over what stands across that column', () => {
        const to = ends({x: 32, y: 320, zoom: 0.75});
        expect(to.x).toBeCloseTo(32, 9);
        expect((under(3).y + 48) * 0.75 + to.y).toBeCloseTo(456 - 8, 9);
        // What stands beside the column is not in the way.
        const beside = ends({x: 32, y: 320, zoom: 0.75}, [{x: 560, y: 100, width: 396, height: 396}]);
        expect((under(3).y + 48) * 0.75 + beside.y).toBeCloseTo(512 - 16, 9);
    });

    it('comes down for a row whose children are over the head, which what stands there pushes down', () => {
        const capsule = {x: 20, y: 12, width: 400, height: 44};
        const to = ends({x: 32, y: -200, zoom: 0.75}, [capsule, ...foot]);
        expect(parent.y * 0.75 + to.y).toBeCloseTo(12 + 44 + 8, 9);
    });

    it('takes as many of the first as a low map holds, and none where it holds none', () => {
        const low = {width: 600, height: 512, from: 0, to: 150};
        const fits = underTarget(parent, children, {x: 0, y: 100, zoom: 1}, low, []) as {x: number, y: number};
        // The row and one under it, from the margin.
        expect(low.height / 2 - fits.y + parent.y).toBeCloseTo(150 - 16 - 102, 9);
        expect(underTarget(parent, children, {x: 0, y: 0, zoom: 2}, low, [])).toBeNull();
    });

    it('goes nowhere for those that stand in another column of the frame', () => {
        const at = {x: 32, y: 23, zoom: 0.75};
        // One a little under the foot, for which the map would go up if it stood under its parent.
        expect(ends(at, foot, [{x: 244, y: 600, width: 214, height: 48}])).toBe(at);
        expect(ends(at, foot, [{x: 18, y: 600, width: 214, height: 48}]).y).toBeLessThan(at.y);
    });
});

describe('when somebody goes to a block of a board by its key', () => {
    const view = {width: 600, height: 500};
    const foot = {x: 16, y: 444, width: 300, height: 40};
    const seen = (block: Rect, at: Viewport, rtl = false): {x: number, y: number} | null => {
        const to = blockTarget(block, at, view, [foot], rtl);
        return to && {x: (block.x - to.x) * at.zoom + view.width / 2, y: (block.y - to.y) * at.zoom + view.height / 2};
    };

    it('has its head at the top of the map, and sideways goes the least', () => {
        const at = {x: 0, y: -900, zoom: 1};
        // Taller than the map: from its head on.
        expect(seen({x: 40, y: 100, width: 260, height: 1200}, at)).toEqual({x: 40, y: 12});
        expect(seen({x: 500, y: 100, width: 260, height: 200}, at)).toEqual({x: 600 - 12 - 260, y: 12});
        // From under the map's end too, where the least move would leave it at the foot.
        expect(seen({x: 40, y: 400, width: 260, height: 200}, {x: 0, y: 0, zoom: 1})).toEqual({x: 40, y: 12});
        // Wider than the map it keeps the side it is read from.
        expect(seen({x: 500, y: 100, width: 700, height: 200}, at)?.x).toBe(12);
        expect(seen({x: 500, y: 100, width: 700, height: 200}, at, true)?.x).toBe(600 - 12 - 700);
    });

    it('moves nothing for one that is all in sight, nor for a tall one that has its head there already', () => {
        const at = {x: 0, y: 0, zoom: 1};
        expect(seen({x: 40, y: 150, width: 260, height: 200}, at)).toBeNull();
        expect(seen({x: 40, y: 12.5, width: 260, height: 1200}, at)).toBeNull();
        // Control: a little of it under the tools.
        expect(seen({x: 40, y: 250, width: 260, height: 200}, at)).toEqual({x: 40, y: 12});
    });
});

describe('the keys on the map', () => {
    const BOARD: MapView = {arrangement: 'board', only: null};
    const HEADS = new Set(['c1', 'c2', 'c3']);
    // As sample() has it: 1 is open with 11, and 12 that is closed over 121; 3 is closed and nobody read it.
    const columns = mapOrder(sample(), mapItems(sample(), {arrangement: 'columns', only: null}), null);
    const board = mapOrder(sample(), mapItems(sample(), BOARD), HEADS);
    const on = (order: typeof board, current: string, key: string, rtl: boolean = false) => keyAction(order, current, {key}, rtl);

    it('are the outline\'s in Columns, over the same walk', () => {
        const tree = navOrder(sample());
        expect(columns.map(({block, ...item}) => item)).toEqual(tree);
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].forEach((key) => tree.forEach((item) =>
            expect(on(columns, item.key, key)).toEqual(keyAction(tree, item.key, {key}))));
    });

    it('go from one first-level competency to the next by Page Down, and back by Page Up, from below one to that one', () => {
        [columns, board].forEach((order) => {
            const walk = (from: string, key: string) => on(order, from, key);
            expect([walk('f', 'PageDown'), walk('c1', 'PageDown'), walk('c12', 'PageDown'), walk('c3', 'PageDown')])
                .toEqual([{type: 'focus', key: 'c1'}, {type: 'focus', key: 'c2'}, {type: 'focus', key: 'c2'}, {type: 'none'}]);
            expect([walk('c3', 'PageUp'), walk('c12', 'PageUp'), walk('c1', 'PageUp'), walk('f', 'PageUp')])
                .toEqual([{type: 'focus', key: 'c2'}, {type: 'focus', key: 'c1'}, {type: 'none'}, {type: 'none'}]);
        });
        // The outline leaves both to the page.
        expect(press('c1', 'PageDown')).toBeNull();
        expect(keyAction(board, 'c1', {key: 'PageDown', shiftKey: true})).toBeNull();
    });

    it('stop at what heads a column, where that is no domain, and at what is not read of the first level', () => {
        const heads = mapOrder(sample(), mapItems(sample(), BOARD), new Set(['c11', 'c12']));
        expect([on(heads, 'f', 'PageDown'), on(heads, 'c11', 'PageDown')]).toEqual([{type: 'focus', key: 'c11'}, {type: 'focus',
            key: 'c12'}]);
        const more = insertChildren(sample(), ROOT, {items: [node(1, ROOT, true), node(2)], total: 9});
        expect(on(mapOrder(more, mapItems(more, BOARD), HEADS), 'c2', 'PageDown')).toEqual({type: 'focus', key: 'm0'});
    });

    it('read a branch on a board with Right, and close none with Left', () => {
        // It goes through all that was read, which the tree has closed.
        expect(board.map(({key}) => key)).toEqual(['f', 'c1', 'c11', 'c12', 'c121', 'm1', 'c2', 'c3']);
        expect([on(board, 'c12', 'ArrowRight'), on(board, 'c3', 'ArrowRight'), on(board, 'c121', 'ArrowRight')])
            .toEqual([{type: 'focus', key: 'c121'}, {type: 'expand', id: 3}, {type: 'none'}]);
        expect([on(board, 'c1', 'ArrowLeft'), on(board, 'c12', 'ArrowLeft'), on(board, 'f', 'ArrowLeft')])
            .toEqual([{type: 'focus', key: 'f'}, {type: 'focus', key: 'c1'}, {type: 'none'}]);
        // The control: in Columns it closes.
        expect(on(columns, 'c1', 'ArrowLeft')).toEqual({type: 'collapse', id: 1});
        // Right to left the two change places.
        expect([on(board, 'c12', 'ArrowLeft', true), on(board, 'c1', 'ArrowRight', true)])
            .toEqual([{type: 'focus', key: 'c121'}, {type: 'focus', key: 'f'}]);
    });

    it('begin at the branch\'s own card where that stands alone, which stays open, and come back to it', () => {
        const tree = setExpanded(sample(), 1, false);
        const alone = mapOrder(tree, mapItems(tree, {arrangement: 'columns', only: 1}), null);
        expect(alone[0]).toMatchObject({key: 'c1', kind: 'competency', parent: null, expanded: true});
        expect(on(alone, 'c1', 'ArrowLeft')).toEqual({type: 'none'});
        expect([entryKey(tree, alone, null), entryKey(tree, alone, 2), entryKey(tree, alone, 121)]).toEqual(['c1', 'c1', 'c12']);
        expect(survivorKey(board, alone, 'c2')).toBe('c1');
    });
});
