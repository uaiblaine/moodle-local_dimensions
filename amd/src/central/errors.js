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
 * Network-aware error routing for the Competency hub.
 *
 * A transport failure (offline, dropped connection, timeout) rejects a core/ajax call, including
 * core/templates' core_output_load_template_with_dependencies, with a bare string rather than an
 * error object, and core's REST helper (core/fetch) with fetch's own TypeError. core/notification's
 * exception() renders those as a dialogue with an "undefined" title or a raw technical text.
 * Connectivity drops therefore get a dismissible toast instead, while application errors keep the
 * exception dialogue.
 *
 * A 4xx answer is the server refusing the request, not a lost connection: it keeps the dialogue. Both
 * core/ajax and core/fetch reject a non-2xx answer with its bare status text, and, over HTTP/2, with an
 * empty string whatever the status, so a refusal cannot always be told from a drop.
 *
 * @module     local_dimensions/central/errors
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Notification from 'core/notification';
import Prefetch from 'core/prefetch';
import {add as addToast} from 'local_dimensions/central/toast';
import {getString} from 'core/str';

// What says that the connection was lost cannot wait for it: the words and core's message template come with the page.
Prefetch.prefetchStrings('local_dimensions', ['errornetwork']);
Prefetch.prefetchTemplates(['core/local/toast/message']);

/**
 * Whether a TypeError is fetch's own transport failure rather than a script fault.
 *
 * Fetch rejects with a TypeError whose message differs per engine: 'Failed to fetch' (Chromium),
 * 'NetworkError when attempting to fetch resource.' (Firefox) and 'Load failed' (Safari). A bare TypeError
 * from a script fault is an application error and keeps the exception dialogue.
 *
 * @param {Object} error The rejection value.
 * @return {Boolean} True when the error is a fetch transport failure.
 */
const isFetchFailure = (error) => {
    if (!(error instanceof TypeError) || typeof error.message !== 'string') {
        return false;
    }
    return ['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'].includes(error.message);
};

/**
 * @type {String[]} The bare strings that say the request was lost on the way: jQuery's own words for a timeout, an
 * aborted request and a failed one, and the status texts of a request timeout or of a 5xx of a balancer or a
 * gateway, in the spellings Apache and nginx send. Any other text is what the server said when it refused.
 */
const TRANSPORT_STATUS_TEXTS = [
    'timeout', 'abort', 'error',
    'Request Timeout', 'Request Time-out', 'Internal Server Error', 'Bad Gateway', 'Service Unavailable',
    'Service Temporarily Unavailable', 'Gateway Timeout', 'Gateway Time-out',
];

/**
 * Decide whether a rejected call failed because of a connectivity problem rather
 * than a genuine application error.
 *
 * navigator.onLine === false is the strongest signal. Otherwise a falsy rejection ('' is a dropped connection in
 * core/ajax), a bare string of TRANSPORT_STATUS_TEXTS and fetch's own TypeError count. Everything else is an error
 * to show: a refused request (any other bare string, which is what the server said), a web-service exception, core/ajax's
 * own Error('missing response'), jQuery's parse error on a broken response and a script fault.
 *
 * @param {*} error The rejection value.
 * @return {Boolean} True when the failure looks like a connectivity drop.
 */
export const isNetworkError = (error) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return true;
    }
    if (!error) {
        return true;
    }
    if (typeof error === 'string') {
        return TRANSPORT_STATUS_TEXTS.includes(error);
    }
    return isFetchFailure(error);
};

/**
 * Route a rejected promise or caught error. Connectivity failures show a
 * friendly dismissible toast; genuine application errors keep routing through
 * core/notification's exception modal. Safe as a drop-in for
 * Notification.exception in any .catch() or catch block.
 *
 * @param {*} error The rejection value.
 * @return {Promise<void>}
 */
export const notifyError = async(error) => {
    if (!isNetworkError(error)) {
        // The dialogue reads the message of an error object; what the server said arrives as a bare string.
        Notification.exception(typeof error === 'string' ? new Error(error) : error);
        return;
    }
    let message = 'Connection lost. Please check your network and try again.';
    try {
        message = await getString('errornetwork', 'local_dimensions');
    } catch (e) {
        // Offline, fetching an uncached string fails too; keep the English fallback.
    }
    await addToast(message, {type: 'warning'});
};
