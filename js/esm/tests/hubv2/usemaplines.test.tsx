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
 * What the person does with the lines on the map (usemaplines.tsx, uselines.ts, uselinepointer.ts), over the copy of core, the real
 * moves and the real request: a press by its place and what it does not do, walking to them by a key, undoing, opening the
 * branches, and where the focus is after each. jsdom has no layout, so the map stands at the page's corner at 100 %, and a line's
 * place is the one it was worked out at.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {load} from '../../src/hubv2/amd';
import Dialog from '../../src/hubv2/Dialog';
import {mayTakeFocus} from '../../src/hubv2/focusreturn';
import type {Pane} from '../../src/hubv2/focusreturn';
import {buildGraph} from '../../src/hubv2/graph';
import {indexInsights, withRelations} from '../../src/hubv2/insights';
import type {InsightsIndex} from '../../src/hubv2/insights';
import {drawnSet} from '../../src/hubv2/lenses';
import type {RelatedState} from '../../src/hubv2/Panel';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {createTree, expandPath, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {Framework, Insights} from '../../src/hubv2/types';
import {useMapLines} from '../../src/hubv2/usemaplines';
import type {MapLines, MapLinesHost} from '../../src/hubv2/usemaplines';
import type {LineOrigin} from '../../src/hubv2/uselines';
import {useMoves} from '../../src/hubv2/usemoves';
import type {Moves, MovesHost} from '../../src/hubv2/usemoves';
import {useRelations} from '../../src/hubv2/userelations';
import type {RelationsHost} from '../../src/hubv2/userelations';
import type {RelationAsk} from '../../src/hubv2/relations';
import {fakeCore} from './fakecore';
import type {FakeCore, RelationCall} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: (error: unknown) => {
    throw error;
}}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_line_name': '{$a->a} and {$a->b}',
    'hubv2_line_undo': 'Undo relation', 'hubv2_line_away': '{$a} relations', 'hubv2_line_open': 'Open the branches',
    'hubv2_a11y_position': '{$a->position}/{$a->total}',
    'hubv2_line_next': 'Next', 'hubv2_line_goto': 'Go to {$a}', 'hubv2_line_none': 'NONE OF {$a}', 'hubv2_reveal_gone': 'GONE',
    'hubv2_line_openedsome': 'FIRST {$a}', 'hubv2_rel_undone': '{$a->a}-{$a->b}', 'hubv2_rel_made': '{$a->a}+{$a->b}',
    'hubv2_undo_key': '', 'hubv2_move_gone': 'NO {$a}', 'hubv2_line_full': 'FULL', 'hubv2_line_openedsome_one': 'FIRST ONE',
} as unknown as Labels;

let core: FakeCore;
let lines: MapLines;
let moves: Moves;
let stage: ReturnType<typeof render>;
// What every competency is called, '' for a name of its own.
let shortname = '';
const seen = {said: [] as string[], toasts: [] as string[], revealed: [] as [number, number[] | null][], reread: 0,
    items: [] as LineOrigin[], drawn: [] as Pane[], left: 0, landed: 0, undone: [] as number[][],
    ledout: [] as number[][]};

/** What the stage starts from. */
type Start = {pairs: [number, number][], selected?: number | null, lens?: boolean, canmanage?: boolean, picking?: boolean,
    related?: RelatedState['status'], hidden?: boolean, view?: Pane, open?: number[], pane?: Pane, roots?: number,
    narrow?: boolean, away?: boolean, busy?: boolean, sheet?: boolean, noindex?: boolean,
    alone?: number, waits?: {current: boolean}, draws?: number};

/**
 * What the structure's answer says of the relations.
 *
 * @returns {object} The index.
 */
const answer = (): InsightsIndex => {
    const ends = [...new Set(core.related().flat())];
    return indexInsights({usage: [], rules: [], checks: [], branches: [], summary: {},
        pairs: core.related().map(([a, b]) => ({a, b})),
        relations: ends.map((id) => ({competencyid: id, count: 1, pathids: core.pathOf(id)}))} as unknown as Insights);
};

/**
 * The tree with all of the first level, a page of a hundred at a time.
 *
 * @returns {object} The tree.
 */
const rootsOf = (): Tree => {
    let tree = createTree(core.browse(0, 0, 100));
    for (let from = 100; from < core.order(0).length; from += 100) {
        tree = insertChildren(tree, 0, core.browse(0, from, 100), true);
    }
    return tree;
};

/**
 * The map with its cards and lines, and what the workspace lends them.
 *
 * @param {object} start What it starts from.
 * @returns {ReactNode} The map.
 */
const Stage = (start: Start): ReactNode => {
    const {lens = false, canmanage = true, picking = false, narrow = false, away = false, busy = false, sheet = false,
        open = []} = start;
    const [view, setView] = useState<Pane>(start.view ?? 'map');
    const [tree, setTree] = useState<Tree>(() => open.reduce((now, id) =>
        setExpanded(insertChildren(now, id, core.browse(id, 0, 100)), id, true), rootsOf()));
    const treeRef = useRef(tree);
    treeRef.current = tree;
    const [selected, setSelected] = useState<number | null>(start.selected ?? null);
    const [index, setIndex] = useState(answer);
    const [related, setRelated] = useState<RelatedState>(() => ({status: start.related ?? 'ready',
        items: selected === null || start.related === 'loading' ? [] : itemsOf(selected)}));
    const [commands, setCommands] = useState(false);
    const command = useRef<HTMLButtonElement>(null);
    const canvas = useRef<HTMLDivElement>(null);
    const pressedat = useRef({x: 0, y: 0});
    // As the workspace has a name: from the tree, else as it was read for a line. What is in neither has none.
    const nameOf = (id: number): string => shortname || (treeRef.current.nodes[id]?.shortname ?? lines.nameOf(id) ?? '');
    const moveshost = useRef<MovesHost | null>(null);
    moves = useMoves(labels, 9, false, moveshost);
    const relationshost = useRef<RelationsHost | null>(null);
    const relations = useRelations(labels, 9, moves, relationshost);
    const host = useRef<MapLinesHost | null>(null);
    const [alone, setAlone] = useState(start.alone ?? null);
    // One branch alone has no card but its own here, and none for what its relations lead to.
    const drawn = alone === null ? drawnSet(tree) : new Set([alone]);
    const {boxes: all} = buildGraph({tree, framework: {id: 1, shortname: 'F'} as Framework, selected, related: [],
        labels: {roledescription: '', more: () => ''}});
    const boxes = alone === null ? all : {[`c${alone}`]: all[`c${alone}`]};
    const card = (key: string) => canvas.current?.querySelector<HTMLElement>(`[data-id="${key}"]`)?.focus();
    const row = (key: string) => document.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus();
    lines = useMapLines({
        frameworkid: 9,
        labels, rtl: false, drawnmap: view === 'map', narrow, away, others: [sheet, false, busy], stands: '', low: false, tree,
        drawn, index: start.noindex ? null : index, lens, hidden: start.hidden, current: selected, related,
        boxes, canmanage, canvas, pressedat, read: () => ({x: 0, y: 0, zoom: 1}), subscribe: () => () => undefined, relations,
        uses: () => ({layer: false, field: false, line: lines.active(), first: false, mode: false, area: false,
            picks: false, branch: false}),
    }, host);
    host.current = {
        tree: () => treeRef.current, selected: () => selected, nameOf, picking: () => picking, lands: () => seen.landed++,
        draw: (pane) => {
            seen.drawn.push(pane);
            setView(pane);
        },
        act: () => undefined, pane: () => start.pane ?? null,
        reveal: async(id, pathids) => seen.revealed.push([id, pathids]),
        open: async(id, pathids) => {
            // At once, as the workspace's own: what comes next reads it.
            treeRef.current = expandPath(pathids.reduce((all, parent) =>
                insertChildren(all, parent, core.browse(parent, 0, 100)), treeRef.current), pathids);
            setTree(treeRef.current);
        },
        focusItem: (from) => {
            seen.items.push(from);
            (canvas.current ? card : row)(from.key);
        },
        focusCard: card, focusMap: () => card('f'), say: (words) => seen.said.push(words),
        mayFocus: () => mayTakeFocus(document.activeElement, document.body),
        gone: () => {
            seen.reread++;
        },
        left: () => {
            seen.left++;
        },
        undone: (pair) => seen.undone.push(pair),
        waits: () => start.waits?.current === true,
        ...start.draws === undefined ? {}
            : {shown: () => new Set(Array.from({length: start.draws as number}, (nothing, id) => id))},
        leadOut: (ids) => {
            seen.ledout.push(ids);
            setAlone(null);
            return alone !== null;
        },
    };
    moveshost.current = {
        nameOf, say: (words: string) => seen.said.push(words), taken: () => false, layerOpen: () => false,
        focusPlace: () => 'map', focus: (id: number) => card(`c${id}`), relate: (ask: RelationAsk) => {
            relations.write(ask);
        },
    } as unknown as MovesHost;
    relationshost.current = {
        nameOf, drop: () => undefined,
        put: (id, items) => {
            setIndex((now) => withRelations(now, id, core.pathOf(id), items));
            setRelated((now) => (id === selected ? {status: 'ready', items} : now));
        },
    };
    return (
        <>
            <input aria-label="search" />
            <button data-testid="commands" onClick={() => setCommands(true)}>commands</button>
            {commands ? (
                <Dialog labelledby="" className="" initialFocus={command} returnTo="opener" onClose={() => undefined}
                    onLostFocus={() => undefined}>
                    <button ref={command} onClick={() => {
                        setCommands(false);
                        lines.walkTo(1);
                    }}>run</button>
                </Dialog>
            ) : null}
            {[1, 2].map((id) => (
                <button key={id} onClick={() => {
                    setSelected(id);
                    setRelated({status: 'ready', items: itemsOf(id)});
                }}>{`select ${id}`}</button>
            ))}
            {view === 'outline' ? <div className="local-dimensions-hubv2-tree">
                {[...drawn].map((id) => <div key={id} data-key={`c${id}`} tabIndex={-1}>{`row ${id}`}</div>)}
                {lines.atfoot}
            </div> : (
            <div ref={canvas} className="local-dimensions-hubv2-canvas" data-testid="canvas"
                onPointerDownCapture={(event) => {
                    pressedat.current = {x: event.clientX, y: event.clientY};
                }}
                onClickCapture={(event) => lines.press(event) && event.stopPropagation()}>
                <div className="react-flow">
                    <div className="react-flow__renderer" onClick={ground}>
                        <div className="react-flow__pane" data-testid="pane" />
                        {['f', ...[...drawn].map((id) => `c${id}`)].map((key) =>
                            <div key={key} className="react-flow__node" data-id={key} tabIndex={-1} />)}
                    </div>
                </div>
                {lines.onmap}
                <div data-testid="foot">{lines.atfoot}</div>
            </div>)}
        </>
    );
};

/** What React Flow does with a press on its ground: it lets go of the current card. */
const ground = jest.fn();

/**
 * What a competency is related to, as its list says.
 *
 * @param {number} id The competency.
 * @returns {Array} The items.
 */
const itemsOf = (id: number) => core.related().filter((pair) => pair.includes(id)).map(([a, b]) => (a === id ? b : a))
    .map((other) => ({id: other, shortname: `C${other}`, idnumber: '', path: '', pathids: core.pathOf(other)}));

/**
 * Let what waits for nothing settle.
 *
 * @returns {Promise} Resolves then.
 */
const settle = (): Promise<void> => act(async() => {
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
});

/**
 * Draw the stage over 1 with 11, which has 111, and 12, 2 with 21, and 3 and 4.
 *
 * @param {object} start What it starts from.
 * @returns {Promise} Resolves once it is drawn.
 */
const draw = async(start: Start): Promise<void> => {
    core = fakeCore([{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 11, parent: 1}, {id: 12, parent: 1}, {id: 21, parent: 2},
        {id: 111, parent: 11}, ...Array.from({length: start.roots ?? 0}, (nothing, index) => ({id: 1000 + index}))]);
    core.others.relate(...start.pairs);
    stage?.unmount();
    stage = render(<Stage {...start} />);
    await settle();
};

/**
 * Press the map at a point, or a line at its middle.
 *
 * @param {object|string} where The point, or the line's key.
 * @param {object} off How far off it the press is, and how far the pointer went from where it went down.
 * @returns {Promise} Resolves once what it did is done.
 */
const press = async(where: string | {x: number, y: number}, {x = 0, went = 0}: {x?: number, went?: number} = {}): Promise<void> => {
    const middle = typeof where === 'string' ? lines.lines.find(({key}) => key === where)?.curve.middle : where;
    const at = {clientX: (middle?.x ?? NaN) + x, clientY: middle?.y ?? NaN};
    fireEvent.pointerDown(screen.getByTestId('pane'), {clientX: at.clientX - went, clientY: at.clientY});
    fireEvent.click(screen.getByTestId('pane'), at);
    await settle();
};

const bar = () => screen.queryByRole('toolbar');
const focused = () => (document.activeElement as HTMLElement).dataset.id ?? document.activeElement?.textContent;

beforeAll(() => {
    // The browser fills in what jsdom's own event leaves out of a pointer's.
    window.PointerEvent ??= MouseEvent as unknown as typeof PointerEvent;
});
beforeEach(() => {
    Object.assign(seen, {said: [], toasts: [], revealed: [], reread: 0, items: [], drawn: [], left: 0, landed: 0, undone: [],
        ledout: []});
    ground.mockClear();
    shortname = '';
    (load as jest.Mock).mockImplementation(async(name: string) => (name === 'core/ajax' ? {
        call: (requests: RelationCall[]) => (requests[0].methodname.includes('_related_') ? core.relate(requests)
            : requests.map(async({args}) => (args.frameworkid === 9
                ? (await core.deps.read({nodes: args.competencyids as number[], pages: []})).nodes : []))),
    } : {add: async(words: string) => seen.toasts.push(words)}));
});

describe('a press on the map', () => {
    it('on a line opens it, and React Flow never hears of it', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press('1-2');
        expect(bar()).toHaveAccessibleName('C1 and C2');
        expect(focused()).toBe('Undo relation');
        expect(ground).not.toHaveBeenCalled();
    });

    it('on a line has the cards at their places first, and one on nothing leaves them on their way', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press({x: 2000, y: 2000});
        expect(seen.landed).toBe(0);
        await press('1-2');
        expect([seen.landed, bar() !== null]).toEqual([1, true]);
    });

    it.each([[11, true], [13, false]])('%i px from it opens it: %s', async(x, opens) => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press('1-2', {x});
        expect(bar() !== null).toBe(opens);
        expect(ground).toHaveBeenCalledTimes(opens ? 0 : 1);
    });

    it('that went further than a click does is a pan, and opens nothing', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press('1-2', {went: 20});
        expect(bar()).toBeNull();
    });

    it('elsewhere closes the one that is open and does nothing else, and with none open is React Flow\'s', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press('1-2');
        await press({x: 2000, y: 2000});
        expect([bar(), ground.mock.calls.length, focused()]).toEqual([null, 0, 'f']);
        await press({x: 2000, y: 2000});
        expect(ground).toHaveBeenCalledTimes(1);
    });

    it('is nobody\'s while a press picks one of several', async() => {
        await draw({pairs: [[1, 2]], selected: 1, picking: true});
        await press('1-2');
        expect([bar(), ground.mock.calls.length]).toEqual([null, 1]);
    });

    it('is not taken from a card or from the toolbar itself', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        const {x, y} = lines.lines[0].curve.middle;
        const node = screen.getByTestId('canvas').querySelector('[data-id="c3"]') as Element;
        fireEvent.pointerDown(node, {clientX: x, clientY: y});
        fireEvent.click(node, {clientX: x, clientY: y});
        expect(bar()).toBeNull();
    });
});

describe('an Escape', () => {
    it('closes the line and gives the focus to the map, or to the item it was opened from by a key', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press('1-2');
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect([bar(), focused(), seen.items]).toEqual([null, 'f', []]);
        act(() => lines.walkTo(1));
        await settle();
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect([bar(), focused(), seen.items]).toEqual([null, 'c1', [{pane: null, key: 'c1'}]]);
    });

    it('gives it back in the pane the lines were asked from, though the toolbar with the focus is the map\'s', async() => {
        await draw({pairs: [[1, 2]], selected: 1, pane: 'outline'});
        act(() => lines.walkTo(1));
        await settle();
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect(seen.items).toEqual([{pane: 'outline', key: 'c1'}]);
    });
});

describe('walking to the lines by a key', () => {
    it('opens the first of the competency\'s, from the top, and goes round them, saying each', async() => {
        await draw({pairs: [[1, 4], [1, 2], [3, 4]], selected: 1, lens: true});
        act(() => lines.walkTo(1));
        await settle();
        expect(bar()).toHaveAccessibleName('C1 and C2');
        expect(seen.said).toEqual([]);
        const next = () => screen.getByRole('button', {name: /Next$/});
        expect(next()).toHaveAccessibleName('1/2, Next');
        fireEvent.click(next());
        await settle();
        expect([bar()?.getAttribute('aria-label'), seen.said]).toEqual(['C1 and C4', ['C1 and C4']]);
        fireEvent.click(next());
        await settle();
        expect(bar()).toHaveAccessibleName('C1 and C2');
    });

    it('waits for what it is related to, and moves nobody who went on meanwhile', async() => {
        await draw({pairs: [[1, 2], [2, 3]], selected: 1, related: 'loading'});
        act(() => lines.walkTo(1));
        await settle();
        expect(bar()).toBeNull();
        act(() => screen.getByLabelText('search').focus());
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([bar(), document.activeElement === screen.getByLabelText('search')]).toEqual([null, true]);
        // The control: asked again with the focus on the map.
        act(() => (document.querySelector('[data-id="c1"]') as HTMLElement).focus());
        act(() => lines.walkTo(1));
        await settle();
        expect(bar()).toHaveAccessibleName('C1 and C2');
    });

    it('has the page show the map first, where it may be under the window\'s end', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        const scrollBy = jest.fn();
        window.scrollBy = scrollBy;
        // Wholly under the window's end.
        screen.getByTestId('canvas').getBoundingClientRect = () => ({top: 900, bottom: 1400} as DOMRect);
        // A press is on what is seen already.
        await press('1-2');
        expect(scrollBy).not.toHaveBeenCalled();
        act(() => lines.walkTo(1));
        await settle();
        expect(scrollBy).toHaveBeenCalledTimes(1);
    });

    it('has the map show the whole first, where all of them lead out of the branch that stands alone', async() => {
        await draw({pairs: [[1, 2]], selected: 1, alone: 1});
        act(() => lines.walkTo(1));
        await settle();
        expect([bar() !== null, seen.toasts, seen.ledout]).toEqual([true, [], [itemsOf(1).map(({id}) => id)]]);
    });

    it('waits for the cards they hang from, and says nothing of it meanwhile', async() => {
        const waits = {current: true};
        await draw({pairs: [[1, 2]], selected: 1, waits});
        act(() => lines.walkTo(1));
        await settle();
        expect([bar(), seen.toasts]).toEqual([null, []]);
        waits.current = false;
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect(bar()).not.toBeNull();
    });

    it('says so when there is none', async() => {
        await draw({pairs: [[2, 3]], selected: 1});
        act(() => lines.walkTo(1));
        await settle();
        expect([bar(), seen.toasts]).toEqual([null, ['NONE OF C1']]);
        // Core draws what a message of the page is given as markup.
        await act(async() => {
            shortname = '<img src=x onerror=alert(1)>';
            lines.walkTo(1);
        });
        await settle();
        expect(seen.toasts[1]).toBe('NONE OF &lt;img src=x onerror=alert(1)&gt;');
    });
});

describe('walking to the lines by the commands, which give the focus back to what they were opened from', () => {
    /**
     * What has a name on the stage: the search, or a button of the bar.
     *
     * @param {string} name The name.
     * @returns {HTMLElement} It.
     */
    const control = (name: string): HTMLElement => (name === 'search' ? screen.getByLabelText(name) : screen.getByText(name));

    /**
     * Ask for the lines of 1 in the commands.
     *
     * @param {string} from What has the focus as they open.
     * @returns {Promise} Resolves once they are closed.
     */
    const ask = async(from: string): Promise<void> => {
        act(() => control(from).focus());
        fireEvent.click(screen.getByTestId('commands'));
        expect(focused()).toBe('run');
        fireEvent.click(screen.getByText('run'));
        await settle();
    };

    it.each(['commands', 'search'])('opens the first for who is still there: %s', async(from) => {
        await draw({pairs: [[1, 2]], selected: 1});
        await ask(from);
        expect([bar()?.getAttribute('aria-label'), focused()]).toEqual(['C1 and C2', 'Undo relation']);
        // Escape gives it to the item, as from anywhere else.
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        expect([bar(), focused()]).toEqual([null, 'c1']);
    });

    it.each(['commands', 'search'])('does so once what it is related to was read: %s', async(from) => {
        await draw({pairs: [[1, 2]], selected: 1, related: 'loading'});
        await ask(from);
        expect([bar(), document.activeElement === control(from)]).toEqual([null, true]);
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([bar() !== null, focused()]).toEqual([true, 'Undo relation']);
    });

    it.each([['commands', 'search'], ['commands', 'select 2'], ['search', 'commands']])(
        'takes nobody from where they went meanwhile: from %s to %s', async(from, to) => {
            await draw({pairs: [[1, 2]], selected: 1, related: 'loading'});
            await ask(from);
            act(() => control(to).focus());
            fireEvent.click(screen.getByText('select 1'));
            await settle();
            expect([bar(), document.activeElement === control(to)]).toEqual([null, true]);
        });

    it('takes nobody who goes on typing in the field they came from', async() => {
        await draw({pairs: [[1, 2]], selected: 1, related: 'loading'});
        await ask('search');
        fireEvent.change(control('search'), {target: {value: 'a'}});
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([bar(), document.activeElement === control('search')]).toEqual([null, true]);
    });

    it('has the map drawn from the outline of a narrow page too, and goes back to the row', async() => {
        await draw({pairs: [[1, 2]], selected: 1, narrow: true, view: 'outline', pane: 'outline'});
        await ask('commands');
        expect([seen.drawn, bar() !== null, focused()]).toEqual([['map'], true, 'Undo relation']);
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        await settle();
        expect([seen.drawn, bar(), focused()]).toEqual([['map', 'outline'], null, 'row 1']);
    });

    it('says so where there is none, and leaves the focus where it is', async() => {
        await draw({pairs: [[2, 3]], selected: 1});
        await ask('commands');
        expect([bar(), seen.toasts, focused()]).toEqual([null, ['NONE OF C1'], 'commands']);
    });
});

describe('undoing from a line', () => {
    it('closes it at once, reads the current competency\'s own list, and the line is gone once it is answered', async() => {
        await draw({pairs: [[1, 2]], selected: 2});
        await press('1-2');
        fireEvent.click(screen.getByRole('button', {name: 'Undo relation'}));
        expect([bar(), focused()]).toEqual([null, 'f']);
        await settle();
        expect(core.relations.calls).toEqual(['list 2', 'remove 2 1', 'list 2']);
        expect([lines.lines, core.related()]).toEqual([[], []]);
    });

    it('of several, one at a time from their list, ends in the toolbar of the one that is left', async() => {
        await draw({pairs: [[3, 11], [3, 12]], lens: true});
        expect(lines.lines.map(({key}) => key)).toEqual(['c1~c3']);
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: '2 relations'}));
        await settle();
        const undo = screen.getAllByRole('button', {name: 'hubv2_line_undo_of'});
        expect(undo).toHaveLength(2);
        fireEvent.click(undo[0]);
        await settle();
        expect(core.related()).toEqual([[3, 12]]);
        expect([screen.queryByRole('dialog'), bar()?.getAttribute('aria-label')]).toEqual([null, 'C3 and C12']);
        expect(focused()).toBe('Undo relation');
    });
});

describe('what is told of a relation whose other end is in a closed branch', () => {
    /**
     * Undo the relation of 2 with 11, whose branch was never opened: only the list of 2 names it.
     *
     * @returns {Promise} Resolves once it is pressed.
     */
    const undoIt = async(): Promise<void> => {
        await draw({pairs: [[2, 11]], selected: 2});
        await press('c1~c2');
        fireEvent.click(screen.getByRole('button', {name: 'Undo relation'}));
    };

    it('names both as it is undone and as it is brought back, though no list has the other by then', async() => {
        await undoIt();
        await settle();
        expect(moves.toast?.text).toBe('C2-C11');
        expect(lines.nameOf(11)).toBeNull();
        act(() => moves.undo());
        await settle();
        expect([moves.toast?.text, core.related()]).toEqual(['C2+C11', [[2, 11]]]);
    });

    it('names both when another competency was selected before the answer', async() => {
        let open: (value?: unknown) => void = () => undefined;
        await draw({pairs: [[2, 11]], selected: 2});
        await press('c1~c2');
        core.relations.gate = new Promise((resolve) => {
            open = resolve;
        });
        fireEvent.click(screen.getByRole('button', {name: 'Undo relation'}));
        fireEvent.click(screen.getByText('select 1'));
        open();
        await settle();
        expect(moves.toast?.text).toBe('C2-C11');
    });

    it('names the one that was deleted since', async() => {
        await undoIt();
        await settle();
        core.others.remove(11);
        act(() => moves.undo());
        await settle();
        expect(moves.toast?.text).toBe('NO C11');
    });
});

describe('the second click of a double click on the toolbar', () => {
    /**
     * Click a button of the toolbar at a place, then the ground that is left there.
     *
     * @param {string} name The button.
     * @param {object} next Where the second one is, and which of a double click.
     * @returns {boolean} Whether the second one took the focus, as a press on the ground does.
     */
    const twice = (name: string, {x = 300, detail = 2}: {x?: number, detail?: number}): boolean => {
        fireEvent.click(screen.getByRole('button', {name}), {clientX: 300, clientY: 90, detail: 1});
        expect(bar()).toBeNull();
        const pane = screen.getByTestId('pane');
        const taken = fireEvent.mouseDown(pane, {clientX: x, clientY: 90, detail});
        fireEvent.click(pane, {clientX: x, clientY: 90, detail});
        return taken;
    };

    it.each(['Undo relation', 'Go to C1', 'Go to C11', 'Open the branches'])('is not for the map under it: %s', async(name) => {
        await draw({pairs: [[1, 3], [3, 11]], selected: 3});
        await press(name === 'Go to C1' ? '1-3' : 'c1~c3');
        expect([twice(name, {}), ground.mock.calls.length]).toEqual([false, 0]);
        await settle();
    });

    it('is a press of its own elsewhere on the map', async() => {
        await draw({pairs: [[3, 11]], selected: 3});
        await press('c1~c3');
        expect([twice('Undo relation', {x: 340, detail: 1}), ground.mock.calls.length]).toEqual([true, 1]);
        await settle();
    });
});

describe('a line that leads elsewhere', () => {
    it('opens the branches of its ends, and gives the focus to the card it hung from', async() => {
        await draw({pairs: [[3, 11]], selected: 3});
        await press('c1~c3');
        expect(bar()).toHaveAccessibleName('C3 and C11');
        fireEvent.click(screen.getByRole('button', {name: 'Open the branches'}));
        await settle();
        expect(lines.lines.map(({key}) => key)).toEqual(['3-11']);
        expect([bar(), focused(), seen.toasts]).toEqual([null, 'c3', []]);
    });

    it('opens it where it is now when somebody moved the end since, and says so when it was deleted', async() => {
        await draw({pairs: [[3, 11]], selected: 3});
        core.others.setParent(11, 2);
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: 'Open the branches'}));
        await settle();
        expect([lines.lines.map(({key}) => key), seen.toasts, seen.reread]).toEqual([['3-11'], [], 0]);
    });

    it('says that its end is gone, and has what draws it read again, though the name was known', async() => {
        await draw({pairs: [[3, 11]], selected: 3});
        core.others.remove(11);
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: 'Open the branches'}));
        await settle();
        expect([bar(), seen.toasts, seen.reread]).toEqual([null, ['GONE'], 1]);
    });

    it('stays open and says why in a map that has no room for its ends', async() => {
        await draw({pairs: [[3, 11], [3, 12]], lens: true, roots: 496});
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: 'Open the branches'}));
        await settle();
        expect([bar()?.getAttribute('aria-label'), seen.toasts]).toEqual(['2 relations', ['FULL']]);
        expect(lines.lines.map(({key}) => key)).toEqual(['c1~c3']);
    });

    it('goes by how many the map draws and not by the tree, where the two are others', async() => {
        await draw({pairs: [[3, 11], [3, 12]], lens: true, draws: 500});
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: 'Open the branches'}));
        await settle();
        expect(seen.toasts).toEqual(['FULL']);
    });

    it('says for how many it opened them when the map had room for some, one by its own words', async() => {
        // The first one's branch is the last there is room for.
        await draw({pairs: [[3, 12], [3, 111]], lens: true, roots: 494});
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: 'Open the branches'}));
        await settle();
        expect(seen.toasts).toEqual(['FIRST ONE']);
    });

    it('goes to a name with the place of who has it', async() => {
        await draw({pairs: [[3, 11]], selected: 3});
        await press('c1~c3');
        fireEvent.click(screen.getByRole('button', {name: 'Go to C11'}));
        await settle();
        expect([bar(), seen.revealed]).toEqual([null, [[11, [1]]]]);
    });

    it('is said to be gone when its end is, and what draws it is read again', async() => {
        await draw({pairs: [[3, 11]], lens: true});
        core.others.remove(11);
        await press('c1~c3');
        expect([bar(), seen.toasts, seen.reread]).toEqual([null, ['GONE'], 1]);
    });
});

describe('a line that is drawn no more', () => {
    it('takes its toolbar with it and gives the focus to the map, and does not open again by itself', async() => {
        await draw({pairs: [[2, 3], [1, 2]], selected: 2});
        await press('2-3');
        expect(focused()).toBe('Undo relation');
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([bar(), focused(), lines.active()]).toEqual([null, 'f', false]);
        fireEvent.click(screen.getByText('select 2'));
        await settle();
        expect(lines.lines.map(({key}) => key)).toContain('2-3');
        expect(bar()).toBeNull();
    });

    it('gives it to the item it was opened from by a key', async() => {
        await draw({pairs: [[2, 3], [1, 4]], selected: 2, pane: 'outline'});
        act(() => lines.walkTo(2));
        await settle();
        expect(focused()).toBe('Undo relation');
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([bar(), seen.items]).toEqual([null, [{pane: 'outline', key: 'c2'}]]);
    });
});

describe('asked for in the outline of a narrow page, which has the place of the map', () => {
    const outline: Partial<Start> = {selected: 1, narrow: true, view: 'outline', pane: 'outline'};

    it('has the map drawn, opens the line there with the focus on it, and goes back to the row by an Escape', async() => {
        await draw({pairs: [[1, 2]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        expect([seen.drawn, bar() !== null, focused()]).toEqual([['map'], true, 'Undo relation']);
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        await settle();
        expect([seen.drawn, bar(), focused()]).toEqual([['map', 'outline'], null, 'row 1']);
        expect(seen.items).toEqual([{pane: 'outline', key: 'c1', drew: true}]);
    });

    it('goes back as the relation is undone, whose message is told where the person is', async() => {
        await draw({pairs: [[1, 2]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        fireEvent.click(screen.getByText('Undo relation'));
        await settle();
        expect([core.related(), seen.drawn, focused(), moves.toast?.text]).toEqual([[], ['map', 'outline'], 'row 1', 'C1-C2']);
        // And it is brought back from there, with no map to show it on.
        act(() => moves.undo());
        await settle();
        expect([core.related(), seen.drawn, moves.toast?.text]).toEqual([[[1, 2]], ['map', 'outline'], 'C1+C2']);
    });

    it('stays on the map with who goes on there: by a press on its ground, or to the branches of the line', async() => {
        await draw({pairs: [[1, 2]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        await press({x: 2000, y: 2000});
        expect([bar(), seen.drawn, focused()]).toEqual([null, ['map'], 'c1']);
        await draw({pairs: [[1, 21]], ...outline});
        seen.drawn = [];
        act(() => lines.walkTo(1));
        await settle();
        fireEvent.click(screen.getByText('Open the branches'));
        await settle();
        expect(seen.drawn).toEqual(['map']);
    });

    it('stays on the map with who presses something else, or a card of it', async() => {
        await draw({pairs: [[1, 2]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        fireEvent.pointerDown(screen.getByLabelText('search'));
        await settle();
        expect([bar(), seen.drawn]).toEqual([null, ['map']]);
        act(() => lines.walkTo(1));
        await settle();
        act(() => lines.close());
        await settle();
        expect([bar(), seen.drawn]).toEqual([null, ['map']]);
    });

    it('goes back when the line goes by itself, as when somebody else undid the relation', async() => {
        await draw({pairs: [[1, 2]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        core.others.part(1, 2);
        // What it is related to is read again.
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([bar(), seen.drawn, focused()]).toEqual([null, ['map', 'outline'], 'row 1']);
    });

    it('stays where it is and says why, with none to show or none that could be read', async() => {
        await draw({pairs: [[2, 3]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        expect([seen.drawn, seen.toasts]).toEqual([[], ['NONE OF C1']]);
        await draw({pairs: [[1, 2]], ...outline, related: 'failed'});
        seen.toasts = [];
        act(() => lines.walkTo(1));
        await settle();
        expect([seen.drawn, seen.toasts]).toEqual([[], ['hubv2_related_failed']]);
    });

    it('takes nobody to the map who went on while what it is related to was read', async() => {
        await draw({pairs: [[1, 2]], ...outline, related: 'loading'});
        act(() => lines.walkTo(1));
        await settle();
        expect(seen.drawn).toEqual([]);
        screen.getByLabelText('search').focus();
        fireEvent.click(screen.getByText('select 1'));
        await settle();
        expect([seen.drawn, bar(), focused()]).toEqual([[], null, '']);
    });

    it('leaves the view of a page made wide meanwhile as it is', async() => {
        await draw({pairs: [[1, 2]], ...outline});
        act(() => lines.walkTo(1));
        await settle();
        stage.rerender(<Stage pairs={[]} {...outline} narrow={false} />);
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        await settle();
        expect([seen.drawn, bar(), seen.items.length]).toEqual([['map'], null, 1]);
    });
});

describe('what else has the person\'s attention', () => {
    it('closes the line as it comes, as a press on it does, and not one that is asked for while it lasts', async() => {
        await draw({pairs: [[1, 2]], selected: 1});
        await press('1-2');
        expect(bar()).not.toBeNull();
        stage.rerender(<Stage pairs={[]} busy={true} />);
        await settle();
        expect(bar()).toBeNull();
        act(() => lines.walkTo(1));
        await settle();
        expect(bar()).not.toBeNull();
    });

    it('closes the line as it comes over something else that is there already, and the map stays', async() => {
        const start: Start = {pairs: [[1, 2]], selected: 1, narrow: true, view: 'outline', pane: 'outline', busy: true};
        await draw(start);
        act(() => lines.walkTo(1));
        await settle();
        // The control: what was there as it was asked for leaves it open.
        stage.rerender(<Stage {...start} />);
        await settle();
        expect([bar() !== null, seen.drawn]).toEqual([true, ['map']]);
        stage.rerender(<Stage {...start} sheet={true} />);
        await settle();
        expect([bar(), lines.active(), seen.drawn]).toEqual([null, false, ['map']]);
        // And its going is nothing that comes: the next line stays.
        act(() => lines.walkTo(1));
        await settle();
        stage.rerender(<Stage {...start} />);
        await settle();
        expect(bar()).not.toBeNull();
    });

    it('when it is a press that picks, opens no line by a press, and closes the one that is open', async() => {
        await draw({pairs: [[1, 2]], selected: 1, picking: true});
        expect(lines.hears()).toBe(false);
        act(() => lines.walkTo(1));
        await settle();
        expect(bar()).not.toBeNull();
        await press('1-2');
        expect([bar(), ground.mock.calls.length]).toEqual([null, 0]);
        await press('1-2');
        expect([bar(), ground.mock.calls.length]).toEqual([null, 1]);
    });
});

describe('the toolbar on a map that is far out', () => {
    it('stands at its foot, and takes the focus along both ways', async() => {
        await draw({pairs: [[1, 2]], selected: 1, narrow: true});
        await press('1-2');
        const foot = screen.getByTestId('foot');
        expect(foot).toBeEmptyDOMElement();
        stage.rerender(<Stage pairs={[]} narrow={true} away={true} />);
        await settle();
        expect([foot.contains(bar()), focused()]).toEqual([true, 'Undo relation']);
        stage.rerender(<Stage pairs={[]} narrow={true} />);
        await settle();
        expect([foot.contains(bar()), focused()]).toEqual([false, 'Undo relation']);
    });
});

it('none is there while a press gives another parent, under the lens or not, where they are otherwise', async() => {
    await draw({pairs: [[1, 2], [3, 4]], selected: 1, lens: true, hidden: true});
    expect([lines.lines, lines.edges]).toEqual([[], []]);
    await draw({pairs: [[1, 2], [3, 4]], selected: 1, lens: true});
    expect(lines.lines).toHaveLength(2);
});

describe('without a map', () => {
    it('still tells where the other end of a relation is, by the current one\'s list alone', async() => {
        await draw({pairs: [[1, 111]], selected: 1, view: 'outline', noindex: true});
        expect([lines.lines, lines.above(111)]).toEqual([[], [1, 11]]);
    });

    it('there is no line', async() => {
        await draw({pairs: [[1, 2]], selected: 1, lens: true, view: 'outline'});
        expect(lines.lines).toEqual([]);
    });
});

describe('the line of two that are asked for by who they are', () => {
    const ask = async(pair: [number, number], pane: Pane = 'map'): Promise<boolean> => {
        let some = false;
        act(() => {
            some = lines.openPair(pair, {pane, key: `c${pair[1]}`});
        });
        await settle();
        return some;
    };
    const escape = async(): Promise<void> => {
        fireEvent.keyDown(document.activeElement as Element, {key: 'Escape'});
        await settle();
    };

    it('opens whichever way round, with the focus on what undoes it, and gives that back to the second', async() => {
        await draw({pairs: [[1, 2]], lens: true});
        expect(await ask([2, 1])).toBe(true);
        expect([bar()?.getAttribute('aria-label'), focused()]).toEqual(['C1 and C2', 'Undo relation']);
        await escape();
        expect([bar(), focused(), seen.left]).toEqual([null, 'c1', 1]);
    });

    it('is there with no map drawn, at the foot, and undoes the relation there', async() => {
        await draw({pairs: [[1, 2]], view: 'outline', lens: true});
        expect(await ask([1, 2], 'outline')).toBe(true);
        expect(document.querySelector('.local-dimensions-hubv2-tree')?.contains(bar())).toBe(true);
        expect([bar()?.className.includes('--foot'), focused()]).toEqual([true, 'Undo relation']);
        fireEvent.click(screen.getByText('Undo relation'));
        await settle();
        expect([core.related(), bar(), seen.undone, focused(), seen.drawn]).toEqual([[], null, [[1, 2]], 'row 2', []]);
        // Undone is not left: nobody is told again whom they had chosen.
        expect(seen.left).toBe(0);
    });

    it('is not, on a map that draws none', async() => {
        await draw({pairs: [[1, 2]], selected: 3});
        expect([await ask([1, 2]), bar()]).toEqual([false, null]);
    });

    it('is the one that stands for several, where one of the two is in a closed branch', async() => {
        await draw({pairs: [[2, 11], [2, 12]], lens: true});
        expect(await ask([11, 2])).toBe(true);
        expect(bar()).toHaveAccessibleName('2 relations');
    });
});
