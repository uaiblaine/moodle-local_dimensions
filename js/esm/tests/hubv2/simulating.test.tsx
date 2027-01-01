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
 * Tests for a simulation as the workspace wires it: the mode, what follows over the tree, what is heard and when, what gives it up,
 * and what is kept of it for the visit. The tree, the rules and the key that undoes are the real ones; of the rest the test notes
 * what it is asked for.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef, useState} from 'react';
import {load} from '../../src/hubv2/amd';
import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsIndex} from '../../src/hubv2/insights';
import {ROOT, forgetBranch, insertChildren, putFresh, removeNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {Insights, StructureNode} from '../../src/hubv2/types';
import {useEscape} from '../../src/hubv2/useescape';
import {useLinkMode} from '../../src/hubv2/uselinkmode';
import type {Link, LinkHost} from '../../src/hubv2/uselinkmode';
import {useSimulation} from '../../src/hubv2/usesimulation';
import type {SimulationOf} from '../../src/hubv2/usesimulation';
import {plain, plainAll} from '../../src/hubv2/simwords';
import {shipped} from './shipped';
import {OUTCOME, every, planted, points, scaleOf} from './simplant';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

const labels = shipped('en');
const VALUES = scaleOf();
const ON = labels.hubv2_sim_on;
const OFF = labels.hubv2_sim_off;

/** What the workspace is asked for. */
const seen = {said: [] as string[], begun: 0, cleared: 0, started: [] as (number | null)[], released: 0, wrote: 0};
/** Who is there, and whether a move is out. */
const at = {may: true, later: null as (() => void) | null, waits: false};
let link: Link;
let simulation: SimulationOf;
let setTree: (update: (tree: Tree) => Tree) => void;
let setIndex: (index: InsightsIndex | null) => void;
let setNames: (names: Record<number, string>) => void;

/**
 * The insights with some rules.
 *
 * @param {object} rules The outcome of each rule of every child, by its competency.
 * @param {number} readat When they were asked for.
 * @returns {object} The index.
 */
const insights = (rules: Record<number, string>, readat: number = 1): InsightsIndex => indexInsights({
    frameworkid: 1, readat, exact: true, usagelevel: 'none', usage: [], relations: [], pairs: [], checks: [], branches: [],
    rules: Object.entries(rules).map(([id, outcome]) => ({competencyid: Number(id), type: 'all', label: '', outcome, required: 0,
        available: 0, requiredchildren: 0, children: [], canfire: true})),
    summary: {competencies: 6, maxdepth: 3, withrule: 1, relations: 0, findings: 0},
} as Insights);

/**
 * The mode with the simulation it is worked out by.
 *
 * @param {object} first The tree.
 * @returns {void}
 */
const useStage = (first: Tree): void => {
    const [tree, putTree] = useState(first);
    const [index, putIndex] = useState<InsightsIndex | null>(null);
    const [names, putNames] = useState<Record<number, string>>({});
    const [treeRef, indexRef, host] = [useRef(tree), useRef(index), useRef<LinkHost | null>(null)];
    setTree = (update) => {
        treeRef.current = update(treeRef.current);
        putTree(treeRef.current);
    };
    setIndex = (next) => {
        indexRef.current = next;
        putIndex(next);
    };
    setNames = putNames;
    const nameOf = (id: number): string => names[id] ?? treeRef.current.nodes[id]?.shortname ?? '';
    const say = (words: string): void => {
        seen.said.push(words);
    };
    link = useLinkMode(labels, host, false);
    simulation = useSimulation(labels, {mode: link.simulating, tree, index, values: VALUES, nameOf, say,
        now: () => ({tree: treeRef.current, index: indexRef.current, values: VALUES})});
    host.current = {
        facts: () => ({may: at.may, moving: () => false, related: () => false, parentOf: () => ROOT, inside: () => false,
            completed: simulation.completed}),
        nameOf, way: () => 'press', pane: () => 'outline', say,
        afterwards: (task) => {
            if (at.waits) {
                at.later = task;
            } else {
                task();
            }
        },
        clear: () => {
            seen.cleared++;
        },
        start: (id) => seen.started.push(id),
        release: () => {
            seen.released++;
        },
        write: () => {
            seen.wrote++;
        },
        move: () => {
            seen.wrote++;
        },
        select: () => undefined, places: () => undefined, focused: () => null, open: () => false,
        simulation: {begun: () => {
            seen.begun++;
        }, heard: simulation.heard},
    };
    useEscape(link.on(), {
        uses: () => ({layer: false, field: false, line: false, first: link.first() !== null, mode: link.on(), area: false,
            picks: false}),
        ends: {first: link.back, mode: link.back},
    });
};

const stage = (rules: Record<number, Partial<StructureNode>> = {'2': every()}): void => {
    renderHook(() => useStage(planted(rules)));
};
const begin = (): void => act(() => link.simulate());
const press = (...ids: number[]): void => ids.forEach((id) => act(() => {
    link.press(id, 'outline');
}));
const escape = (): void => act(() => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));
});
const drawn = (): string => plainAll(simulation.drawn?.says ?? []);
const heard = (): string => seen.said[seen.said.length - 1];

beforeEach(() => {
    Object.assign(seen, {said: [], begun: 0, cleared: 0, started: [], released: 0, wrote: 0});
    Object.assign(at, {may: true, later: null, waits: false});
});

describe('a simulation', () => {
    it('begins once no move is out, for a reader too, lets go of what a press meant and has the focus in the panes', () => {
        Object.assign(at, {may: false, waits: true});
        stage();
        begin();
        expect([link.on(), seen.begun]).toEqual([false, 0]);
        act(() => at.later?.());
        expect([link.on(), link.marking(), link.kind, link.first()]).toEqual([true, true, null, null]);
        expect(seen).toMatchObject({said: [ON], begun: 1, cleared: 1, started: [null]});
        press(11);
        expect([link.simulating?.marks, drawn()]).toEqual([[11], '“P”: 1 of 3 children so far.']);
    });

    it('says what each press leads to once, by what the one before it left, drawn or not', () => {
        stage({'1': every(), '2': every()});
        begin();
        seen.said = [];
        act(() => [11, 12, 13].forEach((id) => link.press(id, 'outline')));
        expect(seen.said).toEqual(['“A” is marked. “P”: 1 of 3 children so far. “G”: 0 of 2 children so far.',
            '“B” is marked. “P”: 2 of 3 children so far. “G”: 0 of 2 children so far.',
            '“C” is marked. Completes “P” (3 of 3 children). “G”: 1 of 2 children so far.'].map((words) =>
            words.replace(' “G”: 0 of 2 children so far.', '')));
        press(2);
        expect([heard(), link.refused, link.simulating?.marks]).toEqual(
            ['Its rule completes it already', 'Its rule completes it already', [11, 12, 13]]);
        // The next press takes the refusal away.
        press(12);
        expect([heard(), link.refused]).toEqual(['“B” is no longer marked. “P”: 2 of 3 children so far.', null]);
    });

    it('does nothing at a key that is held or the second press of a double one, which is the mode\'s all the same', () => {
        stage();
        begin();
        press(11);
        let taken = false;
        act(() => {
            taken = link.press(11, 'outline', true);
        });
        expect([taken, link.simulating?.marks]).toEqual([true, [11]]);
    });

    it('writes nothing, whatever is pressed', () => {
        stage();
        begin();
        press(11, 12, 13, 2, ROOT, 3, 11);
        act(() => link.toRoot());
        act(() => link.search());
        expect(seen.wrote).toBe(0);
        expect(load).not.toHaveBeenCalled();
    });

    it('ends by one Escape, and has its marks back when it begins again', () => {
        stage();
        begin();
        press(11, 12);
        escape();
        expect([link.on(), heard(), seen.released, simulation.drawn, simulation.looks]).toEqual([false, OFF, 1, null, null]);
        begin();
        expect([heard(), drawn(), link.unpressed()]).toEqual([`${ON} 2 marks are back.`, '2 marks are back.', true]);
        press(13);
        expect([drawn(), link.unpressed()]).toEqual(['Completes “P” (3 of 3 children). “G” has no rule: nothing follows.', false]);
    });

    it('gives its place to what links two, which gives it back with its marks', () => {
        stage();
        begin();
        press(11);
        act(() => link.begin());
        expect([link.marking(), link.kind, simulation.drawn]).toEqual([false, 'relate', null]);
        expect(seen.said).not.toContain(OFF);
        act(() => link.press(12, 'outline'));
        begin();
        expect([link.kind, link.first(), link.simulating?.marks]).toEqual([null, null, [11]]);
    });

    it('takes every mark off at once, for good', () => {
        stage();
        begin();
        press(11, 12);
        act(() => link.clearMarks());
        expect([link.simulating?.marks, heard(), simulation.drawn?.says]).toEqual([[], 'All marks were taken off.', null]);
        seen.said = [];
        act(() => link.clearMarks());
        expect(seen.said).toEqual([]);
        escape();
        begin();
        expect(heard()).toBe(ON);
    });
});

describe('what changes under the marks', () => {
    it('is heard once when it comes to something else, without the mark being told again', () => {
        stage({'1': every(), '2': every(OUTCOME.recommend)});
        act(() => setIndex(insights({'1': 'complete', '2': 'recommend'})));
        begin();
        press(11, 12, 13);
        seen.said = [];
        // The rule is saved, and its competency read again.
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[2], ...every(), readat: 2})));
        expect(seen.said).toEqual(['Completes “P” (3 of 3 children). “G”: 1 of 2 children so far.']);
        // Then the insights say the same.
        act(() => setIndex(insights({'1': 'complete', '2': 'complete'}, 3)));
        expect(seen.said).toHaveLength(1);
    });

    it('is heard too when it is the rule of whoever was pressed that does something else, and nothing above them', () => {
        stage({'1': every(), '2': every(OUTCOME.recommend)});
        begin();
        press(11, 12, 13, 2, 2);
        seen.said = [];
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[2], ...every(OUTCOME.evidence), readat: 2})));
        expect(seen.said).toEqual(['“P” itself: its rule only adds evidence (3 of 3 children). “G”: 0 of 2 children so far.']);
    });

    it('is not heard when only a name arrives, nor as marks are taken off', () => {
        stage({'2': every()});
        begin();
        press(11);
        seen.said = [];
        act(() => setNames({'2': 'P renamed'}));
        expect([seen.said, drawn()]).toEqual([[], '“P renamed”: 1 of 3 children so far.']);
        act(() => link.clearMarks());
        expect(seen.said).toEqual(['All marks were taken off.']);
    });

    it('is two marks that read the same, each heard', () => {
        stage({'2': every()});
        act(() => setNames({'11': 'Same', '12': 'Same'}));
        begin();
        seen.said = [];
        press(11, 11, 11);
        expect(seen.said).toEqual(['“Same” is marked. “P”: 1 of 3 children so far.',
            '“Same” is no longer marked. “P”: 0 of 3 children so far.', '“Same” is marked. “P”: 1 of 3 children so far.']);
    });

    it('is a child more, for which the rule waits then', () => {
        stage({'2': every()});
        begin();
        press(11, 12, 13);
        seen.said = [];
        // While nobody knows who they are nothing is told of them, least of all that the rule is met.
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[2], childcount: 2})));
        expect([drawn(), simulation.sim?.byrule.size]).toEqual(['Stops at “P”: its rule is of children nobody could count.', 0]);
        act(() => setTree((tree) => insertChildren(tree, 2, {items: [11, 12, 13].map((id) => tree.nodes[id]), total: 4})));
        expect(drawn()).toBe('“P”: 3 of 4 children so far.');
    });

    it('takes back what a press was refused for, once that is not so any more, and leaves what is', () => {
        stage({'1': every(), '2': every()});
        begin();
        press(11, 12, 13, 2);
        seen.said = [];
        act(() => setNames({'2': 'P renamed'}));
        expect([link.refused, seen.said]).toEqual(['Its rule completes it already', []]);
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[2], ...every(OUTCOME.recommend), readat: 2})));
        expect([link.refused, drawn(), seen.said]).toEqual([null,
            'Stops at “P renamed”: its rule asks for a review (3 of 3 children).',
            ['Stops at “P renamed”: its rule asks for a review (3 of 3 children).']]);
        // Nor is it back with the rule.
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[2], ...every(), readat: 3})));
        expect(link.refused).toBeNull();
        // That the structure takes no mark is so for good.
        press(ROOT);
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[2], ...every(OUTCOME.evidence), readat: 4})));
        expect(link.refused).toBe('Only competencies can be marked');
    });

    it('counts the rules that can never be met, but for whoever is marked over theirs', () => {
        stage({'2': points(9, [[11, 1, 0]]), '3': points(9, [[12, 1, 0]])});
        begin();
        press(11);
        expect(simulation.never).toBe(2);
        press(2);
        expect(simulation.never).toBe(1);
        act(() => setTree((tree) => putFresh(tree, {...tree.nodes[3], ...points(1, [[12, 1, 0]]), readat: 2})));
        expect(simulation.never).toBe(0);
    });

    it('works a press out once, for the ear and for the eye', () => {
        stage({'2': every()});
        begin();
        press(11);
        const sim = simulation.drawn?.sim;
        act(() => setNames({'2': 'Another'}));
        expect(simulation.drawn?.sim).toBe(sim);
        act(() => setTree((tree) => ({...tree})));
        expect(simulation.drawn?.sim).not.toBe(sim);
    });
});

describe('a mark', () => {
    /**
     * Somebody else deleted one of P's children, and the branch is read again with the rest.
     *
     * @param {number} id The child.
     * @returns {void}
     */
    const lose = (id: number): void => act(() => {
        link.forget([id], planted());
        setTree((tree) => insertChildren(tree, 2, {items: [11, 12, 13].filter((one) => one !== id).map((one) => tree.nodes[one]),
            total: 2}));
    });

    it('that was the last one pressed goes with its competency, and what is told is of the last that is left', () => {
        stage({'2': every()});
        begin();
        press(11, 12);
        seen.said = [];
        lose(12);
        expect([link.simulating?.marks, drawn(), seen.said]).toEqual(
            [[11], '“P”: 1 of 2 children so far.', ['“P”: 1 of 2 children so far.']]);
    });

    it('whose competency was moved to where nobody looked stays, and never reads as if it were back', () => {
        stage({'2': every()});
        begin();
        press(11, 12);
        act(() => setTree((tree) => removeNode(tree, 12)));
        expect([link.simulating?.marks, drawn()]).toEqual([[11, 12], '“P”: 1 of 2 children so far.']);
        act(() => setTree((tree) => removeNode(tree, 11)));
        expect(drawn()).toBe('2 marks count once their branch is opened.');
    });

    it('that was the only one is told to be gone', () => {
        stage({'2': every(OUTCOME.complete)});
        begin();
        press(12);
        seen.said = [];
        lose(12);
        expect([link.simulating?.marks, seen.said, drawn()]).toEqual([[], ['All marks were taken off.'], '']);
    });

    it('goes with its competency and with one above it, whether the simulation is on or not', () => {
        stage({'2': every()});
        begin();
        press(11, 12, 3);
        act(() => {
            setTree((tree) => {
                link.forget([11], tree);
                return removeNode(tree, 11);
            });
        });
        expect(link.simulating?.marks).toEqual([12, 3]);
        escape();
        act(() => {
            setTree((tree) => {
                link.forget([2], tree);
                return removeNode(tree, 2);
            });
        });
        begin();
        expect(link.simulating?.marks).toEqual([3]);
    });

    it('stays in a branch that is not loaded any more, and counts once that is read', () => {
        stage({'2': every()});
        begin();
        press(11, 12);
        const children = Object.values(planted({'2': every()}).nodes).filter(({parentid}) => parentid === 2);
        escape();
        act(() => setTree((tree) => forgetBranch(tree, 2)));
        begin();
        expect([link.simulating?.marks, drawn()]).toEqual([[11, 12], '2 marks count once their branch is opened.']);
        act(() => setTree((tree) => insertChildren(tree, 2, {items: children, total: 3})));
        expect([simulation.drawn?.sim.marked.size, drawn()]).toEqual([2, '2 marks are back.']);
    });
});

describe('how each item looks', () => {
    it('tells what a press would do of what is marked and of what a rule completes', () => {
        stage({'2': every()});
        begin();
        press(11, 12, 13);
        const look = (id: number) => simulation.looks?.(id);
        expect([11, 2, 3, ROOT].map((id) => [look(id)?.words, look(id)?.look])).toEqual([
            ['Press to take the mark off', 'told'], ['Its rule completes it already', 'told'],
            ['Press to mark as proficient', 'open'], ['Only competencies can be marked', 'refused'],
        ]);
        // One object for all that look the same: a press draws again the cards it changes alone.
        expect(look(11)).toBe(look(12));
    });
});
