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
 * The only module of the Learning plans tab that names a web service. Each call is given up after PATIENCE, as the canvas's are.
 *
 * @module     local_dimensions/plans/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {call} from '../hubv2/repository';
import type {BrowsedItem, FoundItem, Page, Structure} from './addlists';
import type {
    AddAnswer, DetailAnswer, DuplicateAnswer, ListPage, ListRequest, PlaceAnswer, RemoveAnswer, SearchAnswer, SearchRequest, Spot,
    VisibilityAnswer,
} from './types';

// The places a template may live in are the other tab's to search, and where a competency is used is told to both alike.
export {CATEGORY_PAGE, readUsage, searchCategories} from '../hubv2/repository';

/**
 * A page of the templates.
 *
 * @param {object} request What is asked.
 * @returns {Promise} Resolves with the page.
 */
export const listTemplates = (request: ListRequest): Promise<ListPage> => call('local_dimensions_list_templates', request);

/**
 * The templates a text finds, and the competencies of those templates.
 *
 * @param {object} request What is asked.
 * @returns {Promise} Resolves with what was found.
 */
export const searchTemplates = (request: SearchRequest): Promise<SearchAnswer> =>
    call('local_dimensions_search_templates', request);

/**
 * A template.
 *
 * @param {number} templateid The template.
 * @param {number} contextid Where the viewer is, 0 for the whole site: a hidden category's open from its own list alone.
 * @returns {Promise} Resolves with the answer.
 */
export const getTemplate = (templateid: number, contextid: number): Promise<DetailAnswer> =>
    call('local_dimensions_get_template', {templateid, contextid});

/**
 * Hide a template, or show it.
 *
 * @param {number} templateid The template.
 * @param {boolean} visible What it is to be.
 * @returns {Promise} Resolves with what was written.
 */
export const setVisibility = (templateid: number, visible: boolean): Promise<VisibilityAnswer> =>
    call('local_dimensions_set_template_visibility', {templateid, visible});

/**
 * Copy a template.
 *
 * @param {number} templateid The template.
 * @returns {Promise} Resolves with the copy's id, and whether its due date was left out.
 */
export const duplicateTemplate = (templateid: number): Promise<DuplicateAnswer> =>
    call('local_dimensions_duplicate_template', {templateid});

/**
 * Put a competency of a template between two others.
 *
 * @param {number} templateid The template.
 * @param {number} competencyid The one that moves.
 * @param {object} spot Where to.
 * @param {Array} expected The whole order this is made over, for the undo of a move: over another nothing is written. None for any.
 * @returns {Promise} Resolves with what became of it, and the order.
 */
export const placeCompetency = (templateid: number, competencyid: number, {after, before}: Spot, expected: number[]):
Promise<PlaceAnswer> => call('local_dimensions_place_template_competency',
    {templateid, competencyid, afterid: after, beforeid: before, expected: expected.join()});

/**
 * Take competencies out of a template.
 *
 * @param {number} templateid The template.
 * @param {Array} competencyids The competencies, 100 at the most.
 * @returns {Promise} Resolves with where each was, and the order.
 */
export const removeCompetencies = (templateid: number, competencyids: number[]): Promise<RemoveAnswer> =>
    call('local_dimensions_remove_template_competencies', {templateid, competencyids});

/**
 * Add competencies to a template, at the end of its order.
 *
 * @param {number} templateid The template.
 * @param {Array} competencyids The competencies, 100 at the most.
 * @returns {Promise} Resolves with what became of each, and the order.
 */
export const addCompetencies = (templateid: number, competencyids: number[]): Promise<AddAnswer> =>
    call('local_dimensions_add_template_competencies', {templateid, competencyids});

/**
 * Put a competency back into a template.
 *
 * @param {number} templateid The template.
 * @param {number} competencyid The competency.
 * @param {object} spot Where it was.
 * @returns {Promise} Resolves with what became of it, and the order.
 */
export const putBackCompetency = (templateid: number, competencyid: number, {after, before}: Spot): Promise<AddAnswer> =>
    call('local_dimensions_add_template_competencies',
        {templateid, competencyids: [competencyid], afterid: after, beforeid: before});

/**
 * The structures a template may take competencies from.
 *
 * @param {number} templateid The template.
 * @returns {Promise} Resolves with them.
 */
export const listStructures = (templateid: number): Promise<{items: Structure[]}> =>
    call('local_dimensions_list_template_structures', {templateid});

/**
 * A page of a level of a structure, or of what a text finds in it.
 *
 * @param {object} request What is asked.
 * @returns {Promise} Resolves with the page.
 */
export const browseCompetencies = (request: {
    frameworkid: number, parentid: number, query: string, limitfrom: number, limitnum: number,
}): Promise<Page<BrowsedItem>> => call('local_dimensions_browse_competencies', request);

/**
 * A page of what a text finds in every structure a template may take from.
 *
 * @param {object} request What is asked.
 * @returns {Promise} Resolves with the page.
 */
export const searchCompetencies = (request: {
    templateid: number, query: string, limitfrom: number, limitnum: number,
}): Promise<Page<FoundItem>> => call('local_dimensions_search_competencies', request);
