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
 * What the window that adds competencies reads: the structures offered, the open levels of each one's tree, and what a text finds.
 *
 * A text of two characters or more is looked for once it has rested, or at once by Enter; until its answer comes what was shown
 * stays. Every tree stays as it was left, with its open branches, while the window is open. An answer goes to the list it was asked
 * for: one that comes after its text was replaced changes nothing of what is shown.
 *
 * @module     local_dimensions/plans/useaddlists
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {notifyError} from '../hubv2/amd';
import {isRefusal, reasonOf} from '../hubv2/moves';
import {track} from '../hubv2/pending';
import {PAGE, QUERY_LEAST, UNREAD, firstStructure, keyOf, leftOf, withPage} from './addlists';
import type {Asked, BrowsedItem, Choice, FoundItem, List, Page, Structure} from './addlists';
import {DEBOUNCE_MS} from './useplansearch';

/** The requests of the lists, as the services take them. */
export type ListRequests = {
    // Local_dimensions_list_template_structures.
    structures: (templateid: number) => Promise<{items: Structure[]}>,
    // Local_dimensions_browse_competencies: a level of one structure, or a text in it.
    browse: (request: {frameworkid: number, parentid: number, query: string, limitfrom: number, limitnum: number}
    ) => Promise<Page<BrowsedItem>>,
    // Local_dimensions_search_competencies with a template: a text in every structure offered.
    search: (request: {templateid: number, query: string, limitfrom: number, limitnum: number}) => Promise<Page<FoundItem>>,
};

/** What there is of the lists. */
export type AddLists = {
    // The structures offered, null until they came; and why they did not, as in a list.
    structures: Structure[] | null,
    structuresfailed: string | null,
    text: string,
    // Whether a text is searched for, and where: the structure of the tree, or the one the search is narrowed to, 0 for every one.
    searching: boolean,
    structure: number,
    lists: Record<string, List>,
    open: Set<number>,
    // The list that is shown, null for none yet; and whether another one is waited for meanwhile.
    shown: Asked | null,
    waiting: boolean,
};

/** What is asked of them. */
export type AddListsWays = {
    type: (text: string) => void,
    // Look for the text now.
    enter: () => void,
    choose: (structure: number) => void,
    // Read a list on, or again after it failed.
    more: (asked: Asked) => void,
    toggle: (choice: Choice) => void,
    // Read the structures again.
    again: () => void,
};

/** The same, as it is kept. */
type Kept = {
    structures: Structure[] | null, structuresfailed: string | null, text: string,
    // The text that is looked for, and where; the structure whose tree is shown without one.
    query: string, narrowed: number, structure: number,
    lists: Record<string, List>, open: Set<number>,
};

/**
 * A text as it is searched for, empty for one that is too short.
 *
 * @param {string} text What is in the field.
 * @returns {string} The text.
 */
const queryOf = (text: string): string => ([...text.trim()].length < QUERY_LEAST ? '' : text.trim());

/**
 * Why a reading brought nothing.
 *
 * @param {*} error What it rejected with.
 * @returns {string} The server's words for a refusal, empty for no answer.
 */
const whyOf = (error: unknown): string => (isRefusal(error) ? reasonOf(error) : '');

/**
 * What the state asks to be shown.
 *
 * @param {object} kept The state.
 * @returns {object|null} The list, null while no structure is known.
 */
const wantedOf = ({query, narrowed, structure}: Kept): Asked | null => {
    if (query !== '') {
        return {kind: 'search', structure: narrowed, query};
    }
    return structure > 0 ? {kind: 'level', structure, parent: 0} : null;
};

/**
 * The lists.
 *
 * @param {object} requests What asks the server.
 * @param {number} templateid The template.
 * @param {Array} competencies Its competencies, which say what structure to begin with.
 * @returns {object} What there is, and what is asked of it, the latter the same on every draw.
 */
export const useAddLists = (requests: ListRequests, templateid: number, competencies: {frameworkid: number}[]
): AddLists & AddListsWays => {
    const [kept, draw] = useState<Kept>({
        structures: null, structuresfailed: null, text: '', query: '', narrowed: 0, structure: 0, lists: {}, open: new Set(),
    });
    const now = useRef(kept);
    const latest = useRef({requests, competencies});
    latest.current = {requests, competencies};

    const ways = useMemo((): AddListsWays & {rest: () => void, start: (asked: Asked) => void} => {
        /**
         * Change what is kept.
         *
         * @param {object} change What changes.
         * @returns {void}
         */
        const put = (change: Partial<Kept>): void => {
            now.current = {...now.current, ...change};
            draw(now.current);
        };
        /**
         * Keep a list.
         *
         * @param {string} key Its key.
         * @param {object} list It.
         * @returns {void}
         */
        const set = (key: string, list: List): void => put({lists: {...now.current.lists, [key]: list}});

        /**
         * Ask for a page.
         *
         * @param {object} asked Which list's.
         * @param {number} limitfrom After how many.
         * @returns {Promise} Resolves with it.
         */
        const ask = async(asked: Asked, limitfrom: number): Promise<Page<Choice>> => {
            const {browse, search} = latest.current.requests;
            const names = new Map((now.current.structures ?? []).map(({id, name}) => [id, name]));
            if (asked.kind === 'search' && asked.structure === 0) {
                const page = await search({templateid, query: asked.query, limitfrom, limitnum: PAGE});
                return {...page, items: page.items.map(({frameworkid, frameworktag, ...item}) => ({
                    ...item, haschildren: false, structure: frameworkid, structurename: names.get(frameworkid) ?? frameworktag,
                }))};
            }
            const of = asked.kind === 'search' ? {parentid: 0, query: asked.query} : {parentid: asked.parent, query: ''};
            const page = await browse({frameworkid: asked.structure, ...of, limitfrom, limitnum: PAGE});
            return {...page, items: page.items.map((item) => ({
                ...item, structure: asked.structure, structurename: names.get(asked.structure) ?? '',
            }))};
        };

        /**
         * Read a list on, unless it is being read or is all here.
         *
         * @param {object} asked Which.
         * @returns {void}
         */
        const more = (asked: Asked): void => {
            const key = keyOf(asked);
            const list = now.current.lists[key] ?? UNREAD;
            if (list.reading || (list.total !== null && leftOf(list) === 0)) {
                return;
            }
            set(key, {...list, reading: true, failed: null});
            track('planadd', ask(asked, list.given)).then((page) => set(key, withPage(now.current.lists[key], page)),
                (error: unknown) => set(key, {...now.current.lists[key], reading: false, failed: whyOf(error)})).catch(notifyError);
        };

        /**
         * Read the structures.
         *
         * @returns {void}
         */
        const again = (): void => {
            put({structuresfailed: null});
            track('planadd', latest.current.requests.structures(templateid)).then(({items}) => {
                if (now.current.structures === null) {
                    put({structures: items, structure: firstStructure(items, latest.current.competencies)});
                }
                return undefined;
            }, (error: unknown) => (now.current.structures === null ? put({structuresfailed: whyOf(error)}) : undefined))
                .catch(notifyError);
        };

        return {
            /**
             * Take what is typed. Without a text the tree is back at once, of the structure the search was narrowed to.
             *
             * @param {string} text It.
             * @returns {void}
             */
            type: (text) => {
                const {query, narrowed, structure} = now.current;
                put({text, query: queryOf(text) === '' ? '' : query, ...(queryOf(text) === '' && narrowed > 0
                    ? {structure: narrowed, narrowed: 0} : {narrowed, structure})});
            },
            /**
             * Look for the text that is there.
             *
             * @returns {void}
             */
            rest: () => {
                const {query, text} = now.current;
                if (queryOf(text) !== query) {
                    put({query: queryOf(text)});
                }
            },
            /**
             * Look for it without waiting, and again when that had failed.
             *
             * @returns {void}
             */
            enter: () => {
                const query = queryOf(now.current.text);
                put({query});
                const wanted = wantedOf(now.current);
                if (query !== '' && wanted && typeof now.current.lists[keyOf(wanted)]?.failed === 'string') {
                    more(wanted);
                }
            },
            /**
             * Show another structure, or narrow the search to it.
             *
             * @param {number} id The structure, 0 for every one.
             * @returns {void}
             */
            choose: (id) => put(queryOf(now.current.text) === '' ? {structure: id} : {narrowed: id}),
            /**
             * Begin a list of which nothing came yet.
             *
             * @param {object} asked Which.
             * @returns {void}
             */
            start: (asked) => {
                if ((now.current.lists[keyOf(asked)]?.total ?? null) === null) {
                    more(asked);
                }
            },
            more,
            /**
             * Open a branch, which is read the first time, or close it.
             *
             * @param {object} choice The competency.
             * @returns {void}
             */
            toggle: (choice) => {
                const open = new Set(now.current.open);
                if (!open.delete(choice.id)) {
                    open.add(choice.id);
                }
                put({open});
                const asked: Asked = {kind: 'level', structure: choice.structure, parent: choice.id};
                if (open.has(choice.id) && (now.current.lists[keyOf(asked)]?.total ?? null) === null) {
                    more(asked);
                }
            },
            again,
        };
    }, [templateid]);

    useEffect(() => {
        ways.again();
    }, [ways]);
    const {text} = kept;
    useEffect(() => {
        const timer = window.setTimeout(ways.rest, DEBOUNCE_MS);
        return () => window.clearTimeout(timer);
    }, [text, ways]);

    const wanted = wantedOf(kept);
    const wantedkey = wanted ? keyOf(wanted) : '';
    useEffect(() => {
        if (wanted) {
            ways.start(wanted);
        }
    }, [wantedkey, ways]);

    // What was shown stays until a search has its answer. A tree has its own grey lines, since another structure's rows under this
    // one's name would be taken for its own.
    const last = useRef<Asked | null>(null);
    const list = kept.lists[wantedkey];
    const isanswered = list !== undefined && (list.total !== null || list.failed !== null);
    const shown = wanted?.kind === 'search' && !isanswered ? last.current ?? wanted : wanted;
    useEffect(() => {
        last.current = shown;
    });
    const searching = queryOf(text) !== '';
    return {
        structures: kept.structures, structuresfailed: kept.structuresfailed, text, searching,
        structure: searching ? kept.narrowed : kept.structure, lists: kept.lists, open: kept.open, shown,
        waiting: searching && (queryOf(text) !== kept.query || !isanswered), ...ways,
    };
};
