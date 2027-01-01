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
 * Tests for the action registry: who is offered which action, when, and which key names it.
 *
 * The refusals come first: a reader (a competency without canmanage) is offered no action that writes,
 * in any place, and no key reaches one; each refusal sits beside the same case for a manager, which is
 * offered the action, so the fixture is known to reach the decision.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    ACTIONS, LENS_ACTIONS, actionState, actionsFor, ariaShortcut, arrangeAction, arrangementOf, contextOf, iconClass, lensAction,
    menuActionsFor, opensSomething, shortcutAction, shortcutCaps, spokenShortcut, waitsForMoves,
} from '../../src/hubv2/commands';
import type {ActionContext, ActionId} from '../../src/hubv2/commands';
import {ARRANGEMENTS} from '../../src/hubv2/mapview';
import {ROOT} from '../../src/hubv2/tree';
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
 * A context: a manager on a middle competency with children, in the Both view, nothing moving.
 *
 * @param {object} extra Fields to override.
 * @returns {object} The context.
 */
const context = (extra: Partial<ActionContext> = {}): ActionContext => ({
    node: node(), frameworkcanmanage: true, linking: null, first: false, last: false, layout: 'both', empty: false,
    expanding: false, ...extra,
});

/** Every action that acts on one competency: each one writes, or opens a dialogue that writes. */
const NODE_ACTIONS = ACTIONS.filter((spec) => spec.scope === 'node').map((spec) => spec.id);

/**
 * The ids of the offered actions of some scopes.
 *
 * @param {Array} scopes The scopes.
 * @param {object} given The context.
 * @returns {Array} The ids.
 */
const offered = (scopes: ('node' | 'link' | 'workspace' | 'framework' | 'structures')[], given: ActionContext): ActionId[] =>
    actionsFor(scopes, given).map((view) => view.spec.id);

// Two being related, and 9, a child of 1, being given another parent.
const LINKS: ActionContext['linking'] = {kind: 'relate', first: null};
const MOVES: ActionContext['linking'] = {kind: 'parent', first: node({id: 9, parentid: 1})};

describe('a reader', () => {
    it('is offered no action on a competency, in the panel, the menu or the palette, but those that only look', () => {
        const reader = context({node: node({canmanage: false}), frameworkcanmanage: false});
        expect(offered(['node'], reader)).toEqual(['lines', 'onlybranch']);
        NODE_ACTIONS.filter((id) => id !== 'lines' && id !== 'onlybranch').forEach((id) =>
            expect(actionState(id, reader)).toBe('hidden'));
        // An item of a reader's has no menu at all: the palette has it.
        expect(menuActionsFor(reader)).toEqual([]);
        expect(menuActionsFor(context()).map(({spec}) => spec.id)).toContain('lines');
        // Control: the same competency for a manager offers every one of them.
        expect(offered(['node'], context())).toEqual(NODE_ACTIONS);
    });

    it('cannot add at the top level, and keeps the view commands', () => {
        const reader = context({node: null, frameworkcanmanage: false});
        expect(actionState('addtop', reader)).toBe('hidden');
        expect(actionState('addtop', context({node: null}))).toBe('enabled');
        expect(offered(['workspace'], reader)).toEqual([
            'viewoutline', 'viewmap', 'expandview', 'arrangeboard', 'arrangenetwork', 'expandall', 'collapseall',
            'summary', 'refresh',
            // Usage waits for what the answer tells a reader.
            'lensrules', 'lensrelations', 'simulate', 'check', 'nextfinding', 'prevfinding', 'shortcuts',
        ]);
    });

    it('offers of an item its rule alone while one is simulated, to who manages it and in no menu', () => {
        const during = (over: Partial<ActionContext> = {}): ActionContext => context({simulating: true, ...over});
        const scopes: Parameters<typeof offered>[0] = ['node', 'framework', 'link'];
        expect(offered(scopes, during())).toEqual(['rule']);
        expect(menuActionsFor(during())).toEqual([]);
        expect(menuActionsFor(context()).length).toBeGreaterThan(5);
        expect(offered(scopes, during({node: node({canmanage: false})}))).toEqual([]);
        expect(offered(['node'], context({linking: LINKS}))).toEqual([]);
        expect(offered(scopes, during({node: null}))).toEqual([]);
        // The control: the same without it.
        expect(offered(scopes, context()).length).toBeGreaterThan(5);
        expect(offered(['workspace'], during({node: null}))).toEqual(expect.arrayContaining(['relatemode', 'simulatedone']));
        expect(offered(['workspace'], during({node: null}))).not.toContain('addtop');
    });

    it('simulates a rule as a manager does, in a structure that is not known to have none, and ends it', () => {
        [true, false].forEach((frameworkcanmanage) => {
            const there = (over: Partial<ActionContext> = {}): string[] => (['simulate', 'simulatedone'] as const).filter((id) =>
                actionState(id, context({frameworkcanmanage, ...over})) === 'enabled');
            expect([there(), there({rules: null}), there({rules: 2})]).toEqual([['simulate'], ['simulate'], ['simulate']]);
            expect([there({rules: 0}), there({empty: true})]).toEqual([[], []]);
            expect([there({simulating: true}), there({simulating: true, rules: 0})]).toEqual([['simulatedone'], ['simulatedone']]);
        });
    });

    it('reaches no write through a key: every key command is refused by the same decision', () => {
        const reader = context({node: node({canmanage: false})});
        const keys = [
            {key: 'ArrowUp', altKey: true}, {key: 'ArrowDown', altKey: true}, {key: 'Delete'}, {key: 'F2'},
            {key: 'Enter', ctrlKey: true}, {key: 'Enter', metaKey: true, shiftKey: true}, {key: 'Insert'},
            {key: 'Enter', altKey: true},
        ];
        keys.forEach((key) => {
            const command = shortcutAction(key, 'outline') as ActionId;
            expect(NODE_ACTIONS).toContain(command);
            expect(actionState(command, reader)).toBe('hidden');
            expect(actionState(command, context())).toBe('enabled');
        });
    });

    it('is offered nothing on a competency the manager of the framework does not manage', () => {
        // Each competency carries its own right, read in its own context by the server.
        const given = context({node: node({canmanage: false}), frameworkcanmanage: true});
        expect(offered(['node'], given)).toEqual(['lines', 'onlybranch']);
    });
});

describe('a manager', () => {
    it('cannot move the first competency up nor the last one down, and sees why', () => {
        expect(actionState('moveup', context({first: true}))).toBe('disabled');
        expect(actionState('movedown', context({first: true}))).toBe('enabled');
        expect(actionState('movedown', context({last: true}))).toBe('disabled');
        expect(actionState('moveup', context({last: true}))).toBe('enabled');
        // An only child is both.
        const only = context({first: true, last: true});
        expect([actionState('moveup', only), actionState('movedown', only)]).toEqual(['disabled', 'disabled']);
    });

    it('cannot set a rule on a competency without children', () => {
        expect(actionState('rule', context({node: node({haschildren: false})}))).toBe('disabled');
        expect(actionState('rule', context())).toBe('enabled');
    });

    it('has the inline editor in the views that draw the outline only', () => {
        ['rename', 'quicksibling', 'quickchild'].forEach((id) => {
            expect(actionState(id as ActionId, context({layout: 'map'}))).toBe('hidden');
            expect(actionState(id as ActionId, context({layout: 'outline'}))).toBe('enabled');
            expect(actionState(id as ActionId, context({layout: 'both'}))).toBe('enabled');
        });
        expect(actionState('edit', context({layout: 'map'}))).toBe('enabled');
    });

    it('can pick the last set again while there is one and nothing is picked', () => {
        const given = {node: null, lastpicked: 3};
        expect(actionState('pickagain', context(given))).toBe('enabled');
        [{lastpicked: 0}, {picked: 1}, {linking: LINKS}, {linking: MOVES}, {frameworkcanmanage: false}].forEach((barred) =>
            expect(actionState('pickagain', context({...given, ...barred}))).toBe('hidden'));
    });

    it('picks the new parent on the map only where the map is drawn', () => {
        expect(actionState('movepick', context({layout: 'outline'}))).toBe('hidden');
        expect(actionState('movepick', context({layout: 'map'}))).toBe('enabled');
        expect(actionState('movepick', context({layout: 'both'}))).toBe('enabled');
        // "Move to" stays in every view.
        expect(actionState('moveto', context({layout: 'outline'}))).toBe('enabled');
    });

    it('acts on a root competency as on any other', () => {
        expect(offered(['node'], context({node: node({parentid: ROOT})}))).toEqual(NODE_ACTIONS);
    });

    it('is offered only what is done then while a press gives another parent', () => {
        const picking = context({linking: MOVES});
        expect(offered(['node'], picking)).toEqual([]);
        expect(offered(['link'], picking)).toEqual(['moveroot', 'reparentdone']);
        expect(actionState('addtop', picking)).toBe('hidden');
        // A top-level competency has no "top level" to go to, and with nobody chosen there is none to put there.
        [node({id: 9, parentid: ROOT}), null].forEach((first) =>
            expect(offered(['link'], context({linking: {kind: 'parent', first}}))).toEqual(['reparentdone']));
        // Controls: none of it while two are related, nor while a press selects, nor for a reader.
        expect(offered(['link'], context({linking: {...MOVES, kind: 'relate'}}))).toEqual(['relatedone']);
        expect(offered(['link'], context())).toEqual([]);
        expect(offered(['link'], context({linking: MOVES, frameworkcanmanage: false}))).toEqual([]);
    });
});

describe('an item\'s menu', () => {
    const ids = (given: ActionContext): ActionId[] => menuActionsFor(given).map((view) => view.spec.id);

    it('holds fourteen actions on a competency, the first editing and the last deleting', () => {
        expect(ids(context())).toEqual([
            'edit', 'rename', 'addchild', 'quicksibling', 'moveto', 'moveup', 'movedown', 'rule', 'links',
            'appearance', 'relate', 'lines', 'onlybranch', 'delete',
        ]);
        expect(menuActionsFor(context())[0].spec.shortcut).toEqual({key: 'Enter', alt: true});
    });

    it('leaves the first child and picking on the map to the palette, which offers what it did', () => {
        const palette = offered(['node'], context());
        expect(palette.filter((id) => !ids(context()).includes(id))).toEqual(['quickchild', 'movepick']);
        expect(palette).toEqual(NODE_ACTIONS);
        // The first child keeps its key.
        expect(shortcutAction({key: 'Enter', ctrlKey: true, shiftKey: true}, 'outline')).toBe('quickchild');
    });

    it('leaves the inline editor\'s actions out where the outline is not drawn', () => {
        expect(ids(context({layout: 'map'}))).toEqual([
            'edit', 'addchild', 'moveto', 'moveup', 'movedown', 'rule', 'links', 'appearance', 'relate', 'lines', 'onlybranch',
            'delete',
        ]);
    });

    it('has on a framework what its form holds first, then adding at the top level, in one group', () => {
        const views = menuActionsFor(context({node: null}));
        expect(views.map((view) => view.spec.id))
            .toEqual(['fwedit', 'fwlevels', 'fwscale', 'addtop', 'fwhide', 'fwduplicate', 'fwexport', 'fwdelete']);
        expect(views.slice(0, 5).map((view) => view.spec.group)).toEqual([1, 1, 1, 1, 2]);
        expect(views[0].spec.shortcut).toEqual({key: 'Enter', alt: true});
    });

    it('neither adds to nor exports a framework that is not the one shown', () => {
        const shown = context({node: null, frameworkvisible: true});
        const row = {id: 9, shortname: 'Old', idnumber: '', competencycount: 0, visible: false, canmanage: true};
        expect(ids(contextOf(shown, row, 5))).toEqual(['fwedit', 'fwlevels', 'fwscale', 'fwshow', 'fwduplicate', 'fwdelete']);
        // The control: the row of the one shown.
        expect(ids(contextOf(shown, row, 9))).toEqual(expect.arrayContaining(['addtop', 'fwexport']));
        // Whoever manages the one shown may only read this one, and the other way round.
        expect(ids(contextOf(shown, {...row, canmanage: false}, 5))).toEqual([]);
        expect(ids(contextOf({...shown, frameworkcanmanage: false}, row, 5))).not.toEqual([]);
    });

    it('is empty for a reader, and while a press links two', () => {
        expect(ids(context({node: node({canmanage: false})}))).toEqual([]);
        expect(ids(context({node: null, frameworkcanmanage: false}))).toEqual([]);
        [LINKS, MOVES].forEach((linking) => {
            expect(ids(context({linking}))).toEqual([]);
            expect(ids(context({node: null, linking}))).toEqual([]);
        });
    });
});

describe('the workspace\'s commands', () => {
    it('offer the views other than the current one', () => {
        expect(offered(['workspace'], context({layout: 'map'})).filter((id) => id.startsWith('view')))
            .toEqual(['viewoutline', 'viewboth']);
        expect(offered(['workspace'], context({layout: 'outline'})).filter((id) => id.startsWith('view')))
            .toEqual(['viewmap', 'viewboth']);
        // Side by side on a narrow workspace there is no room for two.
        expect(offered(['workspace'], context({layout: 'outline', stacked: true})).filter((id) => id.startsWith('view')))
            .toEqual(['viewmap']);
    });

    it('expand the workspace where its panes stand side by side, and restore it wherever it is expanded', () => {
        const states = (extra: Partial<ActionContext>) =>
            (['expandview', 'restoreview'] as ActionId[]).map((id) => actionState(id, context(extra)));
        expect(states({})).toEqual(['enabled', 'hidden']);
        expect(states({stacked: true})).toEqual(['hidden', 'hidden']);
        expect(states({expanded: true})).toEqual(['hidden', 'enabled']);
        expect(states({expanded: true, stacked: true})).toEqual(['hidden', 'enabled']);
    });

    it('offer no tree command for an empty framework, and hold "Expand all" while it runs', () => {
        expect(actionState('expandall', context({empty: true}))).toBe('hidden');
        expect(actionState('collapseall', context({empty: true}))).toBe('hidden');
        expect(actionState('expandall', context({expanding: true}))).toBe('disabled');
        expect(actionState('expandall', context())).toBe('enabled');
        // A board draws what the tree has closed: with no tree beside it nothing on the page would change.
        const whole = (extra: Partial<ActionContext>): string[] => (['expandall', 'collapseall'] as const)
            .map((id) => actionState(id, context(extra)));
        expect(whole({layout: 'map', arrangement: 'board'})).toEqual(['hidden', 'hidden']);
        expect([whole({layout: 'both', arrangement: 'board'}), whole({layout: 'map', arrangement: 'columns'}),
            whole({layout: 'outline', arrangement: 'board'})]).toEqual(Array(3).fill(['enabled', 'enabled']));
    });
});

describe('undoing the last move', () => {
    it('is offered only while there is one to undo, and never on an item', () => {
        expect(actionState('undomove', context())).toBe('hidden');
        expect(actionState('undomove', context({undoable: true}))).toBe('enabled');
        expect(offered(['node', 'move'], context({undoable: true}))).not.toContain('undomove');
        expect(menuActionsFor(context({undoable: true})).map((view) => view.spec.id)).not.toContain('undomove');
    });

    it('has Ctrl+Z and Cmd+Z, and leaves redoing and the plain letter alone', () => {
        expect(shortcutAction({key: 'z', ctrlKey: true}, 'outline')).toBe('undomove');
        expect(shortcutAction({key: 'Z', metaKey: true}, 'map')).toBe('undomove');
        expect(shortcutAction({key: 'z', ctrlKey: true, shiftKey: true}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'z', ctrlKey: true, altKey: true}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'z'}, 'outline')).toBeNull();
    });
});

describe('an action while a move is being written', () => {
    it('waits when it opens something or writes, and goes on when it only looks', () => {
        const waiting = ACTIONS.filter((spec) => waitsForMoves(spec.id)).map((spec) => spec.id);
        expect(waiting).toEqual([
            'edit', 'rename', 'addchild', 'quicksibling', 'quickchild', 'moveto', 'movepick', 'rule', 'links', 'appearance',
            'relate', 'delete',
            'fwedit', 'fwlevels', 'fwscale', 'fwhide', 'fwshow', 'fwduplicate', 'fwexport', 'fwdelete', 'addtop', 'fwnew',
            'fwimport',
            'bulkappearance', 'bulkmove', 'bulkdelete',
        ]);
        // The control: a step stands in the same line as the moves, and a view changes nothing.
        expect([waitsForMoves('moveup'), waitsForMoves('viewmap'), waitsForMoves('check')]).toEqual([false, false, false]);
    });

    it('is carried out beside the others when it opens nothing: it writes a structure, or hands over a file', () => {
        expect(ACTIONS.filter((spec) => waitsForMoves(spec.id) && !opensSomething(spec.id)).map((spec) => spec.id))
            .toEqual(['fwhide', 'fwshow', 'fwduplicate', 'fwexport']);
    });
});

describe('an action while an appearance or a deletion is being written', () => {
    it('is off when it would write over the same competencies, and the item\'s others are not', () => {
        const running = context({picked: 2, running: true});
        expect((['bulkappearance', 'bulkmove', 'bulkdelete', 'appearance'] as const).map((id) => actionState(id, running)))
            .toEqual(['disabled', 'disabled', 'disabled', 'disabled']);
        expect(actionState('edit', running)).toBe('enabled');
        // The control: they are on once it is over.
        const over = context({picked: 2, running: false});
        expect((['bulkappearance', 'bulkmove', 'bulkdelete', 'appearance'] as const).map((id) => actionState(id, over)))
            .toEqual(['enabled', 'enabled', 'enabled', 'enabled']);
    });
});

describe('shortcutAction', () => {
    it('names the menu with Shift+F10 and the context-menu key, in both panes', () => {
        expect(shortcutAction({key: 'F10', shiftKey: true}, 'map')).toBe('menu');
        expect(shortcutAction({key: 'ContextMenu'}, 'outline')).toBe('menu');
        expect(shortcutAction({key: 'F10'}, 'outline')).toBeNull();
    });

    it('names the palette with Ctrl+K and Cmd+K only', () => {
        expect(shortcutAction({key: 'k', ctrlKey: true}, 'outline')).toBe('palette');
        expect(shortcutAction({key: 'K', metaKey: true}, 'map')).toBe('palette');
        expect(shortcutAction({key: 'k'}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'k', ctrlKey: true, shiftKey: true}, 'outline')).toBeNull();
    });

    it('reorders with Alt and an arrow, and leaves the arrows alone otherwise', () => {
        expect(shortcutAction({key: 'ArrowUp', altKey: true}, 'map')).toBe('moveup');
        expect(shortcutAction({key: 'ArrowDown', altKey: true}, 'outline')).toBe('movedown');
        expect(shortcutAction({key: 'ArrowDown'}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'ArrowDown', altKey: true, shiftKey: true}, 'outline')).toBeNull();
    });

    it('gives the authoring keys to the outline alone', () => {
        expect(shortcutAction({key: 'F2'}, 'outline')).toBe('rename');
        expect(shortcutAction({key: 'Enter', ctrlKey: true}, 'outline')).toBe('quicksibling');
        expect(shortcutAction({key: 'Enter', metaKey: true}, 'outline')).toBe('quicksibling');
        expect(shortcutAction({key: 'Enter', ctrlKey: true, shiftKey: true}, 'outline')).toBe('quickchild');
        expect(shortcutAction({key: 'Insert'}, 'outline')).toBe('quicksibling');
        ['F2', 'Insert'].forEach((key) => expect(shortcutAction({key}, 'map')).toBeNull());
        expect(shortcutAction({key: 'Enter', ctrlKey: true}, 'map')).toBeNull();
    });

    it('edits with Alt+Enter in both panes, and leaves it to the browser with any other modifier', () => {
        expect(shortcutAction({key: 'Enter', altKey: true}, 'outline')).toBe('edit');
        expect(shortcutAction({key: 'Enter', altKey: true}, 'map')).toBe('edit');
        expect(shortcutAction({key: 'Enter', altKey: true, shiftKey: true}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'Enter', altKey: true, ctrlKey: true}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'Enter', altKey: true, metaKey: true}, 'map')).toBeNull();
        expect(ariaShortcut({key: 'Enter', alt: true}, true)).toBe('Alt+Enter');
    });

    it('leaves Enter and Tab to the tree: neither is an authoring key', () => {
        expect(shortcutAction({key: 'Enter'}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'Tab'}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'Tab', shiftKey: true}, 'outline')).toBeNull();
    });

    it('names every shortcut the registry shows', () => {
        ACTIONS.filter((spec) => spec.shortcut).forEach((spec) => {
            const shortcut = spec.shortcut!;
            const key = {key: shortcut.key, ctrlKey: !!shortcut.mod, shiftKey: !!shortcut.shift, altKey: !!shortcut.alt};
            expect(shortcutAction(key, 'outline')).toBe(spec.id);
        });
    });
});

describe('the shortcuts\' caps', () => {
    it('follow the platform', () => {
        expect(shortcutCaps({key: 'Enter', mod: true, shift: true}, false)).toEqual(['Ctrl', 'Shift', 'Enter']);
        // In the order of a Mac's own menus.
        expect(shortcutCaps({key: 'Enter', mod: true, shift: true, alt: true}, true)).toEqual(['⌥', '⇧', '⌘', 'Enter']);
        expect(shortcutCaps({key: 'Enter', mod: true, shift: true, alt: true}, false)).toEqual(['Ctrl', 'Alt', 'Shift', 'Enter']);
        expect(shortcutCaps({key: 'ArrowUp', alt: true}, false)).toEqual(['Alt', '↑']);
        // Not the key a Mac calls Delete, which is another one here.
        expect(shortcutCaps({key: 'Delete'}, false)).toEqual(['Del']);
        expect(shortcutCaps({key: 'Delete'}, true)).toEqual(['⌦']);
        expect(ariaShortcut({key: 'K', mod: true}, true)).toBe('Meta+K');
        expect(ariaShortcut({key: 'ArrowDown', alt: true}, false)).toBe('Alt+ArrowDown');
    });

    it('are said by the names of what they show', () => {
        expect(spokenShortcut({key: 'K', mod: true}, true)).toBe('Command+K');
        expect(spokenShortcut({key: 'Enter', alt: true, shift: true}, true)).toBe('Option+Shift+Enter');
        expect(spokenShortcut({key: 'ContextMenu'}, false)).toBe('Menu');
        // What a Mac calls Delete goes back, and deletes nothing here.
        expect(spokenShortcut({key: 'Delete'}, true)).toBe('Forward Delete');
        expect(spokenShortcut({key: 'K', mod: true}, false)).toBe('Ctrl+K');
    });
});

describe('the key of the list of the keys', () => {
    it('is "?" on both panes, however the keyboard has it, and not with a key that makes it the browser\'s', () => {
        (['outline', 'map'] as const).forEach((pane) => {
            expect(shortcutAction({key: '?'}, pane)).toBe('shortcuts');
            expect(shortcutAction({key: '?', shiftKey: true}, pane)).toBe('shortcuts');
        });
        [{ctrlKey: true}, {metaKey: true}, {altKey: true}].forEach((held) =>
            expect(shortcutAction({key: '?', ...held}, 'outline')).toBeNull());
        expect(shortcutAction({key: '/', shiftKey: true}, 'outline')).toBeNull();
    });

    it('waits for no move, and is there for whoever only reads, moving or not', () => {
        expect(waitsForMoves('shortcuts')).toBe(false);
        expect(actionState('shortcuts', context({node: node({canmanage: false}), frameworkcanmanage: false}))).toBe('enabled');
        expect(actionState('shortcuts', context({linking: MOVES}))).toBe('enabled');
    });
});

describe('an action\'s icon', () => {
    it('turns with the page when it points to a side, and only then', () => {
        // Undoing is a clock turned back, which has no side.
        const pointed = (/^fa-(arrow|angles?|chevron|caret)-(left|right)$/);
        const sided = {test: (icon: string): boolean => pointed.test(icon)
            || (/^fa-(indent|outdent|turn-(up|down)|reply|share|bars-staggered)$/).test(icon)};
        const turning = ACTIONS.filter((spec) => sided.test(spec.icon)).map((spec) => spec.id);
        expect(turning).toEqual(['quicksibling', 'quickchild', 'moveroot', 'arrangecolumns', 'backfindings']);
        expect(ACTIONS.filter((spec) => spec.turns).map((spec) => spec.id)).toEqual(turning);
        expect(iconClass({icon: 'fa-indent', turns: true})).toBe('fa fa-indent local-dimensions-hubv2-chevron');
        expect(iconClass({icon: 'fa-pen'})).toBe('fa fa-pen');
    });
});

describe('the framework on the root', () => {
    const FRAMEWORK_ACTIONS: ActionId[] = [
        'fwedit', 'fwlevels', 'fwscale', 'fwhide', 'fwshow', 'fwduplicate', 'fwexport', 'fwdelete',
    ];

    it('offers a reader none of its actions, and nothing to create', () => {
        const reader = context({node: null, frameworkcanmanage: false, frameworkvisible: true, cancreate: false});
        expect(offered(['framework', 'structures'], reader)).toEqual([]);
        FRAMEWORK_ACTIONS.forEach((id) => expect(actionState(id, reader)).toBe('hidden'));
        expect(actionState('fwnew', reader)).toBe('hidden');
        expect(actionState('fwimport', reader)).toBe('hidden');
        // Control: a manager of the same framework is offered them, Hide for a visible one.
        const manager = context({node: null, frameworkvisible: true, cancreate: true});
        expect(offered(['framework'], manager))
            .toEqual(['fwedit', 'fwlevels', 'fwscale', 'fwhide', 'fwduplicate', 'fwexport', 'fwdelete']);
        expect(offered(['structures'], manager)).toEqual(['fwnew', 'fwimport']);
    });

    it('offers Hide for a visible framework and Show for a hidden one, never both', () => {
        const visible = context({node: null, frameworkvisible: true});
        expect(actionState('fwhide', visible)).toBe('enabled');
        expect(actionState('fwshow', visible)).toBe('hidden');
        const hidden = context({node: null, frameworkvisible: false});
        expect(actionState('fwhide', hidden)).toBe('hidden');
        expect(actionState('fwshow', hidden)).toBe('enabled');
        expect(offered(['framework'], hidden))
            .toEqual(['fwedit', 'fwlevels', 'fwscale', 'fwshow', 'fwduplicate', 'fwexport', 'fwdelete']);
        // Not said: visible, as a framework is by default.
        expect(actionState('fwhide', context({node: null}))).toBe('enabled');
    });

    it('is acted on from the root alone: a selected competency hides the framework\'s actions', () => {
        expect(offered(['framework'], context())).toEqual([]);
        expect(offered(['framework'], context({node: null}))).not.toEqual([]);
    });

    it('offers nothing on the framework while a press links two, and what leads to another', () => {
        // A new one is another place, which ends that.
        [LINKS, MOVES].forEach((linking) => expect(offered(['framework', 'structures'],
            context({node: null, linking, cancreate: true}))).toEqual(['fwnew', 'fwimport']));
    });

    it('lets a manager of the tab\'s context create where the framework is not theirs to manage', () => {
        const creator = context({node: null, frameworkcanmanage: false, cancreate: true});
        expect(offered(['framework'], creator)).toEqual([]);
        expect(offered(['structures'], creator)).toEqual(['fwnew', 'fwimport']);
    });

    it('draws the delete last, as the destructive one, after a separator group', () => {
        const views = actionsFor(['framework'], context({node: null}));
        const last = views[views.length - 1];
        expect(last.spec.id).toBe('fwdelete');
        expect(last.spec.danger).toBe(true);
        expect(last.spec.group).toBeGreaterThan(views[views.length - 2].spec.group);
    });
});

describe('the lenses and the checker in the registry', () => {
    it('offer the lenses other than the one shown, usage only when the viewer is told usage', () => {
        const lensids = (given: ActionContext): ActionId[] => offered(['workspace'], given).filter((id) => id.startsWith('lens'));
        expect(lensids(context())).toEqual(['lensusage', 'lensrules', 'lensrelations']);
        expect(lensids(context({lens: 'rules'}))).toEqual(['lensnone', 'lensusage', 'lensrelations']);
        expect(lensids(context({usagelevel: 'none'}))).toEqual(['lensrules', 'lensrelations']);
        expect(lensids(context({usagelevel: 'presence'}))).toContain('lensusage');
        // The menu's rule: before the answer a reader is not offered what the answer may take away.
        expect(lensids(context({frameworkcanmanage: false}))).toEqual(['lensrules', 'lensrelations']);
        expect(lensids(context({frameworkcanmanage: false, usagelevel: 'exact'}))).toContain('lensusage');
    });

    it('have an action for each lens', () => {
        (['none', 'usage', 'rules', 'relations'] as const).forEach((lens) => expect(LENS_ACTIONS[lensAction(lens)]).toBe(lens));
    });

    it('offer "Check structure" always, and the walk unless the checker found nothing', () => {
        expect(actionState('check', context())).toBe('enabled');
        expect(actionState('nextfinding', context({findings: null}))).toBe('enabled');
        expect(actionState('prevfinding', context({findings: 3}))).toBe('enabled');
        expect(actionState('nextfinding', context({findings: 0}))).toBe('hidden');
        expect(actionState('prevfinding', context({findings: 0}))).toBe('hidden');
    });

    it('offer the way back to the findings while the person is at them, and only then', () => {
        expect(actionState('backfindings', context({findings: 3}))).toBe('hidden');
        expect(actionState('backfindings', context({findings: 3, checking: true}))).toBe('enabled');
    });

    it('name F8 and Shift+F8 in both panes, and leave F8 with Ctrl or Alt to the browser', () => {
        expect(shortcutAction({key: 'F8'}, 'outline')).toBe('nextfinding');
        expect(shortcutAction({key: 'F8', shiftKey: true}, 'map')).toBe('prevfinding');
        expect(shortcutAction({key: 'F8', ctrlKey: true}, 'outline')).toBeNull();
        expect(shortcutAction({key: 'F8', altKey: true}, 'map')).toBeNull();
    });

    it('mark as changing the insights exactly the actions that write a competency, a rule, a link, or in bulk', () => {
        expect(ACTIONS.filter((spec) => spec.changes).map((spec) => spec.id)).toEqual([
            'edit', 'addchild', 'quicksibling', 'quickchild', 'moveto', 'movepick', 'rule', 'links', 'appearance', 'delete',
            'moveroot', 'addtop', 'bulkappearance', 'bulkmove', 'bulkdelete',
        ]);
        // The control: a rename and a reorder change nothing the insights say, and a relation's write puts what it changed itself.
        expect(ACTIONS.find((spec) => spec.id === 'rename')?.changes).toBeUndefined();
        expect(ACTIONS.find((spec) => spec.id === 'moveup')?.changes).toBeUndefined();
    });
});

describe('relating', () => {
    const states = (extra: Partial<ActionContext>): string[] =>
        (['relatemode', 'relatedone'] as const).map((id) => actionState(id, context({node: null, ...extra})));

    it('is offered to begin to whoever manages a structure that holds something, a new parent being given or not, and then to end',
        () => {
            expect(states({})).toEqual(['enabled', 'hidden']);
            expect(states({linking: MOVES})).toEqual(['enabled', 'hidden']);
            expect(states({linking: LINKS})).toEqual(['hidden', 'enabled']);
            expect(states({empty: true})).toEqual(['hidden', 'hidden']);
        });

    it('is no other for changing parents', () => {
        const other = (extra: Partial<ActionContext>) =>
            (['reparentmode', 'reparentdone'] as ActionId[]).map((id) => actionState(id, context(extra)));
        expect([other({}), other({linking: LINKS}), other({linking: MOVES}), other({empty: true}),
            other({frameworkcanmanage: false}), other({linking: MOVES, frameworkcanmanage: false})]).toEqual([
            ['enabled', 'hidden'], ['enabled', 'hidden'], ['hidden', 'enabled'], ['hidden', 'hidden'], ['hidden', 'hidden'],
            ['hidden', 'hidden']]);
    });

    it('is offered to no reader, by any of its names', () => {
        [{}, {linking: LINKS}].forEach((extra) =>
            expect(states({...extra, frameworkcanmanage: false})).toEqual(['hidden', 'hidden']));
        expect(actionState('relate', context({node: node({canmanage: false})}))).toBe('hidden');
        expect(actionState('relate', context({node: node()}))).toBe('enabled');
    });
});

describe('the lines of a competency\'s relations', () => {
    it('are offered where the map is drawn, unless it is known to have none', () => {
        const states = (extra: Partial<ActionContext>) => actionState('lines', context(extra));
        expect([states({layout: 'map'}), states({layout: 'both'}), states({layout: 'outline'})])
            .toEqual(['enabled', 'enabled', 'hidden']);
        expect([null, 2, 0].map((relations) => states({layout: 'map', relations}))).toEqual(['enabled', 'enabled', 'disabled']);
        [LINKS, MOVES].forEach((linking) => expect(states({layout: 'map', linking})).toBe('hidden'));
    });

    it('are offered in the outline of a narrow page too, which has the map drawn for them, unlike picking a parent there', () => {
        const states = (id: ActionId, extra: Partial<ActionContext> = {}) =>
            actionState(id, context({layout: 'outline', stacked: true, ...extra}));
        expect([states('lines'), states('lines', {relations: 0}), states('lines', {stacked: false})])
            .toEqual(['enabled', 'disabled', 'hidden']);
        expect(states('movepick')).toBe('hidden');
        // In the item's menu, which begins with its details there (viewmenu.withDetails()).
        const menu = (stacked: boolean): string[] => menuActionsFor(context({layout: 'outline', stacked})).map(({spec}) => spec.id);
        expect([menu(true).includes('lines'), menu(false).includes('lines')]).toEqual([true, false]);
    });
});

describe('the ways the map is arranged in', () => {
    const ways = (extra: Partial<ActionContext>): string[] => (['arrangecolumns', 'arrangeboard', 'arrangenetwork'] as const)
        .map((id) => actionState(id, context(extra)));

    it('are offered but for the one in force, while a map with a competency is drawn, to a reader too', () => {
        expect(ways({})).toEqual(['hidden', 'enabled', 'enabled']);
        expect(ways({arrangement: 'board', layout: 'map', frameworkcanmanage: false})).toEqual(['enabled', 'hidden', 'enabled']);
        expect(ways({arrangement: 'network', layout: 'map'})).toEqual(['enabled', 'enabled', 'hidden']);
        expect(ways({layout: 'outline'})).toEqual(['hidden', 'hidden', 'hidden']);
        expect(ways({empty: true})).toEqual(['hidden', 'hidden', 'hidden']);
        // A press that links two changes nothing of it: the first chosen stays so.
        expect(ways({linking: LINKS})).toEqual(['hidden', 'enabled', 'enabled']);
    });

    it('are every arrangement that is kept and the network, each by one action', () => {
        const all = [...ARRANGEMENTS, 'network'] as const;
        expect(all.map((one) => arrangementOf(arrangeAction(one)))).toEqual(all);
        expect(arrangementOf('expandall')).toBeUndefined();
    });
});

it('offers nothing of the whole tree over a network that has no tree beside it', () => {
    const whole = (layout: 'map' | 'both'): string[] => (['expandall', 'collapseall'] as const)
        .map((id) => actionState(id, context({arrangement: 'network', layout})));
    expect([whole('map'), whole('both')]).toEqual([['hidden', 'hidden'], ['enabled', 'enabled']]);
});

describe('one branch alone', () => {
    const reader = context({node: node({canmanage: false}), frameworkcanmanage: false});

    it('is offered of whoever has children, to a reader too, and not of the one that stands alone already', () => {
        [context(), reader].forEach((given) => {
            expect(actionState('onlybranch', given)).toBe('enabled');
            expect(actionState('onlybranch', {...given, only: 5})).toBe('hidden');
            // Another one in it takes its place.
            expect(actionState('onlybranch', {...given, only: 1})).toBe('enabled');
        });
        expect(actionState('onlybranch', context({node: node({haschildren: false})}))).toBe('disabled');
        expect(actionState('onlybranch', context({node: null}))).toBe('hidden');
        expect(actionState('onlybranch', context({linking: LINKS}))).toBe('hidden');
    });

    it('is offered where the map is drawn, or where a narrow page can draw it', () => {
        expect(actionState('onlybranch', context({layout: 'outline'}))).toBe('hidden');
        expect(actionState('onlybranch', context({layout: 'outline', stacked: true}))).toBe('enabled');
    });

    it('has a way back to the whole for as long as it lasts, where it is seen', () => {
        const whole = {...reader, node: null};
        expect(actionState('wholetree', whole)).toBe('hidden');
        expect(actionState('wholetree', {...whole, only: 1})).toBe('enabled');
        expect(actionState('wholetree', {...whole, only: 1, layout: 'outline'})).toBe('hidden');
    });

    it('waits for no move, as it changes nothing', () => {
        expect([waitsForMoves('onlybranch'), waitsForMoves('wholetree'), waitsForMoves('delete')]).toEqual([false, false, true]);
    });
});
