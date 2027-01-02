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
 * Copying a template, and the order of its competencies.
 *
 * A copy cannot be undone, so its press is taken once: a second one while it is made is none. Core counts a competency's new place
 * from the order before it, so the moves of a template go one after the other, each from what was read after the last, and what is
 * shown is what came and never what was asked for.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import {track} from '../hubv2/pending';
import {fill, fillObject} from '../hubv2/strings';
import {takeMade} from './arrival';
import type {ArrivalHost} from './arrival';
import {duplicateTemplate, moveCompetency} from './repository';
import type {TemplateDetail} from './types';
import type {Hold} from './useworking';

/** What the hook works with. */
export type WritesHost = ArrivalHost & {
    // Says something to a screen reader (useannouncer.ts).
    say: (message: string) => void,
    // Counts a write until what became of it was told (useworking.ts).
    hold?: Hold,
};

/** What writes. */
export type Writes = {
    duplicate: (id: number) => void,
    // Move a competency of the open template by one place, or to where another one is.
    moveBy: (competency: number, step: -1 | 1) => void,
    moveTo: (competency: number, other: number) => void,
};

/**
 * What copies and moves.
 *
 * @param {Function} at What it works with, as of now.
 * @returns {object} It.
 */
const createWrites = (at: () => WritesHost): Writes => {
    const copying = new Set<number>();

    /**
     * Copy a template.
     *
     * @param {number} id The template.
     * @returns {Promise<void>}
     */
    const copy = async(id: number): Promise<void> => {
        const {plans, notice, labels} = at();
        const token = plans.token();
        notice.end();
        try {
            const made = await duplicateTemplate(id);
            const nodate = made.duedatecleared ? ` ${labels.hubplans_duplicated_nodate}` : '';
            /**
             * What is said of it.
             *
             * @param {string} name What it is called.
             * @returns {string} The words.
             */
            const words = (name: string): string => fill(labels.hubplans_duplicated, name) + nodate;
            await takeMade(at(), {id: made.id, token, filtered: true, words});
        } catch (error) {
            notifyError(error);
            // With no answer there may be a copy all the same.
            plans.readList();
        }
    };

    /**
     * The open template's competencies as they are, or as they are read now once another one is open.
     *
     * @param {number} id The template.
     * @returns {Promise} Resolves with the template, null when it cannot be read.
     */
    const current = async(id: number): Promise<TemplateDetail | null> => {
        const {plans} = at();
        const {detail} = plans.now().detail;
        if (detail?.template.id === id) {
            return detail;
        }
        const outcome = await plans.readTemplate(id);
        return outcome.kind === 'read' ? outcome.detail : null;
    };

    /**
     * Move a competency of the open template, in its turn.
     *
     * @param {number} competency The competency.
     * @param {Function} target The one whose place it takes, by the order as it is then; undefined for none.
     * @returns {void}
     */
    const move = (competency: number, target: (ids: number[]) => number | undefined): void => {
        const {plans, notice, labels, say, hold = (task) => task} = at();
        const {id} = plans.now().detail;
        notice.end();
        hold(track('planorder', plans.laneOf(id).run(async(live) => {
            const before = await current(id);
            const other = before ? target(before.competencies.map((row) => row.id)) : undefined;
            if (other === undefined || other === competency || !live()) {
                return;
            }
            let written = true;
            try {
                await moveCompetency(id, competency, other);
            } catch (error) {
                written = false;
                notifyError(error);
            }
            const outcome = await plans.readTemplate(id, true);
            const ids = outcome.kind === 'read' ? outcome.detail.competencies.map((row) => row.id) : [];
            if (written && ids.includes(competency)) {
                say(fillObject(labels.hubplans_position, {at: String(ids.indexOf(competency) + 1), of: String(ids.length)}));
            }
        }, id))).catch(notifyError);
    };

    return {
        /**
         * Copy a template, unless it is being copied.
         *
         * @param {number} id The template.
         * @returns {void}
         */
        duplicate: (id) => {
            if (copying.has(id)) {
                return;
            }
            copying.add(id);
            const {hold = (task) => task} = at();
            hold(track('plancopy', copy(id))).finally(() => copying.delete(id)).catch(notifyError);
        },
        /**
         * Move a competency up or down.
         *
         * @param {number} competency The competency.
         * @param {number} step By how much.
         * @returns {void}
         */
        moveBy: (competency, step) => move(competency, (ids) => ids[ids.indexOf(competency) + step]),
        /**
         * Move a competency to where another one is.
         *
         * @param {number} competency The competency.
         * @param {number} other The other one.
         * @returns {void}
         */
        moveTo: (competency, other) => move(competency, (ids) => ids.find((id) => id === other)),
    };
};

/**
 * Copy templates and order their competencies.
 *
 * @param {object} host What the hook works with.
 * @returns {object} What does it, the same on every draw.
 */
export const useWrites = (host: WritesHost): Writes => {
    const latest = useRef(host);
    latest.current = host;
    return useMemo(() => createWrites(() => latest.current), []);
};
