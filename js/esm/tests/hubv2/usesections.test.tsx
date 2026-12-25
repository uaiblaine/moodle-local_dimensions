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
 * Tests for when the sections other plugins add are asked for: once for a selection, and not while nobody can see them.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {panelSections} from '../../src/hubv2/repository';
import {useSections} from '../../src/hubv2/usesections';
import type {SectionsReader} from '../../src/hubv2/usesections';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({panelSections: jest.fn()}));

const asked = panelSections as unknown as jest.Mock;
let reader: SectionsReader;

/**
 * A component that has the sections.
 *
 * @param {object} props Whether a plugin adds sections, and whether the panel shows the selection.
 * @returns {null} Nothing.
 */
const Holder = ({listens = true, shown = true}: {listens?: boolean, shown?: boolean}): ReactNode => {
    reader = useSections(listens, shown);
    return null;
};

/**
 * Do something, and let the answers arrive.
 *
 * @param {Function} what What to do.
 * @returns {Promise<void>}
 */
const settle = (what: () => void = () => undefined): Promise<void> => act(async() => {
    what();
    await Promise.resolve();
    await Promise.resolve();
});

/**
 * The titles shown.
 *
 * @returns {Array} The titles.
 */
const titles = (): string[] => reader.state.sections.map((section) => section.title);

beforeEach(() => {
    asked.mockReset();
    asked.mockImplementation((id: number) => Promise.resolve([{key: `k${id}`, title: `Section of ${id}`}]));
});

describe('the sections other plugins add', () => {
    it('are asked for once for each selection the panel shows', async() => {
        render(<Holder />);
        await settle(() => reader.read(1, false));
        expect(asked.mock.calls).toEqual([[1]]);
        expect(titles()).toEqual(['Section of 1']);
        await settle(() => reader.read(2, false));
        expect(asked.mock.calls).toEqual([[1], [2]]);
        expect(titles()).toEqual(['Section of 2']);
    });

    it('are asked for once, for the last selection, when a hidden panel is shown', async() => {
        const {rerender} = render(<Holder shown={false} />);
        await settle(() => reader.read(1, false));
        await settle(() => reader.read(2, false));
        expect(asked).not.toHaveBeenCalled();
        await settle(() => rerender(<Holder />));
        expect(asked.mock.calls).toEqual([[2]]);
        expect(titles()).toEqual(['Section of 2']);
        // Hidden and shown again, nothing new is wanted.
        await settle(() => rerender(<Holder shown={false} />));
        await settle(() => rerender(<Holder />));
        expect(asked).toHaveBeenCalledTimes(1);
    });

    it('are not asked for once nothing is selected, nor where no plugin adds any', async() => {
        const {rerender} = render(<Holder shown={false} />);
        await settle(() => reader.read(1, false));
        await settle(() => reader.clear());
        await settle(() => rerender(<Holder />));
        expect(asked).not.toHaveBeenCalled();
        await settle(() => rerender(<Holder listens={false} />));
        await settle(() => reader.read(1, false));
        expect(asked).not.toHaveBeenCalled();
        expect(reader.state.status).toBe('idle');
    });

    it('keep what is shown while the same selection is read again, and drop a late answer', async() => {
        render(<Holder />);
        await settle(() => reader.read(1, false));
        let late: (value: unknown) => void = () => undefined;
        asked.mockImplementationOnce(() => new Promise((resolve) => {
            late = resolve;
        }));
        await settle(() => reader.read(1, true));
        expect(titles()).toEqual(['Section of 1']);
        await settle(() => reader.read(2, false));
        await settle(() => late([{key: 'late', title: 'Late'}]));
        expect(titles()).toEqual(['Section of 2']);
    });

    it('say a failure in the panel', async() => {
        asked.mockImplementationOnce(() => Promise.reject(new Error('no')));
        render(<Holder />);
        await settle(() => reader.read(1, false));
        expect(reader.state.status).toBe('failed');
    });
});
