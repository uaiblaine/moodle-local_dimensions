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
 * A click outside one of the plugin's dialogues takes it off the page, as its cross and Escape do.
 *
 * Core hid it only, whatever the dialogue asked for, until MDL-88070, which Moodle 4.5 never received. The hidden
 * dialogue kept its ids and its armed fields on the page: the next one of its kind found those instead of its own, and an
 * answer that arrived late was written where nobody could read it.
 *
 * @module     local_dimensions/modal_backdrop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import $ from 'jquery';
import ModalEvents from 'core/modal_events';

/** @type {Boolean} Whether the page listens already. */
let armed = false;

/**
 * Listen, once a page, for the clicks outside every dialogue that wears a class of the plugin.
 *
 * Core's event is a jQuery one, which a native listener never hears. As in core, a dialogue that holds a form stays.
 *
 * @return {void}
 */
export const init = () => {
    if (armed) {
        return;
    }
    armed = true;
    $(document).on(ModalEvents.outsideClick, '.local-dimensions-modal, .local-dimensions-related-modal', (event, modal) => {
        if (event.isDefaultPrevented() || !modal || !modal.removeOnClose || modal.getModal().find('form').length > 0) {
            return;
        }
        event.preventDefault();
        modal.destroy();
    });
};
