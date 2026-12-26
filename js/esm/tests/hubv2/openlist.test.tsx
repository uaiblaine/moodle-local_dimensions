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
 * Tests for the old address of the Structures tab, which opens with the list of the structures: once, for the tab on the screen,
 * and not again after the list was closed.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {useAskedList, useNoList} from '../../src/hubv2/openlist';

const open = jest.fn();
const OLD = '/local/dimensions/central.php?tab=frameworks&view=map#structure';

/** A workspace whose list is open or not. */
const Workspace = ({isopen}: {isopen: boolean}): ReactNode => {
    const root = useRef<HTMLDivElement>(null);
    useAskedList(root, isopen, open);
    return <div ref={root} />;
};

/** The hub with no structure. */
const Empty = (): ReactNode => {
    const root = useRef<HTMLDivElement>(null);
    useNoList(root);
    return <div ref={root} />;
};

// As core's template has a pane: one element with the tab's name and the page's data (templates/dynamic_tabs.mustache).
const page = (what: ReactNode, note: string, shown = 'active'): ReactNode => (
    <div className={`tab-pane fade container-fluid ${shown}`} data-tab-content="structure" data-openlist={note} data-testid="pane">
        {what}
    </div>
);
const noted = (): string | undefined => screen.getByTestId('pane').dataset.openlist;
const address = (): string => window.location.pathname + window.location.search + window.location.hash;

beforeEach(() => {
    open.mockClear();
    window.history.replaceState(null, '', OLD);
});

describe('an old address of the Structures tab', () => {
    it('opens the list as the workspace is drawn, and in the drawing that comes after it', () => {
        const {rerender} = render(page(<Workspace key="first" isopen={false} />, '1'));
        expect(open).toHaveBeenCalledTimes(1);
        rerender(page(<Workspace key="first" isopen />, '1'));
        expect([open.mock.calls.length, noted()]).toEqual([1, '1']);
        // Core draws the tab again as the page loads: the list was not closed by the person.
        rerender(page(<Workspace key="second" isopen={false} />, '1'));
        expect(open).toHaveBeenCalledTimes(2);
    });

    it('is forgotten once the list is closed, in the pane and in the address, and nothing else of it', () => {
        const length = window.history.length;
        const {rerender} = render(page(<Workspace isopen={false} />, '1'));
        rerender(page(<Workspace isopen />, '1'));
        rerender(page(<Workspace isopen={false} />, '1'));
        expect(noted()).toBeUndefined();
        expect(address()).toBe('/local/dimensions/central.php?tab=structure&view=map#structure');
        expect(window.history.length).toBe(length);
    });

    it('opens nothing without the note, nor in a tab that was left', () => {
        render(page(<Workspace isopen={false} />, ''));
        render(page(<Workspace isopen={false} />, '1', ''));
        expect(open).not.toHaveBeenCalled();
    });

    it('is forgotten where there is no structure, and so no list', () => {
        render(page(<Empty />, '1'));
        expect([noted(), address()]).toEqual([undefined, '/local/dimensions/central.php?tab=structure&view=map#structure']);
    });

    it('is the only one that is written again', () => {
        window.history.replaceState(null, '', '/local/dimensions/central.php?tab=plans#plans');
        render(page(<Empty />, '1'));
        expect(address()).toBe('/local/dimensions/central.php?tab=plans#plans');
    });
});
