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
 * Where the tab is, for the page: a place chosen in the bar as the list's scope, and what the page keeps of where the store has
 * gone to, in the pane, the address and the saved preference (amd/src/central/plans.js keepPlace()).
 *
 * The page is told once the store is there and never before, so that a place that was refused is written nowhere. It is told of a
 * place only when that is another: the context is the other tab's too, and the whole site leaves it as it is.
 *
 * @module     local_dimensions/plans/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {load, notifyError} from '../hubv2/amd';
import type {PlansTabModule} from '../hubv2/amd';
import type {ContextChoice} from '../hubv2/ContextPicker';
import type {CategoryHit} from '../hubv2/types';
import type {PlansProps} from './props';
import {sameScope} from './store';
import type {Scope, State} from './types';

/** What the page is told. */
type Kept = Parameters<PlansTabModule['keepPlace']>[0];

/** The place. */
export type Place = {
    // The scope of a choice of the bar's; null for a category whose context the search did not tell.
    scopeOf: (choice: ContextChoice) => Scope | null,
    // Keep where the store is.
    keep: (state: State) => void,
};

/**
 * The category of a scope, as the page's own line draws it.
 *
 * @param {object} scope The scope.
 * @param {object} known The categories that were chosen, by their contexts.
 * @returns {object} It; one the page opened with has no numbers.
 */
const categoryOf = ({contextid, context: {id, name, path, hidden}}: Extract<Scope, {contextid: number}>,
    known: Map<number, CategoryHit>): CategoryHit =>
    known.get(contextid) ?? {id, name: path || name, ownname: name, hidden, frameworkcount: -1, templatecount: -1, contextid};

/**
 * Where the tab is.
 *
 * @param {object} props The page's.
 * @returns {object} It, the same on every draw.
 */
export const usePlace = ({context, sitecontextid, start}: Pick<PlansProps, 'context' | 'sitecontextid' | 'start'>): Place => {
    const last = useRef(start.asked.scope);
    const known = useRef(new Map<number, CategoryHit>());
    return useMemo(() => ({
        /**
         * The scope of a choice.
         *
         * @param {object} choice The choice.
         * @returns {object|null} It.
         */
        scopeOf: (choice) => {
            if (choice.type === 'system') {
                return {kind: 'context', contextid: sitecontextid,
                    context: {...context, type: 'system', id: 0, name: '', path: '', hidden: false, needscategory: false}};
            }
            const {id, ownname, name, hidden, contextid} = choice.category;
            if (contextid === undefined) {
                return null;
            }
            known.current.set(contextid, choice.category);
            return {kind: 'context', contextid,
                context: {...context, type: 'coursecat', id, name: ownname, path: name, hidden, needscategory: false}};
        },
        /**
         * Keep where the store is.
         *
         * @param {object} state The store.
         * @returns {void}
         */
        keep: ({detail: {id: templateid}, list: {asked: {scope}}}) => {
            const another = !sameScope(scope, last.current);
            last.current = scope;
            /**
             * What the page is told.
             *
             * @returns {object} It.
             */
            const kept = (): Kept => {
                if (!another || scope.kind === 'locked') {
                    return {templateid};
                }
                return scope.kind === 'whole' ? {templateid, whole: true} : {templateid, contexttype: scope.context.type,
                    category: scope.context.type === 'system' ? null : categoryOf(scope, known.current)};
            };
            const told = kept();
            load('local_dimensions/central/plans').then((page) => page.keepPlace(told)).catch(notifyError);
        },
    }), []);
};
