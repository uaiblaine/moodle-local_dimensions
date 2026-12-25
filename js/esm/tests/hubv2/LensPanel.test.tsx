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
 * Tests for the lens's section and the checker in the panel: their headings, and their failure.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import type {InsightsState} from '../../src/hubv2/insights';
import {Checker, LensSection} from '../../src/hubv2/LensPanel';
import type {Labels} from '../../src/hubv2/strings';

const labels = new Proxy({}, {get: (words, key) => String(key)}) as unknown as Labels;
const FAILED: InsightsState = {status: 'failed', index: null};
const LOADING: InsightsState = {status: 'loading', index: null};
const headingRef = createRef<HTMLHeadingElement>();

/**
 * The lens's section.
 *
 * @param {object} state The insights.
 * @returns {object} The section.
 */
const section = (state: InsightsState): ReactNode => (
    <LensSection labels={labels} lens="usage" state={state} measure="courses" loaded={[]} nameOf={() => null} need={jest.fn()}
        reveal={jest.fn()} ruleState={() => 'hidden'} runOn={jest.fn()} onMeasure={jest.fn()} onRetry={jest.fn()}
        headingRef={headingRef} />
);

/**
 * The checker.
 *
 * @param {object} state The insights.
 * @returns {object} The checker.
 */
const checker = (state: InsightsState): ReactNode => (
    <Checker labels={labels} state={state} findings={[]} current={null} frameworkname="Teaching" canmanage nameOf={() => null}
        need={jest.fn()} actionFor={() => 'hidden'} onReveal={jest.fn()} onFix={jest.fn()} onAgain={jest.fn()}
        onClose={jest.fn()} headingRef={headingRef} />
);

describe('the lens\'s name', () => {
    it('is the section\'s main fact, and not one more label like the one above it', () => {
        render(section(LOADING));
        const heading = screen.getByRole('heading', {level: 4});
        expect(heading).toHaveClass('local-dimensions-hubv2-mainfact', {exact: true});
        expect(heading.previousElementSibling).toHaveClass('local-dimensions-hubv2-kicker');
    });
});

describe('a failure somebody\'s press led to', () => {
    it.each([['lens', section], ['checker', checker]])('is an alert in the %s, and its button gives the focus to the heading',
        (name, draw) => {
            const {rerender} = render(draw(FAILED));
            const alert = screen.getByRole('alert');
            expect(alert).toHaveClass('local-dimensions-hubv2-insights-failed');
            within(alert).getByRole('button', {name: 'hubv2_insights_retry'}).focus();
            rerender(draw(LOADING));
            expect(screen.getByRole('heading', {level: 4})).toHaveFocus();
        });
});
