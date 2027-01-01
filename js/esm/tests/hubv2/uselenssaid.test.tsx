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
 * Tests for when a lens is announced: once it is on, however it was turned on, and never for the one a page opens with.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import {IDLE, indexInsights} from '../../src/hubv2/insights';
import type {InsightsState, Lens, Measure} from '../../src/hubv2/insights';
import {lensLegend} from '../../src/hubv2/legendview';
import type {Labels} from '../../src/hubv2/strings';
import {useLensSaid} from '../../src/hubv2/uselenssaid';

const labels = new Proxy({}, {get: (words, key) => String(key)}) as unknown as Labels;
const say = jest.fn();
const answer = (): InsightsState => ({status: 'ready', index: indexInsights({
    frameworkid: 1, exact: true, usagelevel: 'exact', usage: [], rules: [], relations: [], pairs: [], checks: [], branches: [],
    summary: {competencies: 1, maxdepth: 1, withrule: 0, relations: 0, findings: 0},
})});

/**
 * A workspace with a lens.
 *
 * @param {object} props The lens, its measure and the insights.
 * @returns {null} Nothing.
 */
const Holder = ({lens, measure = 'courses', state, muted}: {lens: Lens, measure?: Measure, state: InsightsState, muted?: boolean
}): null => {
    useLensSaid(labels, lens, measure, lensLegend(labels, lens, state, measure), say, muted);
    return null;
};

/**
 * The lenses said so far.
 *
 * @returns {Array} The first part of each announcement.
 */
const said = (): string[] => say.mock.calls.map(([words]) => String(words).split('. ')[0]);

beforeEach(() => say.mockClear());

describe('a lens', () => {
    it('is not said when the page opens with it, before or after its answer', () => {
        const {rerender} = render(<Holder lens="usage" state={IDLE} />);
        rerender(<Holder lens="usage" state={answer()} />);
        rerender(<Holder lens="usage" state={answer()} />);
        expect(say).not.toHaveBeenCalled();
    });

    it('is said once, when its answer is there', () => {
        const {rerender} = render(<Holder lens="none" state={IDLE} />);
        rerender(<Holder lens="rules" state={{status: 'loading', index: null}} />);
        expect(say).not.toHaveBeenCalled();
        rerender(<Holder lens="rules" state={{status: 'failed', index: null}} />);
        expect(say).not.toHaveBeenCalled();
        rerender(<Holder lens="rules" state={answer()} />);
        // Read again after an action.
        rerender(<Holder lens="rules" state={answer()} />);
        expect(said()).toEqual(['hubv2_cmd_lensrules']);
    });

    it('is not said when what turned it on says so itself, nor once that is over; the next one is', () => {
        const state = answer();
        const {rerender} = render(<Holder lens="none" state={IDLE} />);
        rerender(<Holder lens="rules" state={{status: 'loading', index: null}} muted />);
        rerender(<Holder lens="rules" state={state} muted />);
        rerender(<Holder lens="rules" state={state} />);
        expect(say).not.toHaveBeenCalled();
        rerender(<Holder lens="relations" state={state} />);
        expect(said()).toEqual(['hubv2_cmd_lensrelations']);
    });

    it('is said again with another measure, and so is its end; the measure means nothing to the others', () => {
        const state = answer();
        const {rerender} = render(<Holder lens="usage" state={state} />);
        rerender(<Holder lens="usage" measure="plans" state={state} />);
        rerender(<Holder lens="rules" measure="plans" state={state} />);
        rerender(<Holder lens="rules" measure="courses" state={state} />);
        rerender(<Holder lens="none" measure="courses" state={state} />);
        expect(said()).toEqual(['hubv2_cmd_lensusage', 'hubv2_cmd_lensrules', 'hubv2_cmd_lensnone']);
    });
});
