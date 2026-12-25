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
 * Tests for where the focus goes when the layer that had it is gone.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {waitFor} from '@testing-library/react';
import {nextInTrail, watchFocus} from '../../src/hubv2/layerfocus';

/**
 * A layer on the page's body with a button in it, focused.
 *
 * @param {string} id The button's id.
 * @returns {HTMLElement} The layer.
 */
const layer = (id: string): HTMLElement => {
    const element = document.createElement('div');
    element.innerHTML = `<button id="${id}"></button>`;
    document.body.append(element);
    document.getElementById(id)?.focus();
    return element;
};

/**
 * Wait for a few frames.
 *
 * @returns {Promise} Resolves after them.
 */
const frames = (): Promise<void> => new Promise((resolve) => {
    window.setTimeout(resolve, 60);
});

let stop = (): void => undefined;

beforeEach(() => {
    document.body.innerHTML = '';
});

afterEach(() => stop());

describe('nextInTrail', () => {
    it('is the latest that still stands, nothing when none does, and no answer while the last one does', () => {
        layer('one');
        const two = layer('two');
        const [first, second] = ['one', 'two'].map((id) => document.getElementById(id) as HTMLElement);
        expect(nextInTrail([])).toBeUndefined();
        expect(nextInTrail([first, second])).toBeUndefined();
        two.remove();
        expect(nextInTrail([first, second])).toBe(first);
        expect(nextInTrail([second])).toBeNull();
    });
});

describe('watchFocus', () => {
    it('goes to the layer under the one that is gone, not straight to the window', async() => {
        layer('window');
        stop = watchFocus(() => null);
        layer('picker');
        const top = layer('question');
        top.remove();
        expect(document.activeElement).toBe(document.body);
        await waitFor(() => expect(document.activeElement?.id).toBe('picker'));
    });

    it('goes to the window\'s own element when what it had is gone too', async() => {
        const home = layer('window');
        home.insertAdjacentHTML('beforeend', '<h2 tabindex="-1" id="title"></h2><button id="gone"></button>');
        stop = watchFocus(() => document.getElementById('title'));
        document.getElementById('gone')?.focus();
        document.getElementById('gone')?.remove();
        await waitFor(() => expect(document.activeElement?.id).toBe('title'));
    });

    it('leaves the focus where somebody has put it, and a press on nothing alone', async() => {
        layer('window');
        stop = watchFocus(() => null);
        const top = layer('dialogue');
        top.remove();
        document.body.insertAdjacentHTML('beforeend', '<button id="chosen"></button>');
        document.getElementById('chosen')?.focus();
        await frames();
        expect(document.activeElement?.id).toBe('chosen');
        document.getElementById('chosen')?.blur();
        document.body.append(document.createElement('div'));
        await frames();
        expect(document.activeElement).toBe(document.body);
    });
});
