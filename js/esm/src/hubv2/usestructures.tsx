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
 * What is done to a structure, any of those the person manages, and to the structures of a context: the one way to each,
 * for the bar's menu, the structures' list, the tree's first row and its card, and the hub that has none (EmptyHub.tsx).
 *
 * The form opens in the workspace's own window, and a new structure and the import in the same one, and a deletion in its question
 * (usedeletion.ts). Every write asks for the right again, in the context the structure lives in.
 *
 * An import may take minutes, and its window can be left. One that ends while it is open leads to the structure; one that ends
 * after leads nowhere, and is told by the workspace on the page by then, which need not be the one it was asked in: of the
 * structure shown in the workspace's message, with the way to see it as it is now; of any other in the page, with where it is.
 *
 * Only what the tab must be drawn again for draws it: an edit of the structure shown, and another one to show. Hiding one
 * changes it where it stands, and the message about it undoes it. The writes of that go one after another, each to the state
 * that was asked for, so that a second press while the first is out ends where the person left it. The tab is not drawn again
 * while one is out (useWrites()): it would show the structure as it was before.
 *
 * What is told of one goes with the workspace it was asked in. When the person is on the way elsewhere as the answer comes, it
 * is told in the page instead, and leads nowhere (useplace.ts leaving()).
 *
 * The lists are as old as their reading, so any of these may meet a structure that somebody else deleted. That is said as it
 * is, and whatever still names it is read again.
 *
 * @module     local_dimensions/hubv2/usestructures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import {load, notifyError} from './amd';
import type {BarPlace} from './barfocus';
import type {ActionId} from './commands';
import {helpsToHide, involvedOfStructure} from './deletion';
import type {FormWindowProps} from './FormWindow';
import {escapeHtml} from './html';
import {leaveImport, tellImported, useImported} from './importing';
import type {Imported} from './importing';
import type {MoveWords} from './move';
import {isGone, isRefusal} from './moves';
import {track} from './pending';
import {deleteStructure, setFrameworkVisibility, structureDeleteCheck} from './repository';
import ScaleOfForm from './ScaleOfForm';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import type {StructureItem, Structures} from './types';
import type {DeletionSubject} from './usedeletion';
import {tellOnceFree} from './untold';
import type {Places} from './useplace';

/** The framework's form. */
export const FRAMEWORK_FORM_CLASS = 'local_dimensions\\form\\framework_dynamic_form';

/** The import's form. */
export const IMPORT_FORM_CLASS = 'local_dimensions\\form\\import_framework_dynamic_form';

/** What stands in the import's fields' place while they are on their way: the file, which is a tall one, and three more. */
const IMPORT_ROWS = ['editor', 'separator', 'encoding', 'update'];

/** The structure something is done to. */
export type StructureTarget = Pick<StructureItem, 'id' | 'shortname' | 'visible'>;

/**
 * The form in the window: a new structure's, or one's, open at its beginning or at a field; or the import's. All of it but what
 * follows is handed to the window as it is.
 */
export type StructureForm = Omit<FormWindowProps, 'labels' | 'onSaved' | 'onClose' | 'onUnread' | 'onLostFocus'> & {
    // What is done with the server's answer. It may come after the person stopped waiting for it: `late` says so.
    saved: (answer: unknown, late: boolean) => void,
    // The form could not be read; answers whether that was told here.
    unread?: (error: unknown) => boolean,
};

/** The writes that hide and show structures: one after another, and whether any is out. */
export type Writes = {
    queue: (write: () => Promise<void>) => void,
    // As last drawn; busy() is the answer of this moment.
    working: boolean,
    busy: () => boolean,
};

/** What a workspace over a structure has, and the hub with none has not. */
export type StructuresOver = {
    // The structure shown.
    shownid: number,
    // Show it again as the server has it, with what the person opened; `from` is the button of the bar that asked.
    again: (from: BarPlace | null) => void,
    // A write of the workspace is about to go out.
    wrote: () => void,
    writes: Writes,
    // A structure was hidden or shown.
    changed: (id: number, visible: boolean) => void,
    // Nobody knows what a structure is now: read again what the page says of it. Rejects when that cannot be read.
    reread: () => Promise<void>,
    // There is one more structure, or one less: the list, when it is open, reads its rows again.
    relist: () => void,
    // The structure shown is there no more: say so and show another.
    gone: () => void,
    // Say what became of one, with what undoes it, or with the word of what its button does instead.
    notify: (id: number, words: MoveWords, undo: (() => void) | null, way?: string) => void,
    // Ask whether to delete one, and delete it.
    askDeletion: (subject: DeletionSubject) => void,
    // Read which competencies of the structure shown are used, unless that is known.
    readUse: () => void,
    // What marks them in the tree and on the map, and opens what holds them; null while that is not known, or when none would be:
    // people's records and badges keep a structure too, and nothing marks those.
    seeUse: () => (() => void) | null,
};

/** What the actions need of where they are run. */
export type StructuresHost = {
    labels: Labels,
    structures: Structures,
    // The name of the context they are in, the plain spelling.
    place: string,
    places: Places,
    // Open the form's window, and whether one is open as of this moment.
    openForm: (form: StructureForm) => void,
    formOpen: () => boolean,
    over?: StructuresOver,
    // Where no structure is shown: one is there now, with what is to be said of it.
    came?: (frameworkid: number, words: string) => void,
};

/** Run an action; `target` is null for those about no one structure, `from` the button of the bar that asked. */
export type RunStructure = (id: ActionId, target: StructureTarget | null, from: BarPlace | null) => void;

/** Where the form opens for the actions that ask for a part of it: the fields' names. */
const SECTIONS: Partial<Record<ActionId, string>> = {fwlevels: 'taxonomies[1]', fwscale: 'scaleid'};

/**
 * The writes of a workspace.
 *
 * @returns {object} The writes.
 */
export const useWrites = (): Writes => {
    const [working, setWorking] = useState(false);
    const last = useRef<Promise<void> | null>(null);
    return {
        working,
        /**
         * Whether any is out.
         *
         * @returns {boolean} Whether one is.
         */
        busy: () => last.current !== null,
        /**
         * Write once those before it are over.
         *
         * @param {Function} write Writes and tells it.
         * @returns {void}
         */
        queue: (write) => {
            const turn = track('framework', (last.current ?? Promise.resolve()).then(write)).catch(notifyError).then(() => {
                if (last.current === turn) {
                    last.current = null;
                    setWorking(false);
                }
                return undefined;
            });
            last.current = turn;
            setWorking(true);
        },
    };
};

/**
 * The actions.
 *
 * @param {object} host Where they are run; read again at every step, since answers come late.
 * @returns {Function} Runs one.
 */
export const useStructures = (host: StructuresHost): RunStructure => {
    const latest = useRef(host);
    latest.current = host;
    // An initialiser, which runs at the mount alone.
    const [{run, tellMade}] = useState((): {run: RunStructure, tellMade: (made: Imported) => void} => {
        /**
         * Say something in the page.
         *
         * @param {string} words The words, which core draws as markup.
         * @param {object} how The message's type, and whether it stays until it is closed.
         * @returns {void}
         */
        const say = (words: string, how: {type: string, autohide?: boolean} = {type: 'success'}): void => {
            load('local_dimensions/central/toast').then((toast) => toast.add(words, how)).catch(notifyError);
        };

        /**
         * Say that a structure is not there any more, and have what names it read again. To somebody on the way to another it is
         * named, or the words would be read of that one.
         *
         * @param {object} target The structure.
         * @returns {void}
         */
        const tellGone = ({id, shortname}: StructureTarget): void => {
            const {labels, places, over} = latest.current;
            const leaving = places.leaving();
            if (over && over.shownid === id && !leaving) {
                over.gone();
            } else {
                say(leaving ? `${escapeHtml(shortname)}: ${labels.framework_gone}` : labels.framework_gone, {type: 'warning'});
                over?.relist();
            }
        };

        /**
         * Tell what became of a write: in the workspace's message, or in the page's to somebody on the way elsewhere.
         *
         * @param {object} target The structure.
         * @param {string} words The words.
         * @param {boolean} failed Whether it failed.
         * @param {Function|null} undo What undoes it.
         * @returns {void}
         */
        const tell = ({id}: StructureTarget, words: string, failed: boolean, undo: (() => void) | null): void => {
            const {places, over} = latest.current;
            if (places.leaving()) {
                say(escapeHtml(words), failed ? {type: 'danger', autohide: false} : {type: 'success'});
            } else {
                over?.notify(id, {text: words, said: words, failed}, undo);
            }
        };

        /**
         * Hide a structure or show it, and tell it.
         *
         * @param {object} target The structure.
         * @param {boolean} visible Whether it becomes visible.
         * @param {boolean} undoing Whether this undoes another: it offers no way back then.
         * @returns {Promise} Resolves once told; rejects when what it is now could not be read.
         */
        const write = async(target: StructureTarget, visible: boolean, undoing: boolean): Promise<void> => {
            latest.current.over?.wrote();
            try {
                await setFrameworkVisibility(target.id, visible);
            } catch (error) {
                if (isGone(error)) {
                    tellGone(target);
                } else if (isRefusal(error)) {
                    await notifyError(error);
                    await reread();
                } else {
                    await tellUnknown(target, fill(latest.current.labels.hubv2_fw_visibilityunknown, target.shortname));
                }
                return;
            }
            const {labels, over} = latest.current;
            over?.changed(target.id, visible);
            tell(target, fill(visible ? labels.hubv2_fw_nowvisible : labels.hubv2_fw_nowhidden, target.shortname), false,
                undoing ? null : () => setVisibility(target, !visible, true));
        };

        /**
         * Read again what the page says of the structure, unless the person is leaving it.
         *
         * @returns {Promise} Resolves once it is told; rejects when it cannot be read.
         */
        const reread = async(): Promise<void> => (latest.current.places.leaving() ? undefined : latest.current.over?.reread());

        /**
         * Say that nobody answered, once what the server has now was read, or that it could not be. The structure shown may be
         * found to be gone, which was said then and leads to another.
         *
         * @param {object} target The structure.
         * @param {string} lost What is not known.
         * @returns {Promise} Resolves once told.
         */
        const tellUnknown = async(target: StructureTarget, lost: string): Promise<void> => {
            const {labels, places} = latest.current;
            const wasleaving = places.leaving();
            const words = await reread().then(() => lost, () => `${lost} ${labels.hubv2_unread}`);
            if (wasleaving || !latest.current.places.leaving()) {
                tell(target, words, true, null);
            }
        };

        /**
         * Hide a structure or show it, after those asked for before it.
         *
         * @param {object} target The structure.
         * @param {boolean} visible Whether it becomes visible.
         * @param {boolean} undoing Whether this undoes another.
         * @returns {void}
         */
        const setVisibility = (target: StructureTarget, visible: boolean, undoing: boolean = false): void => {
            latest.current.over?.writes.queue(() => write(target, visible, undoing));
        };

        /**
         * Open the form's window, for a structure or for a new one.
         *
         * @param {object|null} target The structure, null for a new one.
         * @param {string|undefined} section The field it opens at.
         * @param {string|null} from The button of the bar that asked.
         * @returns {Promise} Resolves once the window is on its way.
         */
        const openForm = async(target: StructureTarget | null, section: string | undefined, from: BarPlace | null) => {
            const toast = await load('local_dimensions/central/toast');
            // Another press may have opened it while the module was on its way.
            if (latest.current.formOpen()) {
                return;
            }
            const {labels, structures: {contextid, canscalespage, scalesurl}} = latest.current;
            latest.current.openForm({
                formclass: FRAMEWORK_FORM_CLASS,
                title: target ? labels.central_frameworks_edit : labels.central_frameworks_new,
                args: target ? {id: target.id} : {id: 0, contextid},
                section,
                /**
                 * What the form's "Configure scale" opens.
                 *
                 * @param {HTMLElement} host The element core draws the form in.
                 * @param {boolean} ready Whether the form takes changes.
                 * @returns {object} It.
                 */
                beside: (host, ready) => <ScaleOfForm labels={labels} host={host} ready={ready} />,
                links: canscalespage ? (
                    <a className="btn btn-link p-0 local-dimensions-hubv2-window-link" href={scalesurl} target="_blank"
                        rel="noopener noreferrer">
                        <i className="fa fa-external-link me-1" aria-hidden="true" />{labels.central_frameworks_openscales}
                    </a>
                ) : undefined,
                /**
                 * Say that it is gone, when that is why its form is not drawn.
                 *
                 * @param {*} error What the request rejected with.
                 * @returns {boolean} Whether it was said.
                 */
                unread: (error) => {
                    const gone = target !== null && isGone(error);
                    if (gone) {
                        tellGone(target);
                    }
                    return gone;
                },
                /**
                 * Say so, and show what the page shows of it: a new structure, or the one shown again. Another one is in no
                 * more of the page than the list, which reads its rows again as it opens.
                 *
                 * @param {*} answer The server's answer.
                 * @returns {void}
                 */
                saved: (answer) => {
                    toast.add(labels.central_frameworks_saved).catch(notifyError);
                    const {places, over} = latest.current;
                    if (places.leaving()) {
                        return;
                    }
                    if (!target) {
                        places.show(Number((answer as {frameworkid?: number} | null)?.frameworkid ?? 0),
                            {from: 'structure', led: true});
                    } else if (over && over.shownid === target.id) {
                        over.again(from);
                    }
                },
            });
        };

        /**
         * What is said of every import that went through.
         *
         * @param {object} made What it made.
         * @returns {string} The words.
         */
        const doneWords = ({count}: Imported): string =>
            fillObject(latest.current.labels.central_frameworks_import_done, {count: String(count)});

        /**
         * Say in the page what an import made, and in which list it is: the page may be on another context by now, or on no list.
         *
         * @param {object} made What it made.
         * @returns {void}
         */
        const sayWhere = (made: Imported): void => {
            const where = fill(latest.current.labels.hubv2_import_inlistof, made.place);
            say(`${doneWords(made)} ${escapeHtml(where)}`, {type: 'success', autohide: false});
        };

        /**
         * Tell what an import made while this is on the page, whichever workspace asked for it. The structure shown may be the one
         * it updated, and is not drawn again under the person.
         *
         * @param {object} made What it made.
         * @returns {void}
         */
        const told = (made: Imported): void => {
            const {labels, structures, over, came} = latest.current;
            const here = made.contextid === structures.contextid;
            if (over?.shownid === made.frameworkid) {
                const words = `${doneWords(made)} ${labels.hubv2_import_updated}`;
                over.notify(made.frameworkid, {text: words, said: words, failed: false}, () => over.again(null),
                    labels.hubv2_import_show);
            } else if (here && over) {
                say(`${doneWords(made)} ${labels.hubv2_import_inlist}`, {type: 'success', autohide: false});
            } else if (here && came) {
                came(made.frameworkid, doneWords(made));
            } else {
                sayWhere(made);
            }
        };

        /**
         * Open the import's window. One that is still out does not keep another from being asked for: the server lets one in at a
         * time, and says so.
         *
         * @returns {void}
         */
        const openImport = (): void => {
            /**
             * Say that nobody knows how it ended.
             *
             * @returns {void}
             */
            const tellLost = (): void => tellOnceFree(() => say(lost, {type: 'danger', autohide: false}));
            const {labels, structures: {contextid}, place, over} = latest.current;
            if (latest.current.formOpen()) {
                return;
            }
            // Where there is no structure there is no list to look in.
            const lost = over ? labels.hubv2_import_lost : labels.hubv2_import_lost_first;
            /**
             * Tell that it ended, and show its structure to somebody who waited for it. Whoever closed the window is on something
             * else, and is taken nowhere.
             *
             * @param {*} answer The server's answer.
             * @param {boolean} late Whether the window was closed meanwhile.
             * @returns {void}
             */
            const imported = (answer: unknown, late: boolean): void => {
                const {frameworkid, competencycount} = (answer ?? {}) as {frameworkid?: number, competencycount?: number};
                const made = {frameworkid: Number(frameworkid ?? 0), count: Number(competencycount ?? 0), contextid, place};
                if (late) {
                    tellImported(made, () => sayWhere(made));
                    return;
                }
                say(doneWords(made));
                if (!latest.current.places.leaving()) {
                    latest.current.places.show(made.frameworkid, {from: 'structure', led: true});
                }
            };
            latest.current.openForm({
                formclass: IMPORT_FORM_CLASS,
                title: labels.central_frameworks_import_title,
                args: {contextid},
                submit: labels['core:import'],
                fits: true,
                rows: IMPORT_ROWS,
                words: {
                    sending: labels.central_frameworks_importing,
                    waiting: labels.hubv2_import_waiting,
                    leavetitle: labels.hubv2_import_leave_title,
                    leave: over ? labels.hubv2_import_leave : labels.hubv2_import_leave_first,
                    lost,
                    refusedlate: labels.hubv2_import_refusedlate,
                    // The server keeps the person's session then, so that nothing they do meets the structure half written.
                    ticked: {
                        box: 'updateexisting', waiting: labels.hubv2_import_waiting_update, leave: labels.hubv2_import_leave_update,
                    },
                },
                /**
                 * Keep the list saying that it goes on.
                 *
                 * @returns {Function} Call it once it ended.
                 */
                onLeft: () => leaveImport(tellLost),
                saved: imported,
            });
        };

        /**
         * Ask whether to delete a structure, and delete it. The one shown gives its place to the first the server lists, unless the
         * person has chosen another while it was being deleted.
         *
         * @param {object} target The structure.
         * @returns {void}
         */
        const remove = (target: StructureTarget): void => {
            const {id, shortname: name, visible} = target;
            latest.current.over?.askDeletion({
                kind: 'structure',
                name,
                /**
                 * Read whether core would delete it, and how many competencies it has. Where the one shown is used is read as well
                 * when that keeps it, and its way out is there once it is known.
                 *
                 * @returns {Promise} Resolves with what it involves.
                 */
                check: () => structureDeleteCheck(id).then((answer) => {
                    const {over} = latest.current;
                    if (!answer.candelete && over?.shownid === id) {
                        over.readUse();
                    }
                    return involvedOfStructure(answer);
                }),
                /**
                 * Delete it.
                 *
                 * @returns {Promise} Resolves with core's answer.
                 */
                remove: () => deleteStructure(id),
                /**
                 * Say that core is about to be asked.
                 *
                 * @returns {void}
                 */
                wrote: () => latest.current.over?.wrote(),
                /**
                 * Hiding it, and the lens over the one shown: another one's competencies are nowhere on the page.
                 *
                 * @param {object|null} involved What the server says of it.
                 * @returns {object} The ways out.
                 */
                ways: (involved) => {
                    const {over} = latest.current;
                    return {
                        hide: helpsToHide('structure', involved, visible) ? () => setVisibility(target, false) : null,
                        see: over && over.shownid === id && involved?.candelete === false ? over.seeUse() : null,
                    };
                },
                /**
                 * Say so, and show another in its place, or read the list again.
                 *
                 * @returns {void}
                 */
                done: () => {
                    const {labels, places, over} = latest.current;
                    say(labels.hubv2_fw_deleted);
                    if (over && over.shownid === id && !places.leaving()) {
                        places.show(0, {from: 'structure', led: true});
                    } else {
                        over?.relist();
                    }
                },
                /**
                 * Say that somebody else deleted it.
                 *
                 * @returns {void}
                 */
                gone: () => tellGone(target),
                /**
                 * Say that nobody answered.
                 *
                 * @returns {Promise} Resolves once told.
                 */
                unknown: () => tellUnknown(target, fill(latest.current.labels.hubv2_delete_unknown, name)),
                /**
                 * Tell why it was not deleted.
                 *
                 * @param {string} words The words.
                 * @returns {void}
                 */
                tell: (words) => tell(target, words, true, null),
            });
        };

        /**
         * Do what asks a service alone.
         *
         * @param {string} id The action.
         * @param {object|null} target The structure.
         * @returns {Promise} Resolves once it is over.
         */
        const others = async(id: ActionId, target: StructureTarget | null): Promise<void> => {
            const frameworks = await load('local_dimensions/central/frameworks');
            const {labels, over} = latest.current;
            if (id === 'fwexport' && target) {
                await frameworks.exportFramework(target.id);
            } else if (id === 'fwduplicate' && target) {
                await frameworks.duplicate(target.id);
                say(labels.hubv2_fw_duplicated);
                over?.relist();
            }
        };

        /**
         * Run an action.
         *
         * @param {string} id The action.
         * @param {object|null} target The structure.
         * @param {string|null} from The button of the bar that asked.
         * @returns {void}
         */
        const act: RunStructure = (id, target, from) => {
            if ((id === 'fwhide' || id === 'fwshow') && target) {
                setVisibility(target, id === 'fwshow');
                return;
            }
            if (id === 'fwimport') {
                openImport();
                return;
            }
            if (id === 'fwdelete') {
                // It asks, and says itself when it is at work.
                if (target) {
                    remove(target);
                }
                return;
            }
            const forms = id === 'fwnew' || ((id === 'fwedit' || id in SECTIONS) && target !== null);
            const work = forms ? openForm(id === 'fwnew' ? null : target, SECTIONS[id], from) : others(id, target);
            track('framework', work)
                .catch((error: unknown) => (target && isGone(error) ? tellGone(target) : notifyError(error)))
                .catch(notifyError);
        };
        return {run: act, tellMade: told};
    });
    useImported({
        /**
         * Whether the workspace is on the page.
         *
         * @returns {boolean} Whether it is.
         */
        here: () => !latest.current.places.leaving(),
        tell: tellMade,
    });
    return run;
};
