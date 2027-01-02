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
 * core/form-autocomplete datasource for the person who is given a role over a template's cohorts.
 *
 * Searches via local_dimensions_search_cohort_role_users (template read from the select's
 * data-templateid): whoever has a plan of the template can hold a role over its cohorts, and the
 * participants' picker (user_datasource.js) leaves those people out.
 *
 * @module     local_dimensions/central/role_user_datasource
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {processResults as labelUsers, search} from 'local_dimensions/central/user_datasource';

/**
 * Search the people who can be given a role.
 *
 * @param {String} selector The originating select's selector.
 * @param {String} query The user's search text.
 * @param {Function} success Callback receiving the raw user list, or an overflow-notice string.
 * @param {Function} failure Callback receiving an error.
 * @return {Promise<void>}
 */
export const transport = (selector, query, success, failure) =>
    search('local_dimensions_search_cohort_role_users', selector, query, success, failure);

/**
 * Map users to autocomplete {value, label} pairs, as the participants' picker does.
 *
 * @param {String} selector Unused (autocomplete contract).
 * @param {Array|String} results Raw users from transport(), or an overflow-notice string.
 * @return {Array|String}
 */
export const processResults = (selector, results) => labelUsers(selector, results);
