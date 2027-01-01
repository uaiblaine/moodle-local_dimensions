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
 * Tests for what is written on the map of what a board does not show, and for what the keys are said to do there.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {boardNote, waitNote, walkWords} from '../../src/hubv2/boardnote';
import type {NoteFacts} from '../../src/hubv2/boardnote';
import type {Labels} from '../../src/hubv2/strings';

const labels = {
    'hubv2_board_onedomain': 'One domain.', 'hubv2_board_some': '{$a->shown} of {$a->total}.', 'hubv2_board_held': 'One at a time.',
    'hubv2_board_held_small': 'Press one first.', 'hubv2_board_cut': 'Not whole.',
    'hubv2_board_onedomain_short': 'One.', 'hubv2_board_some_short': '{$a->shown}/{$a->total}',
    'hubv2_a11y_node': 'Tree keys.', 'hubv2_a11y_blocks': 'Page keys.', 'hubv2_a11y_board': 'Board keys.',
    'hubv2_a11y_network': 'Network keys.', 'hubv2_a11y_select': 'Selects.', 'hubv2_a11y_choose': 'Chooses.',
    'hubv2_a11y_mark': 'Marks.',
} as unknown as Labels;
const facts: NoteFacts = {plan: {onedomain: null}, held: false, shown: 103, total: 2001};

it('says how much of the structure is there where the rest is not read, and why the columns are no domains', () => {
    const text = (extra: Partial<NoteFacts>): string | null => boardNote(labels, {...facts, ...extra})?.text ?? null;
    expect(text({})).toBeNull();
    expect(text({held: true})).toBe('103 of 2001. One at a time.');
    expect(text({plan: {onedomain: 'c1'}})).toBe('One domain.');
    expect(text({held: true, plan: {onedomain: 'c1'}})).toBe('One domain. 103 of 2001. One at a time.');
    // Where the rows are too small for their button it does not ask for one.
    expect(text({held: true, small: true})).toBe('103 of 2001. Press one first.');
    expect(text({small: true})).toBeNull();
    // Of one that not even the least zoom holds it says so, and not how to open what is a crowd of blocks there.
    expect([text({cut: true}), text({held: true, small: true, cut: true})]).toEqual(['Not whole.', '103 of 2001. Not whole.']);
    // In Columns nothing is held back: what is closed has its button.
    expect(text({held: true, plan: null})).toBeNull();
});

it('folds to how many are there, or else to why the columns are no domains, and never while it tells of a wait', () => {
    const brief = (extra: Partial<NoteFacts>): string | undefined => boardNote(labels, {...facts, ...extra})?.brief;
    expect([brief({held: true}), brief({plan: {onedomain: 'c1'}}), brief({held: true, plan: {onedomain: 'c1'}})])
        .toEqual(['103/2001', 'One.', '103/2001']);
    expect([brief({cut: true}), brief({cut: true, held: true})]).toEqual(['Not whole.', '103/2001']);
    expect([waitNote('Reading'), waitNote('')]).toEqual([{text: 'Reading', brief: '', waits: true}, null]);
});

it('says of a board that nothing closes there, and of both what Page Down does', () => {
    expect((['columns', 'board', 'network'] as const).map((drawn) => walkWords(labels, drawn)))
        .toEqual(['Tree keys. Page keys. Selects.', 'Board keys. Selects.', 'Network keys. Selects.']);
});

it('says of every arrangement what Enter does to a card while a press means something else', () => {
    expect((['columns', 'board', 'network'] as const).flatMap((drawn) => (['pairs', 'marks'] as const)
        .map((press) => walkWords(labels, drawn, press)))).toEqual(['Tree keys. Page keys. Chooses.',
        'Tree keys. Page keys. Marks.', 'Board keys. Chooses.', 'Board keys. Marks.', 'Network keys. Chooses.',
        'Network keys. Marks.']);
});

it('says of one branch alone that the rest is not read, and no number of a whole it is not of', () => {
    expect(boardNote(labels, {...facts, held: true, total: null})).toEqual({text: 'One at a time.', brief: '', waits: false});
    expect(boardNote(labels, {...facts, total: null})).toBeNull();
});
