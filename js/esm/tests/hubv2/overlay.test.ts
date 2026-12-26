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
 * Tests for what counts as a dialogue of core's over the page.
 *
 * @module     local_dimensions/tests/hubv2/overlay
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {coreDialogueOpen, oldDialogueOpen} from '../../src/hubv2/overlay';

// As message/templates/message_drawer.mustache and message/output/popup/templates/notification_popover.mustache draw them.
const CHROME = `
    <div class="popover-region collapsed popover-region-notifications">
        <div class="popover-region-container" role="dialog" aria-modal="true" aria-hidden="true" tabindex="-1"></div>
    </div>
    <div class="drawer bg-white hidden" role="dialog" aria-modal="true" aria-hidden="true"></div>`;

describe('coreDialogueOpen', () => {
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('is not told by what every page of a site carries, open or closed', () => {
        document.body.innerHTML = CHROME;
        expect(document.querySelectorAll('[aria-modal="true"]')).toHaveLength(2);
        expect(coreDialogueOpen()).toBe(false);
        document.querySelector('.drawer')?.classList.remove('hidden');
        expect(coreDialogueOpen()).toBe(false);
    });

    it('is a dialogue of core/modal, while it is shown', () => {
        document.body.innerHTML = `${CHROME}<div class="modal moodle-has-zindex" role="dialog" aria-modal="true"></div>`;
        expect(coreDialogueOpen()).toBe(false);
        document.querySelector('.modal')?.classList.add('show');
        expect(coreDialogueOpen()).toBe(true);
    });
});

describe('oldDialogueOpen', () => {
    it('is one of YUI\'s while it is shown: closed, it stays in the page', () => {
        // As lib/yui/src/notification/js/dialogue.js leaves it.
        document.body.innerHTML = `<div class="moodle-dialogue-base">
            <div class="moodle-dialogue moodle-dialogue-hidden"></div></div>`;
        expect(oldDialogueOpen()).toBe(false);
        document.querySelector('.moodle-dialogue')?.classList.remove('moodle-dialogue-hidden');
        expect(oldDialogueOpen()).toBe(true);
        document.body.innerHTML = '';
    });
});
