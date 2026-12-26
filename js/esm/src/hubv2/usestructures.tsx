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
 * The form opens in the workspace's own window, and a new structure in the same one; the import and the question before a
 * deletion are the Structures tab's (amd/src/central/frameworks.js). Every write asks for the right again, in the context the
 * structure lives in.
 *
 * Only what the tab must be drawn again for draws it: an edit of the structure shown, and another one to show. Hiding one
 * changes it where it stands, and the message about it undoes it. The writes of that go one after another, each to the state
 * that was asked for, so that a second press while the first is out ends where the person left it.
 *
 * The lists are as old as their reading, so any of these may meet a structure that somebody else deleted. That is said as it
 * is, and whatever still names it is read again.
 *
 * @module     local_dimensions/hubv2/usestructures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {load, notifyError} from './amd';
import type {BarPlace} from './barfocus';
import type {ActionId} from './commands';
import type {MoveWords} from './move';
import {isRefusal} from './moves';
import {track} from './pending';
import {setFrameworkVisibility} from './repository';
import {fill} from './strings';
import type {Labels} from './strings';
import type {StructureItem, Structures} from './types';
import type {Places} from './useplace';

/** The framework's form, which the classic view opens too, in core's dialogue. */
export const FRAMEWORK_FORM_CLASS = 'local_dimensions\\form\\framework_dynamic_form';

/** The structure something is done to. */
export type StructureTarget = Pick<StructureItem, 'id' | 'shortname'>;

/** The form in the window: a new structure's, or one's, open at its beginning or at a field. */
export type StructureForm = {
    formclass: string,
    title: string,
    args: Record<string, unknown>,
    section?: string,
    links?: ReactNode,
    // What is done with the server's answer. It may come after the person stopped waiting for it.
    saved: (answer: unknown) => void,
    // The form could not be read; answers whether that was told here.
    unread?: (error: unknown) => boolean,
};

/** What a workspace over a structure has, and the hub with none has not. */
export type StructuresOver = {
    // The structure shown.
    shownid: number,
    // Show it again as the server has it, with what the person opened; `from` is the button of the bar that asked.
    again: (from: BarPlace | null) => void,
    // A write of the workspace is about to go out.
    wrote: () => void,
    // A structure was hidden or shown.
    changed: (id: number, visible: boolean) => void,
    // Nobody knows what a structure is now: read again what the page says of it. Rejects when that cannot be read.
    reread: () => Promise<void>,
    // There is one more structure, or one less: the list, when it is open, reads its rows again.
    relist: () => void,
    // The structure shown is there no more: say so and show another.
    gone: () => void,
    // Say what became of one, with what undoes it.
    notify: (id: number, words: MoveWords, undo: (() => void) | null) => void,
};

/** What the actions need of where they are run. */
export type StructuresHost = {
    labels: Labels,
    structures: Structures,
    root: RefObject<HTMLElement | null>,
    places: Places,
    // Open the form's window, and whether one is open as of this moment.
    openForm: (form: StructureForm) => void,
    formOpen: () => boolean,
    over?: StructuresOver,
};

/** Run an action; `target` is null for those about no one structure, `from` the button of the bar that asked. */
export type RunStructure = (id: ActionId, target: StructureTarget | null, from: BarPlace | null) => void;

/** The codes of a refusal of a structure that is not there: the plugin's own, and core's. */
const GONE = ['framework_gone', 'invalidrecord'];

/** Where the form opens for the actions that ask for a part of it: the fields' names. */
const SECTIONS: Partial<Record<ActionId, string>> = {fwlevels: 'taxonomies[1]', fwscale: 'scaleid'};

/**
 * Whether a structure was refused because it is not there any more.
 *
 * @param {*} error What the request rejected with.
 * @returns {boolean} Whether it was.
 */
export const isGone = (error: unknown): boolean =>
    isRefusal(error) && GONE.includes(String((error as {errorcode?: string}).errorcode));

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
    const [run] = useState((): RunStructure => {
        let writing: Promise<void> | null = null;

        /**
         * Say something in the page.
         *
         * @param {string} words The words, a language string.
         * @param {string} type The message's type.
         * @returns {void}
         */
        const say = (words: string, type: 'success' | 'warning' = 'success'): void => {
            load('local_dimensions/central/toast').then((toast) => toast.add(words, {type})).catch(notifyError);
        };

        /**
         * Say that a structure is not there any more, and have what names it read again.
         *
         * @param {number} id The structure.
         * @returns {void}
         */
        const tellGone = (id: number): void => {
            const {labels, over} = latest.current;
            if (over && over.shownid === id) {
                over.gone();
            } else {
                say(labels.framework_gone, 'warning');
                over?.relist();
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
                    tellGone(target.id);
                } else if (isRefusal(error)) {
                    await notifyError(error);
                    await latest.current.over?.reread();
                } else {
                    await tellUnknown(target);
                }
                return;
            }
            const {labels, over} = latest.current;
            over?.changed(target.id, visible);
            const words = fill(visible ? labels.hubv2_fw_nowvisible : labels.hubv2_fw_nowhidden, target.shortname);
            over?.notify(target.id, {text: words, said: words, failed: false},
                undoing ? null : () => setVisibility(target, !visible, true));
        };

        /**
         * Say that nobody answered, once what the server has now was read, or that it could not be.
         *
         * @param {object} target The structure.
         * @returns {Promise} Resolves once told.
         */
        const tellUnknown = async(target: StructureTarget): Promise<void> => {
            const {labels, over} = latest.current;
            const lost = fill(labels.hubv2_fw_visibilityunknown, target.shortname);
            const words = await Promise.resolve(over?.reread()).then(() => lost, () => `${lost} ${labels.hubv2_unread}`);
            over?.notify(target.id, {text: words, said: words, failed: true}, null);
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
            writing = track('framework', (writing ?? Promise.resolve()).then(() => write(target, visible, undoing)))
                .catch(notifyError);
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
            const [frameworks, toast] = await Promise.all([
                load('local_dimensions/central/frameworks'),
                load('local_dimensions/central/toast'),
            ]);
            // Another press may have opened it while the modules were on their way.
            if (latest.current.formOpen()) {
                return;
            }
            frameworks.listenForScale();
            const {labels, structures: {contextid, canscalespage, scalesurl}} = latest.current;
            latest.current.openForm({
                formclass: FRAMEWORK_FORM_CLASS,
                title: target ? labels.central_frameworks_edit : labels.central_frameworks_new,
                args: target ? {id: target.id} : {id: 0, contextid},
                section,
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
                        tellGone(target.id);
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
                    const {root, places, over} = latest.current;
                    // The tab may have gone on to another structure meanwhile.
                    if (!root.current) {
                        return;
                    }
                    if (!target) {
                        places.show(Number((answer as {frameworkid?: number} | null)?.frameworkid ?? 0), {from: 'structure'});
                    } else if (over && over.shownid === target.id) {
                        over.again(from);
                    }
                },
            });
        };

        /**
         * Delete a structure once the person agreed. The one shown gives its place to the first the server lists.
         *
         * @param {object} target The structure.
         * @returns {Promise} Resolves once it is over.
         */
        const remove = async(target: StructureTarget): Promise<void> => {
            const frameworks = await load('local_dimensions/central/frameworks');
            if (!await frameworks.confirmDelete({id: target.id, name: target.shortname})) {
                return;
            }
            const {labels, places, over} = latest.current;
            say(labels.hubv2_fw_deleted);
            if (over && over.shownid === target.id) {
                places.show(0, {from: 'structure'});
            } else {
                over?.relist();
            }
        };

        /**
         * Do what asks core's dialogues or its services.
         *
         * @param {string} id The action.
         * @param {object|null} target The structure.
         * @returns {Promise} Resolves once it is over, or its dialogue is on its way.
         */
        const others = async(id: ActionId, target: StructureTarget | null): Promise<void> => {
            const frameworks = await load('local_dimensions/central/frameworks');
            const {labels, structures: {contextid}, places, over} = latest.current;
            if (id === 'fwimport') {
                await frameworks.importFramework(contextid, (made: number) => places.show(made, {from: 'structure'}));
            } else if (id === 'fwexport' && target) {
                await frameworks.exportFramework(target.id);
            } else if (id === 'fwduplicate' && target) {
                await frameworks.duplicate(target.id);
                say(labels.hubv2_fw_duplicated);
                over?.relist();
            } else if (id === 'fwdelete' && target) {
                await remove(target);
            }
        };

        return (id, target, from) => {
            if ((id === 'fwhide' || id === 'fwshow') && target) {
                setVisibility(target, id === 'fwshow');
                return;
            }
            const forms = id === 'fwnew' || ((id === 'fwedit' || id in SECTIONS) && target !== null);
            const work = forms ? openForm(id === 'fwnew' ? null : target, SECTIONS[id], from) : others(id, target);
            // A deletion asks, and the page is not busy while a person makes up their mind; its requests say so themselves.
            (id === 'fwdelete' ? work : track('framework', work))
                .catch((error: unknown) => (target && isGone(error) ? tellGone(target.id) : notifyError(error)))
                .catch(notifyError);
        };
    });
    return run;
};
