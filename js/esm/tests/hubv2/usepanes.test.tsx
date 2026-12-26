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
 * what the panes say of what fills the panel, and give the focus as they stack.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import {load} from '../../src/hubv2/amd';
import {STORAGE_KEY} from '../../src/hubv2/outlinewidth';
import {usePanes} from '../../src/hubv2/usepanes';
import type {Panes} from '../../src/hubv2/usepanes';
import {PLAIN} from '../../src/hubv2/panelstate';
import type {Content} from '../../src/hubv2/panelstate';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

let panes: Panes;
let saved: Record<string, unknown>[];

/**
 * A component that has the panes.
 *
 * @param {object} props What the panel holds.
 * @returns {null} Nothing.
 */
const Holder = ({content = PLAIN}: {content?: Content}): ReactNode => {
    panes = usePanes({saved: {outline: 0, panel: 0, panelhidden: false}, layout: 'both', content,
        moving: false, root: createRef(), panes: createRef(), fallback: createRef(), onHide: jest.fn()});
    return null;
};

/** The workspace's box, whose width a test sets, and what observes it. */
const boxes = {width: 1400, observed: [] as (() => void)[]};
const [rootRef, panesRef, fillingRef] = [createRef<HTMLDivElement>(), createRef<HTMLDivElement>(), createRef<HTMLHeadingElement>()];

/**
 * The panes with the parts that take the focus: the divider, and the heading of what fills the panel or the panel's name.
 *
 * @param {object} props What the panel holds, and whether the viewer hid it.
 * @returns {object} The parts.
 */
const Parts = ({content, hidden = false}: {content: Content, hidden?: boolean}): ReactNode => {
    panes = usePanes({saved: {outline: 0, panel: 0, panelhidden: hidden}, layout: 'both', content,
        moving: false, root: rootRef, panes: panesRef, fallback: fillingRef, onHide: jest.fn()});
    return (
        <div ref={rootRef}>
            <div ref={panesRef} />
            {panes.stacked || !panes.drawn ? null
                : <div ref={panes.refs.divider} tabIndex={0} role="separator" data-region="panel-divider" />}
            {panes.drawn ? null : <button ref={panes.refs.rail} type="button">Show</button>}
            {content.filling ? <h4 ref={fillingRef} tabIndex={-1}>Filled</h4>
                : <h3 ref={panes.refs.name} tabIndex={-1}>Name</h3>}
        </div>
    );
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
    jest.clearAllMocks();
    saved = [];
    window.localStorage.setItem(STORAGE_KEY, '334');
});

describe('the checker and a list', () => {
    it.each(['checker', 'list'] as const)('leave the panel drawn and nothing of the selection in it: %s', (filling) => {
        (load as unknown as jest.Mock).mockReturnValue(new Promise(() => undefined));
        const {rerender} = render(<Holder />);
        expect([panes.drawn, panes.describes]).toEqual([true, true]);
        rerender(<Holder content={{filling, trail: null}} />);
        expect([panes.drawn, panes.describes]).toEqual([true, false]);
    });
});

describe('the focus on the panel\'s divider', () => {
    const sizes = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');

    beforeEach(() => {
        boxes.width = 1400;
        boxes.observed = [];
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', {configurable: true, get: () => boxes.width});
        window.ResizeObserver = class {
            /**
             * Keep what is told of a new size.
             *
             * @param {Function} told What to call.
             */
            constructor(told: () => void) {
                boxes.observed.push(told);
            }

            observe = jest.fn();
            unobserve = jest.fn();
            disconnect = jest.fn();
        } as unknown as typeof ResizeObserver;
        (load as unknown as jest.Mock).mockReturnValue(new Promise(() => undefined));
    });
    afterEach(() => {
        if (sizes) {
            Object.defineProperty(HTMLElement.prototype, 'clientWidth', sizes);
        }
    });

    it.each([['checker', 'Filled'], ['list', 'Filled'], [null, 'Name']] as const)(
        'goes to the heading of what the panel holds as the panes stack, %s', (filling, heading) => {
            render(<Parts content={{filling, ways: [], trail: null}} />);
            screen.getByRole('separator').focus();
            boxes.width = 700;
            act(() => boxes.observed.forEach((told) => told()));
            expect(screen.queryByRole('separator')).toBeNull();
            expect(screen.getByText(heading)).toHaveFocus();
        });

    it('goes to the rail when the panel is hidden, though only a list had shown it, and nothing is saved', () => {
        const {rerender} = render(<Parts hidden content={{filling: 'list', ways: [], trail: null}} />);
        screen.getByRole('separator').focus();
        act(() => {
            panes.hide('divider');
            rerender(<Parts hidden content={PLAIN} />);
        });
        expect(screen.getByRole('button', {name: 'Show'})).toHaveFocus();
        // The one read of the store at the mount, and no save after it.
        expect(load).toHaveBeenCalledTimes(1);
    });
});

describe('the width this browser kept', () => {
    it('becomes the viewer\'s, and is gone from the browser', async() => {
        await draw(true)();
        expect([panes.outline.width, saved, window.localStorage.getItem(STORAGE_KEY)]).toEqual([334, [{outlinewidth: 334}], null]);
    });

    it('waits for the next visit on a page whose store is not there', async() => {
        await draw(false)();
        expect([panes.outline.width, saved, window.localStorage.getItem(STORAGE_KEY)]).toEqual([360, [], '334']);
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
        expect([panes.outline.width, saved]).toEqual([360, [{outlinewidth: 0}]]);
    });
});
