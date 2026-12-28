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
 * The mode in which a press links two (linkmode.ts), carried out: what each act says, selects, writes or opens, and where the focus
 * is as it ends.
 *
 * It is held in a ref beside the state, since a key pressed twice before React draws has to find what the first one did. It is the
 * only one that has a relation written, or a competency given another parent, from a press, from a line drawn between two cards
 * or from a hit of the search.
 *
 * It begins once no move is out, as whatever opens something does, and lets go of what a press meant until then: the picks, the
 * rectangle. Another kind of it takes its place at once. The first chosen is selected, so that the panel says whom it is related
 * to; the second is not. One a line is drawn from is selected once the line has come to something.
 *
 * A move takes its time, and the next one is asked for meanwhile: what lands of it takes nobody who went on back to it (wentOn()).
 *
 * It is over once the structure has no competency left, which others may take while it is on: nobody is left to press.
 *
 * A hit of the search may be in a branch nobody has opened: what it says of the competency is kept, since the tree has no name or
 * place of it.
 *
 * @module     local_dimensions/hubv2/uselinkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {Pane} from './focusreturn';
import {competencyKey} from './graph';
import {KIND_WORDS, linkSays, refusalOf, step, verdictOf} from './linkmode';
import type {Does, LinkAct, LinkFacts, LinkKind, LinkMode, LinkWay, Verdict} from './linkmode';
import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';
import type {PathItem} from './types';

/** What it needs of the workspace, read when it is needed. */
export type LinkHost = {
    facts: () => LinkFacts,
    nameOf: (id: number) => string,
    // How the person links as far as is known.
    way: () => LinkWay,
    // The pane last acted in, or the one that is drawn: where the line of a hit is opened from.
    pane: () => Pane,
    say: (words: string) => void,
    // Do something once no move is out.
    afterwards: (task: () => void) => void,
    // Let go of whatever else a press meant, and close what lies over the panes.
    clear: () => void,
    // Give the focus to where the mode begins: the item chosen, or the map's Tab stop.
    start: (first: number | null) => void,
    // Select the first chosen, which was pressed in a pane.
    select: (id: number, from: Pane) => void,
    write: (a: number, b: number) => void,
    // Give a competency another parent, ROOT for the top level, as the last of its children.
    move: (id: number, parent: number) => void,
    // Open "Move to" for one.
    places: (id: number) => void,
    // The item of a pane that has the focus, null for none: what tells whether the person went on.
    focused: () => string | null,
    // Open the line of two, from the second, which has the focus again after it. Answers whether there is one to open.
    open: (a: number, b: number, from: Pane) => boolean,
    // Give the focus to the pane last acted in, when what had it goes with the mode.
    release: () => void,
};

/** The mode. */
export type Link = {
    mode: LinkMode,
    kind: LinkKind | null,
    // The first chosen and what it is called, null for none; and why the last press was refused, null once anything else was done.
    chosen: number | null,
    name: string | null,
    refused: string | null,
    // What the first of the last pair is called while it can be chosen again, null for none.
    again: string | null,
    // What opened the search, or "Move to" in its place, null while it is closed: its button, or a line let go of on nothing.
    searching: 'button' | 'line' | null,
    // Whether it is on, of which kind, and who is chosen, as of this moment.
    on: () => boolean,
    kindNow: () => LinkKind | null,
    first: () => number | null,
    // Everyone it holds: the first, that of the last pair, and who was chosen before a line.
    holds: () => number[],
    // Once: for one link alone, with whose making it ends.
    begin: (first?: number | null, kind?: LinkKind, once?: boolean) => void,
    // Go over to another kind while it is on.
    turn: (kind: LinkKind) => void,
    // Take a press on an item of a pane. Answers whether it was the mode's. An echo is a key still held, or the second press of a
    // double click: it is the mode's, and does nothing, or it would let go of the one just chosen.
    press: (id: number, from: Pane, echo?: boolean) => boolean,
    // Choose the first of the last pair again; and take a press on the structure, which its button stands for.
    another: () => void,
    toRoot: () => void,
    // What an item is to the mode now, null while it is off.
    verdict: (id: number) => Verdict | null,
    // A line is begun from an item: answers whether one is drawn. It ends on another item, on nothing, which opens the search, or
    // is given up.
    draw: (id: number) => boolean,
    drop: (id: number | null) => void,
    giveUp: () => void,
    // Open the search, take one of its hits, and close it.
    search: () => void,
    hit: (item: PathItem) => void,
    // What is typed in it, kept for as long as it is open: it is drawn anew where the width puts it.
    typed: () => string,
    type: (text: string) => void,
    closed: () => void,
    // A competency was given a place in "Move to"; and the person goes back from there to pick its parent in the panes, for which
    // it begins when it is not on.
    placed: (id: number) => void,
    pick: (id: number) => void,
    // Whether the person has gone on since they asked for a move that lands now: they chose somebody, drew a line or walked to
    // another item. Of one the mode did not ask for, an Undo, whether another is chosen. Asked once of each move.
    wentOn: (id: number) => boolean,
    // Who has the focus once an Undo, or the question of an earlier move, is about a competency: the child, while one is chosen,
    // since the next Enter on any other makes it a parent.
    goesOnFrom: (id: number) => number,
    // What a hit said of a competency, null for one that was none.
    known: (id: number) => PathItem | null,
    // A relation was undone from its line; the line was closed with nothing done; these are not there any more.
    undone: (pair: number[]) => void,
    left: () => void,
    gone: (ids: number[]) => void,
    // Some could not be found where one above them moved to: the one chosen is let go of aloud.
    lost: (ids: number[]) => void,
    // The press before was of another item, which went from under a pointer that did not move: say again what is to be done.
    remind: () => void,
    // Take an Escape, and end it: quietly for who goes to another place, or does something else instead.
    back: () => void,
    end: (quiet?: boolean) => void,
};

/** What the mode is drawn from. */
type State = {mode: LinkMode, name: string | null, last: string, refused: string | null};

/** The mode while it is off. */
const OFF: State = {mode: null, name: null, last: '', refused: null};

/**
 * What opened the search.
 *
 * @param {object|null} mode The mode.
 * @returns {string|null} It, null while the search is closed.
 */
const searchOf = (mode: LinkMode): Link['searching'] => {
    if (!mode?.search) {
        return null;
    }
    return mode.before === undefined ? 'button' : 'line';
};

/**
 * The mode.
 *
 * @param {object} labels The labels.
 * @param {object} host What it needs of the workspace; set before anything is pressed.
 * @param {boolean} empty Whether the structure has no competency.
 * @returns {object} The mode.
 */
export const useLinkMode = (labels: Labels, host: RefObject<LinkHost | null>, empty: boolean = false): Link => {
    const [state, setState] = useState<State>(OFF);
    const held = useRef<State>(OFF);
    const hits = useRef<ReadonlyMap<number, PathItem>>(new Map());
    const typed = useRef('');
    // How many acts there were; and, of each move asked for, how many by then and which item had the focus.
    const count = useRef(0);
    const sent = useRef(new Map<number, {acts: number, focused: string | null}>());
    const acts = useMemo(() => {
        /**
         * What the workspace does.
         *
         * @returns {object} What it lends.
         */
        const at = (): LinkHost => host.current as LinkHost;

        /**
         * Take an act: the mode after it, and what it is to do.
         *
         * @param {object} act The act.
         * @returns {object|null} What is to be done.
         */
        const take = (act: LinkAct): Does | null => {
            const {mode: before, name, last} = held.current;
            const {mode, does} = step(before, act, at().facts());
            // What is gone went by itself, and what changes nothing was no act of the person's.
            count.current += act.act !== 'gone' && (mode !== before || does !== null) ? 1 : 0;
            const first = mode?.first ?? null;
            // Its name is kept: a branch that is read again may leave it out.
            const called = first === null || first === before?.first ? name : at().nameOf(first);
            const again = mode?.last === undefined || mode.last === before?.last ? last : at().nameOf(mode.last);
            held.current = {mode, name: first === null ? null : called, last: again, refused: null};
            return does;
        };

        /**
         * Say what is to be done now.
         *
         * @returns {string} The sentence.
         */
        const says = (): string => linkSays(labels, held.current.mode?.kind ?? 'relate', held.current.name, at().way(),
            searchOf(held.current.mode) !== null);

        /**
         * Open "Move to" for the one chosen, once no move is out; unless they have let go of it by then. For one the tree does not
         * have there is nothing to draw, and what is open and not drawn would keep every key from the page.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        const places = (id: number): void => at().afterwards(() => {
            const {mode} = held.current;
            if (!mode?.search || mode.first !== id) {
                return;
            }
            if (at().facts().parentOf(id) === null) {
                acts.closed();
                return;
            }
            at().places(id);
        });

        /**
         * Take note of where the person is as a move is asked for.
         *
         * @param {number} id The competency.
         * @param {string|null} focused The item that has the focus.
         * @returns {void}
         */
        const note = (id: number, focused: string | null): void => {
            sent.current.set(id, {acts: count.current, focused});
        };

        /**
         * Do what a press asks for.
         *
         * @param {object|null} does What.
         * @param {string} from The pane it was in.
         * @returns {void}
         */
        const carry = (does: Does | null, from: Pane): void => {
            switch (does?.does) {
                case 'choose':
                    at().select(does.id, from);
                    at().say(says());
                    break;
                case 'letgo':
                    at().say(fill(labels.hubv2_link_letgo, at().nameOf(does.id)));
                    break;
                case 'write':
                    at().write(does.a, does.b);
                    break;
                case 'line':
                    if (!at().open(does.a, does.b, from)) {
                        // Nothing draws it, so somebody may have undone it: the write says whether they were related already.
                        carry(take({act: 'unlined', a: does.a, b: does.b}), from);
                    }
                    break;
                case 'move':
                    note(does.id, at().focused());
                    at().move(does.id, does.parent);
                    if (held.current.mode === null) {
                        // It was for this one alone. What moved says how it ended.
                        at().release();
                    }
                    break;
                case 'places':
                    places(does.id);
                    break;
                case 'refuse':
                    held.current = {...held.current, refused: refusalOf(labels, does.why, at().nameOf(does.id))};
                    at().say(held.current.refused as string);
                    break;
                case 'say':
                    at().say(says());
                    break;
                default:
                    break;
            }
        };

        /**
         * Do what a line, or the search it opened, came to: whom it was drawn from is selected then, and not as it was begun.
         *
         * @param {object|null} does What.
         * @param {string} from The pane.
         * @returns {void}
         */
        const land = (does: Does | null, from: Pane): void => {
            if (does?.does === 'write' || does?.does === 'line') {
                at().select(does.a, 'map');
            } else if (does?.does === 'places') {
                at().select(does.id, 'map');
            }
            carry(does, from);
        };

        /**
         * Tell that the mode is over.
         *
         * @param {string} kind What it was.
         * @returns {void}
         */
        const over = (kind: LinkKind): void => {
            at().say(labels[KIND_WORDS[kind].off]);
            at().release();
        };

        /**
         * Draw what is held.
         *
         * @returns {void}
         */
        const draw = (): void => setState(held.current);

        const acts = {
            /**
             * Whether it is on.
             *
             * @returns {boolean} Whether it is.
             */
            on: () => held.current.mode !== null,
            /**
             * Its kind.
             *
             * @returns {string|null} The kind, null while it is off.
             */
            kindNow: () => held.current.mode?.kind ?? null,
            /**
             * Who is chosen.
             *
             * @returns {number|null} The competency, null for none.
             */
            first: () => held.current.mode?.first ?? null,
            /**
             * Everyone it holds.
             *
             * @returns {Array} The competencies.
             */
            holds: () => {
                const {first, last, before} = held.current.mode ?? {first: null};
                return [first, last, before].filter((id): id is number => typeof id === 'number');
            },
            /**
             * Begin, with one chosen or nobody, once no move is out.
             *
             * @param {number|null} first The competency.
             * @param {string} kind The kind.
             * @param {boolean} once Whether it is for one link alone.
             * @returns {void}
             */
            begin: (first: number | null = null, kind: LinkKind = 'relate', once: boolean = false) => at().afterwards(() => {
                const does = take({act: 'begin', kind, first, once});
                if (does?.does !== 'begun') {
                    return;
                }
                at().clear();
                draw();
                at().start(does.first);
                at().say([labels[KIND_WORDS[kind].on], ...(does.first === null ? [] : [says()])].join(' '));
            }),
            /**
             * Go over to another kind, with nobody chosen. The focus stays on what was pressed for it.
             *
             * @param {string} kind The kind.
             * @returns {void}
             */
            turn: (kind: LinkKind) => {
                if (take({act: 'kind', kind})) {
                    at().clear();
                    at().say(labels[KIND_WORDS[kind].on]);
                }
                draw();
            },
            /**
             * Take a press on an item.
             *
             * @param {number} id The competency, ROOT for the structure.
             * @param {string} from The pane.
             * @param {boolean} echo Whether it is the press before it once more.
             * @returns {boolean} Whether it was the mode's.
             */
            press: (id: number, from: Pane, echo: boolean = false) => {
                if (held.current.mode === null) {
                    return false;
                }
                if (!echo) {
                    carry(take({act: 'press', id}), from);
                    draw();
                }
                return true;
            },
            /**
             * Choose the first of the last pair again.
             *
             * @returns {void}
             */
            another: () => {
                carry(take({act: 'another'}), at().pane());
                draw();
            },
            /**
             * Take a press on the structure: the top level is what the one chosen gets. The button that asked for it goes with the
             * choice, so the competency has the focus, as after a place given in "Move to": from the choice of the kind, which is
             * what is left there, the next arrow would go over to relating.
             *
             * @returns {void}
             */
            toRoot: () => {
                const does = take({act: 'press', id: ROOT});
                carry(does, at().pane());
                draw();
                if (does?.does === 'move') {
                    at().start(does.id);
                    note(does.id, competencyKey(does.id));
                }
            },
            /**
             * What an item is to the mode now.
             *
             * @param {number} id The item.
             * @returns {object|null} The verdict, null while the mode is off.
             */
            verdict: (id: number) => held.current.mode && verdictOf(held.current.mode, id, at().facts()),
            /**
             * Begin a line from an item.
             *
             * @param {number} id The item.
             * @returns {boolean} Whether one is drawn: an item that cannot be chosen has none, and says why.
             */
            draw: (id: number) => {
                const does = take({act: 'draw', id});
                carry(does, 'map');
                draw();
                return does?.does === 'draw';
            },
            /**
             * End the line on an item, or on nothing, which opens the search.
             *
             * @param {number|null} id The item, null for none.
             * @returns {void}
             */
            drop: (id: number | null) => {
                typed.current = '';
                land(take(id === null ? {act: 'search'} : {act: 'drop', id}), 'map');
                draw();
            },
            /**
             * Give the line up.
             *
             * @returns {void}
             */
            giveUp: () => {
                carry(take({act: 'giveup'}), 'map');
                draw();
            },
            /**
             * Open the search, or "Move to" in its place.
             *
             * @returns {void}
             */
            search: () => {
                typed.current = '';
                carry(take({act: 'search'}), at().pane());
                draw();
            },
            /**
             * A competency was given a place in "Move to", which the focus goes back from to the competency.
             *
             * @param {number} id The competency.
             * @returns {void}
             */
            placed: (id: number) => {
                take({act: 'placed', id});
                note(id, competencyKey(id));
                draw();
            },
            /**
             * Go back from "Move to" to the panes, to pick the parent of the competency there.
             *
             * @param {number} id The competency.
             * @returns {void}
             */
            pick: (id: number) => {
                if (held.current.mode?.kind !== 'parent') {
                    acts.begin(id, 'parent', true);
                    return;
                }
                const does = take({act: 'pick', id});
                draw();
                at().start(id);
                carry(does, at().pane());
                draw();
            },
            /**
             * Whether the person has gone on since they asked for a move. While the mode is off a move lands as any other does.
             *
             * @param {number} id The competency.
             * @returns {boolean} Whether they have.
             */
            wentOn: (id: number) => {
                const [was, focused, {mode}] = [sent.current.get(id), at().focused(), held.current];
                sent.current.delete(id);
                if (mode === null) {
                    return false;
                }
                return was === undefined ? mode.first !== null && mode.first !== id
                    : was.acts !== count.current || (focused !== null && focused !== was.focused);
            },
            /**
             * Who has the focus once something is about a competency.
             *
             * @param {number} id The competency.
             * @returns {number} It, or the child that is chosen.
             */
            goesOnFrom: (id: number) => (held.current.mode?.kind === 'parent' ? held.current.mode.first : null) ?? id,
            /**
             * What is typed in the search.
             *
             * @returns {string} The text.
             */
            typed: () => typed.current,
            /**
             * Keep it.
             *
             * @param {string} text The text.
             * @returns {void}
             */
            type: (text: string) => {
                typed.current = text;
            },
            /**
             * Take a hit.
             *
             * @param {object} item The hit.
             * @returns {void}
             */
            hit: (item: PathItem) => {
                hits.current = new Map([...hits.current, [item.id, item]]);
                const drawn = searchOf(held.current.mode) === 'line';
                (drawn ? land : carry)(take({act: 'hit', id: item.id}), at().pane());
                draw();
            },
            /**
             * Close the search.
             *
             * @returns {void}
             */
            closed: () => {
                carry(take({act: 'closed'}), at().pane());
                draw();
            },
            /**
             * What a hit said of a competency.
             *
             * @param {number} id The competency.
             * @returns {object|null} The hit, null for one that was none.
             */
            known: (id: number) => hits.current.get(id) ?? null,
            /**
             * A relation was undone from its line.
             *
             * @param {Array} pair The two.
             * @returns {void}
             */
            undone: (pair: number[]) => {
                take({act: 'undone', pair});
                draw();
            },
            /**
             * The line was closed with nothing done.
             *
             * @returns {void}
             */
            left: () => {
                carry(take({act: 'left'}), 'map');
                draw();
            },
            /**
             * Some are not there any more. What tells it is whoever found out.
             *
             * @param {Array} ids The competencies.
             * @returns {void}
             */
            gone: (ids: number[]) => {
                take({act: 'gone', ids});
                draw();
            },
            /**
             * Some could not be found where one above them moved to.
             *
             * @param {Array} ids The competencies.
             * @returns {void}
             */
            lost: (ids: number[]) => {
                const {mode, name} = held.current;
                acts.gone(ids);
                if (mode && mode.first !== null && ids.includes(mode.first)) {
                    at().say(fill(labels.hubv2_link_letgo, name ?? ''));
                }
            },
            /**
             * Say again what is to be done now: what was pressed was meant for what had gone from there.
             *
             * @returns {void}
             */
            remind: () => at().say(says()),
            /**
             * Take an Escape.
             *
             * @returns {void}
             */
            back: () => {
                const does = take({act: 'back'});
                draw();
                if (does?.does === 'ended') {
                    over(does.kind);
                } else {
                    carry(does, 'map');
                }
            },
            /**
             * End it.
             *
             * @param {boolean} quiet Whether nothing is said, nor the focus given anywhere.
             * @returns {void}
             */
            end: (quiet: boolean = false) => {
                const does = take({act: 'end'});
                draw();
                if (does?.does === 'ended' && !quiet) {
                    over(does.kind);
                }
            },
        };
        return acts;
    }, [labels, host]);
    const {mode, name, last, refused} = state;
    const on = mode !== null;
    useEffect(() => {
        if (empty && on) {
            acts.end();
        }
    }, [empty, on, acts]);
    return {
        ...acts, mode, kind: mode?.kind ?? null, name, refused, chosen: mode?.first ?? null, searching: searchOf(mode),
        again: mode?.last !== undefined && mode.first === null && !mode.search ? last : null,
    };
};
