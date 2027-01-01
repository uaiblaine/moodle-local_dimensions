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
 * A competency's rule, from the press to its end: what is read before it is shown, the one write, and its Undo.
 *
 * The window (RuleWindow.tsx) opens on what the server has now, never on the tree's copy, and is written over only while that is
 * still so: core has no revision and no lock for a competency, and takes a list of children with one missing. So the rule and its
 * children are read again right before the write; when either is another by then nothing is written, and the window has it to show.
 * When what is asked for is there already, it is saved, and by somebody else: there is nothing to take back.
 * Between that reading and the write a moment is left, which nothing here can close.
 *
 * A write nobody answered is looked for in what the server has. When it is not there it may still come, so what was sent is kept:
 * found by the next reading, it is this window's own and no change of somebody else's.
 *
 * "Gone" is said only when something else of the structure was read (repository.childrenOf()).
 *
 * The window can be left once a save has been out for long. What became of it is told where the person is, and moves nobody. Each
 * window has its number, so a late answer closes no other.
 *
 * Core has no way back from a rule: the three fields there were are written again, over the rule that was saved and no other, and
 * points only over the children they were given to. A rule that was taken away stays none when a child comes, so the rule says
 * nothing of it.
 *
 * @module     local_dimensions/hubv2/userule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {isGone, isRefusal, reasonOf} from './moves';
import {track} from './pending';
import {childrenOf, updateRule} from './repository';
import {NO_RULE, isSameChildren, isSameRule, isStillOf, ruleOf} from './rulefacts';
import type {Child, RuleConfig} from './rulefacts';
import {fill} from './strings';
import type {Labels} from './strings';
import type {StructureNode} from './types';
import type {Moves} from './usemoves';
import {useWhenGone} from './whengone';

/** The competency a window is open for. */
export type RuleLayer = {serial: number, id: number, name: string};

/** What the server has of a rule: its fields and every child there is, with the competency itself. */
export type RuleReading = {node: StructureNode, rule: RuleConfig, children: Child[]};

/**
 * How a save ended that did not store the rule, for the window to show: refused or not known, in words; or not sent, since the rule
 * or its children are others by now.
 */
export type SaveEnd = {kind: 'told', words: string} | {kind: 'changed', reading: RuleReading};

/** The rule there was before a save, and the children it was over. */
type Before = Pick<RuleReading, 'rule' | 'children'>;

/** What it needs of the workspace, read when it is needed. */
export type RuleHost = {
    // Show a competency as it was just read, which may not be as it was, and what is said of the structure with it.
    put: (node: StructureNode) => void,
    // A window read it, and nothing is written yet.
    seen: (node: StructureNode) => void,
    // Read a competency again once its rule was written, and what is said of the structure with it. Never rejects.
    reread: (id: number) => Promise<void>,
    // It is not there any more: take it out of the tree and tell it.
    gone: (id: number, name: string) => void,
    // Give its item the focus, from the message.
    back: (id: number) => void,
};

/** The rule of a workspace. */
export type Rules = {
    layer: RuleLayer | null,
    // Whether a window is open as of this moment, and not as last drawn.
    open: () => boolean,
    // Whether a rule is being written, as last drawn; busy() is the answer of this moment.
    working: boolean,
    busy: () => boolean,
    ask: (node: StructureNode) => void,
    close: () => void,
    // Read what the window shows; null when it cannot be read, or when the window was closed for it.
    read: () => Promise<RuleReading | null>,
    // Store a rule over what the window shows; null once it is stored, or once its end was told elsewhere.
    save: (config: RuleConfig, over: RuleReading) => Promise<SaveEnd | null>,
};

/** What a reading finds. */
type Look = {kind: 'read', reading: RuleReading} | {kind: 'gone'} | {kind: 'unread'};

/** How a write ended. */
type Written = {kind: 'stored'} | {kind: 'gone'} | {kind: 'refused', words: string} | {kind: 'unknown', words: string};

/**
 * The rules.
 *
 * @param {object} labels The labels.
 * @param {number} frameworkid The structure.
 * @param {object} moves The moves, whose message tells how a save ended.
 * @param {object} host What they need; set before anything is pressed.
 * @returns {object} They.
 */
export const useRule = (labels: Labels, frameworkid: number, moves: Moves, host: RefObject<RuleHost | null>): Rules => {
    const [layer, setLayer] = useState<RuleLayer | null>(null);
    const layerRef = useRef<RuleLayer | null>(null);
    const [working, setWorking] = useState(false);
    const out = useRef(0);
    const serial = useRef(0);
    // What a window sent that nobody answered, and the rule there was before it.
    const unanswered = useRef<{serial: number, sent: RuleConfig, before: Before} | null>(null);
    const whenGone = useWhenGone(layer);

    /**
     * The workspace.
     *
     * @returns {object} What it lends.
     */
    const at = (): RuleHost => host.current as RuleHost;

    /**
     * Change what is open; the ref is what an answer reads.
     *
     * @param {object|null} next The window, null for none.
     * @returns {void}
     */
    const show = (next: RuleLayer | null): void => {
        layerRef.current = next;
        setLayer(next);
    };

    /**
     * Whether a window is still the one open.
     *
     * @param {object} asked The window.
     * @returns {boolean} Whether it is.
     */
    const isOpen = (asked: RuleLayer): boolean => layerRef.current?.serial === asked.serial;

    /**
     * Close a window, when it is still open.
     *
     * @param {object} asked The window.
     * @returns {Promise} Resolves once it is out of the page and the focus is back.
     */
    const close = async(asked: RuleLayer): Promise<void> => {
        if (isOpen(asked)) {
            const gone = whenGone();
            show(null);
            await gone;
        }
    };

    /**
     * Read a competency's rule and its children.
     *
     * @param {number} id The competency.
     * @returns {Promise} Resolves with what was found; rejects as the request does.
     */
    const look = async(id: number): Promise<Look> => {
        const {answer: {found, node}, children, readable} = await childrenOf(frameworkid, id);
        if (found && node) {
            return {kind: 'read', reading: {node, rule: ruleOf(node), children}};
        }
        return {kind: readable ? 'gone' : 'unread'};
    };

    /**
     * Say that a competency is not there any more, once its window is gone.
     *
     * @param {object} asked The window.
     * @returns {Promise} Resolves once told.
     */
    const leaveGone = async(asked: RuleLayer): Promise<void> => {
        await close(asked);
        at().gone(asked.id, asked.name);
    };

    /**
     * Tell what went wrong in the message.
     *
     * @param {Array} words The sentences.
     * @returns {void}
     */
    const tell = (...words: string[]): void => {
        const text = words.join(' ');
        moves.tell({text, said: text, failed: true});
    };

    /**
     * Tell what was done in the message, which gives the focus back to the competency.
     *
     * @param {object} asked The competency.
     * @param {string} label What to say, with a place for its name.
     * @param {Function|null} undo What takes it back, null for nothing.
     * @returns {void}
     */
    const tellDone = ({id, name}: RuleLayer, label: string, undo: (() => void) | null): void => {
        const words = fill(label, name);
        moves.notify({text: words, said: words, failed: false}, {
            undo,
            /**
             * Give the competency's item the focus.
             *
             * @returns {void}
             */
            back: () => at().back(id),
        });
    };

    /**
     * Write a rule. When nobody answers, what the server has says whether it was stored.
     *
     * @param {object} asked The competency.
     * @param {object} config The rule.
     * @returns {Promise} Resolves with how it ended.
     */
    const write = async(asked: RuleLayer, config: RuleConfig): Promise<Written> => {
        moves.wrote();
        try {
            await updateRule(asked.id, config);
            return {kind: 'stored'};
        } catch (error) {
            if (isRefusal(error)) {
                return isGone(error) ? {kind: 'gone'} : {kind: 'refused', words: reasonOf(error)};
            }
        }
        const found = await look(asked.id).catch((): Look => ({kind: 'unread'}));
        if (found.kind === 'gone') {
            return {kind: 'gone'};
        }
        const words = fill(labels.hubv2_rule_unknown, asked.name);
        if (found.kind === 'unread') {
            return {kind: 'unknown', words: `${words} ${labels.hubv2_unread}`};
        }
        at().put(found.reading.node);
        return isSameRule(found.reading.rule, config) ? {kind: 'stored'} : {kind: 'unknown', words};
    };

    /**
     * Write the rule there was before a save, unless the one saved is not there any more, or it gives points to other children
     * than there are.
     *
     * @param {object} asked The competency.
     * @param {object} saved The rule that was saved.
     * @param {object} before The one before it.
     * @returns {Promise} Resolves once told.
     */
    const takeBack = async(asked: RuleLayer, saved: RuleConfig, before: Before): Promise<void> => {
        await moves.whenQuiet();
        const failed = fill(labels.hubv2_rule_notputback, asked.name);
        let found: Look;
        try {
            found = await look(asked.id);
        } catch (error) {
            tell(failed, isRefusal(error) ? reasonOf(error) : labels.hubv2_unread);
            return;
        }
        if (found.kind === 'unread') {
            tell(failed, labels.hubv2_unread);
            return;
        }
        if (found.kind === 'read') {
            const {node, rule, children} = found.reading;
            const issaved = isSameRule(rule, saved);
            if (!issaved || !isStillOf(before.rule, before.children, children)) {
                at().put(node);
                tell(fill(issaved ? labels.hubv2_rule_notundone_children : labels.hubv2_rule_notundone, asked.name));
                return;
            }
        }
        const end = found.kind === 'gone' ? found : await write(asked, before.rule);
        if (end.kind === 'gone') {
            at().gone(asked.id, asked.name);
        } else if (end.kind === 'stored') {
            tellDone(asked, labels.hubv2_rule_undone, null);
            await at().reread(asked.id);
        } else {
            tell(...(end.kind === 'refused' ? [failed, end.words] : [end.words]));
        }
    };

    /**
     * Hold what draws the tab again back while a rule is written.
     *
     * @param {Function} work Writes it and tells how it ended.
     * @returns {Promise} Its outcome.
     */
    const run = <T, >(work: () => Promise<T>): Promise<T> => {
        out.current++;
        setWorking(true);
        return track('rule', work()).finally(() => {
            out.current--;
            setWorking(out.current > 0);
        });
    };

    /**
     * Tell that a rule was saved, once its window is gone, with the way back to the one before.
     *
     * @param {object} asked The window.
     * @param {object} saved The rule.
     * @param {object} before The one before it.
     * @returns {Promise} Resolves once the competency was read again.
     */
    const tellSaved = async(asked: RuleLayer, saved: RuleConfig, before: Before): Promise<void> => {
        await close(asked);
        /**
         * Put the rule there was back.
         *
         * @returns {void}
         */
        const putBack = (): void => {
            run(() => takeBack(asked, saved, before)).catch(notifyError);
        };
        tellDone(asked, labels.hubv2_rule_saved, before.rule.ruletype ? putBack : null);
        await at().reread(asked.id);
    };

    /**
     * Give what kept a rule from being stored to its window, or tell it where the person is.
     *
     * @param {object} asked The window.
     * @param {object} end What did.
     * @param {string} late What is told once the window was left.
     * @returns {object|null} The same for the window, null when it was left.
     */
    const answerWith = (asked: RuleLayer, end: SaveEnd, late: string): SaveEnd | null => {
        if (isOpen(asked)) {
            return end;
        }
        tell(late);
        return null;
    };

    /**
     * Store a rule over what its window shows.
     *
     * @param {object} asked The window.
     * @param {object} config The rule.
     * @param {object} over What the window shows.
     * @returns {Promise} Resolves with what the window has to show, null for nothing.
     */
    const store = async(asked: RuleLayer, config: RuleConfig, over: RuleReading): Promise<SaveEnd | null> => {
        const notsaved = fill(labels.hubv2_rule_notsaved, asked.name);
        await moves.whenQuiet();
        let found: Look;
        try {
            found = await look(asked.id);
        } catch (error) {
            const words = isRefusal(error) ? reasonOf(error) : labels.hubv2_rule_unsaved;
            return answerWith(asked, {kind: 'told', words},
                `${notsaved} ${isRefusal(error) ? words : labels.hubv2_unread}`);
        }
        if (found.kind === 'gone') {
            await leaveGone(asked);
            return null;
        }
        if (found.kind === 'unread') {
            return answerWith(asked, {kind: 'told', words: labels.hubv2_rule_unsaved}, `${notsaved} ${labels.hubv2_unread}`);
        }
        const {reading} = found;
        const own = unanswered.current?.serial === asked.serial && isSameRule(reading.rule, unanswered.current.sent)
            ? unanswered.current : null;
        if (isSameRule(reading.rule, config) && isStillOf(config, over.children, reading.children)) {
            await tellSaved(asked, config, own?.before ?? {rule: NO_RULE, children: []});
            return null;
        }
        if ((!own && !isSameRule(reading.rule, over.rule)) || !isSameChildren(reading.children, over.children)) {
            at().put(reading.node);
            // What was sent before may still come; what an Undo would put back is what there is now.
            unanswered.current = unanswered.current && {...unanswered.current, before: reading};
            return answerWith(asked, {kind: 'changed', reading}, fill(labels.hubv2_rule_notsaved_changed, asked.name));
        }
        const before = own?.before ?? reading;
        const end = await write(asked, config);
        switch (end.kind) {
            case 'stored':
                await tellSaved(asked, config, before);
                return null;
            case 'gone':
                await leaveGone(asked);
                return null;
            case 'refused':
                return answerWith(asked, {kind: 'told', words: end.words}, `${notsaved} ${end.words}`);
            default:
                unanswered.current = {serial: asked.serial, sent: config, before};
                return answerWith(asked, {kind: 'told', words: end.words}, end.words);
        }
    };

    return {
        layer,
        working,
        /**
         * Whether a window is open.
         *
         * @returns {boolean} Whether one is.
         */
        open: () => layerRef.current !== null,
        /**
         * Whether a rule is being written.
         *
         * @returns {boolean} Whether one is.
         */
        busy: () => out.current > 0,
        /**
         * Open the window of a competency's rule. A second press while one is open does nothing.
         *
         * @param {object} node The competency.
         * @returns {void}
         */
        ask: ({id, shortname}) => {
            if (layerRef.current === null) {
                show({serial: ++serial.current, id, name: shortname});
            }
        },
        /**
         * Close the window. What it sent goes on.
         *
         * @returns {void}
         */
        close: () => show(null),
        /**
         * Read what the window shows.
         *
         * @returns {Promise} Resolves with it, null when there is none to show; never rejects.
         */
        read: async() => {
            const asked = layerRef.current as RuleLayer;
            const found = await track('rule', look(asked.id)).catch((): Look => ({kind: 'unread'}));
            if (found.kind === 'gone' && isOpen(asked)) {
                await leaveGone(asked);
            }
            if (found.kind !== 'read') {
                return null;
            }
            at().seen(found.reading.node);
            return found.reading;
        },
        /**
         * Store a rule.
         *
         * @param {object} config The rule.
         * @param {object} over What the window shows, which it is written over.
         * @returns {Promise} Resolves with what the window has to show, null for nothing.
         */
        save: (config, over) => {
            const asked = layerRef.current;
            return asked ? run(() => store(asked, config, over)) : Promise.resolve(null);
        },
    };
};
