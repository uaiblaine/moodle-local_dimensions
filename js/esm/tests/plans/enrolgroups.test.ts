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
 * Tests for the boxes of the competency groups in "Enrolment methods" (amd/src/central/enrol_methods.js as it is, over its real
 * templates): a box selects the courses it names, whether or not they were read before, or nothing.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {amdPage} from '../hubv2/amdpage';
import {strings, templates} from './templates';

/** What a service is asked. */
type Request = {methodname: string, args: Record<string, number> & {courseids?: number[]}};

/** The server: each group's courses, those that are being processed, and what becomes of a reading of courses. */
let groups: Record<number, number[]>;
let processing: number[];
let fate: (args: Request['args']) => Promise<void>;
const sent: Request[] = [];

const notifyError = jest.fn();
const course = (courseid: number): object => ({
    courseid, shortname: `C${courseid}`, fullname: `Course ${courseid}`, categoryname: 'Category', visible: true,
    cohortstatus: processing.includes(courseid) ? 'processing' : 'notconfigured', selfstatus: 'notconfigured',
    cohortconfiguredsince: '', selfconfiguredsince: '', cohortactive: false, selfactive: false, cohortrolename: '',
    selfrolename: '', selfhaskey: false, courseurl: '',
});
const answers: Record<string, (args: Request['args']) => Promise<unknown>> = {
    'local_dimensions_list_template_cohorts': async() => ({cohorts: [{cohortid: 1, name: 'One'}, {cohortid: 2, name: 'Two'}]}),
    'local_dimensions_list_enrol_competencies': async() => ({
        items: Object.entries(groups).map(([id, courses]) =>
            ({competencyid: Number(id), shortname: `Competency ${id}`, coursecount: courses.length})),
        total: Object.keys(groups).length, totalcourses: 0,
        bootstrap: {roles: [{id: 5, name: 'Student'}], defaultroleid: 5, categories: [], cohortenabled: true, selfenabled: true},
    }),
    'local_dimensions_list_enrol_courses': async(args) => {
        await fate(args);
        const all = groups[args.competencyid];
        return {
            items: all.slice(args.limitfrom, args.limitfrom + Math.min(args.limitnum, 100)).map(course), total: all.length,
        };
    },
    'local_dimensions_queue_enrol_action': async({courseids = []}) =>
        ({queued: courseids.length, results: courseids.map((courseid) => ({courseid, status: 'queued'}))}),
};

const {mount} = amdPage({
    'core/ajax': {'__esModule': true, 'default': {call: (requests: Request[]) => requests.map((request) => {
        sent.push(request);
        return answers[request.methodname](request.args);
    })}},
    'core/modal': {'__esModule': true, 'default': {}},
    'core/templates': {'__esModule': true, 'default': templates},
    'core/str': strings,
    'local_dimensions/central/errors': {notifyError},
    'local_dimensions/central/flash': {flashRow: jest.fn()},
    'local_dimensions/central/question': {askSave: jest.fn()},
    'local_dimensions/central/toast': {add: jest.fn()},
})('local_dimensions/central/enrol_methods') as {mount: (pane: HTMLElement, opts: object) => Promise<unknown>};

const one = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector) as T;
const box = (group: number): HTMLInputElement => one(`[data-groupcheck="${group}"]`);
const apply = (): HTMLButtonElement => one('[data-action="enrol-apply"]');
const counted = (): string => one('[data-region="enrol-selcount"]').textContent ?? '';
const rows = (group: number): number[] =>
    [...document.querySelectorAll<HTMLElement>(`[data-children="${group}"] tbody tr`)].map((row) => Number(row.dataset.courseid));
const ticked = (group: number): number[] => rows(group).filter((id) =>
    one<HTMLInputElement>(`[data-children="${group}"] tr[data-courseid="${id}"] input`).checked);
/** The pages of courses asked for, each as its beginning and its size. */
const pages = (): [number, number][] => sent.filter(({methodname}) => methodname.endsWith('list_enrol_courses'))
    .map(({args}) => [args.limitfrom, args.limitnum]);

/** Let every answer arrive. */
const settle = async(): Promise<void> => {
    await new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
};

/** Press a group's box. */
const press = async(group: number): Promise<void> => {
    box(group).click();
    await settle();
};

/** Hold what is read of the courses until it is let go of. */
const hold = (): (() => Promise<void>) => {
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
        release = resolve;
    });
    fate = () => held;
    return () => {
        release();
        return settle();
    };
};

const range = (count: number, from = 1): number[] => Array.from({length: count}, (unused, at) => at + from);

beforeEach(async() => {
    groups = {'7': [1, 2, 3], '8': [3, 4], '9': range(130, 100)};
    processing = [];
    fate = async() => undefined;
    notifyError.mockReset();
    document.body.innerHTML = '<div id="pane"></div>';
    await mount(one('#pane'), {templateid: 9});
    await settle();
    sent.length = 0;
});

describe('the box of a group that was not opened', () => {
    it('selects its courses, and the count and the buttons follow', async() => {
        expect([rows(7), apply().disabled]).toEqual([[], true]);
        await press(7);
        expect([ticked(7), counted(), apply().disabled]).toEqual([[1, 2, 3], 'central_enrol_selcount 3', false]);
        // The group stays as the person left it, and a course of two groups is selected in both.
        expect(one('[data-children="7"]').hidden).toBe(true);
        await press(8);
        expect([ticked(8), counted()]).toEqual([[3, 4], 'central_enrol_selcount 4']);
        sent.length = 0;
        apply().click();
        await settle();
        expect(sent[0].args.courseids).toEqual([1, 2, 3, 4]);
    });

    it('selects none that waits for an action', async() => {
        processing = [2];
        await press(7);
        expect([ticked(7), counted()]).toEqual([[1, 3], 'central_enrol_selcount 2']);
    });

    it('reads every page before it selects one', async() => {
        await press(9);
        expect(pages()).toEqual([[0, 100], [100, 100]]);
        expect([ticked(9), counted()]).toEqual([range(130, 100), 'central_enrol_selcount 130']);
        expect(document.querySelector('[data-action="enrol-morecourses"]')).toBeNull();
    });

    it('lets go of them all, and reads nothing for it', async() => {
        await press(9);
        sent.length = 0;
        await press(9);
        expect([ticked(9), counted(), apply().disabled, pages()]).toEqual([[], 'central_enrol_selcount 0', true, []]);
    });
});

describe('the box of an open group', () => {
    it('goes on from where the group was read to, and has each course once', async() => {
        one('[data-action="enrol-toggle"][data-competencyid="9"]').click();
        await settle();
        expect([rows(9).length, pages()]).toEqual([25, [[0, 25]]]);
        await press(9);
        expect(pages()).toEqual([[0, 25], [25, 100], [125, 100]]);
        expect([rows(9), counted()]).toEqual([range(130, 100), 'central_enrol_selcount 130']);
    });

    it('waits for a page on its way, and the page for it', async() => {
        const release = hold();
        one('[data-action="enrol-toggle"][data-competencyid="7"]').click();
        box(7).click();
        await settle();
        expect(pages()).toEqual([[0, 25]]);
        await release();
        expect([rows(7), ticked(7), pages()]).toEqual([[1, 2, 3], [1, 2, 3], [[0, 25]]]);
    });
});

describe('a reading that does not end well', () => {
    it('leaves the box unticked and nothing selected, and is told', async() => {
        const failure = new Error('No');
        fate = async({limitfrom}) => {
            if (limitfrom > 0) {
                throw failure;
            }
        };
        await press(9);
        // A page came, and none of it is selected as if it were all.
        expect([rows(9).length, ticked(9), box(9).checked, apply().disabled]).toEqual([100, [], false, true]);
        expect(notifyError.mock.calls).toEqual([[failure]]);
        // The next press goes on from there.
        fate = async() => undefined;
        await press(9);
        expect([ticked(9), box(9).checked]).toEqual([range(130, 100), true]);
    });

    it('selects nothing once the tick was taken away', async() => {
        const release = hold();
        box(7).click();
        box(7).click();
        await release();
        expect([ticked(7), box(7).checked, apply().disabled]).toEqual([[], false, true]);
    });

    it.each([
        ['cohort', (): void => {
            const select = one<HTMLSelectElement>('[data-region="enrol-cohort"]');
            select.value = '2';
            select.dispatchEvent(new Event('change', {bubbles: true}));
        }],
        ['filter', (): void => one('[data-region="enrol-hidden"]').click()],
    ])('selects nothing once another %s was chosen', async(name, choose) => {
        const release = hold();
        box(7).click();
        await settle();
        choose();
        // The same group of the new tree is open, with the same courses, as the answer of before comes.
        fate = async() => undefined;
        await settle();
        one('[data-action="enrol-toggle"][data-competencyid="7"]').click();
        await settle();
        expect(rows(7)).toEqual([1, 2, 3]);
        await release();
        expect([rows(7), ticked(7), box(7).checked, apply().disabled]).toEqual([[1, 2, 3], [], false, true]);
        // The control: the new tree's own box.
        await press(7);
        expect(ticked(7)).toEqual([1, 2, 3]);
    });

    it('says nothing of a failure nobody waits for', async() => {
        let fail = (): void => undefined;
        fate = () => new Promise((resolve, reject) => {
            fail = () => reject(new Error('Late'));
        });
        box(7).click();
        await settle();
        one('[data-region="enrol-hidden"]').click();
        await settle();
        fail();
        await settle();
        expect(notifyError).not.toHaveBeenCalled();
    });
});
