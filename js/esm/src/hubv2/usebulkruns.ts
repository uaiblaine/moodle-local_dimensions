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
 * What the bulk dock does to the competencies picked, and the appearance of one: the window or the dialogue of each action, its
 * run, and how it ends.
 *
 * What was acted on is let go of and nothing else, since more may have been picked meanwhile: after a move the ones moved, those
 * that were there already and every pick inside them, as they were when it began; after a deletion each as it leaves the tree. An
 * appearance moves and deletes nothing, so its picks stay, for the next field.
 *
 * A set that core refuses because one of it is gone is not refused for good: what is left is read again (whatisleft.ts), what is
 * gone leaves the tree and the picks and is told, and the rest goes on. Nothing is said to be gone while nothing of the structure
 * can be read. One that somebody moved meanwhile is put where it is now or, where the tree has not read that branch, leaves the
 * tree and the picks, and is told too: nothing is written or deleted that the tree does not have, since the window and the
 * question would not have named it.
 *
 * What a deletion involves is read again on the press, before the first is deleted: nothing brings back what goes, and the person
 * agreed to what the question says. When that is something else by then nothing is deleted, and the question asks again. It can be
 * closed until then, since nothing is written.
 *
 * One run at a time. A move stands in the lane (usemoves.ts), where the other actions wait for it. A deletion and an appearance do
 * not, so busy() tells of them: the registry then disables the dock's actions, and the tab is not drawn again under them.
 *
 * A late answer closes only the window that asked for it, and is told where the person is.
 *
 * @module     local_dimensions/hubv2/usebulkruns
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {nextPlace} from './blockplace';
import {APPEARANCE_FIELDS, appearanceOutcome, deleteEach, deleteOutcome, deletionSummary, isSameLoss, moveOutcome, movePlan,
    pickedWithin, topmost} from './bulk';
import type {AppearanceName, DeletionSummary, FieldEntry, MoveResult} from './bulk';
import type {ActionId} from './commands';
import {ruleNotes} from './move';
import {askFrom, isRefusal, moveAsk, reasonOf} from './moves';
import type {Flight, MoveOutcome} from './moves';
import type {Place} from './movesteps';
import {track} from './pending';
import {browse, deleteChecks, deleteCompetency, getNodes, setAppearance} from './repository';
import type {NodeAnswer} from './repository';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import {ROOT, isBranchOld, putFresh, removeNode, replaceNode, settleMove} from './tree';
import type {Tree} from './tree';
import type {DeleteCheck, StructureNode} from './types';
import type {Bulk} from './usebulk';
import type {Moves} from './usemoves';
import {whatIsLeft} from './whatisleft';
import type {Left} from './whatisleft';

/** How many competencies one request asks core's refusal reasons of. */
export const CHECK_BATCH = 20;

/**
 * The deletion's question: the competencies checked, what core says once it is read, and how many were found to be gone, or moved
 * out of the tree's sight; whether that is being read again, now that the person agreed, and whether it was another then.
 */
export type BulkDeletion = {kind: 'delete', ids: number[], summary: DeletionSummary | null, gone: number, away: number,
    busy: boolean, changed: boolean};

/**
 * What is open over the panes: the appearance's window, of one competency or of those picked; the move's dialogue; or the
 * deletion's.
 */
export type BulkLayer = {kind: 'appearance', serial: number, ids: number[], one: boolean} | {kind: 'move'} | BulkDeletion;

/** A competency and what core says of deleting it. */
type Checked = {id: number, name: string, check: DeleteCheck | null};

/** What the runs need of the workspace, read when it is needed. */
export type RunsHost = {
    tree: () => Tree,
    commit: (update: (current: Tree) => Tree) => void,
    // A competency's name as it is known now.
    nameOf: (id: number) => string,
    announce: (message: string) => void,
    // Describe the framework when what was selected is there no more.
    deselect: () => void,
    // Take out of the tree what the server no longer has, put what somebody moved where it is now, and read again the branches of
    // both. Resolves once read; never rejects.
    drop: (ids: number[], moved?: StructureNode[]) => Promise<void>,
    // Read again the branches competencies were deleted from; rejects when they cannot be read.
    reread: (parents: number[]) => Promise<void>,
    // Read again what a write nobody answered may have changed, and give the words, with that it could not be read when so.
    afterSilence: (words: string, read: () => Promise<void>) => Promise<string>,
    // Something was written that changes what the insights say.
    settled: (id: ActionId) => void,
    // Mark the items a deletion being confirmed touches.
    mark: (ids: number[]) => void,
    // Several are about to leave the tree: have it entered beside them.
    stepAside: (ids: number[]) => void,
    // Where the focus goes from the message.
    back: () => void,
};

/** The runs of a workspace. */
export type BulkRuns = {
    layer: BulkLayer | null,
    // Open the appearance's window or the move's dialogue; ask for core's reasons and open the deletion's.
    openAppearance: (ids: number[], one: boolean) => void,
    openMove: () => void,
    openDeletion: () => void,
    // Close what is open without acting.
    close: () => void,
    // Whether an appearance or a deletion is being written, as last drawn; busy() is the answer of this moment.
    working: boolean,
    busy: () => boolean,
    // Write the appearance of what the window is open for. Resolves with what went wrong, for the window to show, or null.
    dress: (fields: FieldEntry[]) => Promise<string | null>,
    move: (place: Place, agreed: number[]) => void,
    // Delete what the question says core allows, unless that is something else by now.
    remove: () => void,
};

/**
 * The runs.
 *
 * @param {object} labels The labels.
 * @param {number} frameworkid The structure.
 * @param {object} several The picks.
 * @param {object} moves The moves.
 * @param {object} host What they need; set before anything is pressed.
 * @returns {object} The runs.
 */
export const useBulkRuns = (labels: Labels, frameworkid: number, several: Bulk, moves: Moves, host: RefObject<RunsHost | null>):
    BulkRuns => {
    const [layer, setLayer] = useState<BulkLayer | null>(null);
    const layerRef = useRef<BulkLayer | null>(null);
    const [working, setWorking] = useState(false);
    const out = useRef(0);
    // Another number for another window: what one is open for changes when some of it is gone.
    const serial = useRef(0);
    const {pickedRef, release} = several;

    /**
     * The workspace.
     *
     * @returns {object} What it lends.
     */
    const at = (): RunsHost => host.current as RunsHost;

    /**
     * Change what is open; the ref is what an answer reads.
     *
     * @param {object|null} next What is open, null for nothing.
     * @returns {void}
     */
    const show = (next: BulkLayer | null): void => {
        layerRef.current = next;
        setLayer(next);
    };

    /**
     * Close what is open without acting.
     *
     * @returns {void}
     */
    const close = (): void => {
        show(null);
        at().mark([]);
    };

    /**
     * Write something that the dock's other actions wait for the end of.
     *
     * @param {Function} work Writes and tells it.
     * @returns {Promise} Its outcome.
     */
    const run = async<T, >(work: () => Promise<T>): Promise<T> => {
        out.current++;
        setWorking(true);
        try {
            return await track('bulk', work());
        } finally {
            out.current--;
            setWorking(out.current > 0);
        }
    };

    /**
     * Whether the structure's first page has anything.
     *
     * @returns {Promise} Resolves with whether it has; rejects when it cannot be read.
     */
    const anything = async(): Promise<boolean> => (await browse(frameworkid, ROOT, 0, 1)).total > 0;

    /**
     * Read some competencies as they are now.
     *
     * @param {Array} ids The competencies.
     * @returns {Promise} Resolves with the answers in the same order.
     */
    const readNodes = (ids: number[]): Promise<NodeAnswer[]> => getNodes(frameworkid, ids);

    /**
     * Read some competencies again, after core refused something about them all.
     *
     * @param {Array} ids The competencies.
     * @returns {Promise} Resolves with what is left, null when that is not known.
     */
    const look = (ids: number[]): Promise<Left> => whatIsLeft(ids, readNodes, anything).catch(() => null);

    /**
     * Let go of what is gone, and have the tree show where the others are.
     *
     * @param {Array} gone The competencies.
     * @param {Array} fresh The others, as they are now.
     * @returns {Promise} Resolves once the tree has it.
     */
    const forget = async(gone: number[], fresh: StructureNode[] = []): Promise<void> => {
        if (gone.length > 0) {
            const {nodes} = at().tree();
            release(gone);
            await at().drop(gone, fresh.filter(({id, parentid}) => nodes[id]?.parentid !== parentid));
        }
    };

    /**
     * Whether the tree has a competency: what it does not have was not shown to whoever pressed.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it has.
     */
    const isShown = (id: number): boolean => at().tree().nodes[id] !== undefined;

    /**
     * Whether one of several is still in the tree and picked.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it is.
     */
    const isStill = (id: number): boolean => isShown(id) && pickedRef.current.ids.includes(id);

    /**
     * Tell what went wrong, or what is not known, in the message, which stays until it is closed.
     *
     * @param {string} words The words.
     * @param {object|null} lost The move to read again.
     * @returns {void}
     */
    const tellFailure = (words: string, lost: Flight | null = null): void =>
        moves.tell({text: words, said: words, failed: true}, lost);

    /**
     * Tell how something ended well, in the message.
     *
     * @param {string} words The words.
     * @returns {void}
     */
    const tellDone = (words: string): void =>
        moves.notify({text: words, said: words, failed: false}, {undo: null, back: at().back});

    /**
     * How many of those picked are gone, and how many are elsewhere.
     *
     * @param {number} gone How many are gone.
     * @param {number} away How many left the tree since somebody moved them.
     * @param {boolean} more Whether there are others.
     * @returns {string} The words.
     */
    const goneWords = (gone: number, away: number, more: boolean): string => {
        if (!more && away === 0) {
            return labels.hubv2_bulk_gone_all;
        }
        return [fillCount(labels, 'hubv2_bulk_gone', gone), ...(away > 0 ? [fillCount(labels, 'hubv2_bulk_away', away)] : [])]
            .join(' ');
    };

    /**
     * Read what core says of deleting each topmost pick, a few a request, for as long as the dialogue waits for it. One that is
     * gone leaves the tree and the picks, and the rest of its request is asked again, less what left the tree with it. One that
     * left the tree while it was read is left out, since the question names what is in it.
     *
     * @param {object} asked The dialogue, with the competencies to ask of.
     * @returns {Promise} Resolves with the dialogue once it is read; null once it was closed, or none is left, which is told.
     */
    const readDeletion = async(asked: BulkDeletion): Promise<BulkDeletion | null> => {
        let checks: Checked[] = [];
        let current = asked;
        let {gone, away} = asked;
        show(current);
        let rest = asked.ids;
        while (rest.length > 0) {
            const batch = rest.slice(0, CHECK_BATCH);
            try {
                const answers = await track('bulk', deleteChecks(batch));
                checks = checks.concat(batch.map((id, index) => ({id, name: at().nameOf(id), check: answers[index] ?? null})));
                rest = rest.slice(batch.length);
            } catch (error) {
                const left = isRefusal(error) ? await track('bulk', look(batch)) : null;
                if (layerRef.current !== current) {
                    return null;
                }
                if (!left || left.gone.length === 0) {
                    throw error;
                }
                gone += left.gone.length;
                const others = checks.length + rest.length - left.gone.length;
                await track('bulk', forget(left.gone, left.fresh));
                rest = rest.filter((id) => !left.gone.includes(id) && isStill(id));
                checks = checks.filter(({id}) => isStill(id));
                away += others - checks.length - rest.length;
                if (layerRef.current === current) {
                    current = {...current, ids: [...checks.map(({id}) => id), ...rest], gone, away};
                    show(current);
                }
            }
            if (layerRef.current !== current) {
                return null;
            }
        }
        checks = checks.filter(({id}) => isStill(id));
        if (checks.length === 0) {
            close();
            tellFailure(goneWords(gone, away, false));
            return null;
        }
        return {...current, ids: checks.map(({id}) => id), summary: deletionSummary(labels, checks), busy: false};
    };

    /**
     * Ask whether to delete, with what that involves now.
     *
     * @param {object} asked The dialogue.
     * @returns {void}
     */
    const ask = (asked: BulkDeletion): void => {
        show(asked);
        at().mark(asked.summary?.allowed ?? []);
    };

    /**
     * Close the dialogue when what a deletion involves could not be read, and tell why.
     *
     * @param {*} error What the request rejected with.
     * @returns {void}
     */
    const unread = (error: unknown): void => {
        close();
        notifyError(error);
    };

    /**
     * Put what the server says of some competencies' appearance on those the tree has.
     *
     * @param {Array} answers Each competency's values.
     * @returns {void}
     */
    const putAppearance = (answers: {id: number, fields: {name: string, value: string}[]}[]): void => {
        const names = APPEARANCE_FIELDS as readonly string[];
        at().commit((current) => answers.reduce((next, item) => {
            const known = next.nodes[item.id];
            if (!known) {
                return next;
            }
            const fresh = {...known};
            item.fields.filter((field) => names.includes(field.name)).forEach((field) => {
                fresh[field.name as AppearanceName] = field.value;
            });
            return replaceNode(next, fresh);
        }, current));
    };

    /**
     * Put competencies as they were just read, those of them the tree still has in the same place. One with another number of
     * children than its branch has them read again, as wherever a competency is read (Hub.tsx putAgain()).
     *
     * @param {Array} nodes The competencies.
     * @returns {void}
     */
    const putAgain = (nodes: StructureNode[]): void => {
        const tree = at().tree();
        const here = nodes.filter((node) => tree.nodes[node.id]?.parentid === node.parentid);
        const old = here.filter((node) => isBranchOld(tree, node)).map(({id}) => id);
        at().commit((current) => here.reduce((next, node) => (next.nodes[node.id] ? putFresh(next, node) : next), current));
        if (old.length > 0) {
            at().reread(old).catch(notifyError);
        }
    };

    /**
     * What is told of an appearance that core refused, after what is left was read again: that some are gone, or core's own words.
     * With none left the window closes, and it is told in the message.
     *
     * @param {Array} ids The competencies.
     * @param {boolean} one Whether it is the appearance of one, from its menu.
     * @param {string} words Core's words.
     * @param {Function} isopen Whether the window that asked is still open.
     * @returns {Promise} Resolves with the words for the window, null when it was closed here.
     */
    const refused = async(ids: number[], one: boolean, words: string, isopen: () => boolean): Promise<string | null> => {
        const left = await look(ids);
        if (!left) {
            return words;
        }
        // As they are now: somebody may have changed them, which is what a second try writes over.
        putAgain(left.fresh);
        if (left.gone.length === 0) {
            return words;
        }
        const name = at().nameOf(ids[0]);
        await forget(left.gone, left.fresh);
        const still = left.fresh.map(({id}) => id).filter(isStill);
        const told = goneWords(left.gone.length, left.fresh.length - still.length, still.length > 0);
        const asked = layerRef.current;
        if (isopen() && asked?.kind === 'appearance') {
            show(still.length > 0 ? {...asked, ids: still} : null);
        }
        if (still.length > 0) {
            return [told, labels.hubv2_bulk_gone_retry].join(' ');
        }
        tellFailure(one ? fill(labels.hubv2_move_gone, name) : told);
        return null;
    };

    /**
     * Write the appearance of what the window is open for, all or nothing.
     *
     * @param {Array} fields The fields changed.
     * @returns {Promise} Resolves with what went wrong in words, for the window; null once applied, or once told in the message.
     */
    const dress = (fields: FieldEntry[]): Promise<string | null> => run(async() => {
        const asked = layerRef.current;
        if (asked?.kind !== 'appearance') {
            return null;
        }
        const {one} = asked;
        const ids = asked.ids.filter(isShown);
        const name = at().nameOf(ids[0]);
        /**
         * Whether the window that asked is still open.
         *
         * @returns {boolean} Whether it is.
         */
        const isopen = (): boolean => layerRef.current?.kind === 'appearance' && layerRef.current.serial === asked.serial;
        moves.wrote();
        try {
            const answer = await setAppearance(frameworkid, ids, fields);
            putAppearance(answer.competencies);
            if (isopen()) {
                show(null);
            }
            const done = one && answer.changed.length > 0
                ? fill(labels.hubv2_appearance_saved, name)
                : appearanceOutcome(labels, answer.changed.length, fields.map((field) => field.name));
            tellDone(done);
            at().settled(one ? 'appearance' : 'bulkappearance');
            return null;
        } catch (error) {
            const said = reasonOf(error) || labels.hubv2_bulk_appearance_unknown;
            const words = isRefusal(error) ? await refused(ids, one, said, isopen)
                : await at().afterSilence(labels.hubv2_bulk_appearance_unknown, async() => {
                    const left = await whatIsLeft(ids, readNodes, () => Promise.resolve(false));
                    putAgain(left?.fresh ?? []);
                });
            if (words !== null && !isopen()) {
                tellFailure(words);
                return null;
            }
            return words;
        }
    });

    /**
     * Why one of a run's moves stopped it, in words that follow its name. They say nothing of what was changed, as those of a
     * single move do: others of the run may have moved. One nobody knows the end of has none (moveOutcome()).
     *
     * @param {object} outcome How it ended.
     * @param {number} target The new parent.
     * @returns {string|null} The words; null when it is under the new parent, and the run goes on.
     */
    const stopWords = (outcome: MoveOutcome, target: number): string | null => {
        const elsewhere = labels.hubv2_bulk_move_why_elsewhere;
        switch (outcome.kind) {
            case 'moved':
            case 'same':
                return null;
            case 'partly':
                return outcome.at.parent === target ? null : outcome.reason || elsewhere;
            case 'ask':
                return ruleNotes(labels, outcome.rules).join(' ');
            case 'inside':
                return labels.hubv2_moveinvalid;
            case 'gone':
                return outcome.what === 'parent' ? labels.hubv2_bulk_move_why_parent : labels.hubv2_bulk_move_why_gone;
            case 'lost':
                return labels.hubv2_bulk_move_why_lost;
            case 'not':
            case 'unknown':
                return outcome.reason;
            default:
                return elsewhere;
        }
    };

    /**
     * Move every topmost pick to one place, as a block in the tree's order, saying how far it is. Each is a move of its own, read
     * again just before it is written: a rule somebody set meanwhile, a parent that is now inside the competency, or a competency
     * that is elsewhere stops the run, as core's refusal does. The tree follows each; what did not move stays picked. A run that
     * stopped is told in the message, where a move nobody knows the end of can be read again.
     *
     * @param {object} place The place.
     * @param {Array} agreed The parents whose rule the dialogue named.
     * @returns {void}
     */
    const move = (place: Place, agreed: number[]): void => {
        close();
        const {parent} = place;
        const {ids} = pickedRef.current;
        // At the end those that are there already stay; at a place they would break the block.
        const plan = place.position === 'last' ? movePlan(at().tree(), ids, parent)
            : {move: topmost(at().tree(), ids), skipped: []};
        // What goes with each, as it was when the run began: a competency that moved is known without what is under it.
        const acted = new Map([...plan.move, ...plan.skipped].map((id) => [id, pickedWithin(at().tree(), ids, id)]));
        // The reading after one of them may find that another is gone, which takes it out of the tree before its turn.
        const names = new Map(plan.move.map((id) => [id, at().nameOf(id)]));
        /**
         * A competency's name.
         *
         * @param {number} id The competency.
         * @returns {string} The name.
         */
        const nameOf = (id: number): string => names.get(id) ?? at().nameOf(id);
        moves.wrote(plan.move);
        moves.run(async({fly, live, mark}) => {
            const result: MoveResult = {moved: 0, skipped: plan.skipped.length, along: 0, astray: 0, refused: null, left: 0};
            let stopped: number | null = null;
            let lost: Flight | null = null;
            let before: number | null = null;
            const stood = new Map(plan.move.map((id) => [id, at().tree().nodes[id]?.parentid]));
            for (let index = 0; index < plan.move.length && stopped === null; index++) {
                const id = plan.move[index];
                moves.going(fillObject(labels.hubv2_bulk_move_progress, {
                    position: String(index + 1),
                    total: String(plan.move.length),
                }));
                const spot = nextPlace(place, before, index);
                mark(id, spot);
                // One that the reading before took out of the tree is asked about all the same: what became of it is told.
                const outcome = await fly(moveAsk(at().tree(), id, spot, agreed)
                    ?? askFrom(at().tree(), id, stood.get(id) ?? ROOT, spot, agreed));
                if (!live()) {
                    return;
                }
                const reason = stopWords(outcome, parent);
                if ('placed' in outcome && outcome.placed) {
                    const {placed} = outcome;
                    at().commit((current) => settleMove(current, placed));
                } else if (outcome.kind === 'gone' && outcome.remove.length > 0) {
                    at().drop(outcome.remove.slice(0, 1));
                }
                if (reason === null) {
                    result.moved++;
                    result.along += (acted.get(id)?.length ?? 1) - 1;
                    result.astray += outcome.kind === 'partly' ? 1 : 0;
                    before = id;
                } else {
                    stopped = index;
                    lost = outcome.kind === 'unknown' ? outcome.flight : null;
                    result.refused = {name: nameOf(id), reason: lost ? null : reason};
                    result.left = plan.move.length - index - 1;
                }
            }
            at().deselect();
            const done = [...plan.skipped, ...(stopped === null ? plan.move : plan.move.slice(0, stopped))];
            release(done.flatMap((id) => acted.get(id) ?? []));
            if (result.moved > 0) {
                at().settled('bulkmove');
            }
            const words = moveOutcome(labels, result);
            if (result.refused || result.astray > 0) {
                tellFailure(words, lost);
            } else {
                tellDone(words);
            }
        }).catch(notifyError).finally(() => moves.going(null));
    };

    /**
     * Delete what the person agreed to, unless it involves something else by now, once. One found to be gone is said with the
     * question too, though core would have kept it.
     *
     * @returns {void}
     */
    const remove = (): void => {
        const asked = layerRef.current;
        if (asked?.kind !== 'delete' || asked.busy || !asked.summary || asked.summary.allowed.length === 0) {
            return;
        }
        const agreed = asked.summary;
        readDeletion({...asked, busy: true, changed: false}).then((now) => {
            if (now?.summary && isSameLoss(agreed, now.summary) && now.gone === asked.gone) {
                carryOut(now.summary);
            } else if (now) {
                ask({...now, changed: true});
            }
            return undefined;
        }).catch(unread);
    };

    /**
     * Delete the picks the check allowed, one core call each, saying how far it is; one core refuses at the commit is kept and
     * named, as every one the check refused, unless it turns out to be gone. One nobody answered for ends the run and is told to be
     * so, never as kept, since core may have deleted it; the branches are read again, and what is still there stays picked.
     *
     * @param {object} summary What the check said.
     * @returns {void}
     */
    const carryOut = (summary: DeletionSummary): void => {
        close();
        moves.wrote();
        run(async() => {
            // As they were: what is deleted, or may be, leaves the tree.
            const {nodes} = at().tree();
            const {allowed} = summary;
            let [turn, first] = [0, true];
            const {deleted, refused: kept, lost, left} = await deleteEach(allowed, (id) => {
                turn++;
                moves.going(fillObject(labels.hubv2_bulk_delete_progress,
                    {position: String(turn), total: String(allowed.length)}));
                return deleteCompetency(id);
            }, (id) => {
                if (first) {
                    first = false;
                    at().stepAside(allowed);
                }
                release(pickedWithin(at().tree(), pickedRef.current.ids, id));
                at().commit((current) => removeNode(current, id));
            });
            const missing = kept.length > 0 ? (await look(kept))?.gone ?? [] : [];
            await forget(missing);
            const refusals = kept.filter((id) => !missing.includes(id));
            const tried = lost === null ? deleted : [...deleted, lost];
            const parents = [...new Set(tried.map((id) => nodes[id]?.parentid ?? ROOT))];
            const told = deleteOutcome(labels, {
                deleted: deleted.length, gone: missing.length, left: left.length,
                kept: [...summary.refused.map((item) => item.name), ...refusals.map((id) => nodes[id]?.shortname ?? '')],
                lost: lost === null ? null : nodes[lost]?.shortname ?? '',
            });
            const words = await at().afterSilence(told, () => at().reread(parents));
            if (tried.length > 0) {
                at().settled('bulkdelete');
            }
            if (kept.length > 0 || lost !== null || words !== told) {
                tellFailure(words);
            } else {
                tellDone(words);
            }
        }).catch(notifyError).finally(() => moves.going(null));
    };

    return {
        layer, close, working, dress, move, remove,
        /**
         * Whether an appearance or a deletion is being written.
         *
         * @returns {boolean} Whether one is.
         */
        busy: () => out.current > 0,
        /**
         * Open the appearance's window.
         *
         * @param {Array} ids The competencies.
         * @param {boolean} one Whether it is of one, from its menu.
         * @returns {void}
         */
        openAppearance: (ids, one) => {
            serial.current++;
            show({kind: 'appearance', serial: serial.current, ids, one});
        },
        /**
         * Open the move's dialogue.
         *
         * @returns {void}
         */
        openMove: () => show({kind: 'move'}),
        /**
         * Ask for core's reasons, and open the deletion's dialogue meanwhile.
         *
         * @returns {void}
         */
        openDeletion: () => {
            readDeletion({kind: 'delete', ids: topmost(at().tree(), pickedRef.current.ids), summary: null, gone: 0, away: 0,
                busy: false, changed: false}).then((asked) => {
                if (asked) {
                    ask(asked);
                }
                return undefined;
            }).catch(unread);
        },
    };
};
