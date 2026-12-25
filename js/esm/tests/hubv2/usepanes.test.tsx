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
 * Tests for the widths the workspace takes over from the page's store, and from the browser that kept one before it, and for
 * what the panes say of the checker.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import {load} from '../../src/hubv2/amd';
import {STORAGE_KEY} from '../../src/hubv2/outlinewidth';
import {usePanes} from '../../src/hubv2/usepanes';
import type {Panes} from '../../src/hubv2/usepanes';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

let panes: Panes;
let saved: Record<string, unknown>[];

/**
 * A component that has the panes.
 *
 * @param {object} props Whether the checker is open.
 * @returns {null} Nothing.
 */
const Holder = ({checker = false}: {checker?: boolean}): ReactNode => {
    panes = usePanes({saved: {outline: 0, panel: 0, panelhidden: false}, lens: 'none', layout: 'both', checker,
        moving: false, root: createRef(), panes: createRef(), fallback: createRef(), onHide: jest.fn()});
    return null;
};

/**
 * Draw the panes over a store whose module comes when it is told to.
 *
 * @param {boolean} initialised Whether the page seeded the store.
 * @param {object} choice What the store holds.
 * @returns {Function} Lets the module come.
 */
const draw = (initialised: boolean, choice: Record<string, unknown> = {}): (() => Promise<void>) => {
    let come: (module: unknown) => void = () => undefined;
    (load as unknown as jest.Mock).mockReturnValue(new Promise((resolve) => {
        come = resolve;
    }));
    render(<Holder />);
    return () => act(async() => {
        come({
            isInitialised: () => initialised,
            getDisplay: () => ({structure: {outlinewidth: 0, panelwidth: 0, panelhidden: false, ...choice}}),
            saveDisplay: ({structure}: {structure: Record<string, unknown>}) => saved.push(structure),
        });
        await Promise.resolve();
    });
};

beforeEach(() => {
    saved = [];
    window.localStorage.setItem(STORAGE_KEY, '334');
});

describe('the checker', () => {
    it('leaves the panel drawn and nothing of the selection in it', () => {
        (load as unknown as jest.Mock).mockReturnValue(new Promise(() => undefined));
        const {rerender} = render(<Holder />);
        expect([panes.drawn, panes.describes]).toEqual([true, true]);
        rerender(<Holder checker />);
        expect([panes.drawn, panes.describes]).toEqual([true, false]);
    });
});

describe('the width this browser kept', () => {
    it('becomes the viewer\'s, and is gone from the browser', async() => {
        await draw(true)();
        expect([panes.outline.width, saved, window.localStorage.getItem(STORAGE_KEY)]).toEqual([334, [{outlinewidth: 334}], null]);
    });

    it('waits for the next visit on a page whose store is not there', async() => {
        await draw(false)();
        expect([panes.outline.width, saved, window.localStorage.getItem(STORAGE_KEY)]).toEqual([264, [], '334']);
    });

    it('is kept though the viewer hid the panel before the store came, which hides it still', async() => {
        const come = draw(true, {panelwidth: 400});
        act(() => panes.hide('button'));
        await come();
        expect([panes.outline.width, panes.panel.width, panes.drawn]).toEqual([334, 400, false]);
        expect(saved).toContainEqual({outlinewidth: 334});
        expect(saved).toContainEqual({panelhidden: true});
    });

    it('gives way to one chosen meanwhile, the first width included', async() => {
        const come = draw(true, {outlinewidth: 300});
        act(() => panes.outline.resize(0, true));
        await come();
        expect([panes.outline.width, saved]).toEqual([264, [{outlinewidth: 0}]]);
    });
});
