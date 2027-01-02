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
 * Hiding a template and showing it, with the offer to undo that.
 *
 * The row and the title change at once, marked busy. Then the service writes, the template is read again, and the message says what
 * it is now, by that reading. The writes of one template go one after the other, and only the last thing the page wrote is told.
 * Before an undo writes, the template is read: what somebody else made of it meanwhile is theirs, and is left.
 *
 * A write that is refused puts the row back. One that nobody answered may be done or not, so the message says that it is not known,
 * and the row what is read next.
 *
 * Core's hourly task gives a plan to every member of a template's cohorts who has none, whatever the reason, once the template is
 * visible and was changed: a message about one that is shown says so where that can be.
 *
 * @module     local_dimensions/plans/usevisibility
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import {isMac, spokenShortcut} from '../hubv2/commands';
import {isRefusal} from '../hubv2/moves';
import {track} from '../hubv2/pending';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {getTemplate, setVisibility} from './repository';
import {placeOf} from './store';
import type {TemplateDetail} from './types';
import type {Notices} from './usenotice';
import type {Plans} from './useplans';
import type {Hold} from './useworking';

/** What the hook works with. */
export type VisibilityHost = {
    labels: Labels,
    plans: Plans,
    notice: Notices,
    // Gives a template's row the focus, as the button that undoes goes.
    back: (id: number) => unknown,
    // Counts a write until what became of it was told (useworking.ts).
    hold?: Hold,
};

/** A template by its id, and what it is called. */
export type Named = {id: number, name: string};

/** The code of a refusal of a template that is not there, or that the viewer may not be told of. */
const GONE = 'template_gone';

/**
 * What is said of a template that was hidden or shown.
 *
 * @param {object} labels The labels.
 * @param {string} name What it is called.
 * @param {boolean} visible What it is now.
 * @param {object|null} detail The template as it was read after that, null when it could not be.
 * @returns {string} The words.
 */
export const visibilityWords = (labels: Labels, name: string, visible: boolean, detail: TemplateDetail | null): string => {
    if (!visible) {
        return fill(labels.hubplans_nowhidden, name);
    }
    const gives = detail !== null && detail.counts.cohorts > 0 && !detail.template.past;
    return fill(labels.hubplans_nowvisible, name) + (gives ? ` ${labels.hubplans_cohortsget}` : '');
};

/**
 * What hides templates and shows them.
 *
 * @param {Function} at What it works with, as of now.
 * @returns {Function} It.
 */
const createVisibility = (at: () => VisibilityHost): ((template: Named, visible: boolean) => void) => {
    let writes = 0;

    /**
     * Whether a template is still what an undo would take back.
     *
     * @param {object} template The template.
     * @param {boolean} visible What the undo makes of it.
     * @returns {Promise<boolean>} Whether it is; what else there is to say of it is said.
     */
    const stands = async({id, name}: Named, visible: boolean): Promise<boolean> => {
        const {plans, notice, labels} = at();
        try {
            const answer = await getTemplate(id, placeOf(plans.now().list.asked.scope));
            if (answer.found && answer.template.visible !== visible) {
                return true;
            }
            if (answer.found) {
                notice.tell({text: fill(labels.hubplans_notundone, name), failed: true});
            }
        } catch (error) {
            // Nothing was written, and the offer is over: what there is, is read again.
            notifyError(error);
        }
        return false;
    };

    /**
     * Hide a template or show it, in its turn.
     *
     * @param {object} template The template.
     * @param {boolean} visible What it is to be.
     * @param {boolean} undoing Whether that undoes what was done before.
     * @returns {void}
     */
    const write = (template: Named, visible: boolean, undoing: boolean): void => {
        const {id, name} = template;
        const serial = ++writes;
        const {plans, notice, labels, back, hold = (task) => task} = at();
        const turn = notice.end();
        plans.change({type: 'flies', id, visible, serial});
        /**
         * Give its row the focus.
         *
         * @returns {void}
         */
        const toRow = (): void => {
            back(id);
        };
        /**
         * Take it back.
         *
         * @returns {void}
         */
        const undo = (): void => write(template, !visible, true);
        /**
         * Write it, and say what became of it.
         *
         * @param {Function} live Whether anybody is there still.
         * @returns {Promise<void>}
         */
        const go = async(live: () => boolean): Promise<void> => {
            if (undoing && !await stands(template, visible)) {
                plans.change({type: 'landed', id, serial, visible: null});
                await plans.readTemplate(id, true);
                return;
            }
            if (!live()) {
                return;
            }
            let done = false;
            try {
                done = (await setVisibility(id, visible)).success;
            } catch (error) {
                if (isRefusal(error)) {
                    plans.change({type: 'landed', id, serial, visible: null});
                    if ((error as {errorcode?: string}).errorcode !== GONE) {
                        notifyError(error);
                    }
                    await plans.readTemplate(id, true);
                    return;
                }
                at().notice.tell({text: fill(labels.hubplans_visibility_unknown, name), failed: true, back: toRow});
                await plans.readTemplate(id, true);
                plans.change({type: 'landed', id, serial, visible: null});
                plans.wrote();
                return;
            }
            plans.change({type: 'landed', id, serial, visible: done ? visible : null});
            plans.wrote();
            const outcome = await plans.readTemplate(id, true);
            if (outcome.kind === 'gone' || !at().notice.isLast(turn) || !live()) {
                return;
            }
            const detail = outcome.kind === 'read' ? outcome.detail : null;
            // By that reading: another person may have changed it again since, and then there is nothing of ours to undo.
            const now = detail?.template.visible ?? visible;
            at().notice.tell({
                text: visibilityWords(labels, detail?.template.shortname ?? name, now, detail),
                back: toRow,
                ...(undoing || now !== visible ? {} : {
                    undo,
                    more: fill(labels.hubv2_undo_key, spokenShortcut({key: 'Z', mod: true}, isMac())),
                }),
            });
        };
        hold(track('planvisibility', plans.laneOf(id).run(go, id))).catch(notifyError);
    };
    return (template, visible) => write(template, visible, false);
};

/**
 * Hide templates and show them.
 *
 * @param {object} host What the hook works with.
 * @returns {Function} Takes a template and whether it is to be visible. The same on every draw.
 */
export const useVisibility = (host: VisibilityHost): ((template: Named, visible: boolean) => void) => {
    const latest = useRef(host);
    latest.current = host;
    return useMemo(() => createVisibility(() => latest.current), []);
};
