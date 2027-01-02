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
 * Tests of the panel of the plans tab, of its rail, and of a narrow page's foot and sheet.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import {footLine} from '../../src/plans/Foot';
import {PANEL_ID, Rail} from '../../src/plans/Panel';
import {LABELS, UNREAD, asked, change, detailWith, draw} from './parts';
import type {Facts} from './parts';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const panel = (): HTMLElement => screen.getByRole('complementary');
const region = (name: string): HTMLElement | null => panel().querySelector(`[data-region="template-${name}"]`);
const folds = (): string[] => [...panel().querySelectorAll('.local-dimensions-hubv2-fold h4')].map((row) => row.textContent ?? '');
const numbers = (): string[] => [...panel().querySelectorAll('.local-dimensions-hubv2-number')].map((box) => box.textContent ?? '');

describe('a template', () => {
    it('is named, and its parts are headed a level under that', () => {
        draw({detail: detailWith({template: {description: '<p>For <b>nurses</b></p>', idnumber: 'N-1'}})});
        expect(panel()).toHaveAccessibleName('Nursing');
        expect(panel().id).toBe(PANEL_ID);
        expect(within(panel()).getAllByRole('heading').map((one) => `${one.tagName} ${one.textContent?.split(' ')[0]}`)).toEqual([
            'H3 about', 'H4 managetemplates_duedate', 'H4 description', 'H4 howseen', 'H4 appearance', 'H4 tags',
        ]);
        // The one text that is HTML.
        expect(region('description')?.querySelector('b')).toHaveTextContent('nurses');
        expect(panel()).toHaveTextContent('Health · core:idnumber {$a} N-1');
    });

    it('shows a name that looks like markup as it is written', () => {
        draw({detail: detailWith({template: {contextpath: '<i>Health</i>', tag1: '<i>a</i>', type: '<i>b</i>'}})});
        expect(panel()).toHaveTextContent('<i>Health</i>');
        expect(panel()).toHaveTextContent('<i>a</i>');
        expect(panel()).toHaveTextContent('called <i>b</i>');
    });

    it('has the system\'s own word where it lives there', () => {
        draw({detail: detailWith({template: {kind: 'system', contextname: '', contextpath: ''}})});
        expect(panel()).toHaveTextContent('core:coresystem');
    });

    it('has its numbers, of which the cohorts\' alone opens something, for who manages it', () => {
        const {unmount} = draw({detail: detailWith({counts: {active: 2, complete: 1, cohorts: 3}})});
        expect(numbers()).toEqual(['2 activeplans {$a}', '1 completed_one {$a}', expect.stringContaining('3 central_plans_c')]);
        fireEvent.click(within(panel()).getByRole('button', {name: /countcohorts/}));
        expect(asked).toEqual(['people 7']);
        expect(within(region('numbers') as HTMLElement).getAllByRole('button')).toHaveLength(1);
        unmount();
        const reader = draw({detail: detailWith({template: {canmanage: false}})});
        expect(within(region('numbers') as HTMLElement).queryByRole('button')).toBeNull();
        reader.unmount();
        draw({detail: detailWith({counts: {cohorts: 0}})});
        expect(within(region('numbers') as HTMLElement).queryByRole('button')).toBeNull();
    });

    it('opens nothing while another is on its way, and keeps its look', () => {
        draw();
        change.store({type: 'opening', id: 8, serial: 2});
        fireEvent.click(within(panel()).getByRole('button', {name: /countcohorts/}));
        expect(asked).toEqual([]);
    });

    it.each([
        ['to come', {template: {duedate: 9, duedatelong: 'May 1'}}, 'May 1', 'due_on 2', false],
        ['none', {}, 'managetemplates_duedate_none', 'due_none', false],
        ['that has passed', {template: {duedate: 9, duedatelong: 'May 1', past: true}, counts: {active: 0}}, 'ended_on May 1',
            'due_past', false],
        ['that has passed, with active plans', {template: {duedate: 9, duedatelong: 'May 1', past: true}}, 'late_on May 1',
            'due_soon 2', true],
    ] as [string, Facts, string, string, boolean][])('says what a date does: %s', (_, facts, date, note, warns) => {
        draw({detail: detailWith(facts)});
        expect(region('due')).toHaveTextContent(date);
        expect(region('due')).toHaveTextContent(note);
        expect(region('due')?.querySelector('.fa-triangle-exclamation') !== null).toBe(warns);
    });

    it('says what being hidden does, of one that is', () => {
        const {unmount} = draw();
        expect(region('hidden')).toBeNull();
        unmount();
        draw({detail: detailWith({template: {visible: false}})});
        expect(region('hidden')).toHaveTextContent('hidden_note');
    });

    it('draws nothing of what is empty, and tells who manages it alone of what could be set', () => {
        const {unmount} = draw();
        expect(region('description')).toBeNull();
        expect(panel()).not.toHaveTextContent('called');
        expect(folds()).toEqual(['appearance {$a} nocolour {$a}', 'tags {$a} appearance_notset {$a}']);
        unmount();
        draw({detail: detailWith({template: {canmanage: false}})});
        expect(folds()).toEqual([]);
    });

    it('unfolds its colours and its behaviour, and says folded what is not as it comes', () => {
        draw({detail: detailWith({template: {bgcolor: '#5b2a86', textcolor: '#ffffff', tag1: 'A', tag2: 'B', behaviours: [
            {label: 'Filter', value: 'Active', isdefault: false}, {label: 'Redirect', value: 'No', isdefault: true},
        ]}})});
        expect(folds()).toEqual(['appearance {$a} contrast_excellent {$a} 9core_langconfig:decsep {$a}90', 'tags {$a} A, B',
            'behaviour {$a} Active']);
        const button = within(panel()).getByRole('button', {name: /^behaviour/});
        expect(button).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-expanded', 'true');
        expect([...document.getElementById(button.getAttribute('aria-controls') ?? '')?.querySelectorAll('dt, dd') ?? []]
            .map((one) => one.textContent)).toEqual(['Filter', 'Active', 'Redirect', 'No']);
    });

    it('says that its plans behave as they come when nothing else was chosen', () => {
        draw({detail: detailWith({template: {behaviours: [{label: 'Redirect', value: 'No', isdefault: true}]}})});
        expect(folds().at(-1)).toBe('behaviour {$a} core:default {$a}');
    });
});

describe('a competency', () => {
    const CHOSEN = [{type: 'described' as const, competency: 502}];

    it('is named, with its place in the plan and in its structure, and its uses are the service\'s', () => {
        const second = {idnumber: 'B-2', frameworkname: 'One', path: 'Two / Three'};
        draw({before: CHOSEN, detail: detailWith({competencies: [{}, second]}),
            usage: {...UNREAD, competencyid: 502, cells: {courses: {status: 'loading', list: null},
                activities: {status: 'ready', list: {total: 0, partial: false, rows: []}}}}});
        expect(panel()).toHaveAccessibleName('C502');
        expect(within(panel()).getByRole('heading', {level: 3})).toHaveTextContent('C502');
        expect(panel()).toHaveTextContent('position 2 of 2 · core:idnumber {$a} B-2');
        expect(panel()).toHaveTextContent('One › Two / Three');
        // What was not counted yet is no zero.
        expect(numbers()).toEqual(['usage_courses {$a}', '0 usage_activities {$a}']);
    });

    it('that is gone leaves the template described', () => {
        draw({before: [{type: 'described', competency: 999}]});
        expect(panel()).toHaveAccessibleName('Nursing');
    });
});

describe('the panel\'s side', () => {
    it('is given back by its button, and asked for by the rail\'s', () => {
        const {unmount} = draw();
        fireEvent.click(screen.getByRole('button', {name: 'panel_hide {$a}'}));
        expect(asked).toEqual(['hide']);
        unmount();
        const show = jest.fn();
        render(<Rail labels={LABELS} buttonRef={createRef()} onShow={show} />);
        fireEvent.click(screen.getByRole('button', {name: 'panel_show {$a}'}));
        expect(show).toHaveBeenCalledTimes(1);
    });
});

describe('what a removal would do', () => {
    const section = (): HTMLElement | null => document.querySelector('[data-region="if-leaves"]');
    const lines = (facts: Facts): string[] => {
        const {unmount} = draw({detail: detailWith(facts), before: [{type: 'described', competency: 502}]});
        const words = [...section()?.querySelectorAll('h4, p') ?? []].map((line) => line.textContent ?? '');
        unmount();
        return words;
    };

    it('is said to who may remove it, by the numbers of the plans, and only what is so', () => {
        const ratings = 'ifleaves_ratings {$a}';
        expect(lines({counts: {active: 7, complete: 2}})).toEqual(['ifleaves {$a}', 'ifleaves_active 7 ifleaves_done 2', ratings]);
        expect(lines({counts: {active: 1, complete: 0}})).toEqual(['ifleaves {$a}', 'ifleaves_active_one 1', ratings]);
        expect(lines({counts: {active: 0, complete: 1}})).toEqual(['ifleaves {$a}', 'ifleaves_done_one 1', ratings]);
        expect(lines({counts: {active: 0, complete: 0}})).toEqual([]);
        expect(lines({template: {canmanage: false}})).toEqual([]);
    });

    it('says that it could not come back where that is so', () => {
        expect(lines({competencies: [{}, {canputback: false}, {}]}).at(-1)).toBe('remove_forgood {$a}');
    });
});

describe('a narrow page\'s foot', () => {
    it('says what there is to read of the template, and raises the sheet, which gives the focus back', () => {
        draw({stacked: true, detail: detailWith({template: {duedate: 9, duedatelong: 'May 1'}})});
        const foot = screen.getByRole('complementary', {name: 'Nursing'});
        expect(foot).toHaveTextContent('about {$a}active 2 · until May 1');
        const open = within(foot).getByRole('button', {name: 'sheet_open Nursing'});
        expect(within(foot).getAllByRole('button')).toEqual([open]);
        act(() => open.focus());
        fireEvent.click(open);
        const sheet = screen.getByRole('dialog', {name: 'Nursing'});
        expect(within(sheet).getByRole('heading', {level: 3})).toHaveFocus();
        expect(within(sheet).queryByRole('button', {name: 'panel_hide {$a}'})).toBeNull();
        fireEvent.click(within(sheet).getByRole('button', {name: 'core:closebuttontitle {$a}'}));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(open).toHaveFocus();
    });

    it('names the competency that is chosen, and has its menu', () => {
        draw({stacked: true, before: [{type: 'described', competency: 502}]});
        const foot = screen.getByRole('complementary', {name: 'C502'});
        fireEvent.click(within(foot).getByRole('button', {name: 'actionsof C502'}));
        fireEvent.click(screen.getByRole('menuitem', {name: /^moveup/}));
        expect(asked).toEqual(['competency moveup 502']);
        fireEvent.click(within(foot).getByRole('button', {name: 'sheet_open C502'}));
        expect(screen.getByRole('dialog', {name: 'C502'})).toBeInTheDocument();
    });

    it('removes the competency it names, for who may', () => {
        const before = [{type: 'described' as const, competency: 502}];
        const {unmount} = draw({stacked: true, before});
        const foot = (): HTMLElement => screen.getByRole('complementary', {name: 'C502'});
        fireEvent.click(within(foot()).getByRole('button', {name: 'removenow {$a}'}));
        expect(asked).toEqual(['competency remove 502']);
        unmount();
        draw({stacked: true, before, detail: detailWith({template: {canmanage: false}})});
        expect(within(foot()).getByRole('button', {name: 'actionsof C502'})).toBeInTheDocument();
        expect(within(foot()).queryByRole('button', {name: /^remove/})).toBeNull();
    });

    it('is not there while another template is on its way', () => {
        draw({stacked: true});
        expect(document.querySelector('[data-region="peek"]')).not.toBeNull();
        change.store({type: 'opening', id: 8, serial: 2});
        expect(document.querySelector('[data-region="peek"]')).toBeNull();
    });

    it.each([
        ['none', {}, 'active 2'],
        ['passed', {template: {duedate: 9, duedatelong: 'May 1', past: true}, counts: {active: 0}}, 'active 0 · ended May 1'],
        ['passed with a plan active', {template: {duedate: 9, duedatelong: 'May 1', past: true}, counts: {active: 1}},
            'active_one 1 · late May 1'],
    ] as [string, Facts, string][])('tells of a date: %s', (_, facts, words) => {
        expect(footLine(LABELS, detailWith(facts))).toBe(words);
    });
});
