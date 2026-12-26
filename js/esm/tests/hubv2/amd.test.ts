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
 * The page's pending marker while an AMD module is on its way.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {requireAsync} from '@moodle/lms/core/amd';
import {load} from '../../src/hubv2/amd';

jest.mock('@moodle/lms/core/amd', () => ({requireAsync: jest.fn()}));

declare const M: {util: {js_pending: (key: string) => void, js_complete: (key: string) => void}};

/** The markers that are up, as core counts them. */
const up: string[] = [];

/** What takes a turn of the page's clock, as RequireJS does before each answer, and Behat between two looks. */
const turn = (): Promise<void> => new Promise((resolve) => {
    setTimeout(resolve, 0);
});

describe('load()', () => {
    beforeEach(() => {
        up.length = 0;
        jest.spyOn(M.util, 'js_pending').mockImplementation((key) => {
            up.push(key);
        });
        jest.spyOn(M.util, 'js_complete').mockImplementation((key) => {
            up.splice(up.indexOf(key), 1);
        });
    });
    afterEach(() => jest.restoreAllMocks());

    it('keeps the page pending from the call until its caller has the module', async() => {
        const save = jest.fn();
        const asked = requireAsync as unknown as jest.Mock;
        asked.mockImplementation((name: string) => turn().then(() => (name === 'core/first' ? undefined : {saveDisplay: save})));

        const written = load('local_dimensions/central/preferences')
            .then((preferences) => preferences.saveDisplay({structure: {}}));
        // At every look of a test between the press and the write, one marker is up.
        let looks = 0;
        while (!save.mock.calls.length && looks < 20) {
            expect(up).toEqual(['local_dimensions/hubv2:load']);
            await turn();
            looks++;
        }
        await written;
        expect(asked.mock.calls).toEqual([['core/first'], ['local_dimensions/central/preferences']]);
        expect(looks).toBeGreaterThan(1);
        expect(save).toHaveBeenCalledTimes(1);
        expect(up).toEqual([]);
    });

    it('lets the page go when the module does not come, and tells its caller why', async() => {
        const lost = new Error('scripterror');
        (requireAsync as unknown as jest.Mock).mockImplementation(async() => {
            await turn();
            throw lost;
        });
        const answer = load('core/ajax');
        answer.catch(() => null);
        expect(up).toHaveLength(1);
        await expect(answer).rejects.toBe(lost);
        await turn();
        expect(up).toEqual([]);
    });
});
