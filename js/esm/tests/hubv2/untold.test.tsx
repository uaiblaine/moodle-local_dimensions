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
/**
 * Tests for what is told once the person stopped waiting for it: not in a window, nor over a tab that is about to be drawn again.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {enter} from '../../src/hubv2/dialogstack';
import {announceDrawing, tellOnceFree} from '../../src/hubv2/untold';

const told: string[] = [];
const tell = (words: string): void => tellOnceFree(() => told.push(words));

beforeEach(() => told.splice(0));

describe('what came late', () => {
    it('is told at once while nothing is open', () => {
        tell('one');
        expect(told).toEqual(['one']);
    });

    it('waits for the last window to close, and is told in the order it came in, with the page let go of', () => {
        const page = document.createElement('div');
        const [form, over] = [enter(document.createElement('div'), page), enter(document.createElement('div'))];
        tell('one');
        tellOnceFree(() => told.push(page.hasAttribute('inert') ? 'behind a window' : 'two'));
        over();
        expect(told).toEqual([]);
        form();
        expect(told).toEqual(['one', 'two']);
    });

    it('waits for a tab that is drawn again, from the moment that is asked for', () => {
        let onpage = true;
        const drawing = announceDrawing(() => onpage);
        const close = enter(document.createElement('div'));
        tell('one');
        close();
        expect(told).toEqual([]);
        drawing.begin();
        // The workspace that asked goes as the tab is drawn, which is not over then.
        onpage = false;
        tell('two');
        expect(told).toEqual([]);
        drawing.end();
        expect(told).toEqual(['one', 'two']);
    });

    it('waits for no drawing that never comes: another took its place, or its workspace went', () => {
        const first = announceDrawing(() => true);
        const second = announceDrawing(() => true);
        tell('one');
        first.end();
        expect(told).toEqual([]);
        second.end();
        expect(told).toEqual(['one']);
        announceDrawing(() => false);
        tell('two');
        expect(told).toEqual(['one', 'two']);
    });
});
