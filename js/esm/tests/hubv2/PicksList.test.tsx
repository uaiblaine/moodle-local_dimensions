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
 * Tests for the picks in the panel: what is said of each, where a name and a cross lead, and where the focus goes from what goes
 * with its own press.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen, within} from '@testing-library/react';
import {createRef, useState} from 'react';
import PicksList from '../../src/hubv2/PicksList';
import type {PickRow, PicksListProps} from '../../src/hubv2/PicksList';
import type {Labels} from '../../src/hubv2/strings';
import type {StructureNode} from '../../src/hubv2/types';

const labels = new Proxy({
    'hubv2_bulk_selected': '{$a} selected', 'hubv2_bulk_selected_one': '1 selected', 'hubv2_bulk_unselect': 'Unselect {$a}',
    'hubv2_bulk_current': 'Current: {$a}', 'hubv2_bulk_outofsight': 'not shown in the tree', 'hubv2_children': '{$a} children',
    'hubv2_children_one': '1 child', 'hubv2_panel_hide': 'Hide the panel', 'hubv2_showmore': 'Show {$a} more',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

/**
 * A pick.
 *
 * @param {number} id The competency.
 * @param {object} extra What else is known of it.
 * @returns {object} The pick.
 */
const pick = (id: number, extra: Partial<PickRow> = {}): PickRow =>
    ({node: {id, shortname: `C${id}`, idnumber: `ID${id}`, bgcolor: ''} as StructureNode, children: null, shown: true, ...extra});

const calls = {onName: jest.fn(), onLetGo: jest.fn(), onCurrent: jest.fn(), onHide: jest.fn()};
beforeEach(() => Object.values(calls).forEach((mock) => mock.mockReset()));

/**
 * The list over picks that a cross takes away.
 *
 * @param {object} props Props to override.
 * @returns {object} The list, or a word once nothing is picked.
 */
const Holder = ({rows: first, ...props}: Partial<PicksListProps> & {rows: PickRow[]}) => {
    const [rows, setRows] = useState(first);
    const [heading] = useState(() => createRef<HTMLHeadingElement>());
    return rows.length === 0 ? <p>none</p> : (
        <PicksList labels={labels} current="Domain A" trail={null} usable headingRef={heading} hideRef={createRef()} {...calls}
            rows={rows} onLetGo={(id) => setRows(rows.filter((row) => row.node.id !== id))} {...props} />
    );
};

describe('the picks in the panel', () => {
    it('are counted, each with its ID number, its children and whether a pane shows it', () => {
        render(<Holder rows={[pick(1, {children: 3}), pick(2, {children: 1, shown: false}), pick(3)]} />);
        expect(screen.getByRole('heading', {level: 4})).toHaveTextContent('3 selected');
        expect(screen.getAllByRole('listitem').map((item) => within(item).getAllByRole('button')[0].textContent)).toEqual([
            'C1 ID1 · 3 children', 'C2 ID2 · 1 child · not shown in the tree', 'C3 ID3',
        ]);
    });

    it('lead by the name to the competency, noting where the list stood, and mark the name on the way back', () => {
        render(<Holder rows={[pick(1), pick(2)]} trail={{shown: 50, name: '1'}} />);
        fireEvent.click(screen.getByRole('button', {name: /^C2/}));
        expect(calls.onName.mock.calls).toEqual([[2, {shown: 50, name: '2'}]]);
        expect(document.querySelector('[aria-current=true]')).toHaveTextContent('C1');
        fireEvent.click(screen.getByRole('button', {name: 'Current: Domain A'}));
        expect(calls.onCurrent).toHaveBeenCalledTimes(1);
    });

    it('are let go of by a cross, whose focus goes to the next one, and from the last to the one before', () => {
        render(<Holder rows={[pick(1), pick(2), pick(3)]} />);
        fireEvent.click(screen.getByRole('button', {name: 'Unselect C2'}));
        expect(screen.getByRole('button', {name: 'Unselect C3'})).toHaveFocus();
        fireEvent.click(screen.getByRole('button', {name: 'Unselect C3'}));
        expect(screen.getByRole('button', {name: 'Unselect C1'})).toHaveFocus();
    });

    it('keep their crosses, which do nothing while a new parent is being picked', () => {
        render(<Holder rows={[pick(1)]} usable={false} onLetGo={calls.onLetGo} />);
        const cross = screen.getByRole('button', {name: 'Unselect C1'});
        expect(cross).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(cross);
        expect(calls.onLetGo).not.toHaveBeenCalled();
    });

    it('are drawn fifty at a time, "Show more" giving its focus to the first it brought', () => {
        render(<Holder rows={Array.from({length: 60}, (_, index) => pick(index + 1))} />);
        expect(screen.getAllByRole('listitem')).toHaveLength(50);
        const more = screen.getByRole('button', {name: 'Show 10 more'});
        more.focus();
        fireEvent.click(more);
        expect(screen.getAllByRole('listitem')).toHaveLength(60);
        expect(document.activeElement).toHaveTextContent(/^C51 /);
    });

    it('have no button that hides the panel where it cannot be', () => {
        const {unmount} = render(<Holder rows={[pick(1)]} />);
        fireEvent.click(screen.getByRole('button', {name: 'Hide the panel'}));
        expect(calls.onHide).toHaveBeenCalledTimes(1);
        unmount();
        render(<Holder rows={[pick(1)]} onHide={null} />);
        expect(screen.queryByRole('button', {name: 'Hide the panel'})).toBeNull();
    });
});
