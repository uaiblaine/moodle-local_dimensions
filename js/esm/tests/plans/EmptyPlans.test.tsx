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
 * Tests of what stands where templates would: what it says, and what it offers to whom.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {createElement} from 'react';
import EmptyPlans, {standsAlone} from '../../src/plans/EmptyPlans';
import type {EmptyPlansProps} from '../../src/plans/EmptyPlans';
import {begun} from '../../src/plans/store';
import type {ListPage, State} from '../../src/plans/types';
import {LABELS} from './drawnlist';
import {detailOf, resetServer, site, template} from './server';
import {WHOLE} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

/** What is drawn; the words, the buttons, and what these do. */
type Case = [string, Partial<EmptyPlansProps>, string[], string[], string[]];

const ran: string[] = [];
const draw = (props: Partial<EmptyPlansProps>): void => {
    ran.length = 0;
    const ways = Object.fromEntries(['onNew', 'onImport', 'onShowHidden', 'onWhole', 'onAgain'].map((name) =>
        [name, () => ran.push(name)]));
    render(createElement(EmptyPlans, {labels: LABELS, kind: 'site', place: 'Law', cancreate: true, corepage: '/core', ...ways,
        ...props}));
};
const words = (): string[] => [...document.querySelectorAll('p')].map((line) => line.textContent ?? '');
const buttons = (): (string | null)[] => screen.queryAllByRole('button').map((button) => button.textContent);

it.each([
    ['no template at all', {}, ['empty_title', 'empty_text'], ['new', 'import'], ['onNew', 'onImport']],
    ['none, to who may make none', {cancreate: false}, ['empty_reader'], [], []],
    ['none in a context', {kind: 'place'}, ['none_here Law'], ['allcontexts'], ['onWhole']],
    ['none in a context, to a reader', {kind: 'place', cancreate: false}, ['empty_reader'], ['allcontexts'], ['onWhole']],
    ['none with these competencies', {kind: 'has', onWhole: undefined}, ['none_has'], [], []],
    ['all of them hidden', {kind: 'hidden'}, ['allhidden'], ['showdisabled'], ['onShowHidden']],
    ['that they were not read', {kind: 'failed'}, ['failed', 'failed_text'], ['insights_retry'], ['onAgain']],
] as Case[])('tells of %s, with what helps', (_, props, says, offers, does) => {
    draw(props);
    expect([words(), buttons()]).toEqual([says, offers]);
    screen.queryAllByRole('button').forEach((button) => fireEvent.click(button));
    expect(ran).toEqual(does);
});

it('alerts of a failure alone, by its words, and has core\'s page then', () => {
    draw({});
    expect([screen.queryByRole('alert'), screen.queryByRole('link')]).toEqual([null, null]);
    draw({kind: 'failed'});
    expect([screen.getByRole('alert').textContent, screen.getByRole('link').getAttribute('href')])
        .toEqual(['failedfailed_text', '/core']);
});

it('asks again once, until there is an answer', () => {
    draw({kind: 'failed', busy: true});
    fireEvent.click(screen.getByRole('button'));
    expect([ran, screen.getByRole('button').getAttribute('aria-disabled')]).toEqual([[], 'true']);
});

it('takes the whole workspace\'s place where nothing else is to be shown, and the list\'s own else', () => {
    resetServer();
    site.templates = [template(1)];
    const detail = detailOf(1);
    const page: ListPage = {items: [], groups: [], filters: [], total: 0, hidden: 0, hiddenmatching: 0, cancreate: true};
    const state = (facts: Partial<Parameters<typeof begun>[0]>): State => begun({asked: WHOLE, page, detail: null, ...facts});
    expect([standsAlone(state({}), false), standsAlone(state({page: {...page, hidden: 1}}), false)]).toEqual([true, false]);
    const lost = state({page: null});
    expect([standsAlone(lost, true), standsAlone(lost, false)]).toEqual([true, false]);
    expect([detail.found, detail.found && standsAlone(state({page: null, detail}), true)]).toEqual([true, false]);
});
