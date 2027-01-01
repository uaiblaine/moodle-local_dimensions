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
 * Tests for what the canvas hands React Flow: nodes, and the lines from each parent, those a rule counts among them.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {boardLayout} from '../../src/hubv2/boardlayout';
import {
    EDGE_A11Y, FRAMEWORK_ID, boardItems, buildGraph, cardCount, competencyOf, isNamedFar, itemOf, withEnter,
} from '../../src/hubv2/graph';
import type {Graph} from '../../src/hubv2/graph';
import type {NameInfo} from '../../src/hubv2/keynav';
import type {LinkLook} from '../../src/hubv2/linkmode';
import {mapItems} from '../../src/hubv2/mapview';
import type {MoreWords} from '../../src/hubv2/morewords';
import {ROOT, createTree, failBranch, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import {treeOf} from './trees';

/**
 * A node with the fields the graph reads.
 *
 * @param {number} id The id.
 * @param {number} parentid The parent.
 * @param {object} extra Fields to override.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number = ROOT, extra: Partial<StructureNode> = {}): StructureNode => ({
    id, parentid, shortname: `C${id}`, idnumber: '', taxonomy: 'Competency', scale: '', description: '',
    coursecount: 0, activitycount: 0, templatecount: 0, depth: 0, indent: 0, haschildren: false, canmanage: true,
    ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '', bgcolor: '', textcolor: '',
    ...extra,
});

const FRAMEWORK = {id: 23, shortname: 'DigCompEdu', idnumber: 'DCE', competencycount: 5, canmanage: true};
const LABELS = {
    roledescription: 'competency',
    more: (parent: number, {remaining, failed}: {remaining: number, failed: boolean}): MoreWords =>
        ({state: failed ? 'failed' : 'more', line: `${parent}`, action: '', name: `Load ${remaining} more`}),
};

/**
 * A root with a points rule and three children, and a second root.
 *
 * @returns {object} The tree.
 */
const ruled = () => {
    const root = node(1, ROOT, {haschildren: true, ruletype: 'points', rulelabel: 'Points'});
    let tree = createTree({items: [root, node(2)], total: 2});
    tree = insertChildren(tree, 1, {items: [node(11, 1), node(12, 1), node(13, 1)], total: 3});
    return setExpanded(tree, 1, true);
};

describe('the graph', () => {
    it('draws the framework, every visible competency, and an edge to each from its parent', () => {
        const graph = buildGraph({tree: ruled(), framework: FRAMEWORK, selected: null, related: [], labels: LABELS});
        expect(graph.nodes.map((n) => n.id)).toEqual([FRAMEWORK_ID, 'c1', 'c11', 'c12', 'c13', 'c2']);
        expect(graph.nodes[0].selected).toBe(true);
        expect(graph.edges.map((e) => `${e.source}>${e.target}`)).toEqual(['f>c1', 'c1>c11', 'c1>c12', 'c1>c13', 'f>c2']);
        expect(competencyOf('c12')).toBe(12);
        expect(competencyOf(FRAMEWORK_ID)).toBeNull();
        expect(competencyOf('m1')).toBeNull();
    });

    it('draws every line to a child alike at rest, and under the rules lens colours the ones a rule counts', () => {
        const input = {tree: ruled(), framework: FRAMEWORK, selected: null, related: [], labels: LABELS};
        const ruledlines = (graph: Graph): string[] => graph.edges
            .filter((e) => e.className?.includes('local-dimensions-hubv2-edge-rule')).map((e) => e.target);
        const rest = buildGraph(input);
        expect(ruledlines(rest)).toEqual([]);
        const counts = jest.fn((parent: number, child: number) => child !== 12);
        const lens = buildGraph({...input, decor: {counts}});
        expect(ruledlines(lens)).toEqual(['c11', 'c13']);
        // Asked of the children of a parent with a rule alone.
        expect(counts.mock.calls.map(([parent]) => parent)).toEqual([1, 1, 1]);
        // Over the plain ones, which share their first stretch.
        expect(lens.edges.map((e) => e.target)).toEqual(['c1', 'c12', 'c2', 'c11', 'c13']);
        [...rest.edges, ...lens.edges].forEach((edge) => {
            expect(edge.type).toBe('smoothstep');
            expect(edge.data).toBeUndefined();
            expect(edge.label).toBeUndefined();
        });
    });

    it('tells in a simulation the lines what is done flows on by, last, and not where there is no parent to flow to', () => {
        const flows = jest.fn((child: number) => child !== 12);
        const {edges} = buildGraph({tree: ruled(), framework: FRAMEWORK, selected: null, related: [], labels: LABELS,
            decor: {flows}});
        const done = edges.filter((e) => e.className?.split(' ').includes('local-dimensions-hubv2-edge-done'));
        expect(done.map((e) => e.target)).toEqual(['c11', 'c13']);
        expect(edges.map((e) => e.target)).toEqual(['c1', 'c12', 'c2', 'c11', 'c13']);
        expect(edges.some((e) => e.className?.includes('edge-rule'))).toBe(false);
    });

    it('says open of what has children drawn under it, and not of what the tree holds to be', () => {
        const labels = {...LABELS, name: ({expanded}: NameInfo) => (expanded ? 'open' : 'closed')};
        // Opened again after a reload, before its children are read: nothing is drawn under it yet.
        const tree = setExpanded(createTree({items: [node(1, ROOT, {haschildren: true})], total: 1}), 1, true);
        const of = (some: typeof tree) => {
            const card = buildGraph({tree: some, framework: FRAMEWORK, selected: null, related: [], labels})
                .nodes.find((n) => n.id === 'c1');
            return [card?.ariaLabel, (card?.data as {expanded: boolean}).expanded];
        };
        expect(of(tree)).toEqual(['closed', false]);
        expect(of(insertChildren(tree, 1, {items: [node(11, 1)], total: 1}))).toEqual(['open', true]);
        // What stands for children that were lost is drawn there too.
        expect(of(failBranch(tree, 1))).toEqual(['open', true]);
    });

    it('adds a load-more node after a partly loaded branch', () => {
        const tree = createTree({items: [node(1)], total: 30});
        const graph = buildGraph({tree, framework: FRAMEWORK, selected: null, related: [], labels: LABELS});
        const more = graph.nodes.find((n) => n.id === 'm0');
        expect(more?.data).toEqual({kind: 'more', parent: ROOT,
            words: {state: 'more', line: '0', action: '', name: 'Load 29 more'}});
        expect(more?.selectable).toBe(false);
        expect(more?.ariaLabel).toBe('Load 29 more');
    });

    it('marks the selected competency', () => {
        const graph = buildGraph({tree: ruled(), framework: FRAMEWORK, selected: 12, related: [], labels: LABELS});
        const card = graph.nodes.find((n) => n.id === 'c12');
        expect(card?.selected).toBe(true);
        expect(card?.data).toMatchObject({kind: 'competency', depth: 2, childcount: null});
        expect(graph.nodes.find((n) => n.id === 'c1')?.data).toMatchObject({expanded: true, childcount: 3});
        expect(graph.nodes[0].selected).toBe(false);
    });

    it('says how many children a card has before they are read, and then what was read', () => {
        const told: Record<string, number | null> = {};
        const input = {framework: FRAMEWORK, selected: null, related: [], labels: {...LABELS,
            /**
             * Note what the name is told.
             *
             * @param {object} info What to say.
             * @returns {string} The name.
             */
            name: (info: NameInfo) => {
                told[info.name] = info.children;
                return info.name;
            }}};
        const count = (graph: Graph, id: string): unknown =>
            (graph.nodes.find((n) => n.id === id)?.data as {childcount: unknown}).childcount;
        const roots = [node(1, ROOT, {haschildren: true, childcount: 3}), node(2, ROOT, {childcount: 0})];
        const tree = createTree({items: roots, total: 2});
        expect(count(buildGraph({...input, tree}), 'c1')).toBe(3);
        expect(told).toEqual({C1: 3, C2: 0});
        const read = insertChildren(tree, 1, {items: [node(11, 1)], total: 1});
        expect(count(buildGraph({...input, tree: read}), 'c1')).toBe(1);
        expect(told.C1).toBe(1);
    });
});

describe('the map\'s nodes for the keyboard and assistive technology', () => {
    it('takes every node out of the Tab order and drops React Flow\'s English role description', () => {
        let tree = ruled();
        tree = insertChildren(tree, ROOT, {items: [node(1, ROOT, {haschildren: true}), node(2)], total: 9});
        const graph = buildGraph({tree, framework: FRAMEWORK, selected: null, related: [], labels: LABELS});
        graph.nodes.forEach((n) => {
            expect(n.domAttributes?.tabIndex).toBe(-1);
            expect(n.ariaRole).toBe('group');
            expect(n.focusable).toBeUndefined();
        });
        const framework = graph.nodes.find((n) => n.id === FRAMEWORK_ID);
        const more = graph.nodes.find((n) => n.id === 'm0');
        // Present and undefined: the key must exist to win over the library's attribute.
        expect(framework?.domAttributes).toHaveProperty('aria-roledescription', undefined);
        expect(more?.domAttributes).toHaveProperty('aria-roledescription', undefined);
        expect(graph.nodes.find((n) => n.id === 'c1')?.domAttributes?.['aria-roledescription']).toBe('competency');
        expect(framework?.domAttributes?.['aria-current']).toBe('true');
    });

    it('names a competency by its place, its state, its rule and its relation to the selected one', () => {
        const names: Record<number, unknown> = {};
        const labels = {
            ...LABELS,
            name: (info: {name: string}) => {
                names[Number(info.name.slice(1))] = info;
                return `name of ${info.name}`;
            },
            framework: (total: number) => `DigCompEdu, ${total}`,
        };
        const graph = buildGraph({tree: ruled(), framework: FRAMEWORK, selected: 11, related: [13], labels});
        expect(graph.nodes[0].ariaLabel).toBe('DigCompEdu, 5');
        expect(graph.nodes.find((n) => n.id === 'c12')?.ariaLabel).toBe('name of C12');
        // As their columns are headed (columns.ts): the first level under the framework is level 1.
        expect(names[1]).toEqual({name: 'C1', level: 1, position: 1, total: 2, expandable: true, expanded: true, children: 3,
            rule: 'Points', relatedto: null});
        expect(names[13]).toEqual({name: 'C13', level: 2, position: 3, total: 3, expandable: false, expanded: false,
            children: null, rule: '', relatedto: 'C11'});
        expect(names[12]).toMatchObject({relatedto: null});
    });

    it('says the ID number, and the related competencies once they were read and while no lens says them', () => {
        const names: Record<string, NameInfo> = {};
        const labels = {
            ...LABELS,
            name: (info: NameInfo) => {
                names[info.name] = info;
                return info.name;
            },
            related: (count: number) => `${count} related`,
        };
        const tree = createTree({items: [node(1, ROOT, {idnumber: 'D1'}), node(2)], total: 2});
        const input = {tree, framework: FRAMEWORK, selected: null, related: [], labels};
        const relations = (id: number): number => (id === 1 ? 2 : 0);
        const read = buildGraph({...input, decor: {relations}});
        expect(names.C1).toMatchObject({idnumber: 'D1', related: '2 related'});
        expect(names.C2).not.toHaveProperty('related');
        expect(names.C2).not.toHaveProperty('idnumber');
        expect(read.nodes.map((n) => (n.data.kind === 'competency' ? n.data.relations : null))).toEqual([null, 2, 0]);
        // Before the insights, and under the relations lens, which hands no counts over.
        const before = buildGraph(input);
        expect(names.C1).not.toHaveProperty('related');
        expect(before.nodes.map((n) => (n.data.kind === 'competency' ? n.data.relations : null))).toEqual([null, 0, 0]);
    });

    it('says who is chosen while a press links two, and why another cannot be, the framework among them', () => {
        const looks = new Map<number, LinkLook>([[1, {look: 'first', words: '', said: 'chosen'}],
            [2, {look: 'related', words: 'W', said: ''}], [ROOT, {look: 'refused', words: 'NO', said: 'NO'}]]);
        const labels = {...LABELS, name: (info: NameInfo) => [info.name, info.picked ?? ''].join('/')};
        const {nodes} = buildGraph({tree: createTree({items: [node(1), node(2), node(3)], total: 3}), framework: FRAMEWORK,
            selected: null, related: [], labels, link: (id) => looks.get(id) ?? null});
        expect(nodes.map(({ariaLabel}) => ariaLabel)).toEqual(['DigCompEdu, NO', 'C1/chosen', 'C2/', 'C3/']);
        expect(nodes.map(({data}) => (data as {link: LinkLook | null}).link?.look ?? null))
            .toEqual(['refused', 'first', 'related', null]);
    });

    it('has the one the keyboard is on say what Enter makes of it, where a card has that, and is the same card elsewhere', () => {
        const {nodes} = buildGraph({tree: createTree({items: [node(1), node(2)], total: 2}), framework: FRAMEWORK, selected: null,
            related: [], labels: LABELS, link: (id) => (id === 1 ? {look: 'open', words: 'W', said: '', enter: 'ENTER'} : null)});
        expect(nodes.map((one) => withEnter(one).ariaLabel === `${one.ariaLabel}, ENTER`)).toEqual([false, true, false]);
        expect(withEnter(nodes[2])).toBe(nodes[2]);
    });

    it('says no relation when the selected competency is not on the map', () => {
        const names: Record<number, {relatedto: string | null}> = {};
        const labels = {...LABELS, name: (info: {name: string, relatedto: string | null}) => {
            names[Number(info.name.slice(1))] = info;
            return info.name;
        }};
        buildGraph({tree: setExpanded(ruled(), 1, false), framework: FRAMEWORK, selected: 11, related: [2], labels});
        expect(names[2].relatedto).toBeNull();
    });
});

it('knows the item of a card, the framework\'s included, and none for "load more"', () => {
    expect([FRAMEWORK_ID, 'c12', 'm12', ''].map(itemOf)).toEqual([ROOT, 12, null, null]);
});

describe('the number on a card', () => {
    it('shows none for a competency whose children are not loaded yet', () => {
        expect(cardCount(node(1, ROOT, {haschildren: true, coursecount: 0}), null)).toBeNull();
        expect(cardCount(node(1, ROOT, {haschildren: true, coursecount: 4}), null)).toBeNull();
    });

    it('shows the children count once they are loaded, even when it is the only number', () => {
        expect(cardCount(node(1, ROOT, {haschildren: true, coursecount: 4}), 3)).toBe(3);
    });

    it('is not on a leaf, whatever courses it has', () => {
        expect(cardCount(node(2, ROOT, {coursecount: 2}), null)).toBeNull();
        expect(cardCount(node(2), 0)).toBeNull();
    });
});

describe('the graph for assistive technology and right to left', () => {
    it('has a card where the children of a branch that was lost would be, and marks one whose children come', () => {
        const tree = failBranch(createTree({items: [node(1, ROOT, {haschildren: true}), node(2, ROOT, {haschildren: true})],
            total: 2}), 1);
        const graph = buildGraph({tree, framework: FRAMEWORK, selected: null, related: [], opening: [2],
            labels: LABELS});
        const lost = graph.nodes.find((n) => n.id === 'm1');
        expect(lost?.data).toMatchObject({kind: 'more', parent: 1, words: {state: 'failed'}});
        expect(graph.edges.find((edge) => edge.target === 'm1')?.source).toBe('c1');
        expect(graph.nodes.filter((n) => (n.data as {opening?: boolean}).opening).map((n) => n.id)).toEqual(['c2']);
    });

    it('leaves every edge, to a child and to "load more" alike, out of the accessibility tree and of the pointer\'s way', () => {
        let tree = ruled();
        tree = insertChildren(tree, 2, {items: [node(21, 2)], total: 30});
        tree = setExpanded(tree, 2, true);
        const graph = buildGraph({tree, framework: FRAMEWORK, selected: 11, related: [13], labels: LABELS,
            decor: {counts: (parent, child) => child === 12}});
        expect(graph.edges.filter((e) => e.id.startsWith('e-m'))).toHaveLength(1);
        expect(graph.edges.filter((e) => e.className?.includes('edge-rule'))).toHaveLength(1);
        graph.edges.forEach((edge) => {
            expect(edge.ariaRole).toBe('presentation');
            expect(edge.ariaLabel).toBeNull();
            expect(edge.domAttributes).toEqual({'aria-hidden': true});
            // The library's band round a line is a second path, and would take the press that pans the map.
            expect(edge.interactionWidth).toBe(0);
        });
        expect(EDGE_A11Y.ariaLabel).toBeNull();
    });

    it('mirrors the boxes right to left and changes nothing else', () => {
        const input = {tree: ruled(), framework: FRAMEWORK, selected: null, related: [], labels: LABELS};
        const ltr = buildGraph(input);
        const rtl = buildGraph({...input, rtl: true});
        expect(rtl.nodes.map((n) => n.id)).toEqual(ltr.nodes.map((n) => n.id));
        expect(rtl.edges).toEqual(ltr.edges);
        expect(rtl.boxes.c1.x).toBeLessThan(rtl.boxes.f.x);
        expect(rtl.boxes.c11.x).toBeLessThan(rtl.boxes.c1.x);
        rtl.nodes.forEach((n, index) => {
            expect(n.position).toEqual({x: 0 - ltr.nodes[index].position.x, y: ltr.nodes[index].position.y});
            // As large as its box, which every other part of the map goes by.
            expect(rtl.boxes[n.id]).toEqual({...n.position, width: n.width, height: n.height});
        });
    });
});

describe('the graph of a board', () => {
    const ALL = {'0': [1, 2], '1': [11, 12], '11': [111], '12': [121]};
    const tree = treeOf(ALL, [1, 11]);
    tree.nodes[1] = {...tree.nodes[1], bgcolor: '#0b5cad'};
    const {items} = mapItems(tree, {arrangement: 'board', only: null});
    const board = boardLayout(FRAMEWORK_ID, boardItems(tree, items));
    const said: Record<string, NameInfo> = {};
    const input = {tree, framework: FRAMEWORK, selected: null, related: [], labels: {...LABELS, name: (info: NameInfo) => {
        said[info.name] = info;
        return info.name;
    }}};
    const graph = buildGraph({...input, items, board});
    const dataOf = (id: string) => graph.nodes.find((one) => one.id === id)?.data as unknown as Record<string, unknown>;

    it('has a card for all that was read, where the board has it and as large, and no line of the hierarchy', () => {
        expect(graph.nodes.map(({id}) => id)).toEqual(['f', 'c1', 'c11', 'c111', 'c12', 'c2']);
        expect(graph.nodes.map(({id, position, width, height}) => ({...position, width, height, id})))
            .toEqual(graph.nodes.map(({id}) => ({...board.boxes[id], id})));
        expect(graph.edges).toEqual([]);
        // The control: in Columns, by the same tree, the one level that is open and its two lines.
        expect(buildGraph(input).edges).toHaveLength(2);
        expect(buildGraph(input).frames).toBeUndefined();
    });

    it('says open of what is read there, though the tree has it closed, and of the rest that it is not', () => {
        buildGraph({...input, items, board});
        expect([said.C1.expanded, said.C11.expanded, said.C12.expanded]).toEqual([true, true, false]);
        expect([tree.expanded, dataOf('c11').unread, dataOf('c12').unread]).toEqual([[], false, true]);
    });

    it('tells each card what it is, and each frame the colour of its domain', () => {
        expect(graph.nodes.map(({data}) => (data as {place?: string}).place)).toEqual(['card', 'head', 'row', 'row', 'row',
            'head']);
        expect(graph.frames?.map(({key, colour}) => [key, colour])).toEqual([['c1', '#0b5cad'], ['c2', '']]);
        expect(buildGraph(input).nodes.some(({data}) => 'place' in data || 'unread' in data)).toBe(false);
    });
});

describe('one branch alone', () => {
    const ALL = {'0': [1, 2], '1': [11, 12], '11': [111], '111': [1111]};
    const names: NameInfo[] = [];
    const labels = {...LABELS, name: (info: NameInfo) => {
        names.push(info);
        return info.name;
    }};
    const drawn = (arrangement: 'columns' | 'board', only: number): Graph => {
        const tree = treeOf(ALL);
        const {root, items} = mapItems(tree, {arrangement, only});
        const board = arrangement === 'board' ? boardLayout(root, boardItems(tree, items), false, {key: root, depth: 2}) : null;
        names.length = 0;
        return buildGraph({tree, items, board, only, framework: FRAMEWORK, selected: null, related: [], labels});
    };

    it('hangs from its own card in the structure\'s place, to which no line leads', () => {
        const {nodes, edges, boxes} = drawn('columns', 1);
        expect(nodes.map(({id}) => id)).toEqual(['c1', 'c11', 'c12']);
        expect(edges.map(({source, target}) => `${source}>${target}`)).toEqual(['c1>c11', 'c1>c12']);
        expect([boxes.c1.x, boxes.c11.x, boxes.c1.y]).toEqual([0, 300, (boxes.c11.y + boxes.c12.y) / 2]);
        expect(boxes[FRAMEWORK_ID]).toBeUndefined();
    });

    it('is open though the tree has it closed, and says the level it is of', () => {
        const {nodes} = drawn('columns', 11);
        expect(names.map(({name, level, expanded}) => [name, level, expanded])).toEqual([['C11', 2, true], ['C111', 3, false]]);
        expect(nodes.map(({data}) => 'top' in data && data.top === true)).toEqual([true, false]);
    });

    it('keeps the names of its first two levels from far away, as the whole structure does, but for the rows of a board', () => {
        const far = (graph: Graph): string[] => graph.nodes.filter(({data}) => isNamedFar(data)).map(({id}) => id);
        expect(far(drawn('columns', 11))).toEqual(['c11', 'c111']);
        // On the board 111 heads a frame, and 1111 is a row in it.
        expect(far(drawn('board', 11))).toEqual(['c11', 'c111']);
        expect(far(drawn('board', 111))).toEqual(['c111']);
    });
});

it('draws the network from its own places and words: no structure, no line of the hierarchy, nothing open', () => {
    const tree = setExpanded(treeOf({'0': [1, 2], '1': [11, 12]}), 1, true);
    const box = {x: 300, y: 7, width: 232, height: 88};
    const card = {domain: 'C1', outside: false, where: '', related: 'related to C2', group: '1 of 1'};
    const network = {
        boxes: {c11: box, c1: {...box, x: 0}, c2: {...box, x: 600}},
        cards: new Map([[11, card], [1, {...card, domain: ''}], [2, {...card, outside: true}]]),
        beside: new Map([[11, [1]], [1, [11]], [2, []]]),
    };
    const items = [11, 1, 2].map((id) => ({kind: 'competency' as const, id, parent: ROOT, depth: 1}));
    const names: NameInfo[] = [];
    const graph = buildGraph({tree, items, network, only: 1, framework: FRAMEWORK, selected: 11, related: [1],
        labels: {...LABELS, name: (info) => {
            names.push(info);
            return info.name;
        }}});
    expect([graph.nodes.map(({id}) => id), graph.edges, graph.frames, graph.network])
        .toEqual([['c11', 'c1', 'c2'], [], undefined, true]);
    expect([graph.boxes, graph.nodes[0]]).toMatchObject([network.boxes, {position: {x: 300, y: 7}, width: 232, height: 88}]);
    expect(names.map((info) => info.network)).toEqual([...network.cards.values()]);
    const data = graph.nodes.map((one) => one.data as {far?: boolean, outside?: boolean, place?: string, expanded: boolean});
    // The current one and whom it is related to keep their names from furthest off; one of the first level is no domain here.
    expect(graph.nodes.map((one) => isNamedFar(one.data))).toEqual([true, true, false]);
    expect(data.map(({outside, place, expanded}) => [outside, place, expanded]))
        .toEqual([[false, 'network', false], [false, 'network', false], [true, 'network', false]]);
});
