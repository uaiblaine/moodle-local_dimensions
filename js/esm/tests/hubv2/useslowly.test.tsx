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
 * Tests for when a wait is worth saying.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {SLOW, useSlowly} from '../../src/hubv2/useslowly';

/**
 * What is said of a wait.
 *
 * @param {object} props The words of now.
 * @returns {ReactNode} The words said.
 */
const Said = ({words}: {words: string}): ReactNode => <p>{useSlowly(words)}</p>;

const pass = (time: number): void => act(() => {
    jest.advanceTimersByTime(time);
});

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('a wait', () => {
    it('is said once it has lasted, and no longer than it lasts', () => {
        const {container, rerender} = render(<Said words="Opening A" />);
        pass(SLOW - 1);
        expect(container).toHaveTextContent(/^$/);
        pass(1);
        expect(container).toHaveTextContent('Opening A');
        rerender(<Said words="" />);
        expect(container).toHaveTextContent(/^$/);
    });

    it('is never said when its answer comes at once', () => {
        const {container, rerender} = render(<Said words="Opening A" />);
        pass(SLOW - 1);
        rerender(<Said words="" />);
        pass(SLOW * 4);
        expect(container).toHaveTextContent(/^$/);
    });

    it('is another one with other words, which last on their own', () => {
        const {container, rerender} = render(<Said words="Opening A" />);
        pass(SLOW);
        rerender(<Said words="Opening B" />);
        expect(container).toHaveTextContent(/^$/);
        pass(SLOW - 1);
        expect(container).toHaveTextContent(/^$/);
        pass(1);
        expect(container).toHaveTextContent('Opening B');
    });
});
