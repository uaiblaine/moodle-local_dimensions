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
 * The page brought to the map in a low window (useshownmap.ts): for a press that asks for it, and for a key that goes to a card.
 *
 * @module     local_dimensions/tests/hubv2/useshownmap.test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {showForKey, showForPress, useShownMap} from '../../src/hubv2/useshownmap';

const shown = jest.fn();
jest.mock('../../src/hubv2/scroller', () => ({showPane: (pane: HTMLElement) => shown(pane)}));

const canvas = document.createElement('div');
type Given = {shows: string | null, low?: boolean, keys?: boolean};
const mount = (first: Given) => renderHook(({shows, low = true, keys = false}: Given) =>
    useShownMap({current: canvas}, shows, low, () => keys), {initialProps: first});

beforeEach(() => shown.mockClear());

it('goes to a map that comes, and to one arranged in another way, once each', () => {
    const {rerender} = mount({shows: null});
    rerender({shows: 'columns'});
    rerender({shows: 'columns'});
    expect(shown.mock.calls).toEqual([[canvas]]);
    rerender({shows: 'board'});
    expect(shown).toHaveBeenCalledTimes(2);
    // The map that goes takes the page nowhere.
    rerender({shows: null});
    expect(shown).toHaveBeenCalledTimes(2);
});

it('leaves the page where it is as it opens, in a high window, and for a key, whose button would go out of sight', () => {
    mount({shows: 'board'});
    mount({shows: null, low: false}).rerender({shows: 'board', low: false});
    mount({shows: null, keys: true}).rerender({shows: 'board', keys: true});
    // A window that gets low since asks for nothing.
    mount({shows: 'board', low: false}).rerender({shows: 'board', low: true});
    expect(shown).not.toHaveBeenCalled();
});

it('goes there for a press on the view that is in force, in a low window, and not for a key', () => {
    showForPress(canvas, false, false);
    showForPress(canvas, true, true);
    showForPress(null, true, false);
    expect(shown).not.toHaveBeenCalled();
    showForPress(canvas, true, false);
    expect(shown.mock.calls).toEqual([[canvas]]);
});

it('goes there for a key that goes to a card, in a low window alone, and never for a press, whose card is seen', () => {
    showForKey(canvas, false, true);
    showForKey(canvas, true, false);
    showForKey(null, true, true);
    expect(shown).not.toHaveBeenCalled();
    showForKey(canvas, true, true);
    expect(shown.mock.calls).toEqual([[canvas]]);
});
