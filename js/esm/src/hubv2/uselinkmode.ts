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
 * only one that has a relation written from a press, from a line drawn between two cards or from a hit of the search.
 *
 * It begins once no move is out, as whatever opens something does, and lets go of what a press meant until then: the new parent
 * that was being picked, the picks, the rectangle. The first chosen is selected, so that the panel says whom it is related to; the
 * second is not. One a line is drawn from is selected once the line has come to something.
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
import {linkSays, refusalOf, step, verdictOf} from './linkmode';
import type {Does, LinkAct, LinkFacts, LinkMode, LinkWay, Verdict} from './linkmode';
import {fill} from './strings';
import type {Labels} from './strings';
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
    // Let go of whatever else a press meant, and close what lies over the panes; answers what is to be said of it, '' for nothing.
    clear: () => string,
    // Give the focus to where the mode begins: the item chosen, or the map's Tab stop.
    start: (first: number | null) => void,
    // Select the first chosen, which was pressed in a pane.
    select: (id: number, from: Pane) => void,
    write: (a: number, b: number) => void,
    // Open the line of two, from the second, which has the focus again after it. Answers whether there is one to open.
    open: (a: number, b: number, from: Pane) => boolean,
    // Give the focus to the pane last acted in, when what had it goes with the mode.
    release: () => void,
};

/** The mode. */
export type Link = {
    mode: LinkMode,
    // The first chosen and what it is called, null for none; and why the last press was refused, null once anything else was done.
    chosen: number | null,
    name: string | null,
    refused: string | null,
    // What the first of the last pair is called while it can be chosen again, null for none.
    again: string | null,
    // What opened the search, null while it is closed: its button, or a line let go of on nothing.
    searching: 'button' | 'line' | null,
    // Whether it is on, and who is chosen, as of this moment.
    on: () => boolean,
    first: () => number | null,
    // Everyone it holds: the first, that of the last pair, and who was chosen before a line.
    holds: () => number[],
    begin: (first?: number | null) => void,
    // Take a press on an item of a pane. Answers whether it was the mode's. An echo is a key still held, or the second press of a
    // double click: it is the mode's, and does nothing, or it would let go of the one just chosen.
    press: (id: number, from: Pane, echo?: boolean) => boolean,
    // Choose the first of the last pair again.
    another: () => void,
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
    // What a hit said of a competency, null for one that was none.
    known: (id: number) => PathItem | null,
    // A relation was undone from its line; the line was closed with nothing done; these are not there any more.
    undone: (pair: number[]) => void,
    left: () => void,
    gone: (ids: number[]) => void,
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
        const says = (): string => linkSays(labels, held.current.name, at().way(), searchOf(held.current.mode) !== null);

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
                case 'refuse':
                    held.current = {...held.current, refused: refusalOf(labels, does.why)};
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
            }
            carry(does, from);
        };

        /**
         * Tell that the mode is over.
         *
         * @returns {void}
         */
        const over = (): void => {
            at().say(labels.hubv2_relate_off);
            at().release();
        };

        /**
         * Draw what is held.
         *
         * @returns {void}
         */
        const draw = (): void => setState(held.current);

        return {
            /**
             * Whether it is on.
             *
             * @returns {boolean} Whether it is.
             */
            on: () => held.current.mode !== null,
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
             * @returns {void}
             */
            begin: (first: number | null = null) => at().afterwards(() => {
                const does = take({act: 'begin', kind: 'relate', first});
                if (does?.does !== 'begun') {
                    return;
                }
                const words = [at().clear(), labels.hubv2_relate_on, ...(does.first === null ? [] : [says()])];
                draw();
                at().start(does.first);
                at().say(words.filter((part) => part !== '').join(' '));
            }),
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
             * Open the search.
             *
             * @returns {void}
             */
            search: () => {
                typed.current = '';
                take({act: 'search'});
                draw();
            },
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
             * Take an Escape.
             *
             * @returns {void}
             */
            back: () => {
                const does = take({act: 'back'});
                draw();
                if (does?.does === 'ended') {
                    over();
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
                if (does && !quiet) {
                    over();
                }
            },
        };
    }, [labels, host]);
    const {mode, name, last, refused} = state;
    const on = mode !== null;
    useEffect(() => {
        if (empty && on) {
            acts.end();
        }
    }, [empty, on, acts]);
    return {
        ...acts, mode, name, refused, chosen: mode?.first ?? null, searching: searchOf(mode),
        again: mode?.last !== undefined && mode.first === null && !mode.search ? last : null,
    };
};
