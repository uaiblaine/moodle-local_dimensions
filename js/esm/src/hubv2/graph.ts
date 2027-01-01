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
 * From the tree to what React Flow draws: one node per visible competency, the framework at the
 * left, a "load more" node after a partly loaded branch, and the parent-child edges. The lines of the relations are
 * relationlines.ts's. On a board (boardlayout.ts) a card stands in a frame or is a row in one, which says who is under whom, and
 * there is no line of the hierarchy. On the network of relations (networkview.ts) there is no structure's card either, and a card
 * says its domain and whom it is related to.
 *
 * Every edge is drawing only: what an edge says (a parent, a rule, a relation) the nodes and the panel
 * say in words, so each edge is left out of the accessibility tree ({@see EDGE_A11Y}). Every node is a
 * group named with its place in the tree (keynav.nodeName): React Flow's wrapper is an application,
 * which no tree role can cross, so the map says the structure in words and the outline beside it is
 * the workspace's real tree.
 *
 * Pure: the nodes carry plain data, and the components read the callbacks from context.
 *
 * @module     local_dimensions/hubv2/graph
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Edge, Node} from '../../vendor/xyflow/xyflow.js';
import type {CardStep} from './cardstep';
import type {NameInfo, Rect} from './keynav';
import type {ItemMark} from './lenses';
import type {LinkLook} from './linkmode';
import type {BoardFrame, BoardItem, BoardPlan} from './boardlayout';
import {CARD, layoutTree, mirrorLayout} from './layout';
import type {LayoutInput, Point} from './layout';
import {LAYERS} from './maplayers';
import type {NetworkDrawing} from './networkview';
import type {MoreWords} from './morewords';
import {ROOT, ancestors, childrenOf, hasBranch, openParents, visibleItems} from './tree';
import type {Tree, VisibleItem} from './tree';
import type {Framework, StructureNode} from './types';

export {CARD};

/** The framework node's id. */
export const FRAMEWORK_ID = 'f';

/**
 * What every edge carries for assistive technology: nothing. React Flow otherwise draws each edge as
 * an image named "Edge from <source> to <target>" with internal ids; hidden, with no role and no name,
 * an edge is not read out between the cards.
 */
export const EDGE_A11Y = {ariaRole: 'presentation', ariaLabel: null, domAttributes: {'aria-hidden': true}} as const;

/**
 * What every edge is besides: no edge hears the pointer, so the map pans from everywhere, and none has the library's band for it,
 * a second path as heavy as the line. A press on a relation is found by its place (relationlines.linesAt()).
 */
export const EDGE = {...EDGE_A11Y, interactionWidth: 0} as const;

/** What a line of the hierarchy is besides: under every relation's. */
const TREE_EDGE = {...EDGE, zIndex: LAYERS.tree} as const;

/** What a card goes on showing while a finger is on it, at whatever zoom that has brought the map to since (usefingers.ts). */
export type Held = {held?: CardStep};

/**
 * What a card is on a board: what heads a frame, a row in one, or a card with no frame; and one of the network. Not said in
 * Columns.
 */
export type BoardPlace = {place?: 'head' | 'row' | 'card' | 'network'};

/**
 * What a card is where one branch stands alone: the branch's own, which stays open, and those that have their name from far away as
 * the first level of the whole structure has.
 */
export type AlonePlace = {top?: true, far?: true};

/** Data of the framework node: with its findings while the checker is open, and whether a change touches it. */
export type FrameworkData = Held & BoardPlace & {kind: 'framework', framework: Framework, count: number, findings: number,
    impact: boolean, link: LinkLook | null, standing?: boolean};

/** Data of a competency node. */
export type CompetencyData = Held & BoardPlace & AlonePlace & {
    kind: 'competency',
    // On the network, what it is called that it is under, and whether it is outside the branch that stands alone.
    domain?: string,
    outside?: boolean,
    node: StructureNode,
    expanded: boolean,
    // On a board, whether its children are not read yet: there is nothing else to open there.
    unread?: boolean,
    // Whether its children are on their way.
    opening: boolean,
    childcount: number | null,
    depth: number,
    // What the lens shown puts on it, or null.
    mark: ItemMark | null,
    // How many competencies it is related to; 0 until that was read, and under the lens whose own words say it.
    relations: number,
    // Its findings while the checker is open, 0 otherwise.
    findings: number,
    // Whether the change a dialogue is confirming touches it.
    impact: boolean,
    // Whether it is picked for the bulk dock, and how many picks its closed branch holds.
    picked: boolean,
    inside: number,
    // What it is to the press that links two, null for one that is as ever; and whether the keyboard is on it meanwhile, for which
    // that is told as it is for the pointer. The Tab stop alone has it (Hub.tsx).
    link: LinkLook | null,
    standing?: boolean,
};

/**
 * Whether a card keeps its name where the others are a colour alone: one of the first level, or that heads a frame; of the network
 * the current one and those it is related to.
 *
 * @param {object} data The node's data.
 * @returns {boolean} Whether it does.
 */
export const isNamedFar = (data: FrameworkData | CompetencyData | MoreData): boolean =>
    data.kind === 'competency' && (data.far === true || data.place === 'head' || (data.depth === 1 && data.place !== 'network'));

/** Data of a node in the place of children that are not read: a page to load, on its way, or lost. */
export type MoreData = Held & BoardPlace & {kind: 'more', parent: number, words: MoreWords};

/** A node of the canvas. */
export type CanvasNode = Node<FrameworkData | CompetencyData | MoreData>;

/** An edge of the canvas. */
export type CanvasEdge = Edge;

/**
 * The number a competency card shows, if any.
 *
 * How many children it has. A leaf shows none: a zero would only repeat that no button opens it.
 *
 * @param {object} node The competency.
 * @param {number|null} childcount How many children it has, null when nobody told (tree.childrenOf()).
 * @returns {number|null} The number, or null for none.
 */
export const cardCount = (node: StructureNode, childcount: number | null): number | null =>
    (node.haschildren ? childcount : null);

/**
 * A competency node's id.
 *
 * @param {number} id The competency.
 * @returns {string} The node id.
 */
export const competencyKey = (id: number): string => `c${id}`;

/**
 * The node id of a parent: the framework for ROOT.
 *
 * @param {number} id The parent.
 * @returns {string} The node id.
 */
export const parentKey = (id: number): string => (id === ROOT ? FRAMEWORK_ID : competencyKey(id));

/**
 * The id of the "load more" item after a parent's loaded children.
 *
 * @param {number} parent The parent.
 * @returns {string} The item's id.
 */
export const moreKey = (parent: number): string => `m${parent}`;

/**
 * What every node's wrapper carries beside its role and name: tabindex -1, so the map is one Tab stop
 * (the workspace gives the active node 0), and no aria-roledescription, which React Flow sets to the
 * English "node" (NodeWrapper writes it before it spreads domAttributes, so a key present here wins).
 */
const NODE_ATTRIBUTES = {tabIndex: -1, 'aria-roledescription': undefined};

/**
 * The competency id a node id names, or null for the framework and "load more" nodes.
 *
 * @param {string} key The node id.
 * @returns {number|null} The competency id.
 */
export const competencyOf = (key: string): number | null => (/^c\d+$/.test(key) ? Number(key.slice(1)) : null);

/**
 * The item a node id names: a competency, or ROOT for the framework.
 *
 * @param {string} key The node id.
 * @returns {number|null} The item, null for a "load more" node.
 */
export const itemOf = (key: string): number | null => (key === FRAMEWORK_ID ? ROOT : competencyOf(key));

/** What the graph is built from. */
export type GraphInput = {
    tree: Tree,
    /** What the map shows, in the order of its walk; what the tree has open when absent. And the board it stands on, if it does. */
    items?: VisibleItem[],
    board?: BoardPlan | null,
    /** The network, where that is what it shows; null, or absent, for none. */
    network?: Pick<NetworkDrawing, 'boxes' | 'cards' | 'beside'> | null,
    /** The competency whose branch stands alone, whose card stands in the structure's place; null, or absent, for none. */
    only?: number | null,
    framework: Framework,
    selected: number | null,
    related: number[],
    /** The competencies whose children are on their way; none when absent. */
    opening?: number[],
    labels: {
        roledescription: string,
        // What stands in the place of a parent's children that are not read (morewords.ts).
        more: (parent: number, unread: {remaining: number, failed: boolean}) => MoreWords,
        // A competency node's accessible name (keynav.nodeName); its short name without one.
        name?: (info: NameInfo) => string,
        // The framework node's accessible name, from its competency count; its short name without one.
        framework?: (count: number) => string,
        // The word a picked competency's name carries ("selected").
        picked?: string,
        // How many picks a closed branch holds, in words ("2 selected inside").
        inside?: (count: number) => string,
        // A count of related competencies in words ("2 related"), for the names.
        related?: (count: number) => string,
    },
    /** Whether the tree grows right to left (the page's language is written so). */
    rtl?: boolean,
    /** What the lenses, the checker and an impact preview put on the map; nothing when absent. */
    decor?: Decor,
    /** The competencies picked for the bulk dock; none when absent. */
    picked?: Set<number>,
    /** While a press links two: what each item is to that, ROOT for the framework; null for one that is as ever. */
    link?: ((id: number) => LinkLook | null) | null,
    /** How many picks each closed branch holds, by its competency (multiselect.heldInside()). */
    inside?: Map<number, number>,
};

/**
 * What the map shows on top of the tree: the lens's marks, the findings, the competencies a change touches,
 * and the edges the rules lens draws in the rule's style.
 */
export type Decor = {
    marks?: Map<number, ItemMark>,
    // The words of a count of findings ("2 findings"), for the names.
    findingwords?: (count: number) => string,
    // Findings by competency, 0 for the framework.
    findings?: Map<number, number>,
    // The competencies a change touches, ROOT for the framework.
    impact?: Set<number>,
    // How many competencies one is related to, once that was read; absent before, and under the lens that says it itself.
    relations?: (id: number) => number,
    // Under the rules lens: whether a parent's rule counts a child (lenses.countsChild).
    counts?: (parent: number, child: number) => boolean,
    // In a simulation: whether what is done of a competency flows on to its parent (simmarks.flowsUp()).
    flows?: (child: number) => boolean,
};

/**
 * Add what is known of a competency besides its place to its name's facts, only when there is something to say.
 *
 * @param {object} info The name's facts, changed in place.
 * @param {string} related Its related competencies, in words.
 * @param {string} lens The lens's words.
 * @param {string} findings The findings' words.
 * @returns {void}
 */
const addWords = (info: NameInfo, related: string, lens: string, findings: string): void => {
    if (related) {
        info.related = related;
    }
    if (lens) {
        info.lens = lens;
    }
    if (findings) {
        info.findings = findings;
    }
};

/**
 * What an item is to the press that links two.
 *
 * @param {object} input The graph's input.
 * @param {number} id The competency, ROOT for the framework.
 * @returns {object|null} The look, null for one that is as ever.
 */
const linkOf = (input: GraphInput, id: number): LinkLook | null => input.link?.(id) ?? null;

/**
 * What its name says of that.
 *
 * @param {object|null} link The look.
 * @returns {string} The words, '' for nothing.
 */
const saidOf = (link: LinkLook | null): string => link?.said ?? '';

/**
 * The framework node's accessible name: its own, then its findings while the checker is open.
 *
 * @param {object} input The graph's input.
 * @param {string} findings The findings' words.
 * @returns {string} The name.
 */
const frameworkLabel = (input: GraphInput, findings: string): string => {
    const {framework, labels} = input;
    const name = labels.framework ? labels.framework(framework.competencycount) : framework.shortname;
    return [name, findings, saidOf(linkOf(input, ROOT))].filter((part) => part !== '').join(', ');
};

/**
 * What the lens, the checker and an impact preview put on one competency's card.
 *
 * @param {object} decor What the map shows on top of the tree.
 * @param {number} id The competency.
 * @returns {object} Its mark, its related competencies, its findings and whether a change touches it.
 */
const cardDecor = (decor: Decor, id: number): Pick<CompetencyData, 'mark' | 'relations' | 'findings' | 'impact'> => ({
    mark: decor.marks?.get(id) ?? null,
    relations: decor.relations?.(id) ?? 0,
    findings: decor.findings?.get(id) ?? 0,
    impact: !!decor.impact?.has(id),
});

/**
 * Whether the edge from a parent to a child takes the rule's style: under the rules lens alone, for a child the parent's rule
 * counts. At rest every line is alike, and the rule is a mark on its parent's card.
 *
 * @param {object|null} parent The parent, null for the framework.
 * @param {object} decor What the map shows on top of the tree.
 * @param {number} parentid The parent's id.
 * @param {number} child The child.
 * @returns {boolean} Whether it does.
 */
const ruleStyled = (parent: StructureNode | null, decor: Decor, parentid: number, child: number): boolean =>
    !!decor.counts && !!parent?.ruletype && decor.counts(parentid, child);

/** The class of a line of the hierarchy: as ever, in the rule's style, and where what is done flows on. */
const LINE = 'local-dimensions-hubv2-edge';
const LINE_RULE = 'local-dimensions-hubv2-edge local-dimensions-hubv2-edge-rule';
const LINE_DONE = 'local-dimensions-hubv2-edge local-dimensions-hubv2-edge-done';

/**
 * The class of the line from a parent to a child. While a rule is simulated the way of what is done is the one that is told from
 * the rest: with a rule's other lines told too, both would have to be told by their colour.
 *
 * @param {object|null} parent The parent, null for the framework.
 * @param {object} decor What the map shows on top of the tree.
 * @param {object} item The child, and its parent.
 * @returns {string} The class.
 */
const lineOf = (parent: StructureNode | null, decor: Decor, item: {id: number, parent: number}): string => {
    if (parent && decor.flows?.(item.id)) {
        return LINE_DONE;
    }
    return ruleStyled(parent, decor, item.parent, item.id) ? LINE_RULE : LINE;
};

/**
 * A node with what Enter does to it in its name, where that is another thing for each: for the map's Tab stop alone, which is the
 * one the keyboard is on.
 *
 * @param {object} node The node.
 * @returns {object} The node, the same one when there is nothing to say.
 */
export const withEnter = (node: CanvasNode): CanvasNode => {
    const enter = 'link' in node.data ? node.data.link?.enter : undefined;
    return enter ? {...node, ariaLabel: `${node.ariaLabel}, ${enter}`} : node;
};

/** The graph: nodes, edges, every card's box by node id, on a board its frames, and whether it is the network's. */
export type Graph = {nodes: CanvasNode[], edges: CanvasEdge[], boxes: Record<string, Rect>, frames?: ColouredFrame[],
    network?: true};

/** A frame of the board, with the colour somebody chose for its competency, '' for none. */
export type ColouredFrame = BoardFrame & {colour: string};

/**
 * The items as the board takes them.
 *
 * @param {object} tree The tree.
 * @param {Array} items What the map shows.
 * @returns {Array} The items.
 */
export const boardItems = (tree: Tree, items: VisibleItem[]): BoardItem[] => items.map((item) => (item.kind === 'more'
    ? {key: moreKey(item.parent), parent: parentKey(item.parent), kind: 'more', depth: item.depth, haschildren: false}
    : {key: competencyKey(item.id), parent: parentKey(item.parent), kind: 'competency', depth: item.depth,
        haschildren: tree.nodes[item.id].haschildren}));

/**
 * Where the cards of the columns are.
 *
 * @param {Array} items What the map shows.
 * @param {boolean} rtl Whether the tree grows right to left.
 * @param {string} root The card they hang from.
 * @returns {object} The boxes.
 */
const columnBoxes = (items: VisibleItem[], rtl: boolean, root: string): Record<string, Rect> => {
    const layoutinput: LayoutInput[] = [{key: root, parent: null}];
    items.forEach((item) => {
        layoutinput.push({
            key: item.kind === 'competency' ? competencyKey(item.id) : moreKey(item.parent),
            parent: parentKey(item.parent),
        });
    });
    const placed = layoutTree(layoutinput);
    return rtl ? mirrorLayout(placed) : placed;
};

/**
 * What a card is on the board.
 *
 * @param {object|null} board The board, null in Columns.
 * @param {string} key The card's key.
 * @returns {object} It, for the card's data; nothing in Columns.
 */
const placeOn = (board: BoardPlan | null, key: string): BoardPlace => {
    if (!board) {
        return {};
    }
    const inframe = board.rows.has(key) ? 'row' : 'card';
    return {place: board.heads.has(key) ? 'head' : inframe};
};

/**
 * What React Flow is told of where a card is and how large.
 *
 * @param {object} box The card's box.
 * @returns {object} It.
 */
const placedAt = ({x, y, width, height}: Rect): {position: Point, width: number, height: number} =>
    ({position: {x, y}, width, height});

/** What the map hangs from: a competency or the structure, its card, all that have one, and the parents that are open. */
type Hung = {only: number | null, root: string, cards: VisibleItem[], open: Set<number>};

/**
 * What the map hangs from, and what has a card: the competency whose branch stands alone is one of the items then.
 *
 * @param {object} tree The tree.
 * @param {Array} items What the map shows.
 * @param {number|null} only The competency whose branch stands alone, null for none.
 * @returns {object} It. A card is open by what is drawn of it; the one all hangs from is, whatever is read of it.
 */
const hungFrom = (tree: Tree, items: VisibleItem[], only: number | null = null): Hung => ({
    only, root: parentKey(only ?? ROOT), open: openParents(items).add(only ?? ROOT),
    cards: only === null ? items : [
        {kind: 'competency', id: only, parent: tree.nodes[only].parentid, depth: ancestors(tree, only).length + 1}, ...items],
});

/**
 * What a card is where one branch stands alone.
 *
 * @param {number|null} only The competency whose branch it is, null for none.
 * @param {object|null} board The board, null in Columns.
 * @param {object} item The card's item.
 * @returns {object} It, for the card's data; nothing for any other card.
 */
const aloneOn = (only: number | null, board: BoardPlan | null, {id, parent}: {id: number, parent: number}): AlonePlace => {
    if (only === null || (id !== only && (board || parent !== only))) {
        return {};
    }
    return id === only ? {top: true, far: true} : {far: true};
};

/**
 * What a card is on the network.
 *
 * @param {object|null} network The network, null for another map.
 * @param {number} id The competency.
 * @param {number|null} selected The current one, null for the structure.
 * @returns {object} It, for the card's data; nothing on another map.
 */
const networkOn = (network: GraphInput['network'], id: number, selected: number | null): Partial<CompetencyData> => {
    const card = network?.cards.get(id);
    if (!network || !card) {
        return {};
    }
    const near = id === selected || (selected !== null && network.beside.get(selected)?.includes(id));
    return {place: 'network', domain: card.domain, outside: card.outside, expanded: false, ...near ? {far: true} : {}};
};

/**
 * Where the cards are.
 *
 * @param {object} input What the graph is built from.
 * @param {Array} items What the map shows.
 * @param {string} root The card they hang from.
 * @returns {object} The boxes.
 */
const boxesOf = ({board, network, rtl}: GraphInput, items: VisibleItem[], root: string): Record<string, Rect> =>
    network?.boxes ?? board?.boxes ?? columnBoxes(items, !!rtl, root);

/**
 * Build the graph.
 *
 * @param {object} input The tree and what the canvas marks on it.
 * @returns {object} The graph.
 */
export const buildGraph = (input: GraphInput): Graph => {
    const {tree, framework, selected, related, labels} = input;
    const decor: Decor = input.decor ?? {};
    /**
     * How many findings an item carries while the checker is open.
     *
     * @param {number} id The competency, ROOT for the framework.
     * @returns {number} The count.
     */
    const findingsOf = (id: number): number => decor.findings?.get(id) ?? 0;
    /**
     * A count of findings in words, for a name; nothing for none.
     *
     * @param {number} count The count.
     * @returns {string} The words.
     */
    const said = (count: number): string => (count > 0 && decor.findingwords ? decor.findingwords(count) : '');
    const {items = visibleItems(tree), board = null, network = null} = input;
    const {only, root, cards, open} = hungFrom(tree, items, network ? null : input.only);
    const boxes = boxesOf(input, items, root);
    const drawn = new Set(cards.flatMap((item) => (item.kind === 'competency' ? [item.id] : [])));
    // The relations the map's lines draw are said in the related nodes' names instead.
    const relatedto = selected !== null && drawn.has(selected) ? tree.nodes[selected].shortname : null;
    const relatedset = new Set(relatedto !== null ? related.filter((id) => id !== selected) : []);

    const nodes: CanvasNode[] = [only, network].some((one) => one !== null) ? [] : [{
        id: FRAMEWORK_ID,
        type: 'framework',
        ...placedAt(boxes[FRAMEWORK_ID]),
        data: {kind: 'framework', framework, count: framework.competencycount, findings: findingsOf(ROOT),
            impact: !!decor.impact?.has(ROOT), link: linkOf(input, ROOT), ...placeOn(board, FRAMEWORK_ID)},
        selected: selected === null,
        ariaLabel: frameworkLabel(input, said(findingsOf(ROOT))),
        ariaRole: 'group',
        domAttributes: {...NODE_ATTRIBUTES, 'aria-current': selected === null ? 'true' : undefined},
    }];
    const edges: CanvasEdge[] = [];
    // Drawn after the plain ones: the lines from one parent share their first stretch, and there the last one drawn shows.
    const counted: CanvasEdge[] = [];

    cards.forEach((item) => {
        if (item.kind === 'more') {
            const key = moreKey(item.parent);
            const words = labels.more(item.parent, {remaining: item.remaining, failed: item.failed});
            nodes.push({
                id: key,
                type: 'more',
                ...placedAt(boxes[key]),
                data: {kind: 'more', parent: item.parent, words, ...placeOn(board, key)},
                selectable: false,
                ariaLabel: words.name,
                ariaRole: 'group',
                domAttributes: NODE_ATTRIBUTES,
            });
            edges.push({id: `e-${key}`, source: parentKey(item.parent), target: key, type: 'smoothstep',
                className: 'local-dimensions-hubv2-edge local-dimensions-hubv2-edge-more', ...TREE_EDGE});
            return;
        }
        const node = tree.nodes[item.id];
        const key = competencyKey(item.id);
        const childcount = childrenOf(tree, item.id);
        const siblings = tree.branches[item.parent];
        const info: NameInfo = {
            name: node.shortname,
            level: item.depth,
            position: (siblings ? siblings.ids.indexOf(item.id) : 0) + 1,
            total: siblings ? siblings.total : 1,
            expandable: node.haschildren,
            expanded: open.has(item.id),
            children: childcount,
            rule: node.ruletype ? node.rulelabel : '',
            relatedto: relatedset.has(item.id) ? relatedto : null,
            network: network?.cards.get(item.id),
        };
        if (node.idnumber) {
            info.idnumber = node.idnumber;
        }
        const decorated = cardDecor(decor, item.id);
        addWords(info, decorated.relations > 0 && labels.related ? labels.related(decorated.relations) : '',
            decorated.mark ? decorated.mark.said : '', said(decorated.findings));
        const picked = !!input.picked?.has(item.id);
        const inside = input.inside?.get(item.id) ?? 0;
        const link = linkOf(input, item.id);
        const chosen = [picked ? labels.picked : '', inside > 0 ? labels.inside?.(inside) : '', saidOf(link)]
            .filter((part) => part);
        if (chosen.length > 0) {
            info.picked = chosen.join(', ');
        }
        nodes.push({
            id: key,
            type: 'competency',
            ...placedAt(boxes[key]),
            data: {
                kind: 'competency',
                node,
                expanded: open.has(item.id),
                ...board ? {unread: !hasBranch(tree, item.id)} : {},
                ...placeOn(board, key),
                ...aloneOn(only, board, item),
                opening: !!input.opening?.includes(item.id),
                childcount,
                depth: item.depth,
                ...decorated,
                picked,
                inside,
                link,
                ...networkOn(network, item.id, selected),
            },
            selected: selected === item.id,
            ariaLabel: labels.name ? labels.name(info) : node.shortname,
            ariaRole: 'group',
            domAttributes: {
                ...NODE_ATTRIBUTES,
                'aria-roledescription': labels.roledescription,
                'aria-current': selected === item.id ? 'true' : undefined,
            },
        });
        const parent = item.parent === ROOT ? null : tree.nodes[item.parent];
        const line = lineOf(parent, decor, item);
        (line === LINE ? edges : counted).push({
            id: `e-${key}`,
            source: parentKey(item.parent),
            target: key,
            type: 'smoothstep',
            className: line,
            ...TREE_EDGE,
        });
    });
    edges.push(...counted);
    if (network) {
        return {nodes, edges: [], boxes, network: true};
    }
    // Nothing leads to the card they all hang from.
    const led = edges.filter(({target}) => target !== root);

    // The frames say who is under whom.
    return board ? {nodes, edges: [], boxes, frames: board.frames.map((frame) =>
        ({...frame, colour: tree.nodes[competencyOf(frame.key) ?? ROOT]?.bgcolor ?? ''}))} : {nodes, edges: led, boxes};
};
