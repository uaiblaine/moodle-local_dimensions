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
 * Tests for whose the Escape pressed in the workspace is.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {escapeUse} from '../../src/hubv2/escape';
import type {EscapeFacts} from '../../src/hubv2/escape';

const NOTHING: EscapeFacts = {layer: false, field: false, line: false, first: false, mode: false, area: false,
    picks: false, branch: false, expanded: false};

describe('the Escape', () => {
    // Each case has its own use and every one that comes after it.
    it.each([
        ['what is open over the workspace', 'layer',
            {layer: true, field: true, line: true, first: true, mode: true, area: true, picks: true, branch: true, expanded: true}],
        ['the text field that has the focus', 'field',
            {field: true, line: true, first: true, mode: true, area: true, picks: true, branch: true, expanded: true}],
        ['the relation\'s line whose toolbar is open', 'line',
            {line: true, first: true, mode: true, area: true, picks: true, branch: true, expanded: true}],
        ['the first of two to link', 'first', {first: true, mode: true, area: true, picks: true, branch: true, expanded: true}],
        ['the mode that links them', 'mode', {mode: true, area: true, picks: true, branch: true, expanded: true}],
        ['picking by area', 'area', {area: true, picks: true, branch: true, expanded: true}],
        ['the picks', 'picks', {picks: true, branch: true, expanded: true}],
        // One branch alone ends before the page is given back, and after all that was begun in it.
        ['the branch that stands alone', 'branch', {branch: true, expanded: true}],
        ['the page, once nothing else is there', 'expanded', {expanded: true}],
        ['nobody', null, {}],
    ])('is for %s', (name, use, facts) => {
        expect(escapeUse({...NOTHING, ...facts})).toBe(use);
    });
});
