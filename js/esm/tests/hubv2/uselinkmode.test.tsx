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
 * Tests for the mode in which a press links two as it is carried out (uselinkmode.ts), over the copy of core, the real moves and
 * the real request: what is stored, said, selected and opened after each press, whose Escape is whose, and what a place somebody
 * asks for does to it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef} from 'react';
import {load} from '../../src/hubv2/amd';
import type {BarButtons} from '../../src/hubv2/barfocus';
import type {Pane} from '../../src/hubv2/focusreturn';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT} from '../../src/hubv2/tree';
import {useEscape} from '../../src/hubv2/useescape';
import {useLinkMode} from '../../src/hubv2/uselinkmode';
import type {Link, LinkHost} from '../../src/hubv2/uselinkmode';
import {useMoves} from '../../src/hubv2/usemoves';
import type {Moves, MovesHost} from '../../src/hubv2/usemoves';
import {usePlaces} from '../../src/hubv2/useplace';
import type {Places} from '../../src/hubv2/useplace';
import {useRedraw} from '../../src/hubv2/useredraw';
import {useRelations} from '../../src/hubv2/userelations';
import type {Relations, RelationsHost} from '../../src/hubv2/userelations';
import {fakeCore} from './fakecore';
import type {FakeCore, RelationCall} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: (error: unknown) => {
    throw error;
}}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_relate_second': 'THEN {$a}', 'hubv2_relate_secondkeys': 'ENTER THEN {$a}', 'hubv2_link_letgo': 'NOT {$a}',
    'hubv2_relate_on': 'ON', 'hubv2_relate_off': 'OFF', 'hubv2_relate_structure': 'COMPETENCIES ONLY',
    'hubv2_rel_made': '{$a->a}+{$a->b}', 'hubv2_rel_already': 'HAD {$a->a}+{$a->b}', 'hubv2_undo_key': '',
} as unknown as Labels;

let core: FakeCore;
let link: Link;
let moves: Moves;
let relations: Relations;
let places: Places;
let waits: boolean;
const seen = {said: [] as string[], selected: [] as [number, Pane][], opened: [] as [number, number, Pane][], released: 0,
    started: [] as (number | null)[], drawn: 0, cleared: 0};
/** What the workspace is: who may, what the page knows to be related, whether a line can be drawn, whose move is out, the last key.
 * */
const at = {may: true, known: [] as string[], line: true, moving: null as number | null, keys: false, open: false, empty: false};

/**
 * The mode with what it stands on, as the workspace wires them.
 *
 * @returns {void}
 */
const useStage = (): void => {
    const moveshost = useRef<MovesHost | null>(null);
    const relationshost = useRef<RelationsHost | null>({nameOf: (id) => `C${id}`, put: () => undefined, drop: () => undefined});
    moves = useMoves(labels, 9, false, moveshost);
    relations = useRelations(labels, 9, moves, relationshost);
    moveshost.current = {
        nameOf: (id: number) => `C${id}`, say: (words: string) => seen.said.push(words.trim()), taken: () => false,
        layerOpen: () => false,
        focusPlace: () => 'map', focus: () => undefined, relate: () => undefined,
    } as unknown as MovesHost;
    const host = useRef<LinkHost | null>(null);
    link = useLinkMode(labels, host, at.empty);
    host.current = {
        facts: () => ({may: at.may, moving: (id) => id === at.moving,
            related: (a, b) => at.known.includes([a, b].sort((one, other) => one - other).join('-')),
            parentOf: () => ROOT, inside: () => false}),
        nameOf: (id) => `C${id}`, way: () => (at.keys ? 'keys' : 'press'), pane: () => 'outline',
        say: (words) => seen.said.push(words), afterwards: moves.afterwards,
        clear: () => {
            seen.cleared++;
        }, start: (first) => seen.started.push(first),
        select: (id, from) => seen.selected.push([id, from]),
        write: (a, b) => {
            relations.write({a, b, on: true});
        },
        open: (a, b, from) => {
            seen.opened.push([a, b, from]);
            return at.line;
        },
        release: () => {
            seen.released++;
        },
        move: () => undefined, places: () => undefined, focused: () => null,
    };
    const root = useRef(document.getElementById('workspace'));
    waits = useRedraw({busy: () => link.on()}, [link.mode]);
    places = usePlaces(root, {} as BarButtons, labels, () => link.end(true));
    useEscape(link.mode !== null || at.open, {
        uses: () => ({layer: false, field: false, line: at.open, first: link.first() !== null, mode: link.on(),
            area: false, picks: false}),
        ends: {
            line: () => {
                at.open = false;
                link.left();
            },
            first: link.back, mode: link.back,
        },
    });
};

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
 * Press some items one after another, each once the one before is answered.
 *
 * @param {Array} ids The items.
 * @returns {Promise} Resolves once the last one is.
 */
const press = async(...ids: number[]): Promise<void> => {
    const one = (id: number): void => act(() => {
        link.press(id, 'map');
    });
    for (const id of ids) {
        one(id);
        await settle();
    }
};

const escape = (): void => act(() => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));
});
const stored = (): string[] => core.related().map((pair) => pair.join('-')).sort();

beforeEach(() => {
    core = fakeCore([{id: 1}, {id: 2}, {id: 3}, {id: 4}]);
    Object.assign(seen, {said: [], selected: [], opened: [], released: 0, started: [], drawn: 0, cleared: 0});
    Object.assign(at, {may: true, known: [], line: true, moving: null, keys: false, open: false, empty: false});
    document.body.innerHTML = '<div data-tab-content="structure"><div id="workspace"></div></div>';
    (load as jest.Mock).mockImplementation(async(name: string) => (name === 'core/ajax' ? {
        call: (requests: RelationCall[]) => core.relate(requests),
    } : {
        // As the tab asks whoever is on the page (whenNothingIsOpen() in amd/src/central/structure.js).
        whenNothingIsOpen: (task: () => void) => document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {detail: {task}})),
        showFramework: async() => {
            seen.drawn++;
        },
    }));
    renderHook(() => useStage());
});

describe('the presses', () => {
    it('relate one to another and then to a third, the one that is current already among them', async() => {
        act(() => link.begin());
        await press(1, 2, 1, 3);
        expect(stored()).toEqual(['1-2', '1-3']);
        expect([link.on(), link.first()]).toEqual([true, null]);
        expect(seen.selected).toEqual([[1, 'map'], [1, 'map']]);
        expect(seen.said).toEqual(['ON', 'THEN C1', 'C1+C2', 'THEN C1', 'C1+C3']);
    });

    it('of a reader relate nobody, where a manager\'s do', async() => {
        at.may = false;
        act(() => link.begin());
        await press(1, 2);
        expect([stored(), link.on(), seen.said]).toEqual([[], false, []]);
        at.may = true;
        act(() => link.begin());
        await press(1, 2);
        expect(stored()).toEqual(['1-2']);
    });

    it('that the page knows to be of a pair open its line and write nothing, and keep the first', async() => {
        at.known = ['1-2'];
        act(() => link.begin());
        await press(2, 1);
        expect([seen.opened, stored(), link.first()]).toEqual([[[2, 1, 'map']], [], 2]);
    });

    it('on a pair somebody else related meanwhile are told so in the message, and open nothing', async() => {
        core.others.relate([1, 2]);
        act(() => link.begin());
        await press(1, 2);
        expect([seen.opened, seen.said.at(-1), link.first()]).toEqual([[], 'HAD C1+C2', null]);
    });

    it('on a pair whose line nothing draws are told that it was there', async() => {
        core.others.relate([1, 2]);
        Object.assign(at, {known: ['1-2'], line: false});
        act(() => link.begin());
        await press(1, 2);
        expect([seen.said.at(-1), stored()]).toEqual(['HAD C1+C2', ['1-2']]);
    });

    it('on a pair somebody undid meanwhile relate the two, and let go of the first as any other does', async() => {
        Object.assign(at, {known: ['1-2'], line: false});
        act(() => link.begin());
        await press(1, 2);
        expect([seen.said.at(-1), stored(), link.first(), link.again]).toEqual(['C1+C2', ['1-2'], null, 'C1']);
        // The next one begins another pair.
        await press(3);
        expect([stored(), link.first()]).toEqual([['1-2'], 3]);
    });

    it('twice before anything is drawn are two, and an echo of one is none', async() => {
        act(() => link.begin());
        act(() => {
            link.press(1, 'outline');
            // The key is held, or the press is the second of a double click.
            expect(link.press(1, 'outline', true)).toBe(true);
            expect(link.first()).toBe(1);
            link.press(2, 'outline');
        });
        await settle();
        expect(stored()).toEqual(['1-2']);
    });

    it('that are refused say why no longer than it is so', async() => {
        act(() => link.begin());
        await press(1);
        at.moving = 2;
        await press(2);
        act(() => moves.tell({text: 'ANY', said: 'ANY', failed: false}));
        expect([link.refused, link.first()]).toEqual(['hubv2_moving', 1]);
        // Its move lands, which the message about it draws.
        at.moving = null;
        act(() => moves.tell({text: 'OTHER', said: 'OTHER', failed: false}));
        expect([link.refused, link.first()]).toEqual([null, 1]);
        // And where a parent is picked; a line that was let go of on it is refused by whom it was drawn from, and not by who is
        // left.
        act(() => link.turn('parent'));
        act(() => {
            link.draw(1);
            link.drop(ROOT);
        });
        act(() => moves.tell({text: 'ANY', said: 'ANY', failed: false}));
        expect([link.refused, link.first()]).toEqual(['hubv2_reparent_attop', null]);
    });

    it('that are refused say why until the next one, and keep the first', async() => {
        at.moving = 3;
        act(() => link.begin());
        await press(1, ROOT);
        expect([link.refused, link.first(), link.name, seen.said.at(-1)])
            .toEqual(['COMPETENCIES ONLY', 1, 'C1', 'COMPETENCIES ONLY']);
        await press(3);
        expect(link.refused).toBe('hubv2_moving');
        await press(2);
        expect([link.refused, stored()]).toEqual([null, ['1-2']]);
    });

    it('are nobody\'s while it is off', () => {
        expect(link.press(1, 'map')).toBe(false);
        expect(seen.selected).toEqual([]);
    });
});

describe('a line, the search and the last one again', () => {
    const hit = (id: number): void => act(() => link.hit({id, shortname: `C${id}`, idnumber: '', path: 'Up', pathids: [9]}));

    it('relate one to three others from the search, which keeps it until it is closed', async() => {
        act(() => link.begin());
        act(() => link.search());
        hit(1);
        expect([link.chosen, link.searching, seen.selected]).toEqual([1, 'button', [[1, 'outline']]]);
        for (const id of [2, 3, 4]) {
            hit(id);
            await settle();
        }
        expect([stored(), link.chosen, link.again]).toEqual([['1-2', '1-3', '1-4'], 1, null]);
        act(() => link.closed());
        expect([link.chosen, link.searching, link.again]).toEqual([null, null, 'C1']);
        act(() => link.another());
        expect([link.chosen, link.again]).toEqual([1, null]);
    });

    it('of a reader relate nobody, where a manager\'s do', async() => {
        const all = async(): Promise<void> => {
            act(() => link.begin());
            act(() => {
                link.draw(1);
            });
            act(() => link.drop(2));
            act(() => link.search());
            hit(1);
            hit(3);
            await settle();
        };
        at.may = false;
        await all();
        expect([stored(), link.on(), seen.selected]).toEqual([[], false, []]);
        at.may = true;
        await all();
        expect(stored()).toEqual(['1-2', '1-3']);
    });

    it('that is drawn selects whom it is from once it came to something, and not before', () => {
        act(() => link.begin());
        act(() => {
            expect(link.draw(1)).toBe(true);
        });
        expect([link.chosen, seen.selected]).toEqual([1, []]);
        act(() => link.giveUp());
        expect([link.chosen, seen.selected, seen.said.at(-1)]).toEqual([null, [], 'NOT C1']);
        act(() => {
            link.draw(1);
        });
        act(() => link.drop(null));
        expect([link.searching, seen.selected]).toEqual(['line', []]);
        hit(2);
        expect(seen.selected).toEqual([[1, 'map']]);
    });

    it('that opens the line of a pair related already closes the search first', () => {
        at.known = ['1-2'];
        act(() => link.begin(1));
        act(() => link.search());
        hit(2);
        expect([link.searching, seen.opened, stored()]).toEqual([null, [[1, 2, 'outline']], []]);
    });

    it('keep what is typed in the search until it is closed', async() => {
        act(() => link.begin(1));
        act(() => link.search());
        act(() => link.type('inter'));
        hit(2);
        await settle();
        expect(link.typed()).toBe('inter');
        act(() => link.closed());
        act(() => link.search());
        expect(link.typed()).toBe('');
        act(() => link.type('inter'));
        act(() => link.closed());
        act(() => {
            link.draw(3);
        });
        act(() => link.drop(null));
        expect([link.searching, link.typed()]).toEqual(['line', '']);
    });

    it('say nothing of the keys of the panes while the search is open', () => {
        at.keys = true;
        act(() => link.begin());
        act(() => link.search());
        hit(1);
        expect(seen.said.at(-1)).toBe('THEN C1');
    });

    it('keep what a hit said of a competency the tree has not read', () => {
        act(() => link.begin());
        act(() => link.search());
        hit(4);
        expect([link.known(4)?.pathids, link.known(3)]).toEqual([[9], null]);
    });

    it('hold everybody whose going they have to hear of', () => {
        act(() => link.begin(1));
        act(() => {
            link.press(2, 'map');
            link.press(3, 'map');
            link.draw(4);
        });
        expect(link.holds()).toEqual([4, 1, 3]);
        act(() => link.gone([1, 3]));
        expect(link.holds()).toEqual([4]);
        act(() => link.end());
        expect(link.holds()).toEqual([]);
    });
});

describe('it begins', () => {
    it('once no move is out', async() => {
        let done = (): void => undefined;
        let out: Promise<unknown> = Promise.resolve();
        act(() => {
            out = moves.run(() => new Promise<void>((resolve) => {
                done = resolve;
            }));
        });
        act(() => link.begin());
        await settle();
        expect(link.on()).toBe(false);
        await act(async() => {
            done();
            await out;
        });
        await settle();
        expect(link.on()).toBe(true);
    });

    it('with one chosen, and says all of it at once', () => {
        at.keys = true;
        act(() => link.begin(3));
        expect([link.first(), link.name, seen.started, seen.said, seen.cleared]).toEqual([3, 'C3', [3], ['ON ENTER THEN C3'], 1]);
    });
});

describe('an Escape', () => {
    it('ends one thing: the line, whose end says the first again, the first, and the mode', async() => {
        at.known = ['1-2'];
        act(() => link.begin());
        await press(1, 2);
        at.open = true;
        seen.said = [];
        escape();
        expect([at.open, link.first(), seen.said]).toEqual([false, 1, ['THEN C1']]);
        escape();
        expect([link.on(), link.first(), seen.said.at(-1), seen.released]).toEqual([true, null, 'NOT C1', 0]);
        escape();
        expect([link.on(), seen.said.at(-1), seen.released]).toEqual([false, 'OFF', 1]);
    });

    it('after the relation was undone from its line ends the mode', async() => {
        act(() => link.begin());
        await press(1);
        act(() => link.undone([1, 2]));
        escape();
        expect(link.on()).toBe(false);
    });
});

it('lets go of the first once it is gone, and goes on', async() => {
    act(() => link.begin());
    await press(1);
    act(() => link.gone([4]));
    expect(link.first()).toBe(1);
    act(() => link.gone([1]));
    expect([link.on(), link.first(), link.name]).toEqual([true, null, null]);
});

it('is over, and says so, once the structure has nobody left to press, and does not begin in such a one', async() => {
    act(() => link.begin());
    await press(1);
    at.empty = true;
    act(() => link.gone([1]));
    expect([link.on(), seen.said.at(-1), seen.released]).toEqual([false, 'OFF', 1]);
    act(() => link.begin());
    await settle();
    expect(link.on()).toBe(false);
});

describe('the tab', () => {
    const ask = (task: () => void): boolean =>
        document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}));

    it('that nobody asked to be drawn again waits, says so, and is once the mode is over', async() => {
        const task = jest.fn();
        act(() => link.begin());
        await press(1);
        act(() => {
            ask(task);
        });
        expect([task.mock.calls.length, waits, link.first()]).toEqual([0, true, 1]);
        act(() => link.end());
        expect([task.mock.calls.length, waits]).toEqual([1, false]);
    });

    it('goes at once to a place the person asks for, which ends the mode with no word', async() => {
        act(() => link.begin());
        await press(1);
        seen.said = [];
        act(() => places.show(7));
        await settle();
        expect([seen.drawn, link.on(), seen.said, seen.released]).toEqual([1, false, [], 0]);
    });

    it('waits when an answer leads there', async() => {
        act(() => link.begin());
        act(() => places.show(7, {led: true}));
        await settle();
        expect([seen.drawn, link.on(), waits]).toEqual([0, true, true]);
        act(() => link.end());
        await settle();
        expect(seen.drawn).toBe(1);
    });
});
