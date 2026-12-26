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
 * Tests for whether the panel is drawn, and what of it stays while the page does.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    PLAIN, afterSelection, keepView, keptView, panelDrawn, showsSelection, toggleFold, withoutList,
} from '../../src/hubv2/panelstate';
import type {Content, PanelFacts} from '../../src/hubv2/panelstate';

const TRAIL = {shown: 100, name: '7'};
const CHECKER: Content = {filling: 'checker', trail: null};
const LIST: Content = {filling: 'list', trail: TRAIL};
/** A competency reached from the list, which the panel describes. */
const REACHED: Content = {filling: null, trail: TRAIL};
const HIDDEN: PanelFacts = {...PLAIN, stacked: false, hidden: true, moving: false};

describe('a hidden panel', () => {
    it('is not drawn, but for what lives only there, and never while the panes stack', () => {
        expect(panelDrawn(HIDDEN)).toBe(false);
        [{hidden: false}, {stacked: true}, {moving: true}, CHECKER, LIST, REACHED].forEach((fact) =>
            expect(panelDrawn({...HIDDEN, ...fact})).toBe(true));
    });
});

describe('what is selected', () => {
    it('is shown by a panel that is drawn, whatever drew it, unless the checker or a list fills it', () => {
        expect(showsSelection(HIDDEN)).toBe(false);
        [{hidden: false}, {stacked: true}, {moving: true}].forEach((fact) => {
            expect(showsSelection({...HIDDEN, ...fact})).toBe(true);
            expect(showsSelection({...HIDDEN, ...fact, ...CHECKER})).toBe(false);
            expect(showsSelection({...HIDDEN, ...fact, ...LIST})).toBe(false);
        });
        // The competency a name of the list led to is described at once, in a panel that only the trail shows.
        expect(showsSelection({...HIDDEN, ...REACHED})).toBe(true);
    });

    it('ends the checker, a list and the way back to one, unless they led there', () => {
        [PLAIN, CHECKER, LIST, REACHED].forEach((content) => expect(afterSelection(content, false)).toEqual(PLAIN));
    });

    it('leaves the checker open on its finding, and turns the list into the way back to it', () => {
        expect(afterSelection(CHECKER, true)).toEqual(CHECKER);
        expect(afterSelection(LIST, true)).toEqual(REACHED);
        expect(afterSelection(REACHED, true)).toEqual(REACHED);
        // A list closed while its competency was on its way does not come back.
        expect(afterSelection(PLAIN, true)).toEqual(PLAIN);
    });
});

describe('another lens, or none', () => {
    it('ends the list and the way back to it, never the checker', () => {
        [LIST, REACHED].forEach((content) => expect(withoutList(content)).toEqual(PLAIN));
        expect(withoutList(CHECKER)).toEqual(CHECKER);
    });
});

describe('the view kept on the page', () => {
    beforeEach(() => keepView(null));

    it('is the one kept when the tab is drawn again, and holds nothing of a lens before that', () => {
        expect(keptView()).toEqual({folds: [], list: null, minimap: false, measure: 'courses', expanded: false});
        const kept = {folds: ['scale'], list: 'courses', minimap: true, measure: 'plans', expanded: true} as const;
        keepView({...kept, folds: ['scale']});
        expect(keptView()).toEqual(kept);
    });
});

describe('a fold', () => {
    it('opens and closes, the others as they are', () => {
        expect(toggleFold(['scale'], 'appearance')).toEqual(['scale', 'appearance']);
        expect(toggleFold(['scale', 'appearance'], 'scale')).toEqual(['appearance']);
    });
});
