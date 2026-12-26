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
 * Puts the rest of the page out of reach while the workspace covers it (useexpanded.ts).
 *
 * The workspace covers the window by its stylesheet, from the place it has in the page: its menus, its windows and core's
 * dialogues are drawn on the page's body, so the browser's own full screen would hide them. What is under it stays there, and Tab
 * and a screen reader would go on walking it: everything beside the workspace, up to the body, is made inert.
 *
 * What stands over the workspace is spared, with whatever holds it: core's toasts, its dialogues of both kinds, a user tour's
 * step, and the workspace's own menus, lists and windows.
 *
 * @module     local_dimensions/hubv2/coverpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** On the page's body: it does not scroll. Not a window's own class (Dialog.tsx), which goes as that window closes. */
export const COVERED = 'local-dimensions-hubv2-covered';

/** What stands over the workspace. */
const OVER = ['.toast-wrapper', '.modal', '.moodle-dialogue-base', '[data-flexitour="container"]', '.local-dimensions-hubv2-menu',
    '.local-dimensions-hubv2-popover', '.local-dimensions-hubv2-scrim'].join(', ');

/** What nobody reaches, and is better not touched. */
const MUTE = 'script, style, link, template';

/**
 * Make what an element holds inert, but for one child and for what stands over the workspace.
 *
 * @param {Element} parent The element.
 * @param {Element|null} but The child left out: the one the workspace is in.
 * @param {Array} held Takes what was made inert.
 * @returns {void}
 */
const hold = (parent: Element, but: Element | null, held: Element[]): void => {
    for (const child of parent.children) {
        if (child === but || child.matches(MUTE) || child.matches(OVER) || child.hasAttribute('inert')) {
            continue;
        }
        if (child.querySelector(OVER) !== null) {
            hold(child, null, held);
            continue;
        }
        child.setAttribute('inert', '');
        held.push(child);
    }
};

/**
 * Put everything of the page but the workspace out of reach.
 *
 * @param {Element} workspace The workspace.
 * @returns {Function} Gives back exactly what was taken.
 */
export const coverPage = (workspace: Element): (() => void) => {
    const {body} = document;
    const held: Element[] = [];
    let inner = workspace;
    while (inner !== body && inner.parentElement !== null) {
        hold(inner.parentElement, inner, held);
        inner = inner.parentElement;
    }
    body.classList.add(COVERED);
    return () => {
        held.forEach((element) => element.removeAttribute('inert'));
        body.classList.remove(COVERED);
    };
};
