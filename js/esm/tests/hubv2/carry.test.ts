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
 * Tests for what the workspace keeps across a reload of its pane: the opened branches, parents first, the
 * loaded counts and the selection, and only for a mount of the same framework, once.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {carriedBranch, carryOf, focusIsFree, hold, take, useCarried} from '../../src/hubv2/carry';
import {ROOT, createTree, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

/**
 * A node with the fields the tree reads.
 *
 * @param {number} id The id.
 * @param {number} parentid The parent.
 * @param {boolean} haschildren Whether it has children.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number = ROOT, haschildren: boolean = false): StructureNode => ({
    id, parentid, shortname: `C${id}`, idnumber: '', taxonomy: '', scale: '', description: '',
    coursecount: 0, activitycount: 0, templatecount: 0, depth: 0, indent: 0, haschildren, canmanage: true,
    ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '', bgcolor: '', textcolor: '',
});

/**
 * Roots 1 and 2 of 30; 1 opened with children 11 and 12 of 3; 12 opened with child 121.
 *
 * @returns {object} The tree.
 */
const opened = () => {
    let tree = createTree({items: [node(1, ROOT, true), node(2)], total: 30});
    tree = insertChildren(tree, 1, {items: [node(11, 1), node(12, 1, true)], total: 3});
    tree = insertChildren(tree, 12, {items: [node(121, 12)], total: 1});
    // Opened child first, so the carry has to put the parent before it.
    return setExpanded(setExpanded(tree, 12, true), 1, true);
};

describe('the carry', () => {
    it('keeps the opened branches parents first, the loaded counts and the selection', () => {
        const carry = carryOf(7, opened(), 121);
        expect(carry.frameworkid).toBe(7);
        expect(carry.expanded).toEqual([{id: 1, pathids: []}, {id: 12, pathids: [1]}]);
        expect(carry.loaded).toEqual({[ROOT]: 2, [1]: 2, [12]: 1});
        expect(carry.selected).toEqual({id: 121, pathids: [1, 12]});
    });

    it('keeps the root as no selection, and an unknown selection as none', () => {
        expect(carryOf(7, opened(), null).selected).toBeNull();
        expect(carryOf(7, opened(), 999).selected).toBeNull();
    });

    it('keeps the picks, with where they are', () => {
        expect(carryOf(7, opened(), null, null, [121, 2]).picked)
            .toEqual({placed: [{id: 121, pathids: [1, 12]}, {id: 2, pathids: []}], loaded: {[ROOT]: 2, [1]: 2, [12]: 1}});
        expect(carryOf(7, opened(), null).picked.placed).toEqual([]);
        // And whether a press picks.
        expect([carryOf(7, opened(), null, null, [2], true).several, carryOf(7, opened(), null).several]).toEqual([true, false]);
    });

    it('keeps the pane acted in, and none when neither was', () => {
        expect(carryOf(7, opened(), null, 'map').pane).toBe('map');
        expect(carryOf(7, opened(), null).pane).toBeNull();
    });

    it('is taken back by a mount of the same framework, once', () => {
        hold(carryOf(7, opened(), null));
        expect(take(7)).not.toBeNull();
        expect(take(7)).toBeNull();
    });

    it('is dropped by a mount of another framework', () => {
        hold(carryOf(7, opened(), null));
        expect(take(8)).toBeNull();
        // Control: what was held is gone, not kept for a later mount of the first framework.
        expect(take(7)).toBeNull();
    });
});

describe('the workspace that takes it', () => {
    it('is the one mounted next, not the one that is leaving and is drawn again in between', () => {
        const leaving = renderHook(() => useCarried(7));
        expect(leaving.result.current.current).toBeNull();
        hold(carryOf(7, opened(), 121));
        // Its window closes: it is drawn once more before the tab replaces it.
        leaving.rerender();
        expect(leaving.result.current.current).toBeNull();

        const next = renderHook(() => useCarried(7));
        expect(next.result.current.current?.selected?.id).toBe(121);
        // The same box at every drawing, so that what was used stays used.
        next.result.current.current = null;
        next.rerender();
        expect(next.result.current.current).toBeNull();
    });
});

describe('the focus after a reload', () => {
    it('is free on the page\'s body and on what is around the workspace, and nobody else\'s to take', () => {
        document.body.innerHTML = '<div id="pane" tabindex="-1"><div id="workspace"><a id="in"></a></div><a id="beside"></a></div>';
        const at = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
        const workspace = at('workspace');
        expect(focusIsFree(null, workspace)).toBe(true);
        expect(focusIsFree(document.body, workspace)).toBe(true);
        expect(focusIsFree(at('pane'), workspace)).toBe(true);
        expect(focusIsFree(at('beside'), workspace)).toBe(false);
        expect(focusIsFree(at('in'), workspace)).toBe(false);
        expect(focusIsFree(at('pane'), null)).toBe(false);
    });
});

it('keeps what the map shows, and says nothing of it for a workspace that does not', () => {
    const view = {arrangement: 'board', only: 12} as const;
    expect(carryOf(7, opened(), null, null, [], false, view).view).toEqual(view);
    expect('view' in carryOf(7, opened(), null)).toBe(false);
});

it('keeps the branch that stands alone with its way and its name, and its number alone where the tree lacked it', () => {
    const view = {arrangement: 'columns', only: 12} as const;
    const carry = carryOf(7, opened(), 121, null, [], false, view);
    expect(carry.only).toEqual({id: 12, pathids: [1], name: 'C12'});
    expect(carriedBranch(carry)).toMatchObject({id: 12, name: 'C12'});
    expect(carriedBranch(carryOf(7, createTree({items: [], total: 0}), null, null, [], false, view))).toEqual({id: 12, name: ''});
    expect([carriedBranch(carryOf(7, opened(), 121, null, [], false, {...view, only: null})), carriedBranch(null)])
        .toEqual([null, null]);
});
