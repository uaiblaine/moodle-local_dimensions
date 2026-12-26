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
 * What "Move to" reads of the parent that is chosen: its children, for the position, and the parents that would lose a rule.
 *
 * Read again at every choice, in one request, and never taken from the tree on screen: the rules are what the dialogue warns
 * of, and the names beside a position are how a person knows where it is. Over a hundred children only the ends that matter
 * are read: the first rows, those around the competency, and those around a number as it is typed.
 *
 * What leaves this module (a reading) is given to it. What is offered is worked out by placeoptions.ts, which is pure.
 *
 * @module     local_dimensions/hubv2/useplaces
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {notifyError} from './amd';
import {blockCalls} from './blockplace';
import {rulesLost} from './move';
import {resolvePlace} from './moves';
import type {ErasedRule, ReadAsk, Reading} from './moves';
import {PAGE_MAX, atTheEnd, withoutMoving} from './movesteps';
import type {PageAsk, Place, Siblings} from './movesteps';
import {track} from './pending';
import {END, heldNumber, neighbourPage, numberedPlace, positionControl} from './placeoptions';
import type {Children, PlaceOption, PositionControl, Sibling} from './placeoptions';
import {ROOT} from './tree';
import type {NodePage} from './types';

/** The wait after the last key before the neighbour of a number is read, in milliseconds. */
export const NEIGHBOUR_WAIT = 300;

/** What "Move to" moves: one competency, or several that land as a block. */
export type Mover = {
    // In the order they land.
    ids: number[],
    // The parent each has now, and where the tree has it there, counted from 0; -1 when it does not.
    stands: {id: number, parent: number, index: number}[],
    // The place asked for already, when the dialogue opens as a question; of one alone.
    asked: Place | null,
};

/** What was read of the chosen parent. */
type Facts = {
    parent: number,
    rules: ErasedRule[],
    // The parent's own name, null at the top level or when it is gone.
    name: string | null,
    // Its children by their index, as far as they were read, and how many there are; null when they could not be.
    children: {at: Record<number, Sibling>, total: number} | null,
};

/** The choice of a position. */
export type Places = {
    // Whether the chosen parent is still being read.
    reading: boolean,
    // The parents that would lose their rule, as they were just read.
    rules: ErasedRule[],
    // The chosen parent's name as it was read.
    name: string | null,
    // What to draw; null while it is not known.
    control: PositionControl | null,
    // The number in the list or the field.
    number: number,
    // What stands in the number's field.
    typed: string,
    // The end a typed number was brought back to, to be said; null when it was not.
    corrected: number | null,
    // The sibling the place follows: null at the start, undefined while it is not known or is not asked.
    follows: string | null | undefined,
    // The place chosen; null while it is not known.
    place: Place | null,
    // Whether that is how they stand now.
    same: boolean,
    // How many of core's calls take several there; 0 for one, which has no limit.
    calls: number,
    pick: (number: number) => void,
    type: (text: string) => void,
    // The number's field is left.
    leave: () => void,
};

/**
 * The children read, with a page more.
 *
 * @param {object|null} known The children so far.
 * @param {number} from The page's first index.
 * @param {object} page The page.
 * @returns {object} The children now.
 */
const withRows = (known: Facts['children'], from: number, page: NodePage): NonNullable<Facts['children']> => ({
    at: {
        ...known?.at,
        ...Object.fromEntries(page.items.map((item, index) => [from + index, {id: item.id, name: item.shortname}])),
    },
    total: page.total,
});

/**
 * The rows read from the first one on, with no gap, as a list of places needs them.
 *
 * @param {object} children The children.
 * @returns {object} The rows, and how many children there are.
 */
const listed = (children: NonNullable<Facts['children']>): Children => {
    const items: Sibling[] = [];
    while (children.at[items.length] !== undefined) {
        items.push(children.at[items.length]);
    }
    return {items, total: children.total};
};

/**
 * Where those that move stand among the chosen parent's children: as they were just read, and as the tree has those of a long
 * branch that were not.
 *
 * @param {number} target The parent.
 * @param {object} children The children.
 * @param {object} mover What moves.
 * @returns {Array} Each that is there, in the branch's order.
 */
const standing = (target: number, children: NonNullable<Facts['children']>, mover: Mover): {id: number, index: number}[] => {
    const read = new Map(Object.entries(children.at).map(([index, row]) => [row.id, Number(index)]));
    return mover.stands.flatMap(({id, parent, index}) => {
        const found = read.get(id);
        if (found !== undefined) {
            return [{id, index: found}];
        }
        const believed = mover.ids.length > 1 && parent === target && index >= 0 && index < children.total;
        return believed && children.at[index] === undefined ? [{id, index}] : [];
    }).sort((a, b) => a.index - b.index);
};

/**
 * The rows around a number, as one page: both neighbours, those that move among them or not.
 *
 * @param {object} children The children.
 * @param {number} number The number, from 1.
 * @param {number} moving How many of them move.
 * @returns {object} The first index and the rows, a row that was not read leaving a hole.
 */
const pageAround = (children: NonNullable<Facts['children']>, number: number, moving: number):
    {from: number, items: Sibling[]} => {
    const from = Math.max(0, number - 2);
    return {from, items: Array.from({length: 3 + moving}, (none, step) => children.at[from + step])};
};

/**
 * The number a place asked for has now.
 *
 * @param {object} asked The place.
 * @param {object} children The children.
 * @param {number} id The competency.
 * @returns {number} The number, from 1.
 */
const numberOf = (asked: Place, children: NonNullable<Facts['children']>, id: number): number => {
    const ids: Siblings = {
        at: Object.fromEntries(Object.entries(children.at).map(([index, row]) => [index, row.id])),
        total: children.total,
    };
    const others = withoutMoving(ids, id);
    const fallback = asked.position === 'last' ? others.total : Math.min(asked.position, others.total);
    return (resolvePlace(asked, others) ?? fallback) + 1;
};

/** What the person did about the position: a place of the list, a number, and the number whose neighbours were asked for. */
type Input = {picked: number | null, typed: string | null, sought: number | null};

/** The position as it stands. */
type Choice = Pick<Places, 'control' | 'number' | 'follows' | 'place' | 'same' | 'calls'> & {
    // Whether the neighbour of the number is still to be read, and where those that move stand meanwhile.
    missing: boolean,
    own: number[],
};

/** Nothing to choose: no parent, or one that is still being read. */
const NO_CHOICE: Choice = {
    control: null, number: 1, follows: undefined, place: null, same: false, calls: 0, missing: false, own: [],
};

/**
 * A place over a hundred siblings, from its number.
 *
 * @param {object} base The control, the parent, its children and where those that move stand among them.
 * @param {object} input What the person did.
 * @param {number} opens The number the field opens with.
 * @param {Array} ids What moves.
 * @returns {object} The number, its place and what it follows.
 */
const numbered = (
    base: {max: number, parent: number, children: NonNullable<Facts['children']>, own: number[]},
    input: Input,
    opens: number,
    ids: number[],
): Pick<Choice, 'number' | 'place' | 'follows' | 'missing'> => {
    const {max, parent, children, own} = base;
    const held = input.typed === null ? opens : heldNumber(input.typed, max).number;
    if (held === null) {
        return {number: opens, place: null, follows: undefined, missing: false};
    }
    const {place, follows} = numberedPlace(parent, held, max, pageAround(children, held, own.length), ids, own);
    const missing = follows === undefined && input.sought !== held;
    if (ids.length > 1 && held === max) {
        return {number: held, place: atTheEnd(parent), follows, missing};
    }
    return {number: held, place: missing ? null : place, follows, missing};
};

/**
 * A place of the list, from its number.
 *
 * @param {number} target The parent.
 * @param {Array} options The places.
 * @param {number} number The number, END for the end of several.
 * @returns {object} The number and its place.
 */
const ofList = (target: number, options: PlaceOption[], number: number):
    Pick<Choice, 'number' | 'place' | 'follows' | 'missing'> => ({
    number, follows: undefined, missing: false,
    place: number === END ? atTheEnd(target) : options[number - 1]?.place ?? null,
});

/**
 * The position, from what was read and what the person did. Until they do anything it is the place asked for already, the one a
 * competency has, or for several the end.
 *
 * @param {number|null} target The chosen parent.
 * @param {object|null} facts What was read of it.
 * @param {object} mover What moves.
 * @param {object} input What the person did.
 * @returns {object} The choice.
 */
const choiceOf = (target: number | null, facts: Facts | null, mover: Mover, input: Input): Choice => {
    if (target === null || facts === null) {
        return NO_CHOICE;
    }
    const {children} = facts;
    const {ids} = mover;
    const several = ids.length > 1;
    if (children === null) {
        // The end is all there is to choose, and those the tree has there already stay.
        return {...NO_CHOICE, control: positionControl(target, null, ids, []), place: atTheEnd(target),
            same: several && mover.stands.every(({parent}) => parent === target)};
    }
    const stands = standing(target, children, mover);
    const own = stands.map(({index}) => index);
    const control = positionControl(target, listed(children), ids, own);
    if (control.kind === 'end' || control.kind === 'reading') {
        return {...NO_CHOICE, control};
    }
    const wanted = mover.asked && mover.asked.parent === target ? mover.asked : null;
    const opens = wanted ? numberOf(wanted, children, ids[0]) : control.chosen;
    const found = control.kind === 'list' ? ofList(target, control.options, input.picked ?? opens)
        : numbered({max: control.max, parent: target, children, own}, input, opens, ids);
    const untouched = input.picked === null && input.typed === null;
    const place = wanted && untouched ? wanted : found.place;
    if (!several) {
        return {...found, control, place, own, calls: 0, same: own.length > 0 && found.number === own[0] + 1};
    }
    const calls = place ? blockCalls({total: children.total, own: stands}, ids, place.position) : 0;
    return {...found, control, place, own, calls, same: place !== null && calls === 0};
};

/**
 * The position under the chosen parent.
 *
 * @param {number|null} target The chosen parent, ROOT for the top level; null for none.
 * @param {string} leaving The parents the competencies leave, their ids joined by commas.
 * @param {object} mover What moves.
 * @param {Array} known The rules the person was told of already, before anything is read.
 * @param {Function} read Reads competencies and pages of children.
 * @returns {object} The choice.
 */
export const usePlaces = (
    target: number | null,
    leaving: string,
    mover: Mover,
    known: ErasedRule[],
    read: (ask: ReadAsk) => Promise<Reading>,
): Places => {
    const [facts, setFacts] = useState<Facts | null>(null);
    const [picked, setPicked] = useState<number | null>(null);
    const [typed, setTyped] = useState<string | null>(null);
    const [corrected, setCorrected] = useState<number | null>(null);
    // The number whose neighbours were asked for already, with an answer or without one.
    const [sought, setSought] = useState<number | null>(null);
    const asked = useRef(0);
    const latest = useRef({mover, read});
    latest.current = {mover, read};

    useEffect(() => {
        const ask = ++asked.current;
        setPicked(null);
        setTyped(null);
        setCorrected(null);
        setSought(null);
        if (target === null) {
            setFacts(null);
            return;
        }
        const old = leaving === '' ? [] : leaving.split(',').map(Number).filter((id) => id !== ROOT && id !== target);
        const moves = leaving !== String(target);
        track('moveto', (async(): Promise<Facts> => {
            const {mover: {ids, stands, asked: place}, read: reader} = latest.current;
            const pages: PageAsk[] = [{parent: target, from: 0, count: PAGE_MAX}];
            const [first] = stands;
            const around = [
                ids.length === 1 && first.parent === target ? first.index : 0,
                place && place.parent === target && place.position !== 'last' ? place.position : 0,
            ].filter((index) => index >= PAGE_MAX - 1);
            around.forEach((index) => pages.push({parent: target, from: index - PAGE_MAX / 2, count: PAGE_MAX}));
            const nodes = [...old, ...(target === ROOT ? [] : [target])];
            const reading = await reader({nodes, pages});
            const above = target === ROOT ? null : reading.nodes[old.length];
            let children = pages.reduce<Facts['children']>((known, {from}, index) =>
                withRows(known, from, reading.pages[index]), null);
            const rules = moves ? rulesLost(reading.nodes.slice(0, old.length), above) : [];
            // As many rows as a list needs, which is none of a long branch.
            for (let turn = 0; children && turn <= ids.length; turn++) {
                const own = standing(target, children, latest.current.mover).map(({index}) => index);
                const control = positionControl(target, listed(children), ids, own);
                if (control.kind !== 'reading') {
                    break;
                }
                const rest = await reader({nodes: [], pages: [control.page]});
                children = withRows(children, control.page.from, rest.pages[0]);
            }
            return {parent: target, rules, name: above?.node?.shortname ?? null, children};
        })()).catch((error: unknown): Facts => {
            notifyError(error);
            return {parent: target, rules: [], name: null, children: null};
        }).then((next) => {
            if (ask === asked.current) {
                setFacts(next);
            }
            return null;
        }).catch(notifyError);
    }, [target, leaving]);

    const current = facts !== null && facts.parent === target ? facts : null;
    const choice = useMemo(
        () => choiceOf(target, current, mover, {picked, typed, sought}),
        [target, current, mover, picked, typed, sought]
    );
    const {control, number, missing, own} = choice;
    const ownkey = own.join(',');

    // The neighbour of a number that was not read yet, once the typing pauses.
    useEffect(() => {
        if (!missing || target === null) {
            return undefined;
        }
        const ask = asked.current;
        const timer = window.setTimeout(() => {
            const page = neighbourPage(target, number, ownkey === '' ? [] : ownkey.split(',').map(Number));
            track('moveto', latest.current.read({nodes: [], pages: [page]})).then((reading) => {
                if (ask === asked.current) {
                    setFacts((now) => (now && {...now, children: withRows(now.children, page.from, reading.pages[0])}));
                }
                return null;
            }).catch(() => null).then(() => {
                // Read or not, it is not asked again: without its neighbour the number alone says where.
                if (ask === asked.current) {
                    setSought(number);
                }
                return null;
            }).catch(notifyError);
        }, NEIGHBOUR_WAIT);
        return () => window.clearTimeout(timer);
    }, [missing, target, number, ownkey]);

    return {
        reading: target !== null && current === null,
        rules: current?.rules ?? known,
        name: current?.name ?? null,
        control,
        number,
        typed: typed ?? String(number),
        corrected,
        follows: choice.follows,
        place: choice.place,
        same: choice.same,
        calls: choice.calls,
        /**
         * Choose a place of the list.
         *
         * @param {number} next Its number.
         * @returns {void}
         */
        pick: (next) => setPicked(next),
        /**
         * Take what is typed in the number's field.
         *
         * @param {string} text The text.
         * @returns {void}
         */
        type: (text) => {
            setTyped(text);
            setCorrected(null);
        },
        /**
         * Bring the number back to what there is as the field is left; nothing in it is the number it opened with.
         *
         * @returns {void}
         */
        leave: () => {
            if (control?.kind !== 'number' || typed === null) {
                return;
            }
            const next = heldNumber(typed, control.max);
            setTyped(next.number === null ? null : String(next.number));
            setCorrected(next.corrected ? next.number : null);
        },
    };
};
