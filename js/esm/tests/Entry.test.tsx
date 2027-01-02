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
 * Tests for the entry of the bundle: whose workspace it draws, and that the page's props reach it as they are.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import Entry from '../src/Entry';
import type {EntryProps} from '../src/Entry';

const drawn = jest.fn();
jest.mock('../src/hubv2/Hub', () => ({
    __esModule: true,
    'default': (props: object) => {
        drawn(props);
        return <p>competencies</p>;
    },
}));

jest.mock('../src/plans/PlansHub', () => ({
    __esModule: true,
    'default': (props: object) => {
        drawn(props);
        return <p>plans</p>;
    },
}));

beforeEach(() => drawn.mockClear());

describe('the entry of the bundle', () => {
    it('draws the Competencies tab\'s workspace for a page that says nothing, with the very props it gave', () => {
        const props = {framework: null, rtl: true, linkgone: false} as unknown as EntryProps;
        const {container} = render(<Entry {...props} />);
        expect(container).toHaveTextContent('competencies');
        expect(drawn.mock.calls).toEqual([[props]]);
    });

    it('draws the Learning plans tab\'s for the page that asks for it, and not the other', () => {
        const props = {app: 'plans', rtl: true, linkgone: false} as unknown as EntryProps;
        const {container} = render(<Entry {...props} />);
        expect(container).toHaveTextContent(/^plans$/);
        expect(drawn.mock.calls).toEqual([[props]]);
    });
});
