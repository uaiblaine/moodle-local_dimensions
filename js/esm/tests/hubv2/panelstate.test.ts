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
    PLAIN, afterPick, afterSelection, keepMapLeft, keepView, keptView, leftLast, lowered, mapLeft, opened, panelDrawn, peekDrawn,
        putAside,
    showsSelection, toggleFold, wentBack, withPicks, without,
} from '../../src/hubv2/panelstate';
import type {Content, PanelFacts} from '../../src/hubv2/panelstate';

const TRAIL = {shown: 100, name: '7'};
const CHECKER: Content = {filling: 'checker', ways: [], trail: null};
const LIST: Content = {filling: 'list', ways: [], trail: TRAIL};
/** A competency described with the way back to the list it was reached from, to the checker, and to both. */
const FROM_LIST: Content = {filling: null, ways: ['list'], trail: TRAIL};
const FROM_CHECKER: Content = {filling: null, ways: ['checker'], trail: null};
const FROM_BOTH: Content = {filling: null, ways: ['checker', 'list'], trail: TRAIL};
/** The list open over a checker that can be gone back to. */
const LIST_LATER: Content = {filling: 'list', ways: ['checker'], trail: TRAIL};
const HIDDEN: PanelFacts = {...PLAIN, stacked: false, sheet: false, hidden: true};

describe('a hidden panel', () => {
    it('is not drawn, but for what lives only there', () => {
        expect(panelDrawn(HIDDEN)).toBe(false);
        [{hidden: false}, CHECKER, LIST, FROM_LIST, FROM_CHECKER].forEach((fact) =>
            expect(panelDrawn({...HIDDEN, ...fact})).toBe(true));
    });

    it('says nothing on a narrow workspace, where the panel is drawn as its sheet is up and at no other time', () => {
        [{hidden: false}, {hidden: true}, CHECKER, FROM_LIST].forEach((fact) =>
            expect([false, true].map((sheet) => panelDrawn({...HIDDEN, ...fact, stacked: true, sheet}))).toEqual([false, true]));
    });
});

describe('the peek', () => {
    it.each([
        ['nothing is picked', true, 0, false, true],
        ['the dock has the place', true, 2, false, false],
        ['the dock has it with nothing picked, while a press picks', true, 0, true, false],
        ['the panel is at the side', false, 0, false, false],
    ])('is there or not: %s', (what, stacked, picks, several, drawn) => {
        expect(peekDrawn(stacked, picks, several)).toBe(drawn);
        // What says that a press links two has the place while one does.
        expect(peekDrawn(stacked, picks, several, true)).toBe(false);
    });
});

describe('what is selected', () => {
    it('is shown by a panel that is drawn, whatever drew it, unless the checker or a list fills it', () => {
        expect(showsSelection(HIDDEN)).toBe(false);
        [{hidden: false}, {stacked: true, sheet: true}].forEach((fact) => {
            expect(showsSelection({...HIDDEN, ...fact})).toBe(true);
            expect(showsSelection({...HIDDEN, ...fact, ...CHECKER})).toBe(false);
            expect(showsSelection({...HIDDEN, ...fact, ...LIST})).toBe(false);
        });
        // The competency a name of the list led to is described at once, in a panel that only the way back shows.
        expect(showsSelection({...HIDDEN, ...FROM_LIST})).toBe(true);
    });
});

/** A row of the table: what the panel held and what happened, in words and as they are, and what it holds then. */
type Row = [string, Content, (content: Content) => Content, Content];

describe('what fills the panel, and what it can go back to', () => {
    const table: Row[] = [
        ['nothing, something is selected', PLAIN, (c) => afterSelection(c, 'chosen'), PLAIN],
        ['a list closed while its competency was on its way', PLAIN, (c) => afterSelection(c, 'led'), PLAIN],
        // The checker: one finding after another, and others looked at meanwhile.
        ['the checker, a finding is gone to', CHECKER, (c) => afterSelection(c, 'led'), CHECKER],
        ['the checker, a row is clicked', CHECKER, (c) => afterSelection(c, 'chosen'), FROM_CHECKER],
        ['the checker, the one selected is deleted', CHECKER, (c) => afterSelection(c, 'followed'), CHECKER],
        ['its way back, another row is clicked', FROM_CHECKER, (c) => afterSelection(c, 'chosen'), FROM_CHECKER],
        ['its way back, the one selected is deleted', FROM_CHECKER, (c) => afterSelection(c, 'followed'), FROM_CHECKER],
        ['its way back, taken', FROM_CHECKER, (c) => wentBack(c, 'checker'), CHECKER],
        ['its way back, F8', FROM_CHECKER, (c) => opened(c, 'checker'), CHECKER],
        // The sheet goes down: what filled it waits, the one left last at the end, and a list keeps where it was left.
        ['nothing, the sheet goes down', PLAIN, lowered, PLAIN],
        ['the checker, the sheet goes down', CHECKER, lowered, FROM_CHECKER],
        ['a list over the checker, the sheet goes down', LIST_LATER, lowered, FROM_BOTH],
        ['the picks asked for, the sheet goes down', {filling: 'picks', ways: [], trail: null, asked: true}, lowered,
            {filling: null, ways: ['picks'], trail: null, asked: undefined}],
        ['the checker, closed', CHECKER, (c) => without(c, 'checker'), PLAIN],
        ['its way back, closed by its button', FROM_CHECKER, (c) => without(c, 'checker'), PLAIN],
        ['the checker, another lens', CHECKER, (c) => without(c, 'list'), CHECKER],
        // A lens's list: a name leads away from it, and anything else ends it.
        ['the list, a name is gone to', LIST, (c) => afterSelection(c, 'led'), FROM_LIST],
        ['the list, a row is clicked', LIST, (c) => afterSelection(c, 'chosen'), PLAIN],
        ['the list, the one selected is deleted', LIST, (c) => afterSelection(c, 'followed'), PLAIN],
        ['its way back, the one described is shown in the tree', FROM_LIST, (c) => afterSelection(c, 'led'), FROM_LIST],
        ['its way back, a row is clicked', FROM_LIST, (c) => afterSelection(c, 'chosen'), PLAIN],
        ['its way back, taken', FROM_LIST, (c) => wentBack(c, 'list'), LIST],
        ['the list, another lens', LIST, (c) => without(c, 'list'), PLAIN],
        ['its way back, another lens', FROM_LIST, (c) => without(c, 'list'), PLAIN],
        // One over the other.
        ['the list, the checker is opened', LIST, (c) => opened(c, 'checker'), CHECKER],
        ['the way back to the list, the checker is opened', FROM_LIST, (c) => opened(c, 'checker'), CHECKER],
        ['the checker, a list is opened', CHECKER, (c) => opened(c, 'list'), {...LIST_LATER, trail: null}],
        ['a list over the checker, closed', LIST_LATER, (c) => without(c, 'list'), FROM_CHECKER],
        ['a list over the checker, a name is gone to', LIST_LATER, (c) => afterSelection(c, 'led'), FROM_BOTH],
        ['both ways back, a row is clicked', FROM_BOTH, (c) => afterSelection(c, 'chosen'), FROM_CHECKER],
        ['both ways back, the list\'s taken', FROM_BOTH, (c) => wentBack(c, 'list'), LIST_LATER],
    ];
    it.each(table)('%s', (_, held, happens, holds) => {
        expect(happens(held)).toEqual(holds);
    });

    it('offers the way back to what was left last, and none while something fills it', () => {
        expect([PLAIN, FROM_CHECKER, FROM_LIST, FROM_BOTH, LIST_LATER].map(leftLast))
            .toEqual([null, 'checker', 'list', 'list', null]);
    });

    it('is the same object when what ends was not in it, which an effect that ends it counts on', () => {
        [PLAIN, CHECKER, FROM_CHECKER].forEach((content) => expect(without(content, 'list')).toBe(content));
    });
});

describe('the picks in the panel', () => {
    const PICKS: Content = {filling: 'picks', ways: [], trail: null};
    /** A competency described over them, with the way back; and the checker over them, with something selected since or not. */
    const ASIDE: Content = {filling: null, ways: ['picks'], trail: null};
    const CHECKER_LATER: Content = {filling: 'checker', ways: ['picks'], trail: null};
    const chosen = (c: Content): Content => afterSelection(c, 'chosen', true);
    const table: Row[] = [
        ['a competency described, something is picked', PLAIN, afterPick, PICKS],
        ['the picks, a row is selected', PICKS, chosen, ASIDE],
        ['the picks, a name of theirs is gone to', PICKS, (c) => afterSelection(c, 'led', true), ASIDE],
        ['the picks, the one selected is deleted', PICKS, (c) => afterSelection(c, 'followed', true), PICKS],
        ['their way back, taken', ASIDE, (c) => wentBack(c, 'picks'), PICKS],
        ['their way back, another pick', ASIDE, afterPick, PICKS],
        ['their way back, another row', ASIDE, chosen, ASIDE],
        ['their button, while they are listed', PICKS, putAside, ASIDE],
        ['their way back, the checker is opened', ASIDE, (c) => opened(c, 'checker'), CHECKER_LATER],
        // What a press opened stays, and they wait behind it.
        ['the checker, something is picked', CHECKER, afterPick, CHECKER],
        ['a list, something is picked', LIST, afterPick, LIST],
        ['the checker over picks, closed', CHECKER, (c) => without(c, 'checker'), PICKS],
        ['the picks, the checker is opened', PICKS, (c) => opened(c, 'checker'), CHECKER],
        ['the picks, a list is opened', PICKS, (c) => opened(c, 'list'), {...LIST, trail: null}],
        ['the checker over picks, a finding is gone to', CHECKER, (c) => afterSelection(c, 'led', true), CHECKER_LATER],
        ['and then closed: what is selected, with their way back', CHECKER_LATER, (c) => without(c, 'checker'), ASIDE],
        ['the checker over picks, a row is selected', CHECKER, chosen, {filling: null, ways: ['picks', 'checker'], trail: null}],
        ['the checker over picks, their button', CHECKER, (c) => opened(c, 'picks'), {...FROM_CHECKER, filling: 'picks'}],
    ];
    it.each(table)('%s', (_, held, happens, holds) => {
        expect(withPicks(happens(withPicks(held, true)), true)).toEqual(holds);
    });

    it('leave nothing behind with the last of them', () => {
        [PICKS, ASIDE, {...PICKS, asked: true}].forEach((held) => expect(withPicks(held, false)).toEqual(PLAIN));
        expect(withPicks(CHECKER_LATER, false)).toEqual(CHECKER);
        expect(withPicks(CHECKER, false)).toBe(CHECKER);
    });

    it('open no panel that a person hid, unless they asked for them', () => {
        [PICKS, ASIDE].forEach((held) => {
            expect(panelDrawn({...HIDDEN, ...held})).toBe(false);
            expect(panelDrawn({...HIDDEN, ...held, hidden: false})).toBe(true);
            expect(panelDrawn({...HIDDEN, ...held, asked: true})).toBe(true);
        });
        // What is drawn for the checker's sake stays so.
        expect(panelDrawn({...HIDDEN, filling: 'picks', ways: ['checker']})).toBe(true);
        expect(panelDrawn({...HIDDEN, ...putAside({...PICKS, asked: true})})).toBe(false);
        expect(showsSelection({...HIDDEN, ...PICKS, hidden: false})).toBe(false);
    });
});

describe('the view kept on the page', () => {
    beforeEach(() => keepView(null));

    it('is the one kept when the tab is drawn again, and holds nothing of a lens before that', () => {
        expect(keptView()).toEqual({folds: [], list: null, minimap: false, measure: 'courses', expanded: false,
            narrow: null});
        const kept = {folds: ['scale'], list: 'courses', minimap: true, measure: 'plans', expanded: true, narrow: 'map'} as const;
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

it('keeps where each shape of the map was left, all of one structure', () => {
    const at = (x: number, shape?: string, frameworkid = 7) => ({frameworkid, view: {x, y: 0, zoom: 1}, current: 'f',
        ...shape ? {shape} : {}});
    keepMapLeft(at(1));
    keepMapLeft(at(2, 'board'));
    keepMapLeft(at(3, 'board'));
    expect([mapLeft(7), mapLeft(7, 'board'), mapLeft(7, 'columns')].map((left) => left?.view.x)).toEqual([1, 3, 1]);
    keepMapLeft(at(4, 'board', 8));
    expect([mapLeft(7), mapLeft(7, 'board'), mapLeft(8, 'board')?.view.x]).toEqual([null, null, 4]);
    keepMapLeft(null);
    expect(mapLeft(8, 'board')).toBeNull();
});
