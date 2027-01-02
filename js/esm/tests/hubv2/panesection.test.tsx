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
 * Tests for the panes of another tab: where its choices are kept, its own old width, and a panel that starts hidden where there is
 * little room until somebody chooses.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import {load} from '../../src/hubv2/amd';
import {STORAGE_KEY} from '../../src/hubv2/outlinewidth';
import {PLAIN} from '../../src/hubv2/panelstate';
import {usePanes} from '../../src/hubv2/usepanes';
import type {Panes, PanesOptions} from '../../src/hubv2/usepanes';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

let panes: Panes;
const saved = jest.fn();

/**
 * A component that has the panes.
 *
 * @param {object} props What is asked of them.
 * @returns {null} Nothing.
 */
const Holder = (props: Partial<PanesOptions>): ReactNode => {
    panes = usePanes({saved: {outline: 0, panel: 0, panelhidden: null}, layout: 'both', workspace: 1100, sheet: false,
        content: PLAIN, panes: createRef(), fallback: createRef(), onHide: jest.fn(), ...props});
    return null;
};

/**
 * Let the store come.
 *
 * @param {object} display What it holds.
 * @returns {void}
 */
const store = (display: object): void => {
    (load as unknown as jest.Mock).mockResolvedValue({isInitialised: () => true, getDisplay: () => display, saveDisplay: saved});
};
const settle = (): Promise<void> => act(async() => {
    for (let round = 0; round < 4; round++) {
        await Promise.resolve();
    }
});

/** What the other tab keeps, which these panes are not to have. */
const structure = {outlinewidth: 500, panelwidth: 600, panelhidden: true};

beforeEach(() => {
    saved.mockClear();
    window.localStorage.clear();
});

describe('the section', () => {
    it('is the one read and written', async() => {
        store({structure, plans: {outlinewidth: 300, panelwidth: 300, panelhidden: false}});
        render(<Holder section="plans" />);
        await settle();
        expect([panes.outline.width, panes.panel.width, panes.drawn]).toEqual([300, 300, true]);
        act(() => panes.outline.resize(320, true));
        act(() => panes.hide('button'));
        await settle();
        expect(saved.mock.calls).toEqual([[{plans: {outlinewidth: 320}}], [{plans: {panelhidden: true}}]]);
    });

    it('is the Competencies tab\'s when not said', async() => {
        store({structure: {...structure, outlinewidth: 240, panelwidth: 300}, plans: {outlinewidth: 300, panelhidden: false}});
        render(<Holder />);
        await settle();
        expect([panes.outline.width, panes.panel.width, panes.drawn]).toEqual([240, 300, false]);
        act(() => panes.show(false));
        await settle();
        expect(saved.mock.calls).toEqual([[{structure: {panelhidden: false}}]]);
    });

    it('chooses nothing where the store has none of it', async() => {
        store({structure});
        render(<Holder section="plans" hidesbelow={1180} />);
        await settle();
        expect([panes.outline.width, panes.drawn, saved.mock.calls.length]).toEqual([360, false, 0]);
    });
});

describe('the width this browser kept', () => {
    it('is the tab\'s own, kept in its section, and the other tab\'s stays', async() => {
        store({structure, plans: {outlinewidth: 0}});
        window.localStorage.setItem(STORAGE_KEY, '444');
        render(<Holder section="plans" takeStored={() => 280} />);
        await settle();
        expect([panes.outline.width, saved.mock.calls]).toEqual([280, [[{plans: {outlinewidth: 280}}]]]);
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe('444');
    });
});

describe('a panel nobody chose anything of', () => {
    it('is hidden under the width given and there from it on, and none of it is saved', async() => {
        store({structure, plans: {panelhidden: null}});
        const {rerender} = render(<Holder section="plans" hidesbelow={1180} workspace={1179} />);
        await settle();
        expect(panes.drawn).toBe(false);
        rerender(<Holder section="plans" hidesbelow={1180} workspace={1180} />);
        expect(panes.drawn).toBe(true);
        expect(saved).not.toHaveBeenCalled();
    });

    it('is there on any width where none is given, and before the workspace is measured', () => {
        store({structure});
        const {rerender} = render(<Holder section="plans" workspace={900} />);
        expect(panes.drawn).toBe(true);
        rerender(<Holder section="plans" hidesbelow={1180} workspace={0} />);
        expect(panes.drawn).toBe(true);
    });

    it('goes by the first choice from then on, whatever the width', async() => {
        store({structure, plans: {panelhidden: null}});
        const {rerender} = render(<Holder section="plans" hidesbelow={1180} workspace={1100} />);
        await settle();
        act(() => panes.show(false));
        await settle();
        expect([panes.drawn, saved.mock.calls]).toEqual([true, [[{plans: {panelhidden: false}}]]]);
        rerender(<Holder section="plans" hidesbelow={1180} workspace={1000} />);
        expect(panes.drawn).toBe(true);
        act(() => panes.hide('button'));
        rerender(<Holder section="plans" hidesbelow={1180} workspace={1400} />);
        expect(panes.drawn).toBe(false);
    });

    it('goes by what was chosen on another visit', async() => {
        store({structure, plans: {panelhidden: false}});
        render(<Holder section="plans" hidesbelow={1180} workspace={1100} />);
        expect(panes.drawn).toBe(false);
        await settle();
        expect(panes.drawn).toBe(true);
    });
});
