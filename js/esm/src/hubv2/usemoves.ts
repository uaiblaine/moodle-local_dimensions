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
 * The workspace's one door to a move: it binds moves.ts to the server, the lane, the tree, the words, the offer to undo and
 * the focus.
 *
 * One thing at a time. A move being written and an open layer never exist together: a move starts only while nothing is
 * open, and what opens something or writes waits here for the lane to be empty (afterwards()) and reads what it needs only
 * then. The question about a rule is no wait: the move ends, "Move to" opens filled in, and its answer is another move, read
 * again from the start. The moves asked for after it stand aside until it is answered or let go of, and come after its answer: one
 * of them could have a question of its own, and may have none left once that rule is gone.
 *
 * The tree is drawn once, when the server has answered, from what was read after the writes. Until then the row stays where
 * it was and says that it is moving, in words after a second.
 *
 * While writes are out the browser asks before the page is left, since core keeps the calls already done. A page brought
 * back from memory lets go of the lane, as core never settles what it left behind, and reads the move that was out again.
 *
 * What was asked for while a move is being written is carried out after it, in the order it was asked. Only one of those that
 * open something can have the person's attention, and it is the last one: they went on to it from the others.
 *
 * What went wrong is told until the person closes it. The tab drawn again takes the message with it, so whoever draws it asks
 * for the words (failure()) and hands them on.
 *
 * A relation made or undone (userelations.ts) goes through run() too, shares the message and the one offer to undo.
 *
 * What changes an order or a parent and is not a single move (a step, a new competency, the dock's run) goes through run(),
 * in the same lane. The state of a move lives in this page alone; nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usemoves
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {specOf, spokenShortcut} from './commands';
import type {Shortcut} from './commands';
import {createLane} from './lane';
import {outcomeWords} from './move';
import type {MoveWords} from './move';
import {isRefusal, offerEvent, readAgain, runMove, undoAsk} from './moves';
import type {ErasedRule, Flight, MoveAsk, MoveDeps, MoveOutcome} from './moves';
import type {Place} from './movesteps';
import {track} from './pending';
import type {RelationAsk} from './relations';
import {pairName} from './relationlines';
import {readForMove, sendMoves} from './repository';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import type {Placed, Tree} from './tree';
import {isRelation, offerAfter, takesUndoKey} from './undo';
import type {FocusPlace, Offer, RelationUndo} from './undo';

/** How long a move goes on before it is said to, in milliseconds. */
export const SILENCE = 1000;

/** The competency on its way: where to, when one place was asked for, and what to say of it, empty at first. */
export type Out = {id: number, place: Place | null, words: string};

/**
 * What a message about something else than a move does: what its "Undo" undoes, and where the focus goes from it. `may` says
 * whether that can be undone now; without it, it always can. With a `way` the button does that and says so, in place of "Undo", and
 * the message stays until it is closed: what it leads to is told nowhere else.
 */
export type Notice = {undo: (() => void) | null, back: () => void, may?: () => boolean, way?: string};

/** What nobody knows the end of, and can be read again: a move, or a relation. */
export type Lost = Flight | RelationAsk;

/** What went wrong and was not closed yet, while something newer is told under it; with what to read again, if anything. */
export type Standing = {serial: number, text: string, said: string, flight: Lost | null, parts?: MoveWords['parts']};

/** The message about the last thing done: a move, or what notify() told. */
export type Toast = MoveWords & {
    // Another number for another message, though the words be the same.
    serial: number,
    // Whether what it tells can be undone from it.
    undo: boolean,
    // The move or the relation nobody knows the end of, to be read again; null for any other.
    flight: Lost | null,
    // Absent for a move.
    notice?: Notice,
    // Whether it says how far a run of several is: it stays until the run ends.
    going?: boolean,
    // What went wrong before and still stands over it, the oldest first.
    standing: Standing[],
};

/**
 * Whether a message has its button that undoes. That of a move or of a relation goes while nothing of the structure is undone, and
 * is back after that; any other is its own to say.
 *
 * @param {object} toast The message.
 * @param {boolean} held Whether nothing is undone (MovesHost.undoHeld).
 * @returns {boolean} Whether it has.
 */
export const offersUndo = ({undo, notice}: Pick<Toast, 'undo' | 'notice'>, held: boolean): boolean =>
    undo && (notice ? notice.may?.() !== false : !held);

/** A move that would erase rules nobody agreed to: "Move to" asks, filled in; with what the competency was called by then. */
export type Question = {ask: MoveAsk, rules: ErasedRule[], name: string};

/** How a question ends: with its answer, by going on to pick another parent in the panes, or with nothing. */
export type QuestionEnd = 'answered' | 'picked' | 'unanswered';

/**
 * What the dialogue of a move is drawn by: a question is another dialogue than "Move to" opened by the person, than one about
 * another competency and than the same that comes again with another rule in it.
 *
 * @param {object|null} question The question, null for none.
 * @returns {string} The key.
 */
export const dialogueKey = (question: Question | null): string =>
    (question ? `ask-${question.ask.id}-${question.rules.map((rule) => rule.id).join('-')}` : 'menu');

/** What the moves need of the workspace, read when it is needed. */
export type MovesHost = {
    tree: () => Tree,
    nameOf: (id: number) => string,
    // Draw what was read after a move: the tree in one change, the competency current and in view, and the focus on it when
    // the person has not taken it elsewhere. `joined` says that it has another parent than before.
    land: (placed: Placed, joined: boolean) => Promise<void>,
    // Whether what is told of a competency has to name it: another one is selected, or whoever reads it is on the next one.
    names: (id: number) => boolean,
    // Take out of the tree what the server no longer has.
    drop: (ids: number[]) => void,
    say: (message: string) => void,
    // Give an item's row the focus: the control pressed is about to go.
    focus: (id: number) => void,
    focusPlace: () => FocusPlace,
    layerOpen: () => boolean,
    // Whether nothing is undone now, by the key, the message or the commands, and what could be is kept; it is not when not said.
    undoHeld?: () => boolean,
    // Whether a form or a dialogue is open or on its way, as of this moment and not as last drawn.
    taken: () => boolean,
    // Close what opened over the panes while a move was read: its question is about to be asked there.
    clear: () => void,
    // A competency changed its parent: what is said of the framework is read again.
    changed: () => void,
    // Relate two or undo it, and read again what became of it (userelations.ts), which shares the lane and the message.
    relate: (ask: RelationAsk) => void,
    readRelation: (ask: RelationAsk) => void,
};

/** What a job of the lane is given: what a move needs, and what marks a competency as on its way. */
export type MoveTools = {
    fly: (ask: MoveAsk) => Promise<MoveOutcome>,
    live: () => boolean,
    // Whether nothing has the person's attention: a question, or a dialogue asked for, came while the job waited its turn. A
    // dialogue that is only on its way is told, since there is nothing to see of it.
    free: () => boolean,
    mark: (id: number, place: Place | null) => void,
};

/** The moves of a workspace. */
export type Moves = {
    out: Out | null,
    toast: Toast | null,
    question: Question | null,
    // Whether anything is in the lane, as last drawn; busy() is the answer of this moment.
    working: boolean,
    busy: () => boolean,
    // Whether a competency's own move is out, or stands aside for a question: it takes no command.
    holds: (id: number) => boolean,
    // Whether the last move can be undone now.
    undoable: () => boolean,
    // Move a competency (moves.moveAsk()). Resolves once it is told; never rejects.
    move: (ask: MoveAsk) => Promise<void>,
    undo: () => void,
    // Read a move, or a relation, again whose end is not known.
    again: (flight: Lost) => void,
    // Run something that changes an order in the lane; null when the page was left and brought back meanwhile.
    run: <T>(job: (tools: MoveTools) => Promise<T>) => Promise<T | null>,
    // Do something once nothing is in the lane, at once when nothing is. Of what opens something only the last asked for is done.
    afterwards: (task: () => void, opens?: boolean) => void,
    // Resolves once nothing is in the lane.
    whenQuiet: () => Promise<void>,
    // Say what a job of its own has to say of a move, in the message as well; with the move nobody knows the end of, it can be
    // read again from there.
    tell: (words: MoveWords, lost?: Flight | null) => void,
    // Say what became of a relation, in the message as well, with what gives it back or what reads it again. `since` is the stamp
    // of its own write, null when it wrote nothing: what else was written keeps the offer.
    related: (words: MoveWords, since: number | null, facts: {undo: RelationUndo | null, lost: RelationAsk | null}) => void,
    // Which of this workspace's writes, moves apart, was the last to begin.
    stamp: () => number,
    // Say what became of something else than a move, in the same message, which has one "Undo" at a time.
    notify: (words: MoveWords, notice: Notice) => void,
    // Say how far a run of several is, in the message as well, which stays until it is told how the run ended; null when the run
    // is over and nothing of it is to be told. What went wrong meanwhile, or before, stays over it, as over what notify() tells.
    going: (words: string | null) => void,
    // What went wrong and the person has not closed yet, in words; null for nothing.
    failure: () => string | null,
    // Something else was written: the offer to undo ends. With the competencies whose place it changed, so does the one to read
    // a move of theirs again, and with a relation the one to read that pair's again.
    wrote: (placed?: number[], pair?: RelationAsk) => void,
    // Close the message. With false only its newest words go, whose time is up or which were acted on: what went wrong before
    // stays.
    closeToast: (whole?: boolean) => void,
    // Take the question away; of one that goes unanswered it is told that the competency was not moved.
    closeQuestion: (end?: QuestionEnd) => void,
};

/**
 * The flight of a competency that was created and whose move has not begun: what a page brought back from memory looks for, and
 * tells. That it exists is told whatever became of the move.
 *
 * @param {object} ask The move.
 * @returns {object} The flight.
 */
const unsent = (ask: MoveAsk): Flight => ({
    ask, rules: [],
    was: {parent: ask.from, index: -1, after: null, before: null, total: 0},
    position: typeof ask.place.position === 'number' ? ask.place.position : -1,
});

/**
 * What the browser asks before the page is left.
 *
 * @param {object} event The beforeunload event.
 * @returns {void}
 */
const askToStay = (event: BeforeUnloadEvent): void => {
    event.preventDefault();
    // Safari asks for this one.
    event.returnValue = true;
};

/**
 * The moves of a workspace.
 *
 * @param {object} labels The labels.
 * @param {number} frameworkid The framework.
 * @param {boolean} mac Whether Cmd stands for Ctrl.
 * @param {object} host What they need of the workspace; set before anything is pressed.
 * @returns {object} The moves.
 */
export const useMoves = (labels: Labels, frameworkid: number, mac: boolean, host: RefObject<MovesHost | null>): Moves => {
    const [out, setOut] = useState<Out | null>(null);
    const [toast, setToast] = useState<Toast | null>(null);
    const [question, setQuestion] = useState<Question | null>(null);
    const [working, setWorking] = useState(false);

    // An initialiser, which runs at the mount alone: one lane for the life of the workspace.
    const [moves] = useState(() => {
        const lane = createLane(() => setWorking(false));
        let offer: Offer | null = null;
        let written = 0;
        let asked: Question | null = null;
        // The moves that stand aside for the question, each with what has it take another turn.
        const aside: Map<MoveAsk, () => void> = new Map();
        let flight: Flight | null = null;
        // What was asked for while something is in the lane, and whether each opens something.
        let waiting: {task: () => void, opens: boolean}[] = [];
        let current: Out | null = null;
        let shown: Toast | null = null;
        let serial = 0;
        let timer = 0;
        // What is said of a move that takes long, once it does.
        let pace = '';

        /**
         * The workspace.
         *
         * @returns {object} What it lends.
         */
        const at = (): MovesHost => host.current as MovesHost;

        /**
         * Change what is on its way.
         *
         * @param {object|null} next The competency, or null for none.
         * @returns {void}
         */
        const show = (next: Out | null): void => {
            current = next;
            setOut(next);
        };

        /**
         * Change the message.
         *
         * @param {object|null} next The message, or null for none.
         * @returns {void}
         */
        const post = (next: Toast | null): void => {
            shown = next;
            setToast(next);
        };

        /**
         * What went wrong and was not closed yet, the message's own words last. The same words are not kept twice, unless each has
         * a move to be read again.
         *
         * @returns {Array} What stands.
         */
        const standing = (): Standing[] => {
            if (!shown?.failed) {
                return shown?.standing ?? [];
            }
            const {serial: number, text, said, flight: lost} = shown;
            const before = shown.standing.filter((item) => item.said !== said || item.flight);
            return [...before, {serial: number, text, said, flight: lost}];
        };

        /**
         * Show what went wrong with nothing newer under it, or no message when nothing did.
         *
         * @param {Array} left What went wrong.
         * @returns {void}
         */
        const leave = (left: Standing[]): void => {
            const last = left[left.length - 1];
            post(last ? {...last, failed: true, undo: false, standing: left.slice(0, -1)} : null);
        };

        /**
         * Put a question to the person, or take it away. Nothing else stays open under it.
         *
         * @param {object|null} next The question.
         * @returns {void}
         */
        const ask = (next: Question | null): void => {
            if (next) {
                at().clear();
            }
            asked = next;
            setQuestion(next);
        };

        /**
         * Let the moves that stood aside for the question take another turn, in their order.
         *
         * @returns {void}
         */
        const goOn = (): void => {
            const turns = [...aside.values()];
            aside.clear();
            turns.forEach((turn) => turn());
        };

        /**
         * A competency is on its way: draw it, and say so when it takes long.
         *
         * @param {number} id The competency.
         * @param {object|null} place Where to, null when it is not one place.
         * @returns {void}
         */
        const mark = (id: number, place: Place | null): void => {
            window.clearTimeout(timer);
            show({id, place, words: ''});
        };

        /**
         * Nothing is on its way any more: the page may be left.
         *
         * @returns {void}
         */
        const rest = (): void => {
            window.clearTimeout(timer);
            window.removeEventListener('beforeunload', askToStay);
            flight = null;
            show(null);
        };

        /**
         * Ask the server, telling a refusal of core's from a request nobody answered, whose own words are for a developer.
         *
         * @param {Promise} work The request.
         * @returns {Promise} The same, a lost one rejecting with words for a person.
         */
        const answered = <T>(work: Promise<T>): Promise<T> => work.catch((error: unknown) => {
            throw isRefusal(error) ? error : new Error(labels.hubv2_move_noanswer);
        });

        /**
         * What a move needs from outside.
         *
         * @param {Function} live Whether it is still wanted.
         * @returns {object} The needs.
         */
        const depsOf = (live: () => boolean): MoveDeps => ({
            live,
            /**
             * Read competencies and pages of children.
             *
             * @param {object} wanted What to read.
             * @returns {Promise} Resolves with the answers.
             */
            read: (wanted) => answered(readForMove(frameworkid, wanted)),
            /**
             * Send core's calls on a competency.
             *
             * @param {number} id The competency.
             * @param {Array} calls The calls.
             * @returns {Promise} Resolves once they ran.
             */
            send: (id, calls) => answered(sendMoves(id, calls)),
            /**
             * Wait.
             *
             * @param {number} time How long, in milliseconds.
             * @returns {Promise} Resolves after it.
             */
            wait: (time) => new Promise((resolve) => {
                window.setTimeout(resolve, time);
            }),
            /**
             * Note the move whose writes begin, and have the browser ask before the page is left.
             *
             * @param {object} next The move.
             * @returns {void}
             */
            onsend: (next) => {
                flight = next;
                window.addEventListener('beforeunload', askToStay);
            },
            /**
             * Say how far a move of more than one request is.
             *
             * @param {object} progress How far.
             * @returns {void}
             */
            onprogress: ({done, calls, requests}) => {
                if (requests < 2 || !current) {
                    return;
                }
                const words = fillObject(labels.hubv2_bulk_move_progress, {position: String(done + 1), total: String(calls)});
                if (current.words === '') {
                    pace = words;
                } else {
                    show({...current, words});
                }
            },
        });

        /**
         * Whether a dialogue asked for keeps a move from starting, which is told: it may wait for the server for long, and shows
         * nothing meanwhile. The offer to undo stays, and so does what went wrong.
         *
         * @returns {boolean} Whether one does.
         */
        const held = (): boolean => {
            if (!at().taken()) {
                return false;
            }
            const words = labels.hubv2_move_held;
            if (!shown?.failed) {
                serial++;
                // The words of a message go, and with them what its "Undo" was of, when that is not the move.
                post({undo: false, flight: null, ...(shown?.notice ? null : shown), text: words, said: words, tail: '',
                    failed: false, serial, standing: standing()});
            }
            at().say(words);
            return true;
        };

        /**
         * Run a job in the lane, with what it needs.
         *
         * @param {Function} job The job.
         * @param {number|undefined} id The competency it is about, when that is one.
         * @returns {Promise} Resolves with its answer, null when the lane was emptied; rejects as the job does.
         */
        const inLane = <T>(job: (tools: MoveTools) => Promise<T>, id?: number): Promise<T | null> => {
            setWorking(true);
            return track('move', lane.run(async(live) => {
                const deps = depsOf(live);
                try {
                    return await job({
                        live,
                        mark,
                        /**
                         * Whether nothing has the person's attention.
                         *
                         * @returns {boolean} Whether nothing has.
                         */
                        free: () => asked === null && !held(),
                        /**
                         * Move one competency.
                         *
                         * @param {object} next The move.
                         * @returns {Promise} Resolves with the outcome.
                         */
                        fly: (next) => {
                            if (next.created !== undefined) {
                                flight = unsent(next);
                            }
                            return runMove(next, deps);
                        },
                    });
                } finally {
                    // An emptied lane has another job's move out already.
                    if (live()) {
                        rest();
                    }
                }
            }, id));
        };

        /**
         * Show a message and say it.
         *
         * @param {object} words The words.
         * @param {boolean} undo Whether the move can be undone from it.
         * @param {object|null} lost What to read again.
         * @returns {void}
         */
        const say = (words: MoveWords, undo: boolean, lost: Lost | null): void => {
            serial++;
            post({...words, serial, undo, flight: lost, standing: standing()});
            const keys = spokenShortcut(specOf('undomove').shortcut as Shortcut, mac);
            at().say(undo ? `${words.said} ${fill(labels.hubv2_undo_key, keys)}` : words.said);
        };

        /**
         * Draw how a move ended, tell it, and offer to undo it when it can be.
         *
         * @param {object} next The move.
         * @param {object} outcome How it ended.
         * @param {string} name What the competency was called as it was asked for: the tree may have forgotten it.
         * @returns {Promise} Resolves once drawn.
         */
        const settle = async(next: MoveAsk, outcome: MoveOutcome, name: string): Promise<void> => {
            const wrote = flight !== null;
            offer = offerAfter(offer, offerEvent(next, outcome));
            if (outcome.kind === 'ask') {
                ask({ask: next, rules: outcome.rules, name});
                return;
            }
            if ('placed' in outcome && outcome.placed) {
                const joined = outcome.placed.node.parentid !== next.from;
                await at().land(outcome.placed, joined);
                if (joined) {
                    at().changed();
                }
            }
            // Before what is gone is taken out of the tree, with its name.
            const words = outcomeWords(labels, next, outcome, wrote, (id) => at().nameOf(id) || (id === next.id ? name : ''),
                at().names(next.id));
            if (outcome.kind === 'gone' && outcome.remove.length > 0) {
                at().drop(outcome.remove);
            }
            if (words) {
                say(words, offer !== null && (outcome.kind === 'moved' || outcome.kind === 'partly'),
                    outcome.kind === 'unknown' ? outcome.flight : null);
            }
        };

        /**
         * Carry a move out and tell how it ended. The message goes: the person has gone on to this one.
         *
         * @param {object} next The move.
         * @param {Function} work What ends in its outcome.
         * @param {Array} left What went wrong and stays all the same.
         * @returns {Promise} Resolves once told; never rejects.
         */
        const carry = (next: MoveAsk, work: (tools: MoveTools) => Promise<MoveOutcome>, left: Standing[] = []): Promise<void> => {
            leave(left);
            // Emptied, so that the same words are a change again, which is what is read.
            at().say('');
            const name = at().nameOf(next.id);
            /**
             * Take a turn in the lane; while a question that came before it is open, stand aside and take another one after that.
             *
             * @returns {Promise} Resolves once told.
             */
            const go = (): Promise<void> => inLane(async(tools) => {
                if (asked !== null) {
                    // Handed on in an object, or the lane would wait for the person.
                    return {turn: new Promise<void>((resolve) => {
                        aside.set(next, () => resolve(go()));
                    })};
                }
                mark(next.id, next.place);
                pace = labels.hubv2_moving;
                timer = window.setTimeout(() => {
                    if (current && tools.live()) {
                        show({...current, words: pace});
                        at().say(pace);
                    }
                }, SILENCE);
                const outcome = await work(tools);
                window.clearTimeout(timer);
                if (tools.live()) {
                    await settle(next, outcome, name);
                }
                return null;
            }, next.id).then((left) => left?.turn);
            return go().catch(notifyError);
        };

        /**
         * Read a move again whose end is not known. Whatever else went wrong stays.
         *
         * @param {object} lost The move.
         * @returns {Promise} Resolves once told; never rejects.
         */
        const again = (lost: Flight): Promise<void> => carry(lost.ask, (tools) => {
            const deps = depsOf(tools.live);
            // Its writes are what is looked for, so whatever is found is said as after them.
            flight = lost;
            return readAgain(lost, deps);
        }, standing().filter((item) => item.flight !== lost));

        /**
         * End the offer to undo, with the message that carries it. One about a move nobody knows the end of stays, and still
         * reads it unless this gave that competency a place: what would be read then is what was written since.
         *
         * @param {Array} placed The competencies whose place was written.
         * @param {object} pair The relation that was.
         * @returns {void}
         */
        const wrote = (placed: number[] = [], pair?: RelationAsk): void => {
            written++;
            offer = offerAfter(offer, {kind: 'wrote'});
            if (shown?.undo && !shown.notice) {
                leave(standing());
            }
            /**
             * Whether this wrote what would be read again.
             *
             * @param {object} lost What would be.
             * @returns {boolean} Whether it did.
             */
            const over = (lost: Lost): boolean => ('ask' in lost ? placed.includes(lost.ask.id)
                : pair !== undefined && pairName(lost.a, lost.b) === pairName(pair.a, pair.b));
            /**
             * What went wrong without what can be read no more.
             *
             * @param {object} item What went wrong.
             * @returns {object} The same.
             */
            const unread = <T extends {flight: Lost | null}>(item: T): T =>
                (item.flight && over(item.flight) ? {...item, flight: null} : item);
            if (shown && (placed.length > 0 || pair)) {
                post({...unread(shown), standing: shown.standing.map(unread)});
            }
        };

        /**
         * Whether the last thing done can be undone now. Not while another is out: the offer is of the one before. Nor while the
         * workspace holds it: every way of undoing asks here.
         *
         * @returns {boolean} Whether it can.
         */
        const undoable = (): boolean => offer !== null && !lane.busy() && at().undoHeld?.() !== true;

        /**
         * Give what an Undo is about the focus, but not from the list of a line's relations: what is undone there is one of its
         * rows, and the person goes on among them.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        const giveFocus = (id: number): void => {
            if (at().focusPlace() !== 'list') {
                at().focus(id);
            }
        };

        /**
         * Take away what is told of something that is being read again: what became of it takes its place.
         *
         * @param {object} lost What is.
         * @returns {void}
         */
        const forget = (lost: Lost): void => leave(standing().filter((item) => item.flight !== lost));

        return {
            again, forget, inLane, undoable, wrote,
            busy: lane.busy,
            /**
             * Whether a competency's own move is out, or stands aside.
             *
             * @param {number} id The competency.
             * @returns {boolean} Whether it does.
             */
            holds: (id: number) => lane.holds(id) || [...aside.keys()].some((other) => other.id === id),
            whenQuiet: lane.whenEmpty,
            /**
             * Move a competency.
             *
             * @param {object} next The move.
             * @returns {Promise} Resolves once told; never rejects.
             */
            move: (next: MoveAsk) => carry(next, ({fly}) => fly(next)),
            /**
             * Undo the last thing done, where it still can be, and not while a dialogue asked for is on its way: what it asks about
             * was counted without the move.
             *
             * @returns {void}
             */
            undo: () => {
                if (offer === null || !undoable() || held()) {
                    return;
                }
                if (isRelation(offer)) {
                    const {a, b, made, names} = offer;
                    giveFocus(a);
                    at().relate({a, b, on: !made, undoing: true, names});
                    return;
                }
                const next = undoAsk(at().tree(), offer);
                giveFocus(next.id);
                carry(next, ({fly}) => fly(next));
            },
            /**
             * Do something once the lane is empty.
             *
             * @param {Function} task What to do.
             * @param {boolean} opens Whether it opens something for the person.
             * @returns {void}
             */
            afterwards: (task: () => void, opens: boolean = true) => {
                if (!lane.busy()) {
                    task();
                    return;
                }
                const first = waiting.length === 0;
                waiting = [...waiting.filter((other) => !opens || !other.opens), {task, opens}];
                if (!first) {
                    return;
                }
                lane.whenEmpty().then(() => {
                    const tasks = waiting;
                    waiting = [];
                    // A move that ended in a question has the person's attention: what would open over it is let go.
                    tasks.filter((other) => asked === null || !other.opens).forEach((other) => other.task());
                    return null;
                }).catch(notifyError);
            },
            /**
             * Say how a move of a job's own ended.
             *
             * @param {object} words The words.
             * @param {object|null} lost The move to read again.
             * @returns {void}
             */
            tell: (words: MoveWords, lost: Flight | null = null) => say(words, false, lost),
            /**
             * Which write was the last to begin.
             *
             * @returns {number} Its number.
             */
            stamp: () => written,
            /**
             * Say what became of a relation, and offer it back. Of what was written since, it takes neither the offer nor the
             * button: it is only told to who listens then.
             *
             * @param {object} words The words.
             * @param {number|null} since The stamp of its own write, null for none.
             * @param {object} facts What gives it back, and what reads it again.
             * @returns {void}
             */
            related: (words: MoveWords, since: number | null, {undo, lost}: {undo: RelationUndo | null,
                lost: RelationAsk | null}) => {
                if (since === written) {
                    offer = offerAfter(offer, {kind: 'moved', undo});
                    say(words, undo !== null, lost);
                } else if (shown?.undo && !words.failed) {
                    at().say(words.said);
                } else {
                    say(words, false, lost);
                }
            },
            /**
             * Say what became of something else than a move. What it undoes is its own, so the move's offer ends with it.
             *
             * @param {object} words The words.
             * @param {object} notice What its button undoes, and where the focus goes.
             * @returns {void}
             */
            notify: (words: MoveWords, notice: Notice) => {
                wrote();
                serial++;
                post({...words, serial, undo: notice.undo !== null, flight: null, notice, standing: standing()});
                at().say(words.said);
            },
            /**
             * Say how far a run of several is, in one message for the whole run.
             *
             * @param {string|null} words The words, null once it is over.
             * @returns {void}
             */
            going: (words: string | null) => {
                if (words === null) {
                    if (shown?.going) {
                        leave(standing());
                    }
                    return;
                }
                serial += shown?.going ? 0 : 1;
                post({text: words, said: words, failed: false, serial, undo: false, flight: null, going: true,
                    standing: standing()});
                at().say(words);
            },
            /**
             * What went wrong and was not closed yet.
             *
             * @returns {string|null} The words.
             */
            failure: () => standing().map(({said}) => said).join(' ') || null,
            /**
             * Close the message, or its newest words alone. How far a run is stays: it is the only sign of it.
             *
             * @param {boolean} whole Whether what went wrong before goes too.
             * @returns {void}
             */
            closeToast: (whole: boolean = true) => {
                if (!whole) {
                    leave(standing());
                } else if (shown?.going && shown.standing.length > 0) {
                    post({...shown, standing: []});
                } else {
                    post(null);
                }
            },
            /**
             * Take the question away. What stood aside for it goes on: behind the answer, which is on its way when this is over,
             * else at once, or the page could be drawn anew before it does.
             *
             * @param {string} end How it ended.
             * @returns {void}
             */
            closeQuestion: (end: QuestionEnd = 'answered') => {
                const left = asked;
                ask(null);
                if (left && end === 'unanswered') {
                    const words = fill(labels.hubv2_move_not, left.name);
                    say({text: words, said: words, failed: false, whole: true}, false, null);
                }
                if (end === 'answered') {
                    Promise.resolve().then(goOn).catch(notifyError);
                } else {
                    goOn();
                }
            },
            /**
             * Whether Ctrl+Z (Cmd+Z) is the workspace's now.
             *
             * @returns {boolean} Whether to undo.
             */
            takesKey: (): boolean => undoable()
                && takesUndoKey(offer, at().focusPlace(), at().layerOpen()),
            /**
             * Let go of everything the page was waiting for when it was left, and read the move that was out again.
             *
             * @returns {void}
             */
            resume: () => {
                const lost = flight;
                waiting = [];
                lane.empty();
                if (shown?.going) {
                    leave(standing());
                }
                rest();
                if (lost) {
                    again(lost);
                }
            },
        };
    });

    useEffect(() => {
        /**
         * Undo on Ctrl+Z (Cmd+Z), wherever in the workspace the focus is, or on nothing.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const onKey = (event: KeyboardEvent): void => {
            const undoes = event.key.toLowerCase() === 'z' && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
            if (undoes && !event.defaultPrevented && moves.takesKey()) {
                event.preventDefault();
                moves.undo();
            }
        };
        /**
         * Take up a page the browser brings back from memory.
         *
         * @param {object} event The pageshow event.
         * @returns {void}
         */
        const onShow = (event: PageTransitionEvent): void => {
            if (event.persisted) {
                moves.resume();
            }
        };
        document.addEventListener('keydown', onKey);
        window.addEventListener('pageshow', onShow);
        return () => {
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('pageshow', onShow);
        };
    }, [moves]);

    const {inLane, again, forget, ...rest} = moves;
    return {
        ...rest, out, toast, question, working,
        /**
         * Read a move, or a relation, again whose end is not known.
         *
         * @param {object} lost Which.
         * @returns {void}
         */
        again: (lost) => {
            if ('ask' in lost) {
                again(lost).catch(notifyError);
            } else {
                forget(lost);
                host.current?.readRelation(lost);
            }
        },
        run: inLane,
    };
};
