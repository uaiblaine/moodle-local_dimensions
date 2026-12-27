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
 * What is done to a structure: what is asked of the server, what is told, and who is asked to read again.
 *
 * @module     local_dimensions/tests/usestructures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import type {ReactElement} from 'react';
import {notifyError} from '../../src/hubv2/amd';
import {track} from '../../src/hubv2/pending';
import {deleteStructure, setFrameworkVisibility, structureDeleteCheck} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';
import type {DeletionSubject} from '../../src/hubv2/usedeletion';
import {OUT_FOR} from '../../src/hubv2/importing';
import {FRAMEWORK_FORM_CLASS, IMPORT_FORM_CLASS, useStructures, useWrites} from '../../src/hubv2/usestructures';
import type {RunStructure, StructureForm, Writes} from '../../src/hubv2/usestructures';

const frameworks = {duplicate: jest.fn(), exportFramework: jest.fn()};
const add = jest.fn();
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(() => Promise.resolve()),
    load: (name: string) => Promise.resolve(name.endsWith('toast') ? {add} : frameworks),
}));
jest.mock('../../src/hubv2/pending', () => ({track: jest.fn()}));
jest.mock('../../src/hubv2/repository', () => ({
    setFrameworkVisibility: jest.fn(), structureDeleteCheck: jest.fn(), deleteStructure: jest.fn(),
}));

const write = setFrameworkVisibility as unknown as jest.Mock;
const check = structureDeleteCheck as unknown as jest.Mock;
const erase = deleteStructure as unknown as jest.Mock;
const labels = new Proxy({
    'hubv2_fw_nowhidden': '{$a} HIDDEN', 'hubv2_fw_nowvisible': '{$a} VISIBLE', 'hubv2_fw_visibilityunknown': '{$a} UNKNOWN',
    'hubv2_unread': 'UNREAD', 'hubv2_delete_unknown': '{$a} UNKNOWN', 'central_frameworks_import_done': '{$a->count} IMPORTED.',
    'hubv2_import_inlist': 'IN THE LIST.', 'hubv2_import_inlistof': 'IN {$a}.',
    'hubv2_import_lost_first': 'LOST FIRST', 'hubv2_import_updated': 'UPDATED.', 'hubv2_import_lost': 'LOST',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});
const OPEN = {id: 5, shortname: 'Maths', visible: true};
const OTHER = {id: 9, shortname: 'Arts', visible: true};
const GONE = {errorcode: 'framework_gone', message: 'x'};
const over = {
    shownid: OPEN.id, again: jest.fn(), wrote: jest.fn(), changed: jest.fn(), reread: jest.fn(), relist: jest.fn(), gone: jest.fn(),
    notify: jest.fn(), askDeletion: jest.fn(), readUse: jest.fn(), seeUse: jest.fn(),
};
const show = jest.fn();
const came = jest.fn();
let form: StructureForm | null = null;
// Whether the person is on the way to another place (useplace.ts).
let leaving = false;
const places = {show, goTo: jest.fn(), leaving: () => leaving};
// The writes of the workspace drawn last.
let writes: Writes | null = null;

/** What of a workspace is another than the first one's. */
type Another = {contextid?: number, notify?: jest.Mock, leaving?: () => boolean};

/**
 * Draw the hook where a structure is shown, or in the hub that has none.
 *
 * @param {boolean} empty Whether there is none.
 * @param {object} host What of its host is another than the first one's.
 * @returns {Function} Runs an action, and waits for what follows.
 */
const draw = (empty: boolean = false, host: Another = {}) => {
    const {result} = renderHook(() => {
        writes = useWrites();
        return useStructures({
            labels, place: 'A & B', places: {...places, leaving: host.leaving ?? places.leaving},
            structures: {contextid: host.contextid ?? 12, children: false, cancreate: true, canscalespage: true,
                scalesurl: '/scales'},
            openForm: (next) => {
                form = next;
            },
            formOpen: () => form !== null,
            over: empty ? undefined : {...over, writes, notify: host.notify ?? over.notify},
            came: empty ? came : undefined,
        });
    });
    return (...asked: Parameters<RunStructure>): Promise<void> => act(async() => {
        result.current(...asked);
        await settle();
    });
};

/**
 * Let every answer arrive.
 *
 * @returns {Promise<void>}
 */
const settle = async(): Promise<void> => {
    for (let round = 0; round < 12; round++) {
        await Promise.resolve();
    }
};

/**
 * The words told in the message, with whether each can be undone.
 *
 * @returns {Array} What was told.
 */
const told = (): unknown[] => over.notify.mock.calls.map(([id, words, undo]) => [id, words.said, words.failed, undo !== null]);

/**
 * What was asked about the deletion of a structure last (usedeletion.ts, whose window and steps are its own tests').
 *
 * @returns {object} What is deleted, and how.
 */
const deletion = (): DeletionSubject => over.askDeletion.mock.lastCall[0];

beforeEach(() => {
    form = null;
    leaving = false;
    [...Object.values(frameworks), ...Object.values(over), add, show, came, write, check, erase, notifyError as jest.Mock]
        .forEach((mock) => typeof mock === 'function' && mock.mockReset());
    [add, write, over.reread, notifyError as jest.Mock].forEach((mock) => mock.mockResolvedValue(undefined));
    frameworks.duplicate.mockResolvedValue({});
    (track as jest.Mock).mockReset().mockImplementation((name: string, promise: Promise<unknown>) => promise);
});

describe('hiding a structure', () => {
    it('is told with what undoes it, and draws nothing again', async() => {
        const run = draw();
        await run('fwhide', OTHER, null);
        expect(write.mock.calls).toEqual([[9, false]]);
        expect(over.wrote.mock.invocationCallOrder[0]).toBeLessThan(write.mock.invocationCallOrder[0]);
        expect(over.changed.mock.calls).toEqual([[9, false]]);
        expect(told()).toEqual([[9, 'Arts HIDDEN', false, true]]);
        await act(async() => {
            over.notify.mock.calls[0][2]();
            await settle();
        });
        expect(write).toHaveBeenLastCalledWith(9, true);
        // What undoes a thing is not undone in its turn: the button is the row's.
        expect(told()[1]).toEqual([9, 'Arts VISIBLE', false, false]);
        expect([show.mock.calls, over.again.mock.calls, over.reread.mock.calls]).toEqual([[], [], []]);
    });

    it('goes one after another', async() => {
        let answer: () => void = () => undefined;
        write.mockReturnValueOnce(new Promise<void>((resolve) => {
            answer = resolve;
        }));
        const run = draw();
        await run('fwhide', OTHER, null);
        await run('fwshow', OTHER, null);
        expect(write).toHaveBeenCalledTimes(1);
        await act(async() => {
            answer();
            await settle();
        });
        expect(write.mock.calls).toEqual([[9, false], [9, true]]);
        expect(over.changed).toHaveBeenLastCalledWith(9, true);
    });

    it('says a refusal in the server\'s words, and reads again', async() => {
        const refusal = {errorcode: 'nopermissions', message: 'no'};
        write.mockRejectedValueOnce(refusal);
        const run = draw();
        await run('fwhide', OTHER, null);
        expect(notifyError).toHaveBeenCalledWith(refusal);
        expect(over.reread).toHaveBeenCalledTimes(1);
        expect([over.changed.mock.calls, told()]).toEqual([[], []]);
        // The next one is no part of it.
        await run('fwhide', OTHER, null);
        expect(over.changed).toHaveBeenCalledTimes(1);
    });

    it('says that nobody knows what a lost request did, once it was read again, or that it was not', async() => {
        const run = draw();
        write.mockRejectedValue(new Error('HTTP 504: Gateway Timeout'));
        await run('fwhide', OPEN, null);
        expect([over.reread.mock.calls.length, told()]).toEqual([1, [[5, 'Maths UNKNOWN', true, false]]]);
        over.reread.mockRejectedValueOnce(new Error('Failed to fetch'));
        await run('fwhide', OPEN, null);
        expect(told()[1]).toEqual([5, 'Maths UNKNOWN UNREAD', true, false]);
        expect([over.changed.mock.calls, (notifyError as jest.Mock).mock.calls]).toEqual([[], []]);
    });
});

describe('an answer that comes when the person is on the way to another structure', () => {
    it.each<[string, unknown, unknown[]]>([
        ['a hide', null, ['R&amp;D HIDDEN', {type: 'success'}]],
        ['one that was lost', new Error('HTTP 504: Gateway Timeout'), ['R&amp;D UNKNOWN', {type: 'danger', autohide: false}]],
        // It is named: the words would be read of the structure on the page by then.
        ['one of a structure gone', GONE, ['R&amp;D: framework_gone', {type: 'warning'}]],
    ])('is told in the page, where it outlives the workspace: %s', async(name, error, words) => {
        let answer: () => void = () => undefined;
        write.mockReturnValueOnce(new Promise<void>((resolve, reject) => {
            answer = () => (error ? reject(error) : resolve());
        }));
        await draw()('fwhide', {...OPEN, shortname: 'R&D'}, null);
        expect(add).not.toHaveBeenCalled();
        leaving = true;
        await act(async() => {
            answer();
            await settle();
        });
        // Core draws it as markup.
        expect(add.mock.calls).toEqual([words]);
        expect([told(), over.reread.mock.calls, over.gone.mock.calls, show.mock.calls]).toEqual([[], [], [], []]);
    });

    it.each([false, true])('leads nowhere: a deletion, an import, a new structure (on the way: %s)', async(going) => {
        const run = draw();
        await run('fwdelete', OPEN, null);
        leaving = going;
        await deletion().done({candelete: true, below: 0, parentrule: false, uses: null});
        leaving = false;
        await run('fwimport', null, null);
        leaving = going;
        form?.saved({frameworkid: 31, competencycount: 3}, false);
        leaving = false;
        form = null;
        await run('fwnew', null, null);
        leaving = going;
        form?.saved({frameworkid: 32}, false);
        expect(show.mock.calls.map(([id]) => id)).toEqual(going ? [] : [0, 31, 32]);
    });
});

describe('a write', () => {
    it('is out until it is told, and so are those behind it', async() => {
        const answers: (() => void)[] = [];
        write.mockImplementation(() => new Promise<void>((resolve) => answers.push(resolve)));
        const next = (): Promise<void> => act(async() => {
            answers.shift()?.();
            await settle();
        });
        const run = draw();
        expect([writes?.busy(), writes?.working]).toEqual([false, false]);
        await run('fwhide', OTHER, null);
        await run('fwshow', OTHER, null);
        expect([writes?.busy(), writes?.working]).toEqual([true, true]);
        over.notify.mockImplementation(() => expect(writes?.busy()).toBe(true));
        await next();
        expect([writes?.busy(), writes?.working]).toEqual([true, true]);
        await next();
        expect([writes?.busy(), writes?.working]).toEqual([false, false]);
        expect(over.notify).toHaveBeenCalledTimes(2);
        // One that failed lets go too.
        write.mockRejectedValue(new Error('Failed to fetch'));
        await run('fwhide', OTHER, null);
        expect([writes?.busy(), writes?.working]).toEqual([false, false]);
    });
});

describe('a structure that somebody else deleted', () => {
    it('is said to be gone by every action, and the list is read again', async() => {
        const run = draw();
        write.mockRejectedValue(GONE);
        frameworks.exportFramework.mockRejectedValue(GONE);
        // Core's own word for it.
        frameworks.duplicate.mockRejectedValue({errorcode: 'invalidrecord', message: 'x'});
        for (const id of ['fwhide', 'fwshow', 'fwdelete', 'fwexport', 'fwduplicate'] as const) {
            add.mockClear();
            over.relist.mockClear();
            await run(id, OTHER, null);
            if (id === 'fwdelete') {
                deletion().gone();
                await settle();
            }
            expect([id, add.mock.calls, over.relist.mock.calls.length]).toEqual([id, [['framework_gone', {type: 'warning'}]], 1]);
        }
        await run('fwedit', OTHER, null);
        add.mockClear();
        expect(form?.unread?.(GONE)).toBe(true);
        await settle();
        expect(add).toHaveBeenCalledTimes(1);
        // The control: another refusal is the window's to tell.
        expect(form?.unread?.({errorcode: 'nopermissions', message: 'no'})).toBe(false);
        expect([over.gone.mock.calls, (notifyError as jest.Mock).mock.calls]).toEqual([[], []]);
    });

    it('is left for another when it is the one shown', async() => {
        const run = draw();
        write.mockRejectedValue(GONE);
        await run('fwhide', OPEN, null);
        expect([over.gone.mock.calls.length, over.relist.mock.calls.length, add.mock.calls.length]).toEqual([1, 0, 0]);
    });
});

describe('the form', () => {
    it('opens at its beginning, at the level names or at the scale', async() => {
        const run = draw();
        const opened = [];
        for (const id of ['fwedit', 'fwlevels', 'fwscale'] as const) {
            await run(id, OTHER, 'structure');
            opened.push([form?.formclass, form?.args, form?.section, form?.title]);
            form = null;
        }
        expect(opened).toEqual([undefined, 'taxonomies[1]', 'scaleid'].map((section) =>
            [FRAMEWORK_FORM_CLASS, {id: 9}, section, 'central_frameworks_edit']));
    });

    it('tells its scale\'s button whether it takes changes', async() => {
        await draw()('fwscale', OPEN, null);
        const host = document.createElement('div');
        expect([true, false].map((ready) => (form?.beside?.(host, ready) as ReactElement<{ready: boolean}>).props.ready))
            .toEqual([true, false]);
    });

    it('opens no other while one is open', async() => {
        const run = draw();
        await run('fwedit', OTHER, null);
        const first = form;
        await run('fwedit', OPEN, null);
        expect(form).toBe(first);
    });

    it('opens once for two presses, of which the second came while the modules were on their way', async() => {
        const {result} = renderHook(() => useStructures({
            labels, places,
            structures: {contextid: 12, children: false, cancreate: true, canscalespage: false, scalesurl: ''},
            openForm: (next) => {
                opened.push(next.args);
            },
            formOpen: () => opened.length > 0,
        }));
        const opened: unknown[] = [];
        await act(async() => {
            result.current('fwedit', OTHER, null);
            result.current('fwedit', OPEN, null);
            await settle();
        });
        expect(opened).toEqual([{id: 9}]);
    });

    it('shows the structure shown again once saved, and draws nothing for another', async() => {
        const run = draw();
        await run('fwedit', OTHER, 'structure');
        form?.saved({frameworkid: 9}, false);
        expect([add.mock.calls, over.again.mock.calls, show.mock.calls]).toEqual([[['central_frameworks_saved']], [], []]);
        form = null;
        await run('fwedit', OPEN, 'menu');
        form?.saved({frameworkid: 5}, false);
        expect(over.again.mock.calls).toEqual([['menu']]);
        // The person has gone on to another meanwhile: it is said, and nothing is drawn.
        leaving = true;
        form?.saved({frameworkid: 5}, false);
        expect([over.again.mock.calls.length, add.mock.calls.length]).toEqual([1, 3]);
    });

    it('makes a new structure in the context listed and shows it, in the hub with none too', async() => {
        for (const empty of [false, true]) {
            form = null;
            show.mockClear();
            await draw(empty)('fwnew', null, null);
            expect([form?.args, form?.title]).toEqual([{id: 0, contextid: 12}, 'central_frameworks_new']);
            form?.saved({frameworkid: 31}, false);
            expect(show.mock.calls).toEqual([[31, {from: 'structure', led: true}]]);
        }
    });
});

describe('a deletion', () => {
    const KEPT = {candelete: false, below: 3, parentrule: false, uses: null};
    const GOES = {...KEPT, candelete: true};

    it('asks the server on the press, by the structure\'s number, and is carried out by core', async() => {
        const run = draw();
        await run('fwdelete', OTHER, null);
        expect([check.mock.calls, erase.mock.calls, (track as jest.Mock).mock.calls]).toEqual([[], [], []]);
        check.mockResolvedValue({candelete: false, competencycount: 3});
        erase.mockResolvedValue(true);
        const {kind, name, check: ask, remove, wrote} = deletion();
        expect([kind, name, await ask(), await remove()]).toEqual(['structure', 'Arts', KEPT, true]);
        expect([check.mock.calls, erase.mock.calls]).toEqual([[[9]], [[9]]]);
        wrote();
        expect(over.wrote).toHaveBeenCalledTimes(1);
    });

    it('shows the first one there is when the one shown was deleted, and reads the list again for another', async() => {
        const run = draw();
        await run('fwdelete', OPEN, null);
        expect([show.mock.calls, add.mock.calls]).toEqual([[], []]);
        await deletion().done(GOES);
        expect([show.mock.calls, over.relist.mock.calls]).toEqual([[[0, {from: 'structure', led: true}]], []]);
        await run('fwdelete', OTHER, null);
        await deletion().done(GOES);
        await settle();
        expect([show.mock.calls.length, over.relist.mock.calls.length]).toEqual([1, 1]);
        expect(add).toHaveBeenLastCalledWith('hubv2_fw_deleted', {type: 'success'});
    });

    it('offers to hide one that core keeps, with its own Undo, and the lens for the one shown', async() => {
        const run = draw();
        const lens = jest.fn();
        over.seeUse.mockReturnValue(lens);
        await run('fwdelete', OPEN, null);
        expect(deletion().ways(KEPT)).toEqual({hide: expect.any(Function), see: lens});
        // Where the lens would mark none, as when only people were rated.
        over.seeUse.mockReturnValue(null);
        expect(deletion().ways(KEPT)).toEqual({hide: expect.any(Function), see: null});
        over.seeUse.mockReturnValue(lens);
        await run('fwdelete', OTHER, null);
        const {hide, see} = deletion().ways(KEPT);
        expect(see).toBeNull();
        await act(async() => {
            hide?.();
            await settle();
        });
        expect([write.mock.calls, told()]).toEqual([[[9, false]], [[9, 'Arts HIDDEN', false, true]]]);
        // Neither helps with one that core would delete, or that is hidden already.
        await run('fwdelete', OPEN, null);
        expect(deletion().ways(GOES)).toEqual({hide: null, see: null});
        await run('fwdelete', {...OTHER, visible: false}, null);
        expect(deletion().ways(KEPT)).toEqual({hide: null, see: null});
    });

    it('reads where the one shown is used when that keeps it, and only then', async() => {
        const run = draw();
        const read = [];
        for (const [target, candelete] of [[OPEN, true], [OTHER, false], [OPEN, false]] as const) {
            check.mockResolvedValue({candelete, competencycount: 3});
            await run('fwdelete', target, null);
            await deletion().check();
            read.push(over.readUse.mock.calls.length);
        }
        expect(read).toEqual([0, 0, 1]);
    });

    it('is not known to have been made when nobody answered, unless what was read again says that it is gone', async() => {
        const run = draw();
        await run('fwdelete', OPEN, null);
        await deletion().unknown();
        expect([over.reread.mock.calls.length, told()]).toEqual([1, [[5, 'Maths UNKNOWN', true, false]]]);
        over.reread.mockImplementationOnce(async() => {
            leaving = true;
        });
        await deletion().unknown();
        await settle();
        expect([told().length, add.mock.calls]).toEqual([1, []]);
        // To somebody who was on the way elsewhere it is told in the page.
        await deletion().unknown();
        await settle();
        expect(add.mock.calls).toEqual([['Maths UNKNOWN', {type: 'danger', autohide: false}]]);
    });

    it('tells why it was not made', async() => {
        const run = draw();
        await run('fwdelete', OTHER, null);
        deletion().tell('KEPT');
        expect(told()).toEqual([[9, 'KEPT', true, false]]);
    });
});

describe('a copy', () => {
    it('is told, has the list read again, and keeps the page busy while it is made', async() => {
        const run = draw();
        await run('fwduplicate', OTHER, null);
        expect([frameworks.duplicate.mock.calls, over.relist.mock.calls.length, show.mock.calls]).toEqual([[[9]], 1, []]);
        expect(add).toHaveBeenLastCalledWith('hubv2_fw_duplicated', {type: 'success'});
        expect((track as jest.Mock).mock.calls.map(([name]) => name)).toEqual(['framework']);
    });
});

describe('an import', () => {
    const LISTED = ['3 IMPORTED. IN THE LIST.', {type: 'success', autohide: false}];

    it('opens in the same window as the form, with its own button and words, and one at a time', async() => {
        const run = draw();
        await run('fwimport', null, 'structure');
        expect(form).toMatchObject({formclass: IMPORT_FORM_CLASS, args: {contextid: 12}, submit: 'core:import', fits: true,
            title: 'central_frameworks_import_title', words: {lost: 'LOST', sending: 'central_frameworks_importing'}});
        const first = form;
        await run('fwimport', null, null);
        expect(form).toBe(first);
    });

    it('leads to its structure while its window is open', async() => {
        for (const empty of [false, true]) {
            form = null;
            [show, add].forEach((mock) => mock.mockClear());
            await draw(empty)('fwimport', null, null);
            form?.saved({frameworkid: 31, competencycount: 3}, false);
            await settle();
            expect([show.mock.calls, add.mock.calls]).toEqual(
                [[[31, {from: 'structure', led: true}]], [['3 IMPORTED.', {type: 'success'}]]]);
        }
    });

    it('leads nowhere once its window was closed, and is told, of a list only where there is one', async() => {
        for (const empty of [false, true]) {
            form = null;
            add.mockClear();
            await draw(empty)('fwimport', null, null);
            form?.saved({frameworkid: 31, competencycount: 3}, true);
            await settle();
            expect([add.mock.calls, came.mock.calls]).toEqual(empty ? [[], [[31, '3 IMPORTED.']]] : [[LISTED], []]);
        }
        expect([show.mock.calls, over.again.mock.calls, over.notify.mock.calls]).toEqual([[], [], []]);
    });

    it('is told where its structure is, when the page is on another context by then, or on no workspace', async() => {
        const elsewhere = ['3 IMPORTED. IN A &amp; B.', {type: 'success', autohide: false}];
        let gone = false;
        const run = draw(false, {leaving: () => gone});
        await run('fwimport', null, null);
        const first = form;
        gone = true;
        first?.saved({frameworkid: 31, competencycount: 3}, true);
        await settle();
        expect(add.mock.calls).toEqual([elsewhere]);
        for (const empty of [false, true]) {
            add.mockClear();
            draw(empty, {contextid: 77});
            first?.saved({frameworkid: 31, competencycount: 3}, true);
            await settle();
            expect(add.mock.calls).toEqual([elsewhere]);
        }
        expect([came.mock.calls, over.notify.mock.calls]).toEqual([[], []]);
    });

    it('that updated the structure shown says so then, with the way to see it, and draws nothing by itself', async() => {
        const run = draw();
        await run('fwimport', null, null);
        form?.saved({frameworkid: OPEN.id, competencycount: 3}, true);
        await settle();
        const [id, words, see, way] = over.notify.mock.lastCall;
        expect([id, words.text, words.failed, way]).toEqual([5, '3 IMPORTED. UPDATED.', false, 'hubv2_import_show']);
        expect([over.again.mock.calls, show.mock.calls, add.mock.calls]).toEqual([[], [], []]);
        see();
        expect(over.again).toHaveBeenCalledTimes(1);
        // Another structure of the same list is in the list.
        over.notify.mockClear();
        form?.saved({frameworkid: OTHER.id, competencycount: 3}, true);
        await settle();
        expect([over.notify.mock.calls, add.mock.calls]).toEqual([[], [LISTED]]);
    });

    it('that updated the structure shown is told by the workspace on the page, not by the one that asked and is gone', async() => {
        let gone = false;
        const run = draw(false, {leaving: () => gone});
        await run('fwimport', null, null);
        gone = true;
        const notify = jest.fn();
        draw(false, {notify});
        form?.saved({frameworkid: OPEN.id, competencycount: 3}, true);
        await settle();
        expect(notify.mock.calls.map(([id, words, , way]) => [id, words.said, way]))
            .toEqual([[5, '3 IMPORTED. UPDATED.', 'hubv2_import_show']]);
        expect([over.notify.mock.calls, add.mock.calls]).toEqual([[], []]);
    });

    it('says that a change to the structure waits when it updates one, and that the page tells of the first one', async() => {
        await draw()('fwimport', null, null);
        expect(form?.words).toMatchObject({leave: 'hubv2_import_leave', lost: 'LOST',
            ticked: {box: 'updateexisting', waiting: 'hubv2_import_waiting_update', leave: 'hubv2_import_leave_update'}});
        form = null;
        await draw(true)('fwimport', null, null);
        expect(form).toMatchObject({words: {leave: 'hubv2_import_leave_first', lost: 'LOST FIRST'}});
    });

    it('that never answers is said to be lost in the end, and not when it did', async() => {
        const run = draw();
        await run('fwimport', null, null);
        jest.useFakeTimers();
        const ended = form?.onLeft?.();
        ended?.();
        form?.onLeft?.();
        jest.advanceTimersByTime(OUT_FOR);
        jest.useRealTimers();
        await settle();
        expect(add.mock.calls).toEqual([['LOST', {type: 'danger', autohide: false}]]);
    });
});
