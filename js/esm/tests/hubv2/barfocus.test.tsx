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
 * Tests for the focus the bar has again after a reload of the tab.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render, renderHook} from '@testing-library/react';
import {createRef} from 'react';
import {noteFocus, placeInBar, takeFocus, useBarFocus} from '../../src/hubv2/barfocus';
import type {BarButtons} from '../../src/hubv2/barfocus';

let buttons: BarButtons;

/**
 * Mount a workspace that takes the note.
 *
 * @returns {object} The hook.
 */
const mounted = () => renderHook(() =>
    useBarFocus({current: document.getElementById('workspace')}, (place) => buttons[place].current));

beforeEach(() => {
    takeFocus();
    buttons = {structure: createRef(), menu: createRef(), context: createRef(), commands: createRef()};
    render(<>
        <button type="button" id="elsewhere" />
        <div id="workspace">
            <button type="button" ref={buttons.structure} /><button type="button" ref={buttons.context} />
        </div>
    </>);
});

describe('the note', () => {
    it('is taken by the next workspace, whatever it shows, and once', () => {
        noteFocus('context');
        expect(mounted().result.current).toBe(true);
        expect(buttons.context.current).toHaveFocus();
        buttons.context.current?.blur();
        expect(mounted().result.current).toBe(false);
        expect(document.body).toHaveFocus();
    });

    it('is not taken by the workspace that is leaving, which is drawn once more', () => {
        const leaving = mounted();
        noteFocus('structure');
        leaving.rerender();
        expect(document.body).toHaveFocus();
        mounted();
        expect(buttons.structure.current).toHaveFocus();
    });

    it('moves nobody who has gone on to something else', () => {
        noteFocus('context');
        document.getElementById('elsewhere')?.focus();
        mounted();
        expect(document.getElementById('elsewhere')).toHaveFocus();
    });

    it('is let go of when the tab was not drawn', () => {
        noteFocus('context');
        expect(takeFocus()).toBe('context');
        expect(takeFocus()).toBeNull();
    });
});

describe('the place in the bar', () => {
    it('is the button with the focus, or none', () => {
        expect(placeInBar(buttons)).toBeNull();
        buttons.structure.current?.focus();
        expect(placeInBar(buttons)).toBe('structure');
        document.getElementById('elsewhere')?.focus();
        expect(placeInBar(buttons)).toBeNull();
    });
});
