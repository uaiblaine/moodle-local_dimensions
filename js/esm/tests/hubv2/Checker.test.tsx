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
 * Tests for the checker in the panel: what of it is drawn and asked for, the finding gone to, what is said of each kind, the empty
 * state, and the focus of what goes with its own press.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {createRef, useState} from 'react';
import type {ReactNode} from 'react';
import Checker from '../../src/hubv2/Checker';
import type {CheckerProps} from '../../src/hubv2/Checker';
import {FRESH_CHECK, standOn} from '../../src/hubv2/findings';
import type {CheckView} from '../../src/hubv2/findings';
import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsState} from '../../src/hubv2/insights';
import type {Labels} from '../../src/hubv2/strings';
import type {InsightCheck} from '../../src/hubv2/types';

/** The labels: a key is its own words, but for those with something put in them. */
const WORDS: Labels = {
    'hubv2_findings': '{$a} findings', 'hubv2_check_branch': '{$a->name} · {$a->count}', 'hubv2_check_fix': 'Use {$a} in its menu',
    'hubv2_check_fix_touch': 'Press ⋮, then {$a}',
    'hubv2_showmore': 'Show {$a} more', 'hubv2_showbefore': 'Show {$a} before', 'hubv2_checker_clean': 'Nothing found for: {$a}.',
    'core_langconfig:decsep': '.',
};
const labels = new Proxy(WORDS, {get: (words, key) => words[String(key)] ?? String(key)});
const headingRef = createRef<HTMLHeadingElement>();

/**
 * A finding.
 *
 * @param {string} code Its kind.
 * @param {number} competencyid Its competency.
 * @param {number} branchid Its branch.
 * @returns {object} The finding.
 */
const check = (code: string, competencyid: number, branchid: number = 1): InsightCheck =>
    ({code, competencyid, branchid, params: code === 'colour_contrast' ? [{name: 'ratio', value: '2.7'}] : []});

/**
 * The insights once read.
 *
 * @param {Array} checks The findings.
 * @param {string} status Where their reading stands.
 * @returns {object} The state.
 */
const read = (checks: InsightCheck[], status: 'ready' | 'loading' = 'ready'): InsightsState => ({status, index: indexInsights({
    frameworkid: 9, exact: true, usagelevel: 'exact', usage: [], rules: [], relations: [], pairs: [], checks,
    branches: [{id: 1, name: 'Domain A'}, {id: 2, name: 'Domain B'}],
    summary: {competencies: 9, maxdepth: 2, withrule: 0, relations: 0, findings: checks.length},
})});

let view: CheckView;
let turn: (change: (current: CheckView) => CheckView) => void;

/**
 * The checker over a workspace that keeps where it was left.
 *
 * @param {object} props What differs.
 * @returns {ReactNode} The checker.
 */
const Holder = (props: Partial<CheckerProps>): ReactNode => {
    const [kept, setKept] = useState<CheckView>(props.view ?? FRESH_CHECK);
    view = kept;
    turn = setKept;
    return (
        <Checker labels={labels} state={read([])} frameworkname="Teaching" canmanage touch={false}
            nameOf={(id) => `C${id}`} need={jest.fn()} onFinding={jest.fn()} onAgain={jest.fn()}
            onClose={jest.fn()} headingRef={headingRef} {...props} view={kept} onTurn={setKept} />
    );
};

/** What the checker finds in most tests: two kinds, the first in two branches and one out of the tree. */
const FOUND = [
    check('unused', 1), check('unused', 11), check('unused', 2, 2), check('unused', 90, 0), check('colour_contrast', 11),
];
const part = (code: string): HTMLElement => document.querySelector(`[data-part="${code}"]`) as HTMLElement;
const names = (code: string): (string | null)[] => within(part(code)).queryAllByRole('listitem').map((item) => item.textContent);

describe('the list', () => {
    it('has a part for each kind, the first open, and each kind\'s findings under their branches', () => {
        render(<Holder state={read(FOUND)} />);
        expect(screen.getByRole('heading', {level: 4}).textContent).toBe('5 findings');
        expect(screen.getAllByRole('heading', {level: 5}).map((item) => item.textContent))
            .toEqual(['hubv2_check_unused 4', 'hubv2_check_colour_contrast 1']);
        expect(screen.getAllByRole('button', {expanded: true})).toHaveLength(1);
        // One out of the tree stands under the framework's own name.
        expect(screen.getAllByRole('heading', {level: 6}).map((item) => item.textContent))
            .toEqual(['Domain A · 2', 'Domain B · 1', 'Teaching · 1']);
        expect(names('unused')).toEqual(['C1', 'C11', 'C2', 'C90']);
    });

    it('names the way to what mends a kind that the person has: a finger has no right button', () => {
        const {rerender} = render(<Holder state={read(FOUND)} />);
        act(() => turn((current) => ({...current, open: ['colour_contrast']})));
        rerender(<Holder state={read([check('colour_contrast', 11)])} />);
        expect(part('colour_contrast').textContent).toContain('in its menu');
        rerender(<Holder state={read([check('colour_contrast', 11)])} touch />);
        expect(part('colour_contrast').textContent).toContain('Press ⋮, then ');
    });

    it('unfolds a part beside the others, with what a finding says of its own', () => {
        render(<Holder state={read(FOUND)} />);
        fireEvent.click(within(part('colour_contrast')).getByRole('button'));
        expect(names('colour_contrast')).toEqual(['C11 2.7:1']);
        expect(names('unused')).toHaveLength(4);
        fireEvent.click(within(part('unused')).getAllByRole('button')[0]);
        expect(names('unused')).toEqual([]);
    });

    it('goes to the finding pressed and marks it, and holds no other button on a competency', () => {
        const onFinding = jest.fn();
        render(<Holder state={read(FOUND)} onFinding={onFinding} view={{...FRESH_CHECK, place: {at: 2, on: true}}} />);
        expect(screen.getByRole('button', {name: 'C2'})).toHaveAttribute('aria-current', 'true');
        expect(document.querySelectorAll('[aria-current]')).toHaveLength(1);
        fireEvent.click(screen.getByRole('button', {name: 'C11'}));
        expect(onFinding).toHaveBeenCalledWith(1);
        expect(within(screen.getAllByRole('listitem')[0]).getAllByRole('button')).toHaveLength(1);
    });

    it('marks nothing where the walk stands between two', () => {
        render(<Holder state={read(FOUND)} view={{...FRESH_CHECK, place: {at: 2, on: false}}} />);
        expect(document.querySelectorAll('[aria-current]')).toHaveLength(0);
    });

    it('names what mends a kind to a manager, and to a reader what the kind means alone', () => {
        const {unmount} = render(<Holder state={read(FOUND)} />);
        expect(part('unused').textContent).toContain('Use hubv2_cmd_links in its menu');
        unmount();
        render(<Holder state={read(FOUND)} canmanage={false} />);
        expect(part('unused').textContent).toContain('hubv2_check_unused_desc');
        expect(part('unused').textContent).not.toContain('in its menu');
    });
});

describe('a kind with thousands', () => {
    const LOTS = Array.from({length: 4016}, (_, index) => check('description_empty', index + 1, index < 2000 ? 1 : 2));

    it('is drawn, and its names asked for, fifty at a time', () => {
        const need = jest.fn();
        render(<Holder state={read(LOTS)} need={need} />);
        expect(names('description_empty')).toHaveLength(50);
        expect(need).toHaveBeenCalledTimes(1);
        expect(need.mock.calls[0][0]).toHaveLength(50);
        expect(screen.getByRole('heading', {level: 6}).textContent).toBe('Domain A · 2000');
    });

    it('is shown at its end by the walk, with the way to what is before', () => {
        const need = jest.fn();
        const state = read(LOTS);
        render(<Holder state={state} need={need} view={standOn(FRESH_CHECK, state.index?.parts ?? [], 4015)} />);
        expect(names('description_empty')).toHaveLength(16);
        expect(need.mock.calls.flat(2)).toHaveLength(16);
        const before = screen.getByRole('button', {name: 'Show 50 before'});
        before.focus();
        fireEvent.click(before);
        expect(names('description_empty')).toHaveLength(66);
        // It stays, with more before it.
        expect(before).toHaveFocus();
    });

    it('hands the focus of a button that goes with its own press to the first finding it brought', () => {
        const state = read(LOTS.slice(0, 80));
        render(<Holder state={state} />);
        const more = screen.getByRole('button', {name: 'Show 30 more'});
        more.focus();
        fireEvent.click(more);
        expect(screen.getByRole('button', {name: 'C51'})).toHaveFocus();
        act(() => turn(() => ({...view, spans: {'description_empty': {from: 50, to: 80}}})));
        const before = screen.getByRole('button', {name: 'Show 50 before'});
        before.focus();
        fireEvent.click(before);
        expect(screen.getByRole('button', {name: 'C50'})).toHaveFocus();
    });
});

describe('a structure with nothing to find', () => {
    it('says so in place of the list, with what was looked for', () => {
        render(<Holder />);
        expect(screen.getByRole('heading', {level: 4}).textContent).toBe('hubv2_checker_none');
        expect(screen.getByText(/^Nothing found for/).textContent).toContain('hubv2_check_unused');
        expect(screen.queryAllByRole('heading', {level: 5})).toHaveLength(0);
    });

    it('takes the focus of the last finding to its title', () => {
        const {rerender} = render(<Holder state={read(FOUND.slice(0, 1))} />);
        screen.getByRole('button', {name: 'C1'}).focus();
        rerender(<Holder state={read([])} />);
        expect(screen.getByRole('heading', {name: 'hubv2_checker_none'})).toHaveFocus();
    });
});

describe('the checker\'s reading', () => {
    it('keeps the list and the focus on "Check again" while it is made again, and asks once', () => {
        const onAgain = jest.fn();
        const {rerender} = render(<Holder state={read(FOUND)} onAgain={onAgain} />);
        const again = screen.getByRole('button', {name: 'hubv2_checker_again'});
        again.focus();
        fireEvent.click(again);
        rerender(<Holder state={read(FOUND, 'loading')} onAgain={onAgain} />);
        fireEvent.click(again);
        expect(onAgain).toHaveBeenCalledTimes(1);
        expect(again).toHaveFocus();
        expect(names('unused')).toHaveLength(4);
    });

    it('that failed is told by the legend while a lens is on', () => {
        render(<Holder state={{status: 'failed', index: null}} told />);
        expect(screen.getByRole('button', {name: 'hubv2_insights_retry'})).toBeInTheDocument();
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('that failed is an alert, whose button gives the focus to the heading as it goes', () => {
        const {rerender} = render(<Holder state={{status: 'failed', index: null}} />);
        within(screen.getByRole('alert')).getByRole('button', {name: 'hubv2_insights_retry'}).focus();
        rerender(<Holder state={{status: 'loading', index: null}} />);
        expect(screen.getByRole('heading', {level: 4})).toHaveFocus();
    });
});
