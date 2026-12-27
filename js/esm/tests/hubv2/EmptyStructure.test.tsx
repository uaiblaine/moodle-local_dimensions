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
 * Tests for what is said of a structure with no competency: how to start, to whom, and in which pane.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import {useEmptiness} from '../../src/hubv2/EmptyStructure';
import type {EmptinessHost} from '../../src/hubv2/EmptyStructure';
import type {Labels} from '../../src/hubv2/strings';
import type {Framework} from '../../src/hubv2/types';

const labels = new Proxy({'hubv2_empty_start': 'Start with {$a}'} as Labels,
    {get: (words, key) => words[String(key)] ?? String(key)});
const framework = {taxonomies: ['Domain', 'Skill'], taxonomyfallback: 'Competency', canmanage: true} as unknown as Framework;
const run = jest.fn();

/**
 * The two panes.
 *
 * @param {object} props What differs.
 * @returns {ReactNode} What each has.
 */
const Panes = (props: Partial<EmptinessHost>): ReactNode => {
    const {tree, map} = useEmptiness({labels, framework, count: 0, placing: false, canimport: true, intree: true, run, ...props});
    return <><div data-testid="tree">{tree}</div><div data-testid="map">{map}</div></>;
};
const said = (): string[] => ['tree', 'map'].map((name) => screen.getByTestId(name).textContent ?? '');
const buttons = (): (string | null)[] => screen.queryAllByRole('button').map((button) => button.textContent);

beforeEach(() => run.mockClear());

describe('a structure with no competency', () => {
    it('says what its first level is called and how to make one, and offers the import in its own words', () => {
        render(<Panes />);
        expect(screen.getByText('Start with Domain')).toBeInTheDocument();
        expect(buttons()).toEqual(['managecompetencies_addcompetency', 'hubv2_structures_import']);
        screen.getAllByRole('button').forEach((button) => fireEvent.click(button));
        expect(run.mock.calls).toEqual([['addtop'], ['fwimport']]);
    });

    it('says only that it is empty to a reader, and while a new parent is picked', () => {
        const {rerender} = render(<Panes framework={{...framework, canmanage: false}} />);
        expect([said()[0], buttons()]).toEqual(['hubv2_empty_title', []]);
        rerender(<Panes placing />);
        expect([said()[0], buttons()]).toEqual(['hubv2_empty_title', []]);
        // Whoever may change this one and make none is not offered the import, which makes one.
        rerender(<Panes canimport={false} />);
        expect(buttons()).toEqual(['managecompetencies_addcompetency']);
    });

    it('says it in the tree while that is drawn, on the map alone, and nowhere once there is one', () => {
        const {rerender} = render(<Panes />);
        expect(said().map((words) => words !== '')).toEqual([true, false]);
        rerender(<Panes intree={false} />);
        expect(said().map((words) => words !== '')).toEqual([false, true]);
        rerender(<Panes intree={false} count={1} />);
        expect(said()).toEqual(['', '']);
    });
});
