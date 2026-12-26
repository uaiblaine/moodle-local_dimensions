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
 * Tests for what the workspace puts out of reach while it covers the page.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {COVERED, coverPage} from '../../src/hubv2/coverpage';

// The page as Boost's layout and core's tabs make it, with what core and the workspace draw on its body.
const PAGE = `
    <div class="toast-wrapper" id="toasts"></div>
    <div id="page-wrapper">
        <nav id="navbar"><a href="#">Home</a></nav>
        <div id="page">
            <header id="header"></header>
            <ul id="strip"></ul>
            <div id="pane"><div id="mount"><div id="workspace"><button></button></div><div id="gap"></div></div></div>
            <div id="otherpane"></div>
        </div>
        <div id="asleep" inert></div>
        <div id="holder"><p id="beside"></p><div class="toast-wrapper" id="innertoasts"></div></div>
    </div>
    <div class="modal" id="modal"></div>
    <div class="moodle-dialogue-base" id="old"></div>
    <span data-flexitour="container" id="tour"></span>
    <div class="local-dimensions-hubv2-menu" id="menu"></div>
    <div class="local-dimensions-hubv2-popover" id="popover"></div>
    <div class="local-dimensions-hubv2-scrim" id="scrim"></div>
    <div id="fab"></div>
    <script id="script"></script>`;

/**
 * What is inert.
 *
 * @returns {Array} The ids, sorted.
 */
const inert = (): string[] => [...document.querySelectorAll('[inert]')].map((element) => element.id).sort();

beforeEach(() => {
    document.body.innerHTML = PAGE;
});

describe('the page under the workspace', () => {
    it('is out of reach, and what stands over it is not', () => {
        coverPage(document.getElementById('workspace') as HTMLElement);
        expect(inert()).toEqual(['asleep', 'beside', 'fab', 'gap', 'header', 'navbar', 'otherpane', 'strip']);
        expect(document.body).toHaveClass(COVERED);
    });

    it('leaves no control in reach but the workspace\'s own', () => {
        coverPage(document.getElementById('workspace') as HTMLElement);
        const reached = [...document.querySelectorAll('a, button')].filter((element) => element.closest('[inert]') === null);
        expect(reached).toEqual([document.querySelector('#workspace button')]);
    });

    it('comes back as it was, what was inert before included', () => {
        const giveBack = coverPage(document.getElementById('workspace') as HTMLElement);
        giveBack();
        expect(inert()).toEqual(['asleep']);
        expect(document.body).not.toHaveClass(COVERED);
    });
});
