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
 * Tests for the walk of the findings while one branch stands alone: its own first, and then out of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isInBranch, stepInBranch} from '../../src/hubv2/branchfindings';
import {stepFinding} from '../../src/hubv2/findings';
import {ROOT} from '../../src/hubv2/tree';
import {treeOf} from './trees';

describe('the walk', () => {
    const INSIDE = new Set([2, 4]);
    const walk = (from: number | null, forward: boolean, steps: number): (number | null)[] => {
        let at = from;
        return Array.from({length: steps}, () => {
            at = stepInBranch(6, at === null ? null : {at, on: true}, forward, INSIDE);
            return at;
        });
    };

    it('goes through those of the branch first, and then to the next that is elsewhere', () => {
        expect(walk(null, true, 3)).toEqual([2, 4, 5]);
        expect(walk(null, false, 3)).toEqual([4, 2, 1]);
        // From outside it goes in, past the end of the list too.
        expect([walk(5, true, 1), walk(1, false, 1)]).toEqual([[2], [4]]);
        // The control: the walk of all of them.
        expect(stepFinding(6, null, true)).toBe(0);
    });

    it('stays in the branch after one of its own was mended', () => {
        // The one at 2 is gone, and the walk stands before what took its place.
        expect(stepInBranch(5, {at: 2, on: false}, true, new Set([3]))).toBe(3);
    });

    it('is the walk of all of them where none is in it, or all are, and nothing without any', () => {
        [new Set<number>(), new Set([0, 1, 2])].forEach((inside) => [null, {at: 2, on: true}].forEach((place) =>
            expect(stepInBranch(3, place, true, inside)).toBe(stepFinding(3, place, true))));
        expect(stepInBranch(0, null, true, new Set())).toBeNull();
    });
});

describe('a finding', () => {
    const tree = treeOf({'0': [1, 2], '1': [11, 12], '11': [111], '2': [21]}, [1]);
    const at = (id: number, branchid: number, only: number, path?: number[]) =>
        isInBranch(tree, {competencyid: id, branchid}, only, () => path);

    it('is in the branch by the tree, by its domain, or by what was read of its place', () => {
        expect([at(11, 1, 1), at(11, 1, 11), at(12, 1, 11), at(2, 2, 1), at(ROOT, 0, 1)])
            .toEqual([true, true, false, false, false]);
        // 111 and 21 were not read: their domain is enough for a domain, and to know who is in another.
        expect([at(111, 1, 1), at(21, 2, 1), at(21, 2, 11)]).toEqual([true, false, false]);
        expect([at(111, 1, 11, [1, 11]), at(121, 1, 11, [1, 12])]).toEqual([true, false]);
    });

    it('is not said to be elsewhere while nobody knows', () => {
        expect(at(111, 1, 11)).toBeNull();
    });
});
