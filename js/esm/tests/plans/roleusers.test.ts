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
 * Tests for the source of people of the "Assign roles" field (amd/src/central/role_user_datasource.js over the participants' one):
 * it asks the service that leaves nobody out for having a plan, for the template its select names.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {amdPage} from '../hubv2/amdpage';
import {strings, templates} from './templates';

const call = jest.fn();
const enhance = jest.fn();
const amd = amdPage({
    'core/ajax': {'__esModule': true, 'default': {call: (requests: unknown[]) => requests.map((request) => call(request))}},
    'core/form-autocomplete': {enhance},
    'core/str': strings,
    'core/templates': {'__esModule': true, 'default': templates},
    'local_dimensions/central/errors': {notifyError: jest.fn()},
    'local_dimensions/central/flash': {flashRow: jest.fn()},
    'local_dimensions/central/question': {askSave: jest.fn()},
    'local_dimensions/central/toast': {add: jest.fn()},
});

/** What core's autocomplete asks of a source. */
type Source = {
    transport: (
        selector: string, query: string, success: (found: unknown) => void, failure: (error: unknown) => void,
    ) => Promise<void>,
    processResults: (selector: string, results: unknown) => unknown,
};
const roles = amd('local_dimensions/central/role_user_datasource') as Source;
const plans = amd('local_dimensions/central/user_datasource') as Source;
const ask = async(source: Source): Promise<{found: unknown[][], failed: unknown[][]}> => {
    const [success, failure] = [jest.fn(), jest.fn()];
    await source.transport('#who', 'dana', success, failure);
    return {found: success.mock.calls, failed: failure.mock.calls};
};
const DANA = {id: 4, fullname: 'Dana <b>', identity: 'd&a'};

beforeEach(() => {
    document.body.innerHTML = '<select id="who" data-templateid="9"></select>';
    call.mockReset();
    call.mockResolvedValue({items: [DANA], total: 1});
});

it.each([
    ['roles', roles, 'local_dimensions_search_cohort_role_users'],
    ['plans', plans, 'local_dimensions_search_assignable_users'],
])('of the %s asks its own service for the select\'s template', async(name, source, methodname) => {
    expect(await ask(source)).toEqual({found: [[[DANA]]], failed: []});
    expect(call.mock.calls).toEqual([[{methodname, args: {templateid: 9, query: 'dana', limitfrom: 0, limitnum: 25}}]]);
});

it('is the one of the field, whose select names the template of the window', async() => {
    const {mount} = amd('local_dimensions/central/roles_manager') as {mount: (pane: HTMLElement, opts: object) => Promise<unknown>};
    call.mockResolvedValueOnce({roles: [{id: 1, name: 'Role'}], cohorts: [{cohortid: 2, name: 'Cohort'}], assignments: []});
    enhance.mockResolvedValue(undefined);
    document.body.innerHTML = '<div id="pane"></div>';
    await mount(document.querySelector('#pane') as HTMLElement, {templateid: '31'});
    const [[selector, , source]] = enhance.mock.calls;
    call.mockClear();
    await (amd(source) as Source).transport(selector, 'dana', jest.fn(), jest.fn());
    expect(call.mock.calls[0][0]).toMatchObject({
        methodname: 'local_dimensions_search_cohort_role_users', args: {templateid: 31},
    });
});

it('labels a person with what was found, as text', () => {
    expect(roles.processResults('#who', [DANA])).toEqual([{
        value: 4, label: 'Dana &lt;b&gt; <span class="font-monospace small local-dimensions-central-links-code">d&amp;a</span>',
    }]);
    expect(roles.processResults('#who', 'Too many')).toBe('Too many');
});

it('says that more match than it shows, and hands on what went wrong', async() => {
    call.mockResolvedValueOnce({items: [DANA], total: 2});
    expect((await ask(roles)).found).toEqual([['search_toomany']]);
    const error = new Error('No');
    call.mockRejectedValueOnce(error);
    expect(await ask(roles)).toEqual({found: [], failed: [[error]]});
});
