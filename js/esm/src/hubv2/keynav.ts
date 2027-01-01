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
 * The workspace's keyboard, shared by the outline and the map: which item a key moves to, what a
 * map node is called, where a letter typed in the outline jumps, and when the map pans.
 *
 * Each pane is one Tab stop (a roving tabindex): the active item carries tabindex 0, every other
 * one -1, and the arrow keys walk the tree's structure with the keys of the W3C APG Tree View
 * pattern and of core's own core/tree (lib/amd/src/tree.js, handleKeyDown): Right opens a closed
 * parent or moves to its first child, Left closes an open parent or moves to its parent, Up and
 * Down move through the visible items in tree order, Home and End to the first and last, Enter
 * and Space select (a "load more" item loads its page instead). In a right-to-left language Left
 * and Right swap, as core/tree swaps them: the outline is mirrored by the page's direction and the
 * map by its layout (layout.ts mirrorLayout), so the key towards the children is the key that opens.
 *
 * Each pane walks what it draws, the framework first (navOrder() for the outline, mapOrder() for the map): in Columns that is the
 * same. Both say a competency's level as the screen has it over its column (columns.ts), 1 for the first level; the outline's
 * aria-level is one more, since the framework is the root of that tree. On the map alone Page Down and Page Up go from one
 * first-level competency to the next, which is as many Downs away as it has rows on a board. There nothing closes: Right reads what
 * is not read yet, and Left goes to the parent. The network has no parents: its order and its sides are networkview.ts's.
 *
 * Pure: the functions read the tree and return what to do; the workspace does it.
 *
 * @module     local_dimensions/hubv2/keynav
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID, competencyKey, competencyOf, moreKey, parentKey} from './graph';
import {fill, fillCount, fillObject} from './strings';
import type {MapItems} from './mapview';
import type {Labels} from './strings';
import {ROOT, ancestors, isExpanded, openParents, visibleItems} from './tree';
import type {Tree, VisibleItem} from './tree';

/** One stop of the keyboard walk, in the order both panes draw it. */
export type NavItem = {
    key: string,
    parent: string | null,
    kind: 'framework' | 'competency' | 'more',
    // The competency, ROOT for the framework, the parent for a "load more" item.
    id: number,
    expandable: boolean,
    expanded: boolean,
    // Said of the map's alone: that Left never closes it, and that Page Down and Page Up stop at it.
    stays?: boolean,
    block?: boolean,
    // On the network alone: the keys of those it is related to, where the focus goes once it is gone.
    beside?: string[],
};

/** What a key asks the pane to do. */
export type NavAction =
    {type: 'focus', key: string}
    | {type: 'expand', id: number}
    | {type: 'collapse', id: number}
    | {type: 'select', id: number}
    | {type: 'loadmore', parent: number}
    | {type: 'none'};

/** A key and its modifiers, as a KeyboardEvent carries them. */
export type KeyPress = {key: string, altKey?: boolean, ctrlKey?: boolean, metaKey?: boolean, shiftKey?: boolean};

/** The keys the walk consumes; every other key is left to the browser. */
const WALK_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '];

/** The framework's stop. */
const FRAMEWORK_STOP: NavItem = {key: FRAMEWORK_ID, parent: null, kind: 'framework', id: ROOT, expandable: true, expanded: true};

/**
 * The stop of an item.
 *
 * @param {object} tree The tree.
 * @param {object} item The item.
 * @returns {object} The stop, open as the tree has it.
 */
const stopOf = (tree: Tree, item: VisibleItem): NavItem => (item.kind === 'more'
    ? {key: moreKey(item.parent), parent: parentKey(item.parent), kind: 'more', id: item.parent, expandable: false, expanded: false}
    : {key: competencyKey(item.id), parent: parentKey(item.parent), kind: 'competency', id: item.id,
        expandable: !!tree.nodes[item.id]?.haschildren, expanded: isExpanded(tree, item.id)});

/**
 * Every stop of the outline's walk: the framework first, then what it draws, depth first.
 *
 * @param {object} tree The tree.
 * @returns {Array} The stops.
 */
export const navOrder = (tree: Tree): NavItem[] => [FRAMEWORK_STOP, ...visibleItems(tree).map((item) => stopOf(tree, item))];

/**
 * Every stop of the map's walk, in the order of its own list.
 *
 * @param {object} tree The tree.
 * @param {object} shown What the map shows (mapview.mapItems()).
 * @param {Set|null} heads On a board, the cards that head a column, by which Page Down goes; null in Columns, where they are those
 *     of the first level, and a card is open as the tree has it and not as it is drawn.
 * @returns {Array} The stops.
 */
export const mapOrder = (tree: Tree, {root, items}: MapItems, heads: ReadonlySet<string> | null): NavItem[] => {
    const only = tree.nodes[competencyOf(root) ?? ROOT];
    const open = heads ? openParents(items) : null;
    // One branch alone hangs from its own card, which stays open whatever the tree has.
    const first: NavItem = only ? {key: root, parent: null, kind: 'competency', id: only.id, expandable: only.haschildren,
        expanded: true, stays: true} : FRAMEWORK_STOP;
    return [first, ...items.map((item): NavItem => {
        const stop = stopOf(tree, item);
        const block = (heads && stop.kind === 'competency') ? heads.has(stop.key) : stop.parent === root;
        return {...stop, ...open && stop.kind === 'competency' ? {expanded: open.has(stop.id), stays: true} : {},
            ...block ? {block} : {}};
    })];
};

/**
 * Whether a key is held with Alt, Ctrl, Meta or Shift: such a key is always the browser's.
 *
 * @param {object} key The key.
 * @returns {boolean} Whether a modifier is held.
 */
export const isModified = (key: KeyPress): boolean => !!(key.altKey || key.ctrlKey || key.metaKey || key.shiftKey);

/**
 * What the key towards the children does: open a closed parent, else go to its first child.
 *
 * @param {Array} order The stops.
 * @param {number} index The focused item's place in them.
 * @returns {object} The action.
 */
const intoChildren = (order: NavItem[], index: number): NavAction => {
    const item = order[index];
    if (!item.expandable) {
        return {type: 'none'};
    }
    if (!item.expanded) {
        return {type: 'expand', id: item.id};
    }
    const next = order[index + 1];
    return next && next.parent === item.key ? {type: 'focus', key: next.key} : {type: 'none'};
};

/**
 * What the key towards the root does: close an open competency, where one closes, else go to the parent.
 *
 * @param {object} item The focused item.
 * @returns {object} The action.
 */
const towardsRoot = (item: NavItem): NavAction => {
    if (item.kind === 'competency' && item.expandable && item.expanded && !item.stays) {
        return {type: 'collapse', id: item.id};
    }
    return item.parent !== null ? {type: 'focus', key: item.parent} : {type: 'none'};
};

/**
 * Where Up, Down, Home and End go, or null for another key.
 *
 * @param {Array} order The stops.
 * @param {number} index The focused item's place in them.
 * @param {string} key The key.
 * @returns {object|null} The action.
 */
const alongOrder = (order: NavItem[], index: number, key: string): NavAction | null => {
    const targets: Record<string, number> = {ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: order.length - 1};
    if (!(key in targets)) {
        return null;
    }
    const target = order[targets[key]];
    return target ? {type: 'focus', key: target.key} : {type: 'none'};
};

/**
 * Where Page Down and Page Up go: the next first-level competency in the walk, and the one before, which from below one is that
 * one.
 *
 * @param {Array} order The stops.
 * @param {number} index The focused item's place in them.
 * @param {string} key The key.
 * @returns {object|null} The action; null for another key, and in a pane that has no such stops, where the page keeps them.
 */
const alongBlocks = (order: NavItem[], index: number, key: string): NavAction | null => {
    if ((key !== 'PageDown' && key !== 'PageUp') || !order.some(({block}) => block)) {
        return null;
    }
    const target = key === 'PageDown' ? order.slice(index + 1).find(({block}) => block)
        : order.slice(0, index).reverse().find(({block}) => block);
    return target ? {type: 'focus', key: target.key} : {type: 'none'};
};

/**
 * What a key does on an item.
 *
 * A key the walk does not use, or one held with Alt, Ctrl, Meta or Shift, returns null and is left
 * to the browser, as core/tree leaves it. A used key that has nowhere to go returns 'none': the
 * caller still stops the page from scrolling.
 *
 * @param {Array} order The stops, from navOrder().
 * @param {string} current The focused item's key.
 * @param {object} key The key and its modifiers.
 * @param {boolean} rtl Whether Left and Right swap, as core/tree swaps them in a right-to-left language.
 * @returns {object|null} The action.
 */
export const keyAction = (order: NavItem[], current: string, key: KeyPress, rtl: boolean = false): NavAction | null => {
    if (isModified(key) || order.length === 0) {
        return null;
    }
    const index = order.findIndex((item) => item.key === current);
    if (index < 0) {
        // The focused item left the walk under the key: start again from the top.
        return WALK_KEYS.includes(key.key) ? {type: 'focus', key: order[0].key} : null;
    }
    const item = order[index];
    if (key.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
        return intoChildren(order, index);
    }
    if (key.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
        return towardsRoot(item);
    }
    if (key.key === 'Enter' || key.key === ' ') {
        return item.kind === 'more' ? {type: 'loadmore', parent: item.id} : {type: 'select', id: item.id};
    }
    return alongBlocks(order, index, key.key) ?? alongOrder(order, index, key.key);
};

/**
 * Whether a key is a character the outline's type-ahead takes: one printable character, no
 * modifier but Shift (a capital letter), and not Space, which selects.
 *
 * @param {object} key The key.
 * @returns {boolean} Whether it types.
 */
export const isTypeAheadKey = (key: KeyPress): boolean =>
    key.key.length === 1 && key.key !== ' ' && !key.altKey && !key.ctrlKey && !key.metaKey;

/**
 * Where a type-ahead query moves the focus (APG Tree View: "focus moves to the next node with a
 * name that starts with the typed character"), or null when no visible name matches.
 *
 * One character, or the same character typed again and again, moves to the next match after the
 * focused item and wraps, so repeating a letter cycles through the names it starts. Several
 * different characters refine the match from the focused item itself, so typing on keeps the focus
 * where the longer prefix still matches. Case and accents of the page's language are folded by
 * toLocaleLowerCase(); "load more" items have no name and are skipped.
 *
 * @param {Array} names The visible items' keys and names, in the walk's order.
 * @param {string} current The focused item's key.
 * @param {string} query What was typed since the last pause.
 * @returns {string|null} The key to focus, or null.
 */
export const typeAhead = (names: {key: string, name: string}[], current: string, query: string): string | null => {
    if (query === '' || names.length === 0) {
        return null;
    }
    const lower = query.toLocaleLowerCase();
    const repeated = [...lower].every((character) => character === lower[0]);
    const prefix = repeated ? lower[0] : lower;
    const index = names.findIndex((item) => item.key === current);
    // A repeated character starts after the focused item, a longer query on it; an unknown item from the top.
    const start = index < 0 ? 0 : index + (repeated ? 1 : 0);
    for (let step = 0; step < names.length; step++) {
        const item = names[(start + step) % names.length];
        if (item.name !== '' && item.name.toLocaleLowerCase().startsWith(prefix)) {
            return item.key;
        }
    }
    return null;
};

/**
 * Where a pane is entered by Tab: the selected item, else its nearest ancestor that is drawn, else
 * the first stop, the framework's (APG Tree View: "If a node is selected before the tree receives focus, focus is set
 * on the selected node").
 *
 * @param {object} tree The tree.
 * @param {Array} order The stops, from navOrder().
 * @param {number|null} selected The selected competency, or null for the framework.
 * @returns {string} The item's key.
 */
export const entryKey = (tree: Tree, order: NavItem[], selected: number | null): string => {
    const first = order[0]?.key ?? FRAMEWORK_ID;
    if (selected === null) {
        return first;
    }
    const keys = new Set(order.map((item) => item.key));
    const chain = [...ancestors(tree, selected), selected].reverse();
    return chain.map(competencyKey).find((key) => keys.has(key)) ?? first;
};

/**
 * Where the focus goes when its item leaves the pane (collapsed away, deleted, moved, a branch
 * reloaded without it): its nearest ancestor that is still drawn, else the first stop, the framework's. A "load more" card that
 * brought the last of them leaves its place to the first it brought, and one of the network to the first it was related to.
 *
 * The ancestors are read from the walk before the change, because a deleted competency is no
 * longer in the tree.
 *
 * @param {Array} before The stops before the change.
 * @param {Array} after The stops after it.
 * @param {string} lost The item that is gone.
 * @returns {string} The key to focus.
 */
export const survivorKey = (before: NavItem[], after: NavItem[], lost: string): string => {
    const keys = new Set(after.map((item) => item.key));
    const parents = new Map(before.map((item) => [item.key, item.parent]));
    const gone = before.find((item) => item.key === lost && item.kind === 'more' && !keys.has(lost));
    const brought = gone && after.find((item) => item.parent === gone.parent && !parents.has(item.key));
    if (brought) {
        return brought.key;
    }
    const related = before.find((item) => item.key === lost)?.beside?.find((other) => keys.has(other));
    if (related !== undefined) {
        return related;
    }
    let key: string | null | undefined = lost;
    const seen = new Set<string>();
    while (key && !seen.has(key)) {
        if (keys.has(key)) {
            return key;
        }
        seen.add(key);
        key = parents.get(key);
    }
    return after[0]?.key ?? FRAMEWORK_ID;
};

/** What a competency node's name says on the map. */
export type NameInfo = {
    name: string,
    // As the screen has it over its column (columns.ts): 1 for the first level under the structure.
    level: number,
    position: number,
    total: number,
    expandable: boolean,
    expanded: boolean,
    // How many children the competency has, null when nobody told (tree.childrenOf()).
    children: number | null,
    rule: string,
    relatedto: string | null,
    // Its ID number, which its card may cut or give up to a lens's words; absent for none.
    idnumber?: string,
    // How many competencies it is related to, in words ("2 related"), once that was read; '' or absent for none.
    related?: string,
    // What the lens shown says of it, in words (lenses.ItemMark said); '' or absent for none.
    lens?: string,
    // Its findings while the checker is open, in words ("2 findings"); '' or absent for none.
    findings?: string,
    // The word saying it is picked for the bulk dock, or chosen while a press links two, or why it cannot be; '' or absent
    // otherwise.
    picked?: string,
    // On the network, in place of the level and of whose child it is, which are not drawn there: its domain, whether it is
    // outside the branch that stands alone, whom it is related to and its group.
    network?: {domain: string, where: string, related: string, group: string},
};

/**
 * What says where a competency is on the map, and what hangs from it.
 *
 * @param {object} labels The labels.
 * @param {object} info What to say.
 * @returns {Array} The parts.
 */
const placeParts = (labels: Labels, info: NameInfo): string[] => {
    const idnumber = info.idnumber ? [`${labels['core:idnumber']} ${info.idnumber}`] : [];
    if (info.network) {
        const {domain, where, related, group} = info.network;
        return [...idnumber, domain, where, related, group];
    }
    const children = info.children === null ? [] : [fillCount(labels, 'hubv2_children', info.children)];
    return [
        fill(labels.hubv2_a11y_level, String(info.level)),
        fillObject(labels.hubv2_a11y_position, {position: String(info.position), total: String(info.total)}),
        ...idnumber,
        ...info.expandable ? [labels[info.expanded ? 'hubv2_a11y_expanded' : 'hubv2_a11y_collapsed'], ...children] : [],
    ];
};

/**
 * A competency node's accessible name on the map: what the Tree View pattern's states would say, in
 * words, because a node of React Flow's application is a group, which carries none of them.
 *
 * "Domain 1, level 1, 1 of 8, ID number D1, collapsed, rule: All, 2 related", "Leaf, level 2, 3 of 3, related to Domain 2"; then
 * "selected" when it is picked for the bulk dock (the panel's competency is aria-current, never this word), what
 * the lens says of it ("4 courses") and its findings while the checker is open ("2 findings"). On the network: "Feedback, ID number
 * D4.3, Assessment, related to Reflective practice, group 1 of 3".
 *
 * @param {object} labels The labels.
 * @param {object} info What to say.
 * @returns {string} The name.
 */
export const nodeName = (labels: Labels, info: NameInfo): string => {
    const parts = [info.name, ...placeParts(labels, info)];
    if (info.rule) {
        parts.push(fill(labels.hubv2_a11y_rule, info.rule));
    }
    // The network says both by the names of the others.
    parts.push(info.network ? '' : info.related ?? '');
    if (info.relatedto && !info.network) {
        parts.push(fill(labels.hubv2_a11y_related, info.relatedto));
    }
    parts.push(info.picked ?? '', info.lens ?? '', info.findings ?? '');
    return parts.filter((part) => part !== '').join(', ');
};

/** A rectangle, in pixels. */
export type Rect = {x: number, y: number, width: number, height: number};

/** React Flow's viewport: the pan, in pixels, and the zoom. */
export type Viewport = {x: number, y: number, zoom: number};

/**
 * The map's size, in pixels, and what of its height the page shows: from the site's bar to the window's end, or the bulk dock.
 * All of it when not said.
 */
export type MapView = {width: number, height: number, from?: number, to?: number};

/**
 * Whether two rectangles overlap.
 *
 * @param {object} a One.
 * @param {object} b The other.
 * @returns {boolean} Whether they overlap.
 */
export const overlaps = (a: Rect, b: Rect): boolean =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/**
 * Where the room for a card begins on the map, down from its top: at the margin, from where the page shows the map, or a little
 * under a strip that reaches across the whole width there (the column headings), as far as a card's ring goes.
 *
 * @param {Array} obstacles The overlays' boxes, in pixels from the canvas's top left corner.
 * @param {object} view The canvas's size, in pixels.
 * @param {number} margin How far from the canvas's edges a card must stay, in pixels.
 * @returns {number} The place, in pixels.
 */
export const roomTop = (obstacles: Rect[], view: MapView, margin: number): number =>
    Math.max((view.from ?? 0) + margin, ...obstacles
        .filter((obstacle) => obstacle.y <= 0 && obstacle.width >= view.width && obstacle.height < view.height / 2)
        .map((strip) => strip.y + strip.height + margin / 2));

/** A map at whose head something may have a line of its own: what is covered of its foot, and how far down that line ends. */
export type LinedMap = {view: MapView, obstacles: Rect[], foot?: number, line?: number};

/** The margin over what stands at the foot, which is not counted as covered (useframing.coveredFoot()), in pixels. */
const FOOT_MARGIN = 16;

/** How far under that line the cards begin, and at the least: as far as a card's ring goes. */
const UNDER = {most: 12, least: 4};

/**
 * Where the room for a card begins where something may have a line of its own at the map's head: under that, for as long as what
 * has to be seen fits between it and the foot. Beside it a part of the map would be empty, and a name would be under it. Where
 * there is no height for both, the card goes round it.
 *
 * @param {object} map The map.
 * @param {number} margin How far from the map's edges a card must stay, in pixels.
 * @param {number} need How tall what has to be seen is, in pixels.
 * @returns {number} The place, in pixels from the map's top.
 */
export const underLine = ({view, obstacles, foot = 0, line = 0}: LinedMap, margin: number, need: number): number => {
    const roof = roomTop(obstacles, view, margin);
    // What stands at the foot begins a margin over where the cards framed on it end.
    const spare = (Math.min((view.to ?? view.height) - margin, view.height - foot - FOOT_MARGIN) - line - need) / 2;
    return line === 0 || spare < UNDER.least ? roof : Math.max(roof, line + Math.min(UNDER.most, spare));
};

/** What stands on the map and how much of it is seen, for a card of a size. */
type Room = {view: MapView, obstacles: Rect[], margin: number};

/**
 * Whether a card, drawn with its top left corner at a point of the map, is whole, in sight and clear of what stands there.
 *
 * @param {object} box Its box, in pixels from the map's top left corner.
 * @param {object} room The room.
 * @returns {boolean} Whether it is.
 */
const isClear = (box: Rect, {view, obstacles, margin}: Room): boolean =>
    box.x >= margin && box.y >= roomTop(obstacles, view, margin) && box.x + box.width <= view.width - margin
        && box.y + box.height <= (view.to ?? view.height) - margin && !obstacles.some((obstacle) => overlaps(box, obstacle));

/**
 * Where to centre the view so that a node stands in the middle of what is seen of the map, wholly visible and under none of the
 * map's own overlays (useframing.ts OVERLAYS).
 *
 * On a short or narrow map the middle can fall under an overlay (they sit in the bottom corners), so the node is then tried
 * at the top centre, the middle of the start edge and the top start corner, in that order; when no spot is clear the top start
 * corner is used, which keeps the node whole and as far from the bottom overlays as the map allows. A box that has the room of a
 * card's toolbar over it has the card alone in `bare`: where there is no spot for both, the card is what has to be seen.
 *
 * @param {object} node The node's box, in flow coordinates.
 * @param {number} zoom The zoom it is to be seen at.
 * @param {object} view The map's size, and what of it is seen.
 * @param {Array} obstacles The overlays' boxes, in pixels from the map's top left corner.
 * @param {number} margin How far from the edges the node must stay, in pixels.
 * @param {object|null} bare The card without what stands over it, null when the node is that.
 * @returns {object} The point to centre on, in flow coordinates.
 */
export const middleTarget = (node: Rect, zoom: number, view: MapView, obstacles: Rect[], margin: number = 16,
    bare: Rect | null = null): {x: number, y: number} => {
    const width = node.width * zoom;
    const height = node.height * zoom;
    const roof = roomTop(obstacles, view, margin);
    const middlex = (view.width - width) / 2;
    const middley = ((view.from ?? 0) + (view.to ?? view.height) - height) / 2;
    const spots = [[middlex, middley], [middlex, roof], [margin, middley], [margin, roof]];
    const spot = spots.find(([x, y]) => isClear({x, y, width, height}, {view, obstacles, margin}));
    if (!spot && bare) {
        return middleTarget(bare, zoom, view, obstacles, margin);
    }
    const [left, top] = spot ?? [margin, roof];
    // The flow point that sits at the view's centre when the node's corner is at (left, top).
    return {x: node.x + (view.width / 2 - left) / zoom, y: node.y + (view.height / 2 - top) / zoom};
};

/**
 * Where to centre the view so that a focused node can be seen whole (WCAG 2.4.11), as middleTarget() does, or null when it
 * already is.
 *
 * @param {object} node The node's box, in flow coordinates.
 * @param {object} viewport The current viewport.
 * @param {object} view The map's size, and what of it is seen.
 * @param {Array} obstacles The overlays' boxes, in pixels from the map's top left corner.
 * @param {number} margin How far from the edges the node must stay, in pixels.
 * @param {object|null} bare The card without what stands over it, null when the node is that.
 * @returns {object|null} The point to centre on, in flow coordinates, or null.
 */
export const panTarget = (
    node: Rect,
    viewport: Viewport,
    view: MapView,
    obstacles: Rect[],
    margin: number = 16,
    bare: Rect | null = null,
): {x: number, y: number} | null => {
    const {zoom} = viewport;
    const box = {
        x: node.x * zoom + viewport.x, y: node.y * zoom + viewport.y, width: node.width * zoom, height: node.height * zoom,
    };
    return isClear(box, {view, obstacles, margin}) ? null : middleTarget(node, zoom, view, obstacles, margin, bare);
};

/**
 * A rectangle moved by a pan.
 *
 * @param {object} rect The rectangle.
 * @param {number} dx The move across.
 * @param {number} dy The move down.
 * @returns {object} The moved rectangle.
 */
const shifted = (rect: Rect, dx: number, dy: number): Rect => ({...rect, x: rect.x + dx, y: rect.y + dy});

/**
 * A box of the map as it is seen, in pixels from the map's top left corner.
 *
 * @param {object} rect The box, in flow coordinates.
 * @param {object} viewport The viewport.
 * @returns {object} The box in pixels.
 */
const onCanvas = (rect: Rect, {x, y, zoom}: Viewport): Rect =>
    ({x: rect.x * zoom + x, y: rect.y * zoom + y, width: rect.width * zoom, height: rect.height * zoom});

/**
 * The smallest rectangle holding two others.
 *
 * @param {object} a One.
 * @param {object} b The other.
 * @returns {object} The union.
 */
const union = (a: Rect, b: Rect): Rect => {
    const x = Math.min(a.x, b.x);
    const y = Math.min(a.y, b.y);
    return {x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y};
};

/**
 * The move, along one axis, that brings a span inside [low, high]: none when it is already, the
 * preferred end aligned when it is longer than the room.
 *
 * @param {number} start The span's start.
 * @param {number} size Its length.
 * @param {number} low The room's start.
 * @param {number} high The room's end.
 * @param {boolean} keepend Whether, when the span is too long, its end rather than its start stays in.
 * @returns {number} The move.
 */
const fitAxis = (start: number, size: number, low: number, high: number, keepend: boolean): number => {
    if (size > high - low) {
        return keepend ? high - (start + size) : low - start;
    }
    if (start < low) {
        return low - start;
    }
    return start + size > high ? high - (start + size) : 0;
};

/**
 * Where to centre the map after a branch opened on it, so that the parent and the start of its
 * children are in view and clear of the map's overlays, or null when they already are.
 *
 * The children shown with the parent are those nearest to it, as many as the view's height holds
 * (the tidy layout centres a parent on its children, so a long branch's first children are far
 * above it); the children's column is always reached across. The move is the smallest that brings
 * that box inside the view's margins: a box wider than the view keeps its parent's side (the left,
 * or the right in a right-to-left tree, whose children grow leftwards), and a box under an overlay
 * moves up off it, else sideways, else down from under what stands at the head, when the view leaves
 * room. The zoom never changes.
 *
 * @param {object} parent The parent node's box, in flow coordinates.
 * @param {Array} children Its children's boxes (and its "load more" node's), in flow coordinates.
 * @param {object} viewport The current viewport.
 * @param {object} view The canvas's size, in pixels, and what of it is seen.
 * @param {Array} obstacles The overlays' boxes, in pixels from the canvas's top left corner.
 * @param {boolean} rtl Whether the tree grows right to left.
 * @param {number} margin How far from the canvas's edges the boxes must stay, in pixels.
 * @returns {object|null} The point to centre on, in flow coordinates, or null.
 */
export const branchTarget = (
    parent: Rect,
    children: Rect[],
    viewport: Viewport,
    view: MapView,
    obstacles: Rect[],
    rtl: boolean = false,
    margin: number = 16,
): {x: number, y: number} | null => {
    const {zoom} = viewport;
    const roof = roomTop(obstacles, view, margin);
    const floor = (view.to ?? view.height) - margin;
    /**
     * A flow box on the canvas, in pixels.
     *
     * @param {object} rect The box in flow coordinates.
     * @returns {object} The box in pixels.
     */
    const screen = (rect: Rect): Rect => ({
        x: rect.x * zoom + viewport.x, y: rect.y * zoom + viewport.y, width: rect.width * zoom, height: rect.height * zoom,
    });
    /**
     * A box's vertical middle.
     *
     * @param {object} rect The box.
     * @returns {number} Its middle, in pixels.
     */
    const middle = (rect: Rect): number => rect.y + rect.height / 2;
    const top = screen(parent);
    const nearest = children.map(screen).sort((a, b) => Math.abs(middle(a) - middle(top)) - Math.abs(middle(b) - middle(top)));
    let box = top;
    nearest.forEach((child) => {
        const grown = union(box, child);
        if (grown.height <= floor - roof) {
            box = grown;
        }
    });
    if (nearest.length > 0) {
        // The children's column is reached across even when none of them fits the height beside the parent.
        box = union(box, {...nearest[0], y: box.y, height: box.height});
    }
    if (isClear(box, {view, obstacles, margin})) {
        return null;
    }
    let dx = fitAxis(box.x, box.width, margin, view.width - margin, rtl);
    let dy = fitAxis(box.y, box.height, roof, floor, false);
    obstacles.forEach((obstacle) => {
        const moved = shifted(box, dx, dy);
        if (!overlaps(moved, obstacle)) {
            return;
        }
        const up = obstacle.y - (moved.y + moved.height);
        if (moved.y + up >= roof) {
            dy += up;
            return;
        }
        const left = obstacle.x - (moved.x + moved.width);
        const right = obstacle.x + obstacle.width - moved.x;
        const down = obstacle.y + obstacle.height - moved.y;
        if (moved.x + left >= margin) {
            dx += left;
        } else if (moved.x + moved.width + right <= view.width - margin) {
            dx += right;
        } else if (moved.y + moved.height + down <= floor) {
            dy += down;
        }
    });
    if (dx === 0 && dy === 0) {
        return null;
    }
    // The flow point at the view's centre once the viewport has moved by (dx, dy).
    return {x: (view.width / 2 - viewport.x - dx) / zoom, y: (view.height / 2 - viewport.y - dy) / zoom};
};

/** How many of the first children of a branch opened on a board are brought into sight with it. */
const FIRST = 3;

/**
 * Where to centre the map after a branch opened on a board, whose children stand under it: null while the first of them are in
 * sight, else up or down alone, by the least that has them so. The map never goes sideways for them, and never under what stands
 * over that column at the map's head or foot: what stands beside it covers none of them.
 *
 * @param {object} parent The parent's box, in flow coordinates.
 * @param {Array} children Its children's, in their order, the "load more" item's last.
 * @param {object} viewport The current viewport.
 * @param {object} view The canvas's size, in pixels, and what of it is seen.
 * @param {Array} obstacles The overlays' boxes, in pixels from the canvas's top left corner.
 * @returns {object|null} The point to centre on, in flow coordinates, or null.
 */
export const underTarget = (
    parent: Rect, children: Rect[], viewport: Viewport, view: MapView, obstacles: Rect[],
): {x: number, y: number} | null => {
    const {zoom} = viewport;
    const margin = 16;
    const box = onCanvas(parent, viewport);
    const [from, to] = [view.from ?? 0, view.to ?? view.height];
    const [roof, floor] = obstacles.filter(({x, width}) => x < box.x + box.width && box.x < x + width)
        .reduce(([high, low], {y, height}) => (y + height / 2 < (from + to) / 2
            ? [Math.max(high, y + height + margin / 2), low] : [high, Math.min(low, y - margin / 2)]),
        [roomTop(obstacles, view, margin), to - margin]);
    // Those of a domain that goes on in another column of its frame are not under it.
    const under = children.filter(({x, width}) => x < parent.x + parent.width && parent.x < x + width).slice(0, FIRST)
        .map((child) => onCanvas(child, viewport));
    let all = box;
    let inside = true;
    for (const child of under) {
        const grown = union(all, child);
        if (grown.height > floor - roof) {
            break;
        }
        all = grown;
        inside = inside && child.y >= roof && child.y + child.height <= floor;
    }
    if (inside) {
        return null;
    }
    const dy = fitAxis(all.y, all.height, roof, floor, false);
    return {x: (view.width / 2 - viewport.x) / zoom, y: (view.height / 2 - viewport.y - dy) / zoom};
};

/** How far under the map's head a block begins that somebody goes to: as a board opens (firstview.ts). */
const BLOCK_HEAD = 12;

/**
 * Where to centre the map for who goes to a block of a board, a domain in its frame: null while all of it is in sight, else with
 * its head at the top of the map and as much of it under that as there is room for; sideways by the least.
 *
 * @param {object} block The block's box, in flow coordinates.
 * @param {object} viewport The current viewport.
 * @param {object} view The canvas's size, in pixels, and what of it is seen.
 * @param {Array} obstacles The overlays' boxes, in pixels from the canvas's top left corner.
 * @param {boolean} rtl Whether the page is written from right to left.
 * @returns {object|null} The point to centre on, in flow coordinates, or null.
 */
export const blockTarget = (
    block: Rect, viewport: Viewport, view: MapView, obstacles: Rect[], rtl: boolean = false,
): {x: number, y: number} | null => {
    const {zoom} = viewport;
    const box = onCanvas(block, viewport);
    if (isClear(box, {view, obstacles, margin: BLOCK_HEAD})) {
        return null;
    }
    const dx = fitAxis(box.x, box.width, BLOCK_HEAD, view.width - BLOCK_HEAD, rtl);
    const dy = roomTop(obstacles, view, BLOCK_HEAD) - box.y;
    // A view stands on whole pixels (firstview.ts), and the head of one that is there already may be half of one off.
    return dx === 0 && Math.abs(dy) < 1 ? null
        : {x: (view.width / 2 - viewport.x - dx) / zoom, y: (view.height / 2 - viewport.y - dy) / zoom};
};

/**
 * Where to centre the map after a branch asked for on it was lost, or null when its card is in view. The card in the children's
 * place has all that is said of it, and the button: it is brought in whole, and the parent as far as there is room beside it.
 *
 * @param {object} parent The parent node's box, in flow coordinates.
 * @param {Array} cards The card's box, alone.
 * @param {object} viewport The current viewport.
 * @param {object} view The canvas's size, in pixels, and what of it is seen.
 * @param {Array} obstacles The overlays' boxes, in pixels from the canvas's top left corner.
 * @param {boolean} rtl Whether the tree grows right to left.
 * @returns {object|null} The point to centre on, in flow coordinates, or null.
 */
export const lostTarget = (
    parent: Rect, cards: Rect[], viewport: Viewport, view: MapView, obstacles: Rect[], rtl: boolean = false,
): {x: number, y: number} | null => cards.length === 0 ? null
    // The side kept where both do not fit is the card's, which is the other one.
    : branchTarget(cards[0], [parent], viewport, view, obstacles, !rtl);
