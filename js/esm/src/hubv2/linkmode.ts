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
 * one card to another does both at once, and a search finds either of the two by its name.
 *
 * One rule says what an item is to it (verdictOf()), for each of these ways and for how the item looks before one, and one function
 * what an act does to the first chosen (step()): it is let go of once its pair is written or undone, and kept by a press that is
 * refused, by the line of a pair that is related already and by the Escape that closes that line. The search keeps it for the next
 * hit until it is closed. A line that comes to nothing, or whose search does, gives back who was chosen before it. The one chosen
 * is the mode's own and never the selection, which a move that lands, the checker or a search changes meanwhile.
 *
 * What it knows of who is related is what the page read: the server decides, and answers a pair that was there by saying so.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';

/** The kinds of link. */
export type LinkKind = 'relate';

/** The mode while it is on, with the first chosen; null while it is off. */
export type LinkMode = {
    kind: LinkKind,
    first: number | null,
    // The first of the last pair, which can be chosen again by its name; not there before there is one.
    last?: number,
    // Who was chosen before the line that is being drawn, or whose search is open; not there without one.
    before?: number | null,
    // Whether the search is open, and whether it has related the first to somebody.
    search?: boolean,
    made?: boolean,
} | null;

/** Why an item is refused: it is the structure, or its move is being written. */
export type Why = 'structure' | 'moving';

/** What an item is to the mode. */
export type Verdict = {kind: 'ok'} | {kind: 'related'} | {kind: 'letgo'} | {kind: 'refused', why: Why};

/** What the mode asks of the workspace, as of now. */
export type LinkFacts = {
    // Whether the viewer may link: whoever manages the structure.
    may: boolean,
    // Whether the move of a competency is being written.
    moving: (id: number) => boolean,
    // Whether two are known to be related.
    related: (a: number, b: number) => boolean,
};

/**
 * What an item is to the mode.
 *
 * @param {object} mode The mode.
 * @param {number} id The competency, ROOT for the structure.
 * @param {object} facts What it asks.
 * @returns {object} The verdict.
 */
export const verdictOf = ({first}: NonNullable<LinkMode>, id: number, facts: LinkFacts): Verdict => {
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
 * What can happen to the mode. `press` is of an item, whatever pressed it, and `another` of the first of the last pair, by its
 * name; `unlined` a pair taken for related whose line nothing draws; `draw` a line begun from an item, `drop` its end on another
 * and `giveup` its end on nobody; `search` the search opened, by its button or by a line that ended on nothing, `hit` one of its
 * hits and `closed` its end; `undone` a relation undone from its line; `left` the line closed with nothing done; `gone` what is not
 * there any more; `back` an Escape, and `end` whatever else ends it.
 */
export type LinkAct =
    {act: 'begin', kind: LinkKind, first: number | null} | {act: 'press', id: number} | {act: 'another'}
    | {act: 'unlined', a: number, b: number}
    | {act: 'draw', id: number} | {act: 'drop', id: number} | {act: 'giveup'}
    | {act: 'search'} | {act: 'hit', id: number} | {act: 'closed'}
    | {act: 'undone', pair: number[]} | {act: 'left'} | {act: 'gone', ids: number[]} | {act: 'back'} | {act: 'end'};

/** What the workspace does for it. */
export type Does =
    {does: 'begun', first: number | null} | {does: 'choose', id: number} | {does: 'letgo', id: number}
    | {does: 'write', a: number, b: number} | {does: 'line', a: number, b: number} | {does: 'refuse', why: Why}
    | {does: 'draw', id: number} | {does: 'search'} | {does: 'say'} | {does: 'ended'};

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
const plain = ({kind, last: had}: On, first: number | null, last: number | undefined = had): On =>
    ({kind, first, ...(last === undefined ? {} : {last})});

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
            return {mode, does: {does: 'refuse', why: verdict.why}};
        case 'letgo':
            return {mode: {...mode, first: null}, does: {does: 'letgo', id}};
        case 'related':
            return {mode: plain(mode, first), does: {does: 'line', a: first as number, b: id}};
        default:
            // Let go of as it is asked for, and not as it is answered: the next press may be of another pair by then.
            return first === null ? {mode: {...mode, first: id}, does: {does: 'choose', id}}
                : {mode: plain(mode, null, first), does: {does: 'write', a: first, b: id}};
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
    return step.does?.does === 'write' || step.does?.does === 'line' ? step : {mode: without.mode, does: step.does};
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
 * What an Escape does: it ends the search, else lets go of the one chosen, else ends the mode.
 *
 * @param {object} mode The mode.
 * @returns {object} The step.
 */
const backFrom = (mode: On): Step => {
    if (mode.search) {
        return over(mode);
    }
    const {first} = mode;
    return first === null ? {mode: null, does: {does: 'ended'}} : {mode: plain(mode, null), does: {does: 'letgo', id: first}};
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
    const {first, last} = mode;
    switch (act.act) {
        case 'press':
            // Pressed beside the search, that is over.
            return pressed(mode.search ? over(mode).mode as On : mode, act.id, facts);
        case 'another':
            return first === null && last !== undefined ? pressed(mode, last, facts) : {mode, does: null};
        case 'unlined':
            // As any pair that is written: there is no line whose end would find the first still chosen.
            return {mode: plain(mode, null, act.a), does: {does: 'write', a: act.a, b: act.b}};
        case 'draw':
        case 'drop':
        case 'giveup':
            return drawn(mode, act, facts);
        case 'search':
        case 'hit':
        case 'closed':
            return searched(mode, act, facts);
        case 'undone':
            return {mode: first !== null && act.pair.includes(first) ? plain(mode, null, first) : mode, does: null};
        case 'left':
            return {mode, does: first === null ? null : {does: 'say'}};
        case 'gone':
            return {mode: without(mode, act.ids), does: null};
        case 'back':
            return backFrom(mode);
        default:
            return {mode: null, does: {does: 'ended'}};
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
        return {mode: {...begun, first}, does: {does: 'begun', first}};
    }
    return mode === null ? {mode, does: null} : stepOn(mode, act, facts);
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

/**
 * What the mode says to do now. The keys are those of the panes: while the search is open its Escape closes that alone, and a hit
 * is pressed by whatever the person has.
 *
 * @param {object} labels The labels.
 * @param {string|null} name What the first chosen is called, null for none.
 * @param {string} known How the person links: the last thing pressed was a key, or there is a map and a mouse to draw on it with.
 * @param {boolean} searching Whether the search is open.
 * @returns {string} The sentence.
 */
export const linkSays = (labels: Labels, name: string | null, known: LinkWay, searching: boolean): string => {
    const way = searching && known === 'keys' ? 'press' : known;
    if (name === null) {
        return labels[{keys: 'hubv2_relate_startkeys', draw: 'hubv2_relate_start', press: 'hubv2_relate_startpress'}[way]];
    }
    return fill(way === 'keys' ? labels.hubv2_relate_secondkeys : labels.hubv2_relate_second, name);
};

/**
 * Why an item is refused, in words.
 *
 * @param {object} labels The labels.
 * @param {string} why Why.
 * @returns {string} The words.
 */
export const refusalOf = (labels: Labels, why: Why): string =>
    (why === 'structure' ? labels.hubv2_relate_structure : labels.hubv2_moving);

/**
 * How an item looks while the mode is on: the one chosen, one that can be the second, one related to it already, or one refused;
 * and what is said of it by the pointer or the focus, and in its name, '' for nothing.
 */
export type LinkLook = {look: 'first' | 'open' | 'related' | 'refused', words: string, said: string};

/**
 * How an item looks.
 *
 * @param {object} labels The labels.
 * @param {object} mode The mode.
 * @param {number} id The item.
 * @param {object} facts What the mode asks.
 * @returns {object|null} The look, null for one that is as ever: nobody is chosen yet.
 */
export const lookOf = (labels: Labels, mode: NonNullable<LinkMode>, id: number, facts: LinkFacts): LinkLook | null => {
    const verdict = verdictOf(mode, id, facts);
    if (verdict.kind === 'refused') {
        const words = refusalOf(labels, verdict.why);
        return {look: 'refused', words, said: words};
    }
    if (verdict.kind === 'letgo') {
        return {look: 'first', words: '', said: labels.hubv2_link_chosen};
    }
    if (verdict.kind === 'related') {
        return {look: 'related', words: labels.hubv2_relate_already, said: ''};
    }
    return mode.first === null ? null : {look: 'open', words: labels.hubv2_relate_press, said: ''};
};

/**
 * How every item looks.
 *
 * @param {object} labels The labels.
 * @param {object|null} mode The mode, null while it is off.
 * @param {Set} partners Whom the one chosen is related to.
 * @param {Function} moving Whether the move of a competency is being written.
 * @returns {Function|null} What tells it of an item, null while the mode is off.
 */
export const looksIn = (labels: Labels, mode: LinkMode, partners: ReadonlySet<number>, moving: LinkFacts['moving']):
    ((id: number) => LinkLook | null) | null => mode && ((id) => lookOf(labels, mode, id, {
    may: true, moving,
    /**
     * Whether the one chosen is related to another.
     *
     * @param {number} first The one chosen.
     * @param {number} other The other.
     * @returns {boolean} Whether it is.
     */
    related: (first, other) => partners.has(other),
}));
