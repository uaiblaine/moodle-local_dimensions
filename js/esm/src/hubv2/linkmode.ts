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
 * The mode in which a press links two items: whom it takes, why it refuses another, and what each act does. A press chooses the
 * first, and the next one the second, by the mouse, a finger or the keyboard, in the tree and on the map alike. A line drawn from
 * one card to another does both at once.
 *
 * It has a kind, which says what linking two is. To relate them, where a search finds either of the two by its name; or to change
 * the parent of the first, which is always the child, where "Move to" is what finds the parent nobody sees, and every place under
 * it. What differs by the kind is in verdictOf(), in linked() and in the words at the end; a kind that is new has its place there.
 *
 * One rule says what an item is to it (verdictOf()), for each of these ways and for how the item looks before one, and one function
 * what an act does to the first chosen (step()): it is let go of once its pair is written or undone, and kept by a press that is
 * refused, by the line of a pair that is related already and by the Escape that closes that line. The search keeps it for the next
 * hit until it is closed. A line that comes to nothing, or whose search does, gives back who was chosen before it. The one chosen
 * is the mode's own and never the selection, which a move that lands, the checker or a search changes meanwhile.
 *
 * What it knows of who is related, and of who is whose parent, is what the page read: the server decides. It answers a pair that
 * was there by saying so, and a move reads the new parent's place again right before it writes (moves.ts).
 *
 * It is one of two things a press can mean besides selecting. The other marks competencies to see what follows (simmode.ts) and
 * pairs nobody: pressStep() is the table of both, and step() that of this one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {simBegun, simStep} from './simmode';
import type {SimAct, SimDoes, SimFacts, Simulating} from './simmode';
import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';

/** The kinds of link: two related, or the first given another parent. */
export type LinkKind = 'relate' | 'parent';

/** The mode while it is on, with the first chosen; null while it is off. */
export type LinkMode = {
    kind: LinkKind,
    first: number | null,
    // Whether it ends with the first link that is made: whoever began it asked for one alone.
    once?: boolean,
    // The first of the last pair, which can be chosen again by its name; not there before there is one.
    last?: number,
    // Who was chosen before the line that is being drawn, or whose search is open; not there without one.
    before?: number | null,
    // Whether the search is open, or "Move to" in its place, and whether it has related the first to somebody.
    search?: boolean,
    made?: boolean,
} | null;

/** What a press means besides selecting: it links two, or marks one; null while it selects. */
export type PressMode = NonNullable<LinkMode> | Simulating | null;

/**
 * Why an item is refused: it is the structure, which nobody is related to; its move is being written; or, for a parent, the
 * structure has none, it is the parent already, the top level is where the child is, or it is in the child's own branch.
 */
export type Why = 'structure' | 'moving' | 'rootless' | 'parent' | 'attop' | 'inside';

/** What an item is to the mode. */
export type Verdict = {kind: 'ok'} | {kind: 'related'} | {kind: 'letgo'} | {kind: 'refused', why: Why};

/** What the mode asks of the workspace, as of now. */
export type LinkFacts = SimFacts & {
    // Whether the viewer may link: whoever manages the structure.
    may: boolean,
    // Whether the move of a competency is being written.
    moving: (id: number) => boolean,
    // Whether two are known to be related.
    related: (a: number, b: number) => boolean,
    // The parent of a competency, ROOT at the top level, null for one nobody told of; and whether one is in the branch of another.
    parentOf: (id: number) => number | null,
    inside: (id: number, above: number) => boolean,
};

/**
 * What an item is to the mode that gives the first another parent.
 *
 * @param {number|null} first The child, null while nobody is chosen.
 * @param {number} id The competency, ROOT for the structure.
 * @param {object} facts What it asks.
 * @returns {object} The verdict.
 */
const asParent = (first: number | null, id: number, facts: LinkFacts): Verdict => {
    if (first === null) {
        if (id === ROOT) {
            return {kind: 'refused', why: 'rootless'};
        }
        return facts.moving(id) ? {kind: 'refused', why: 'moving'} : {kind: 'ok'};
    }
    if (id === first) {
        return {kind: 'letgo'};
    }
    // The child's own move may have come back since it was chosen: an Undo writes one. And one the tree does not hold has a parent
    // nobody here knows: taken for the top level, the move would be told as made by somebody else.
    const why = ([
        ['moving', facts.moving(id) || facts.moving(first) || facts.parentOf(first) === null],
        [id === ROOT ? 'attop' : 'parent', facts.parentOf(first) === id],
        ['inside', id !== ROOT && facts.inside(id, first)],
    ] as const).find(([, is]) => is)?.[0];
    return why ? {kind: 'refused', why} : {kind: 'ok'};
};

/**
 * What an item is to the mode.
 *
 * @param {object} mode The mode.
 * @param {number} id The competency, ROOT for the structure.
 * @param {object} facts What it asks.
 * @returns {object} The verdict.
 */
export const verdictOf = ({kind, first}: NonNullable<LinkMode>, id: number, facts: LinkFacts): Verdict => {
    if (kind === 'parent') {
        return asParent(first, id, facts);
    }
    if (id === ROOT) {
        return {kind: 'refused', why: 'structure'};
    }
    if (id === first) {
        return {kind: 'letgo'};
    }
    if (facts.moving(id)) {
        return {kind: 'refused', why: 'moving'};
    }
    return {kind: first !== null && facts.related(first, id) ? 'related' : 'ok'};
};

/**
 * What can happen to the mode. `kind` is another one chosen while it is on; `press` is of an item, whatever pressed it, and
 * `another` of the first of the last pair, by its name; `unlined` a pair taken for related whose line nothing draws; `draw` a line
 * begun from an item, `drop` its end on another and `giveup` its end on nobody; `search` the search opened, or "Move to", by its
 * button or by a line that ended on nothing, `hit` one of its hits and `closed` its end; `placed` a place given in "Move to", and
 * `pick` the way back from there to the panes; `undone` a relation undone from its line; `left` the line closed with nothing done;
 * `gone` what is not there any more; `back` an Escape, and `end` whatever else ends it.
 */
export type LinkAct =
    {act: 'begin', kind: LinkKind, first: number | null, once?: boolean} | {act: 'kind', kind: LinkKind}
    | {act: 'press', id: number} | {act: 'another'}
    | {act: 'unlined', a: number, b: number}
    | {act: 'draw', id: number} | {act: 'drop', id: number} | {act: 'giveup'}
    | {act: 'search'} | {act: 'hit', id: number} | {act: 'closed'}
    | {act: 'placed', id: number} | {act: 'pick', id: number}
    | {act: 'undone', pair: number[]} | {act: 'left'} | {act: 'gone', ids: number[]} | {act: 'back'} | {act: 'end'};

/** What the workspace does for it. */
export type Does =
    {does: 'begun', first: number | null} | {does: 'choose', id: number} | {does: 'letgo', id: number}
    | {does: 'write', a: number, b: number} | {does: 'line', a: number, b: number} | {does: 'move', id: number, parent: number}
    | {does: 'refuse', why: Why, id: number} | {does: 'draw', id: number} | {does: 'search'} | {does: 'places', id: number}
    | {does: 'say'} | {does: 'ended', kind: LinkKind};

/** The mode after an act, and what is to be done. */
export type Step = {mode: LinkMode, does: Does | null};

/** The mode while it is on. */
type On = NonNullable<LinkMode>;

/**
 * The mode with nothing of a line or of a search, and somebody chosen or nobody.
 *
 * @param {object} mode The mode.
 * @param {number|null} first Who is chosen.
 * @param {number|undefined} last The first of the last pair; as it was when not said.
 * @returns {object} The mode.
 */
const plain = ({kind, once, last: had}: On, first: number | null, last: number | undefined = had): On =>
    ({kind, first, ...(once ? {once} : {}), ...(last === undefined ? {} : {last})});

/**
 * The link of the first with another item, made. The first is let go of as it is asked for, and not as it is answered: the next
 * press may be of another pair by then.
 *
 * @param {object} mode The mode.
 * @param {number} first The first.
 * @param {number} id The other.
 * @returns {object} The step.
 */
const linked = (mode: On, first: number, id: number): Step => (mode.kind === 'parent'
    ? {mode: mode.once ? null : plain(mode, null), does: {does: 'move', id: first, parent: id}}
    : {mode: plain(mode, null, first), does: {does: 'write', a: first, b: id}});

/**
 * The mode once the line that is drawn, or the search, is over: with who was chosen before the line; with nobody after a search
 * that related the one it was for, as a press that relates leaves it.
 *
 * @param {object} mode The mode.
 * @returns {object} The step.
 */
const over = (mode: On): Step => {
    const {first, before, made} = mode;
    if (made) {
        return {mode: plain(mode, null), does: null};
    }
    if (before === undefined || before === first) {
        return {mode: plain(mode, first), does: null};
    }
    return {mode: plain(mode, before), does: before === null ? {does: 'letgo', id: first as number} : {does: 'say'}};
};

/**
 * What choosing an item does, by any of the ways.
 *
 * @param {object} mode The mode.
 * @param {number} id The item.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const pressed = (mode: On, id: number, facts: LinkFacts): Step => {
    const {first} = mode;
    const verdict = verdictOf(mode, id, facts);
    switch (verdict.kind) {
        case 'refused':
            // The next press is the correction.
            return {mode, does: {does: 'refuse', why: verdict.why, id}};
        case 'letgo':
            return {mode: {...mode, first: null}, does: {does: 'letgo', id}};
        case 'related':
            return {mode: plain(mode, first), does: {does: 'line', a: first as number, b: id}};
        default:
            return first === null ? {mode: {...mode, first: id}, does: {does: 'choose', id}} : linked(mode, first, id);
    }
};

/**
 * What a line drawn from an item does.
 *
 * @param {object} mode The mode.
 * @param {object} act It begins, or is let go of on another item, or on nobody.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const drawn = (mode: On, act: Extract<LinkAct, {act: 'draw' | 'drop' | 'giveup'}>, facts: LinkFacts): Step => {
    if (act.act === 'draw') {
        const {mode: next, does} = pressed(plain(mode, null), act.id, facts);
        return does?.does === 'choose' ? {mode: {...next as On, before: mode.first}, does: {does: 'draw', id: act.id}}
            : {mode, does};
    }
    if (mode.before === undefined) {
        return {mode, does: null};
    }
    const without = over(mode);
    if (act.act === 'giveup') {
        return without;
    }
    const step = pressed(mode, act.id, facts);
    return ['write', 'line', 'move'].includes(step.does?.does ?? '') ? step : {mode: without.mode, does: step.does};
};

/**
 * What "Move to" does, which has the place of the search where the first is given another parent: it opens for the one chosen,
 * and a place given in it is as good as a parent pressed. From there the person may go back to the panes with that one chosen.
 *
 * @param {object} mode The mode.
 * @param {object} act It is asked for, a place is given in it, it leads back, or it is closed.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const placed = (mode: On, act: Extract<LinkAct, {act: 'search' | 'placed' | 'pick' | 'closed'}>, facts: LinkFacts): Step => {
    const {first} = mode;
    switch (act.act) {
        case 'search':
            return first === null ? {mode, does: null} : {mode: {...mode, search: true}, does: {does: 'places', id: first}};
        case 'placed': {
            // Whoever is chosen by then for another reason stays chosen.
            const next = first === act.id ? plain(mode, null) : mode;
            return {mode: first === act.id && mode.once ? null : next, does: null};
        }
        case 'pick': {
            const next = pressed(plain(mode, null), act.id, facts);
            return next.does?.does === 'choose' ? {mode: next.mode, does: {does: 'say'}} : next;
        }
        default:
            return mode.search ? over(mode) : {mode, does: null};
    }
};

/**
 * What the search does: a hit is the first while nobody is chosen, and relates the first otherwise, which stays for the next one.
 *
 * @param {object} mode The mode.
 * @param {object} act It opens, one of its hits is pressed, or it is closed.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const searched = (mode: On, act: Extract<LinkAct, {act: 'search' | 'hit' | 'closed'}>, facts: LinkFacts): Step => {
    if (act.act === 'search') {
        return {mode: {...mode, search: true}, does: {does: 'search'}};
    }
    if (!mode.search) {
        return {mode, does: null};
    }
    if (act.act === 'closed') {
        return over(mode);
    }
    const step = pressed(mode, act.id, facts);
    return step.does?.does === 'write' ? {mode: {...mode, made: true, last: step.does.a}, does: step.does} : step;
};

/**
 * The mode without what is not there any more.
 *
 * @param {object} mode The mode.
 * @param {Array} ids The competencies.
 * @returns {object} The mode.
 */
const without = (mode: On, ids: number[]): On => {
    const {last, before} = mode;
    const next = {...mode};
    if (last !== undefined && ids.includes(last)) {
        delete next.last;
    }
    if (mode.first !== null && ids.includes(mode.first)) {
        return plain(next, null);
    }
    return before !== undefined && before !== null && ids.includes(before) ? {...next, before: null} : next;
};

/**
 * What an Escape does: it ends the search, else lets go of the one chosen, else ends the mode. One that was begun for a single
 * link has nothing left once its first is let go of, and ends at once.
 *
 * @param {object} mode The mode.
 * @returns {object} The step.
 */
const backFrom = (mode: On): Step => {
    if (mode.search) {
        return over(mode);
    }
    const {kind, first, once} = mode;
    return first === null || once ? {mode: null, does: {does: 'ended', kind}}
        : {mode: plain(mode, null), does: {does: 'letgo', id: first}};
};

/**
 * What an act that is of one kind alone does: the search and the relations of the one, "Move to" of the other.
 *
 * @param {object} mode The mode.
 * @param {object} act What happened.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const ofItsKind = (mode: On, act: Extract<LinkAct, {act: 'search' | 'hit' | 'closed' | 'placed' | 'pick' | 'undone' | 'unlined'
    | 'another'}>, facts: LinkFacts): Step => {
    const {kind, first, last} = mode;
    if (kind === 'parent') {
        return act.act === 'search' || act.act === 'closed' || act.act === 'placed' || act.act === 'pick'
            ? placed(mode, act, facts) : {mode, does: null};
    }
    switch (act.act) {
        case 'another':
            return first === null && last !== undefined ? pressed(mode, last, facts) : {mode, does: null};
        case 'unlined':
            // As any pair that is written: there is no line whose end would find the first still chosen.
            return linked(mode, act.a, act.b);
        case 'undone':
            return {mode: first !== null && act.pair.includes(first) ? plain(mode, null, first) : mode, does: null};
        case 'search':
        case 'hit':
        case 'closed':
            return searched(mode, act, facts);
        default:
            return {mode, does: null};
    }
};

/**
 * What an act does to the mode while it is on.
 *
 * @param {object} mode The mode.
 * @param {object} act What happened.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const stepOn = (mode: On, act: Exclude<LinkAct, {act: 'begin'}>, facts: LinkFacts): Step => {
    const {kind, first} = mode;
    switch (act.act) {
        case 'kind':
            // What the two do is far apart: whoever was chosen for the one is not for the other.
            return act.kind === kind ? {mode, does: null}
                : {mode: {kind: act.kind, first: null}, does: {does: 'begun', first: null}};
        case 'press':
            // Pressed beside the search, that is over.
            return pressed(mode.search ? over(mode).mode as On : mode, act.id, facts);
        case 'draw':
        case 'drop':
        case 'giveup':
            return drawn(mode, act, facts);
        case 'left':
            return {mode, does: first === null ? null : {does: 'say'}};
        case 'gone':
            return {mode: without(mode, act.ids), does: null};
        case 'back':
            return backFrom(mode);
        case 'end':
            return {mode: null, does: {does: 'ended', kind}};
        default:
            return ofItsKind(mode, act, facts);
    }
};

/**
 * The mode after an act: the one table of what becomes of the first chosen.
 *
 * @param {object|null} mode The mode, null while it is off.
 * @param {object} act What happened.
 * @param {object} facts What the mode asks.
 * @returns {object} The mode, and what is to be done.
 */
export const step = (mode: LinkMode, act: LinkAct, facts: LinkFacts): Step => {
    if (!facts.may) {
        return {mode: null, does: null};
    }
    if (act.act === 'begin') {
        const begun = {kind: act.kind, first: null};
        const first = act.first !== null && verdictOf(begun, act.first, facts).kind === 'ok' ? act.first : null;
        return {mode: {...begun, first, ...(act.once ? {once: true} : {})}, does: {does: 'begun', first}};
    }
    return mode === null ? {mode, does: null} : stepOn(mode, act, facts);
};

/** What happens to what a press means, and the step after it. */
export type PressAct = LinkAct | SimAct;
export type PressStep = {mode: PressMode, does: Does | SimDoes | null};

/**
 * What a press means after an act. One mode ends the other at once, and only linking asks who the viewer is: whoever sees the
 * structure may simulate, and is not thrown out of it by what is offered to nobody like them.
 *
 * @param {object|null} mode What a press means, null while it selects.
 * @param {object} act What happened.
 * @param {object} facts What the modes ask.
 * @returns {object} What it means then, and what is to be done.
 */
export const pressStep = (mode: PressMode, act: PressAct, facts: LinkFacts): PressStep => {
    if (act.act === 'simulate') {
        return mode?.kind === 'simulate' ? {mode, does: null} : simBegun(act.marks);
    }
    if (mode?.kind === 'simulate') {
        return act.act === 'begin' && facts.may ? step(null, act, facts) : simStep(mode, act, facts);
    }
    return act.act === 'clear' ? {mode, does: null} : step(mode, act, facts);
};

/** How the person links as far as is known: by the keys, by drawing a line, or by pressing one and then the other. */
export type LinkWay = 'keys' | 'draw' | 'press';

/**
 * How a person links who uses no keys: where there is a map and a mouse a line is drawn from one card to another, and anywhere else
 * the two are pressed.
 *
 * @param {boolean} map Whether the map is drawn.
 * @param {boolean} mouse Whether there is a mouse or a pen.
 * @returns {string} The way.
 */
export const pointedWay = (map: boolean, mouse: boolean): Exclude<LinkWay, 'keys'> => (map && mouse ? 'draw' : 'press');

/** The words of a kind, by what they are for: a string's key each. */
type KindWords = {
    // What it is called; what is said as it begins and as it ends.
    name: string, on: string, off: string,
    // What to do with nobody chosen, by the way the person links, and with the first chosen, by the keys or not.
    start: Record<LinkWay, string>, second: string, secondkeys: string,
    // What the first is to the other.
    part: string,
};

/** The words of each kind. */
export const KIND_WORDS: Record<LinkKind, KindWords> = {
    relate: {
        name: 'hubv2_relate', on: 'hubv2_relate_on', off: 'hubv2_relate_off',
        start: {keys: 'hubv2_relate_startkeys', draw: 'hubv2_relate_start', press: 'hubv2_relate_startpress'},
        second: 'hubv2_relate_second', secondkeys: 'hubv2_relate_secondkeys', part: 'hubv2_link_first',
    },
    parent: {
        name: 'hubv2_reparent', on: 'hubv2_reparent_on', off: 'hubv2_reparent_off',
        start: {keys: 'hubv2_reparent_startkeys', draw: 'hubv2_reparent_start', press: 'hubv2_reparent_startpress'},
        second: 'hubv2_reparent_second', secondkeys: 'hubv2_reparent_secondkeys', part: 'hubv2_link_child',
    },
};

/**
 * What the mode says to do now. The keys are those of the panes: while the search is open its Escape closes that alone, and a hit
 * is pressed by whatever the person has.
 *
 * @param {object} labels The labels.
 * @param {string} kind The kind.
 * @param {string|null} name What the first chosen is called, null for none.
 * @param {string} known How the person links: the last thing pressed was a key, or there is a map and a mouse to draw on it with.
 * @param {boolean} searching Whether the search is open.
 * @returns {string} The sentence.
 */
export const linkSays = (labels: Labels, kind: LinkKind, name: string | null, known: LinkWay, searching: boolean): string => {
    const way = searching && known === 'keys' ? 'press' : known;
    const {start, second, secondkeys} = KIND_WORDS[kind];
    return name === null ? labels[start[way]] : fill(labels[way === 'keys' ? secondkeys : second], name);
};

/** The words of each refusal. */
const REFUSALS: Record<Why, string> = {
    structure: 'hubv2_relate_structure', moving: 'hubv2_moving', rootless: 'hubv2_reparent_root', parent: 'hubv2_reparent_child',
    attop: 'hubv2_reparent_attop', inside: 'hubv2_drag_self',
};

/**
 * Why an item is refused, in words.
 *
 * @param {object} labels The labels.
 * @param {string} why Why.
 * @param {string} name What the item is called.
 * @returns {string} The words.
 */
export const refusalOf = (labels: Labels, why: Why, name: string): string => fill(labels[REFUSALS[why]], name);

/** A refusal of a press: of which item, why, and who was chosen then. */
export type Refusal<W> = {id: number, why: W, of: number | null};

/**
 * Who was chosen as an act was refused, which the mode after it does not always tell: a line is refused with whom it was drawn
 * from, and the start of one with nobody.
 *
 * @param {object} act The act.
 * @param {object|null} was The mode before it.
 * @param {object|null} next The mode after it.
 * @returns {number|null} The competency, null for nobody.
 */
export const refusedWith = (act: PressAct, was: LinkMode, next: LinkMode): number | null => {
    if (act.act === 'draw') {
        return null;
    }
    return (act.act === 'drop' ? was?.first : next?.first) ?? null;
};

/**
 * Whether a press would still be refused, and for the same reason: what was true of it may not be any more, as once a move ended.
 *
 * @param {object} mode The mode.
 * @param {object} refusal The refusal.
 * @param {object} facts What the mode asks, as of now.
 * @returns {boolean} Whether it is.
 */
export const stillRefused = (mode: NonNullable<LinkMode>, {id, why, of}: Refusal<Why>, facts: LinkFacts): boolean => {
    const verdict = verdictOf({...mode, first: of}, id, facts);
    return verdict.kind === 'refused' && verdict.why === why;
};

/** An item, as its words need it. */
export type Named = {id: number, name: string};

/**
 * What linking the first with an item comes to, or why it cannot be: the words by the pointer and by the end of a line.
 *
 * @param {object} labels The labels.
 * @param {string} kind The kind.
 * @param {object} verdict What the item is to the mode.
 * @param {object} item The item.
 * @param {boolean} held Whether a line is let go of for it, and nothing pressed.
 * @returns {string} The words, '' for the first itself.
 */
export const aimWords = (labels: Labels, kind: LinkKind, verdict: Verdict, {id, name}: Named, held: boolean): string => {
    switch (verdict.kind) {
        case 'refused':
            return refusalOf(labels, verdict.why, name);
        case 'related':
            return labels.hubv2_relate_already;
        case 'letgo':
            return '';
        default:
            break;
    }
    if (kind === 'parent') {
        return id === ROOT ? labels.hubv2_drag_intotop : fill(labels.hubv2_drag_into, name);
    }
    return held ? labels.hubv2_aim_relate : labels.hubv2_relate_press;
};

/**
 * How an item looks while the mode is on: the one chosen, one that can be the second, one related to it already, or one refused;
 * what is said of it by the pointer or the focus, and in its name, '' for nothing; what the one chosen is to the other, in words on
 * it; and, where Enter does what cannot be told from any other card, what it does, for whoever has the keyboard on the item. One
 * that is `told` looks as ever, but for its words; and one refused that is `quiet` says and shows that to the pointer alone.
 */
export type LinkLook = {look: 'first' | 'open' | 'related' | 'refused' | 'told', words: string, said: string, part?: string,
    enter?: string, quiet?: true};

/**
 * What Enter makes of an item that can be the parent of the one chosen: a slip of the kind would move a whole branch.
 *
 * @param {object} labels The labels.
 * @param {number} id The item.
 * @param {string} first What the child is called.
 * @returns {string} The words.
 */
const enterWords = (labels: Labels, id: number, first: string): string =>
    fill(id === ROOT ? labels.hubv2_reparent_entertop : labels.hubv2_reparent_enter, first);

/**
 * How an item looks.
 *
 * @param {object} labels The labels.
 * @param {object} mode The mode.
 * @param {number} id The item.
 * @param {object} facts What the mode asks.
 * @param {Function} nameOf What an item is called.
 * @returns {object|null} The look, null for one that is as ever: nobody is chosen yet.
 */
export const lookOf = (labels: Labels, mode: NonNullable<LinkMode>, id: number, facts: LinkFacts,
    nameOf: (id: number) => string): LinkLook | null => {
    const verdict = verdictOf(mode, id, facts);
    if (verdict.kind === 'letgo') {
        const part = labels[KIND_WORDS[mode.kind].part];
        return {look: 'first', words: '', said: `${part}, ${labels.hubv2_link_chosen}`, part};
    }
    if (mode.first === null && verdict.kind === 'ok') {
        return null;
    }
    const words = aimWords(labels, mode.kind, verdict, {id, name: nameOf(id)}, false);
    if (verdict.kind === 'refused') {
        return {look: 'refused', words, said: words};
    }
    if (verdict.kind === 'related') {
        return {look: 'related', words, said: ''};
    }
    return {look: 'open', words, said: '',
        ...(mode.kind === 'parent' ? {enter: enterWords(labels, id, nameOf(mode.first as number))} : {})};
};

/**
 * How every item looks, but for one that is refused and has the focus because the mode gave it: nobody went there or pressed it.
 *
 * @param {Function|null} looks What tells it of an item, null while the mode is off.
 * @param {number|null} id That one, null for none.
 * @returns {Function|null} The same, with that one quiet.
 */
export const quietAt = (looks: ((id: number) => LinkLook | null) | null, id: number | null): typeof looks => {
    const look = looks && id !== null ? looks(id) : null;
    if (!looks || look?.look !== 'refused') {
        return looks;
    }
    const quiet: LinkLook = {...look, quiet: true};
    return (other) => (other === id ? quiet : looks(other));
};

/**
 * How every item looks.
 *
 * @param {object} labels The labels.
 * @param {object|null} mode The mode, null while it is off.
 * @param {object} facts What the mode asks.
 * @param {Function} nameOf What an item is called.
 * @returns {Function|null} What tells it of an item, null while the mode is off.
 */
export const looksIn = (labels: Labels, mode: LinkMode, facts: LinkFacts, nameOf: (id: number) => string):
    ((id: number) => LinkLook | null) | null => mode && ((id) => lookOf(labels, mode, id, facts, nameOf));
