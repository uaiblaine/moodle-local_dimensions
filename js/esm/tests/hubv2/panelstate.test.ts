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

import {keepView, keptView, panelDrawn, showsSelection, toggleFold} from '../../src/hubv2/panelstate';

const HIDDEN = {stacked: false, hidden: true, checker: false, moving: false, lensvisit: false};

describe('a hidden panel', () => {
    it('is not drawn, but for what lives only there, and never while the panes stack', () => {
        expect(panelDrawn(HIDDEN)).toBe(false);
        expect(panelDrawn({...HIDDEN, hidden: false})).toBe(true);
        (['stacked', 'checker', 'moving', 'lensvisit'] as const).forEach((fact) =>
            expect(panelDrawn({...HIDDEN, [fact]: true})).toBe(true));
    });
});

describe('what is selected', () => {
    it('is shown by a panel that is drawn, whatever drew it, unless the checker fills it', () => {
        expect(showsSelection(HIDDEN)).toBe(false);
        expect(showsSelection({...HIDDEN, hidden: false})).toBe(true);
        (['stacked', 'moving', 'lensvisit'] as const).forEach((fact) => {
            expect(showsSelection({...HIDDEN, [fact]: true})).toBe(true);
            expect(showsSelection({...HIDDEN, [fact]: true, checker: true})).toBe(false);
        });
        expect(showsSelection({...HIDDEN, hidden: false, checker: true})).toBe(false);
    });
});

describe('the view kept on the page', () => {
    beforeEach(() => keepView(null));

    it('shows the panel for a lens that is on as the page opens, and for none it does not', () => {
        expect(keptView('usage').lensvisit).toBe(true);
        expect(keptView('none')).toEqual({lensvisit: false, folds: [], list: null});
    });

    it('is the one kept when the tab is drawn again, whatever the lens', () => {
        // Hidden again by the person, with the lens still on.
        keepView({lensvisit: false, folds: ['scale'], list: 'courses'});
        expect(keptView('usage')).toEqual({lensvisit: false, folds: ['scale'], list: 'courses'});
        // The lens turned off leaves the panel as it is.
        keepView({lensvisit: true, folds: [], list: null});
        expect(keptView('none').lensvisit).toBe(true);
    });
});

describe('a fold', () => {
    it('opens and closes, the others as they are', () => {
        expect(toggleFold(['scale'], 'appearance')).toEqual(['scale', 'appearance']);
        expect(toggleFold(['scale', 'appearance'], 'scale')).toEqual(['appearance']);
    });
});
