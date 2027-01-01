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
 * Tests for what the map does as something comes to lie over its head.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {useUncovered} from '../../src/hubv2/useuncovered';

const did: string[] = [];
const at = {leaves: false, whole: false};
const note = (what: string) => (): void => {
    did.push(what);
};
const map = {show: note('show'), leaves: () => at.leaves, whole: () => at.whole, fit: note('fit'), bring: note('bring')};

const stage = (first: string | null = null): ((over: string | null) => string[]) => {
    const {rerender} = renderHook(({over}) => useUncovered(over, {...map}), {initialProps: {over: first}});
    return (over) => {
        did.length = 0;
        rerender({over});
        return [...did];
    };
};

beforeEach(() => {
    did.length = 0;
    Object.assign(at, {leaves: false, whole: false});
});

describe('the map, as something comes over its head', () => {
    it('has the card with the Tab stop come from under it, for whatever a press means then', () => {
        ['pairs', 'marks'].forEach((over) => {
            const next = stage();
            expect(next(over)).toEqual(['show', 'bring']);
        });
    });

    it('is put over the whole tree again when it stood over that', () => {
        at.whole = true;
        expect(stage()('pairs')).toEqual(['show', 'fit']);
    });

    it('is left to go where it is going', () => {
        at.leaves = true;
        expect(stage()('marks')).toEqual(['show']);
    });

    it('moves once for each thing that comes, and not as it goes or is drawn again', () => {
        const next = stage();
        expect([next('pairs'), next('pairs'), next('marks'), next(null), next('marks')]).toEqual(
            [['show', 'bring'], [], ['show', 'bring'], [], ['show', 'bring']]);
    });
});
