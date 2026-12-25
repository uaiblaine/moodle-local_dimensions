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
 * Tests for the AMD modules a question of the workspace goes through (amd/src/central: rule_reset, question, errors): what they
 * ask the server ends by itself, or the one question let in at a time would be the last, and with it every step and Undo.
 *
 * Jest reads TypeScript alone here, so the modules are turned from their source by the compiler and given what they import.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'fs';
import {join} from 'path';
import {ModuleKind, ScriptTarget, transpileModule} from 'typescript';
import {isRefusal} from '../../src/hubv2/moves';
import {PATIENCE} from '../../src/hubv2/repository';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

type Module = Record<string, unknown>;

const never = (): Promise<never> => new Promise(() => undefined);
const ajax = jest.fn();
const words = jest.fn();
const opens = jest.fn();
const toasts = jest.fn();

/** What the modules import, by its RequireJS name. */
const core: Record<string, Module> = {
    'core/ajax': {'__esModule': true, 'default': {call: (requests: unknown[]) => requests.map(() => ajax())}},
    'core/str': {getString: words},
    'core/notification': {'__esModule': true, 'default': {saveCancel: opens, deleteCancel: opens}},
    'core/modal_events': {'__esModule': true, 'default': {hidden: 'hidden'}},
    'local_dimensions/central/toast': {add: toasts},
    'local_dimensions/central/escape': {escapeHtml: (text: string) => text},
};

/**
 * One of the hub's AMD modules, run from its source.
 *
 * @param {string} name Its RequireJS name.
 * @returns {object} What it exports.
 */
const amd = (name: string): Module => {
    if (!core[name]) {
        const file = join(__dirname, '../../../../amd/src', `${name.replace('local_dimensions/', '')}.js`);
        const {outputText} = transpileModule(readFileSync(file, 'utf8'), {
            compilerOptions: {module: ModuleKind.CommonJS, target: ScriptTarget.ES2022, esModuleInterop: true},
        });
        const exported: Module = {};
        core[name] = exported;
        // eslint-disable-next-line no-new-func
        new Function('require', 'exports', outputText)(amd, exported);
    }
    return core[name];
};

const {confirmAdd, confirmMove} = amd('local_dimensions/central/rule_reset') as {
    confirmAdd: (parent: number, ongone: () => void) => Promise<boolean>,
    confirmMove: (...args: unknown[]) => Promise<boolean>,
};
const {askDelete} = amd('local_dimensions/central/question') as {askDelete: (title: string, question: string) => Promise<boolean>};

/**
 * Follow a promise.
 *
 * @param {Promise} work The promise.
 * @returns {object} Its end, once it has one.
 */
const follow = (work: Promise<unknown>): {end: unknown} => {
    const seen: {end: unknown} = {end: 'waits'};
    work.then((answer) => {
        seen.end = answer;
        return null;
    }).catch((error: unknown) => {
        seen.end = error;
    });
    return seen;
};

const ruled = {found: true, node: {id: 2, shortname: 'B', ruletype: 'all'}, pathids: []};
const modal = {getRoot: () => ({on: jest.fn()}), destroy: jest.fn(), setButtonText: jest.fn()};

describe('what a question asks the server', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        ajax.mockResolvedValue(ruled);
        words.mockResolvedValue('words');
        opens.mockResolvedValue(modal);
        toasts.mockResolvedValue(undefined);
    });
    afterEach(() => jest.useRealTimers());

    const stuck: [string, () => void, () => Promise<unknown>][] = [
        ['the parent, before a competency is added', () => ajax.mockReturnValue(never()), () => confirmAdd(2, jest.fn())],
        ['the parents, before one moves', () => ajax.mockReturnValue(never()), () => confirmMove(5, 'A', 1, 2, 'B', jest.fn())],
        ['the question\'s words', () => words.mockReturnValue(never()), () => confirmAdd(2, jest.fn())],
        ['the words for a parent that is gone', () => {
            ajax.mockResolvedValue({found: false});
            words.mockReturnValue(never());
            toasts.mockImplementation((message: Promise<string>) => message);
        }, () => confirmAdd(2, jest.fn())],
        ['the dialogue', () => opens.mockReturnValue(never()), () => confirmAdd(2, jest.fn())],
        ['the dialogue before a deletion', () => opens.mockReturnValue(never()), () => askDelete('T', 'Q')],
    ];
    it.each(stuck)('is given up as a lost request when it never comes: %s', async(what, stick, ask) => {
        stick();
        const seen = follow(ask());
        await jest.advanceTimersByTimeAsync(PATIENCE - 1);
        expect(seen.end).toBe('waits');
        await jest.advanceTimersByTimeAsync(1);
        expect(seen.end).toBeInstanceOf(Error);
        expect(isRefusal(seen.end)).toBe(false);
        expect((seen.end as Error).message).toMatch(/^HTTP 5\d\d: /);
    });

    it('has no hold on the person, who may take as long as they want', async() => {
        const seen = follow(confirmAdd(2, jest.fn()));
        await jest.advanceTimersByTimeAsync(PATIENCE * 3);
        expect(seen.end).toBe('waits');
        opens.mock.calls[0][3]();
        await jest.advanceTimersByTimeAsync(0);
        expect(seen.end).toBe(true);
        expect(modal.destroy).not.toHaveBeenCalled();
    });

    it('takes a dialogue away that comes after it was given up', async() => {
        opens.mockReturnValue(new Promise((resolve) => {
            window.setTimeout(() => resolve(modal), PATIENCE + 5000);
        }));
        const seen = follow(askDelete('T', 'Q'));
        await jest.advanceTimersByTimeAsync(PATIENCE);
        expect(seen.end).toBeInstanceOf(Error);
        expect(modal.destroy).not.toHaveBeenCalled();
        await jest.advanceTimersByTimeAsync(5000);
        expect(modal.destroy).toHaveBeenCalledTimes(1);
    });
});
