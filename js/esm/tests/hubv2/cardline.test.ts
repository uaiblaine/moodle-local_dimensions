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
 * Tests for the second line of a map's card: what it holds at rest, under a lens and with the checker open, and what of it is cut.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {cardLine, networkLine} from '../../src/hubv2/cardline';
import type {ItemMark} from '../../src/hubv2/lenses';
import type {StructureNode} from '../../src/hubv2/types';

/**
 * A competency with the fields the line reads, its level named so that a line that said the level would show it.
 *
 * @param {object} extra Fields to override.
 * @returns {object} The competency.
 */
const node = (extra: Partial<StructureNode> = {}): StructureNode =>
    ({id: 1, idnumber: '', taxonomy: 'Competency', ruletype: null, rulelabel: '', ...extra} as StructureNode);

/**
 * A lens's mark.
 *
 * @param {object} extra Fields to override.
 * @returns {object} The mark.
 */
const mark = (extra: Partial<ItemMark> = {}): ItemMark =>
    ({className: 'x', line: '', full: '', said: '', meta: null, icon: '', reach: 0, ...extra});

const RULED = node({idnumber: 'D1', ruletype: 'all', rulelabel: 'All children are complete'});

describe('a card\'s second line', () => {
    it('is not there when it would be empty, and never names the level', () => {
        expect(cardLine(node(), null, 0, 0)).toBeNull();
        expect(cardLine(node(), mark(), 0, 0)).toBeNull();
        [cardLine(RULED, null, 2, 1), cardLine(node(), null, 1, 0), cardLine(RULED, mark({line: '4 courses'}), 2, 1)]
            .forEach((line) => expect(JSON.stringify(line)).not.toContain('Competency'));
    });

    it('says the ID number at rest, then what the competency has as marks', () => {
        expect(cardLine(node({idnumber: 'D1'}), null, 0, 0)).toEqual({icon: '', words: 'D1', title: 'D1', marks: [], findings: 0});
        expect(cardLine(RULED, null, 0, 0)?.marks).toEqual(['rule']);
        expect(cardLine(RULED, null, 2, 0)?.marks).toEqual(['rule', 'relations']);
        // A mark with no ID number still makes a line, and so does a finding.
        expect(cardLine(node(), null, 1, 0)).toEqual({icon: '', words: '', title: '', marks: ['relations'], findings: 0});
        expect(cardLine(node(), null, 0, 3)).toEqual({icon: '', words: '', title: '', marks: [], findings: 3});
    });

    it('says a lens\'s words in the place of all that, whole in the title', () => {
        const given = mark({line: '6 of 8 points · gives 3', full: '6 of 8 points · 3 points · required',
            icon: 'fa-diagram-project'});
        expect(cardLine(RULED, given, 2, 0)).toEqual({icon: 'fa-diagram-project', words: '6 of 8 points · gives 3',
            title: '6 of 8 points · 3 points · required', marks: [], findings: 0});
        // The findings stay at its end.
        expect(cardLine(RULED, given, 2, 5)?.findings).toBe(5);
    });

    it('is as at rest where a lens has nothing to say', () => {
        expect(cardLine(RULED, mark(), 0, 0)).toEqual(cardLine(RULED, null, 0, 0));
    });
});

it('has on the network the ID number and the domain in words, the domain alone from farther off, and neither for nothing', () => {
    const of = (idnumber: string, domain: string, whole: boolean): string => networkLine(node({idnumber}), domain, whole);
    expect([of('D4.3', 'Assessment', true), of('D4.3', 'Assessment', false), of('', 'Assessment', true)])
        .toEqual(['D4.3 · Assessment', 'Assessment', 'Assessment']);
    // A competency of the first level is under none.
    expect([of('D4', '', true), of('D4', '', false)]).toEqual(['D4', '']);
});
