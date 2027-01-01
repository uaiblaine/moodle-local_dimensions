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
 * Tests for an item's toolbar: what it holds at rest, hovered and selected, in each pane, and who is offered none.
 *
 * Each refusal sits beside the same case for a manager at rest, which is offered the toolbar.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {menuActionsFor} from '../../src/hubv2/commands';
import type {ActionContext} from '../../src/hubv2/commands';
import {fewTools, itemTools, toolbarHome} from '../../src/hubv2/itemtools';
import type {ItemTools, ToolbarAsk} from '../../src/hubv2/itemtools';
import type {StructureNode} from '../../src/hubv2/types';

/**
 * A competency with the fields the decision reads.
 *
 * @param {object} extra Fields to override.
 * @returns {object} The node.
 */
const node = (extra: Partial<StructureNode> = {}): StructureNode => ({
    id: 5, parentid: 1, shortname: 'C5', idnumber: '', taxonomy: '', scale: '', description: '',
    coursecount: 0, activitycount: 0, templatecount: 0, depth: 0, indent: 0, haschildren: true, canmanage: true,
    ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '', bgcolor: '', textcolor: '',
    ...extra,
});

/**
 * A context: a manager on a competency with children, in the Both view.
 *
 * @param {object} extra Fields to override.
 * @returns {object} The context.
 */
const context = (extra: Partial<ActionContext> = {}): ActionContext => ({
    node: node(), frameworkcanmanage: true, linking: null, first: false, last: false, layout: 'both', empty: false,
    expanding: false, ...extra,
});

const root = (extra: Partial<ActionContext> = {}): ActionContext => context({node: null, ...extra});
const rest: ToolbarAsk = {pane: 'map', selected: false, hovered: false, home: 'map'};
const hovered: ToolbarAsk = {...rest, hovered: true};
const selected: ToolbarAsk = {...rest, selected: true};

/**
 * What a toolbar holds, in short.
 *
 * @param {object} given The context.
 * @param {object} ask Where and how the item is drawn.
 * @returns {Array|null} The actions' ids, or null for no toolbar.
 */
const held = (given: ActionContext, ask: ToolbarAsk): string[] | null =>
    itemTools(given, ask)?.actions.map((view) => view.spec.id) ?? null;

describe('a competency\'s toolbar', () => {
    it('is absent at rest, and holds two actions under the pointer, icons only', () => {
        expect(held(context(), rest)).toBeNull();
        expect(held(context(), hovered)).toEqual(['edit', 'addchild']);
        expect(itemTools(context(), hovered)?.primary).toBeNull();
        expect(held(context(), {...hovered, pane: 'outline'})).toEqual(['edit', 'addchild']);
    });

    it('gains two actions and a primary one on the selected card', () => {
        expect(held(context(), selected)).toEqual(['edit', 'addchild', 'links', 'rule']);
        expect(itemTools(context(), selected)?.primary).toBe('edit');
    });

    it('stays short on the selected row beside the map, and is whole in the tree alone', () => {
        const row: ToolbarAsk = {...selected, pane: 'outline', home: 'outline'};
        expect(held(context(), row)).toEqual(['edit', 'addchild']);
        expect(itemTools(context(), row)).toMatchObject({primary: null, replaces: true});
        expect(held(context({layout: 'outline'}), row)).toEqual(['edit', 'addchild', 'links', 'rule']);
        expect(itemTools(context({layout: 'outline'}), row)?.primary).toBe('edit');
    });

    it('shows on the selected item in one pane only, hovered or not', () => {
        expect(held(context(), {...selected, home: 'outline'})).toBeNull();
        expect(held(context(), {...selected, home: 'outline', hovered: true})).toBeNull();
        expect(held(context(), {...selected, pane: 'outline', home: 'outline'})).not.toBeNull();
    });

    it('shows the rule as unavailable without children, as the menu does', () => {
        const views = itemTools(context({node: node({haschildren: false})}), selected)?.actions ?? [];
        expect(views.map((view) => [view.spec.id, view.state])).toContainEqual(['rule', 'disabled']);
    });

    it('is two buttons on a card of a narrow workspace, the first with its word, and one on a row', () => {
        const narrow = {stacked: true, layout: 'map'} as const;
        expect(held(context(narrow), selected)).toEqual(['edit', 'addchild']);
        expect(itemTools(context(narrow), selected)?.primary).toBe('edit');
        const row: ToolbarAsk = {...selected, pane: 'outline', home: 'outline', room: 'two'};
        expect(held(context({stacked: true, layout: 'outline'}), row)).toEqual(['edit']);
        expect(itemTools(context({stacked: true, layout: 'outline'}), row)?.primary).toBeNull();
    });

    it('is not shown on what a finger pressed last and did not select, but for its open menu', () => {
        expect(held(context(), {...hovered, touch: true})).toBeNull();
        expect(held(context(), {...hovered, touch: true, open: true})).toEqual(['edit', 'addchild']);
        expect(held(context(), {...selected, touch: true})).not.toBeNull();
        // Control: a pointer that hovers.
        expect(held(context(), {...hovered, touch: false})).toEqual(['edit', 'addchild']);
    });

    it('is absent while a rule is simulated, though that rule can be set', () => {
        expect([held(context({simulating: true}), selected), held(root({simulating: true}), selected)]).toEqual([null, null]);
        expect(held(context({simulating: false}), selected)).toContain('rule');
    });

    it('is absent for a reader, during a move and while something is picked', () => {
        [hovered, selected].forEach((ask) => {
            expect(held(context({node: node({canmanage: false})}), ask)).toBeNull();
            expect(held(context({linking: {kind: 'parent', first: node({id: 9})}}), ask)).toBeNull();
            expect(held(context({picked: 1}), ask)).toBeNull();
            // The bulk dock is there with nothing picked too, while a press picks.
            expect(held(context({picked: 0, several: true}), ask)).toBeNull();
            // Control: none of the four.
            expect(held(context({picked: 0}), ask)).not.toBeNull();
        });
    });
});

describe('the framework\'s toolbar', () => {
    const row: ToolbarAsk = {...rest, pane: 'outline', home: 'outline'};

    it('always offers "+" on its row, beside the row\'s meta, and nothing at rest on its card', () => {
        expect(held(root(), row)).toEqual(['addtop']);
        expect(itemTools(root(), row)?.replaces).toBe(false);
        expect(held(root(), rest)).toBeNull();
    });

    it('is "+" and "More" on the row of a narrow workspace, selected or not', () => {
        [{...row, room: 'two' as const}, {...row, room: 'two' as const, selected: true}].forEach((ask) =>
            expect(held(root({stacked: true, layout: 'outline'}), ask)).toEqual(['addtop']));
    });

    it('edits and adds, hovered or selected', () => {
        expect(held(root(), {...row, hovered: true})).toEqual(['fwedit', 'addtop']);
        expect(held(root(), hovered)).toEqual(['fwedit', 'addtop']);
        expect(itemTools(root(), selected)).toMatchObject({primary: 'fwedit', replaces: true});
    });

    it('asks for the first competency of an empty framework on the map; the tree\'s empty state does it there', () => {
        expect(itemTools(root({empty: true}), selected)?.primary).toBe('addtop');
        const alone = itemTools(root({empty: true, layout: 'outline'}), {...row, selected: true});
        expect(alone?.actions.map((view) => view.spec.id)).toEqual(['fwedit', 'addtop']);
        expect(alone?.primary).toBeNull();
    });

    it('is absent for a reader, during a move and while something is picked, "+" included', () => {
        [row, {...row, hovered: true}, selected].forEach((ask) => {
            expect(held(root({frameworkcanmanage: false}), ask)).toBeNull();
            expect(held(root({linking: {kind: 'parent', first: node({id: 9})}}), ask)).toBeNull();
            expect(held(root({picked: 2}), ask)).toBeNull();
            expect(held(root(), ask)).not.toBeNull();
        });
    });
});

describe('a row with room for "More" alone', () => {
    const row: ToolbarAsk = {...rest, pane: 'outline', home: 'outline', room: 'more'};

    it('holds "More" alone, hovered or selected, and nothing at rest', () => {
        expect(held(context(), {...row, hovered: true})).toEqual([]);
        expect(itemTools(context(), {...row, selected: true})).toEqual({actions: [], primary: null, replaces: true});
        expect(held(context(), row)).toBeNull();
        // Control: the same row with room.
        expect(held(context(), {...row, room: 'three', hovered: true})).toEqual(['edit', 'addchild']);
    });

    it('holds three buttons in the tree alone too, where the whole toolbar would take its name', () => {
        const alone = context({layout: 'outline'});
        const asked: ToolbarAsk = {...row, room: 'three', selected: true};
        expect(itemTools(alone, asked)).toMatchObject({primary: null, replaces: true});
        expect(held(alone, asked)).toEqual(['edit', 'addchild']);
        // Control: the same row with room for all.
        expect(held(alone, {...asked, room: 'all'})).toEqual(['edit', 'addchild', 'links', 'rule']);
    });

    it('keeps the "+" on the root', () => {
        [row, {...row, hovered: true}, {...row, selected: true}].forEach((ask) => {
            expect(held(root(), ask)).toEqual(['addtop']);
        });
    });

    it('gives a reader nothing', () => {
        expect(held(context({node: node({canmanage: false})}), {...row, selected: true})).toBeNull();
        expect(held(root({frameworkcanmanage: false}), {...row, selected: true})).toBeNull();
    });
});

describe('every button of a toolbar', () => {
    it('has its action in the item\'s menu, in the same state, so the keyboard reaches it', () => {
        const leaf = context({node: node({haschildren: false})});
        [context(), context({layout: 'map'}), leaf, root(), root({empty: true})].forEach((given) => {
            const menu = menuActionsFor(given).map((view) => [view.spec.id, view.state]);
            const views = itemTools(given, selected)?.actions ?? [];
            expect(views.length).toBeGreaterThan(1);
            views.forEach((view) => expect(menu).toContainEqual([view.spec.id, view.state]));
        });
    });
});

describe('toolbarHome', () => {
    const both = {outline: true, map: true};

    it('is the pane last acted in, else the tree, else the one drawn', () => {
        expect(toolbarHome('map', null, 5, both)).toBe('map');
        expect(toolbarHome(null, null, 5, both)).toBe('outline');
        expect(toolbarHome('outline', null, 5, {outline: false, map: true})).toBe('map');
    });

    it('follows the pointer on the selected item, and no other', () => {
        expect(toolbarHome('outline', {id: 5, pane: 'map'}, 5, both)).toBe('map');
        expect(toolbarHome('outline', {id: 6, pane: 'map'}, 5, both)).toBe('outline');
        // The pointer was on a card of a map no longer drawn.
        expect(toolbarHome('outline', {id: 5, pane: 'map'}, 5, {outline: true, map: false})).toBe('outline');
    });
});

describe('a toolbar that shares a low window\'s line', () => {
    it('has its first two actions, or one beside what opens the children, and its first one still', () => {
        const whole = itemTools(context(), selected) as ItemTools;
        const ids = (opens: boolean): string[] => fewTools(whole, opens).actions.map(({spec}) => spec.id);
        expect([ids(false), ids(true), fewTools(whole, true).primary]).toEqual([['edit', 'addchild'], ['edit'], 'edit']);
        // The menu has what it gives up.
        const inmenu = menuActionsFor(context()).map(({spec}) => spec.id);
        expect(whole.actions.filter(({spec}) => !inmenu.includes(spec.id))).toEqual([]);
    });
});
