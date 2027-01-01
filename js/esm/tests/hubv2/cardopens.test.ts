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
 * Tests for the button that opens the current card, at the foot of a map whose cards are too small to have it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {chevron, farOpens, opensLabel} from '../../src/hubv2/cardopens';
import type {OpensFacts} from '../../src/hubv2/cardopens';
import type {CompetencyData} from '../../src/hubv2/graph';
import type {Labels} from '../../src/hubv2/strings';

const labels = {'hubv2_expand': 'Expand {$a}', 'hubv2_collapse': 'Collapse {$a}', 'hubv2_children': '{$a} children',
    'hubv2_children_one': '1 child'} as Labels;
const data = (extra: Partial<CompetencyData> = {}, haschildren = true): CompetencyData =>
    ({node: {id: 7, shortname: 'Domain A', haschildren}, expanded: false, childcount: 4, ...extra}) as CompetencyData;
const FACTS: OpensFacts = {step: 'blocks', coarse: false, rtl: false, busy: false};

it('says what it does to whom, and to how many once that is known', () => {
    expect(opensLabel(labels, data())).toBe('Expand Domain A, 4 children');
    expect(opensLabel(labels, data({expanded: true, childcount: 1}))).toBe('Collapse Domain A, 1 child');
    expect(opensLabel(labels, data({childcount: null}))).toBe('Expand Domain A');
});

it('points to where the children go', () => {
    expect([chevron(false, false), chevron(true, false), chevron(false, true), chevron(true, true)])
        .toEqual(['fa-chevron-right', 'fa-chevron-left', 'fa-chevron-left', 'fa-chevron-right']);
});

describe('at the map\'s foot', () => {
    it('is there where the card has none, and opens what the card would', () => {
        const toggle = jest.fn();
        const opens = farOpens(labels, data(), FACTS, toggle);
        expect(opens).toMatchObject({label: 'Expand Domain A, 4 children', count: 4, expanded: false, icon: 'fa-chevron-right'});
        opens?.run();
        expect(toggle.mock.calls).toEqual([[7]]);
        expect(farOpens(labels, data(), {...FACTS, step: 'names', coarse: true}, toggle)).not.toBeNull();
    });

    it('is not there where the card has it, on a leaf, over the structure or while a press picks or links', () => {
        const at = (given: CompetencyData | undefined, facts: Partial<OpensFacts> = {}) =>
            farOpens(labels, given, {...FACTS, ...facts}, jest.fn());
        expect([at(data(), {step: 'names'}), at(data({}, false)), at(undefined), at(data(), {busy: true})])
            .toEqual([null, null, null, null]);
    });
});

describe('on a board, where nothing closes', () => {
    const row = (extra: Partial<CompetencyData>): CompetencyData => data({place: 'row', unread: true, ...extra});
    const at = (given: CompetencyData, facts: Partial<OpensFacts> = {}) =>
        farOpens(labels, given, {...FACTS, step: 'whole', onrow: false, ...facts}, jest.fn());

    it('is there only for children nobody read, which come under it', () => {
        expect(at(row({}))).toMatchObject({label: 'Expand Domain A, 4 children', icon: 'fa-chevron-down'});
        expect([at(row({unread: false, expanded: true})), at(row({expanded: true})), at(row({unread: false}))]).toEqual([null,
            null, null]);
        // The control: in Columns the one that is open closes there.
        expect(farOpens(labels, data({expanded: true}), FACTS, jest.fn())).toMatchObject({expanded: true});
    });

    it('stands at the foot from where a row has it no more, and for a card as in Columns', () => {
        // At one step of the card, by the row's own height alone.
        expect([at(row({}), {onrow: true}), at(row({}), {onrow: false}) === null]).toEqual([null, false]);
        expect([at(row({place: 'head'}), {step: 'names'}), at(row({place: 'head'}), {step: 'blocks'}) === null]).toEqual([null,
            false]);
    });
});

it('is on no card that holds the map, which is open for as long as it does', () => {
    const at = (given: CompetencyData) => farOpens(labels, given, FACTS, jest.fn());
    expect([at(data({top: true, expanded: true})), at(data({expanded: true}))]).toEqual([null, expect.anything()]);
});
