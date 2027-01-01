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
import type {Stands} from '../../src/hubv2/linkview';
import {useUncovered} from '../../src/hubv2/useuncovered';

const did: string[] = [];
const at = {leaves: false, whole: false, covers: false, others: false};
const note = (what: string) => (): void => {
    did.push(what);
};
const map = {show: note('show'), leaves: () => at.leaves, whole: () => at.whole, fit: note('fit'),
    bring: (first: boolean): void => {
        did.push(first ? 'bring all' : 'bring');
    },
    covers: (any: boolean) => at.covers || (any && at.others)};
type Mode = 'marks' | 'pairs' | null;

const stage = (): ((mode: Mode, stands: Stands | null) => string[]) => {
    const first: {mode: Mode, stands: Stands | null} = {mode: null, stands: null};
    const {rerender} = renderHook(({mode, stands}) => useUncovered(mode, stands, {...map}), {initialProps: first});
    return (mode, stands) => {
        did.length = 0;
        rerender({mode, stands});
        return [...did];
    };
};

beforeEach(() => {
    did.length = 0;
    Object.assign(at, {leaves: false, whole: false, covers: false, others: false});
});

describe('the map, as something comes over its head', () => {
    it('has the card with the Tab stop come from under it, for whatever a press means then', () => {
        (['pairs', 'marks'] as const).forEach((mode) => {
            const next = stage();
            // Not before it is measured.
            expect([next(mode, null), next(mode, 'map')]).toEqual([[], ['show', 'bring all']]);
        });
    });

    it('is put over the whole tree again when it stood over that', () => {
        at.whole = true;
        expect(stage()('pairs', 'map')).toEqual(['show', 'fit']);
    });

    it('is left to go where it is going', () => {
        at.leaves = true;
        expect(stage()('marks', 'map')).toEqual(['show']);
    });

    it('moves once for each mode, and not as that goes or is drawn again', () => {
        const next = stage();
        expect([next('pairs', 'map'), next('pairs', 'map'), next('marks', 'map'), next(null, null), next('marks', 'map')]).toEqual(
            [['show', 'bring all'], [], ['show', 'bring all'], [], ['show', 'bring all']]);
    });
});

describe('the map, as what came stands elsewhere by another view', () => {
    it.each(['pairs', 'marks'] as const)('stays where the person put it, wherever that began: %s', (mode) => {
        const next = stage();
        expect([next(mode, 'beside'), next(mode, null), next(mode, 'map')]).toEqual([[], [], []]);
        // Over it, beside it, and over it again.
        const other = stage();
        other(mode, 'map');
        expect([other(mode, 'beside'), other(mode, 'map'), other(mode, null), other(mode, 'map')]).toEqual([[], [], [], []]);
    });

    it('gives back a card in sight that it comes to lie on', () => {
        const next = stage();
        next('marks', 'map');
        next('marks', 'beside');
        at.covers = true;
        expect(next('marks', 'map')).toEqual(['bring']);
    });

    it('gives back the first cards of the map the first time it comes over that, and never again', () => {
        const next = stage();
        next('marks', 'beside');
        at.others = true;
        expect(next('marks', 'map')).toEqual(['bring all']);
        next('marks', 'beside');
        expect(next('marks', 'map')).toEqual([]);
    });
});
