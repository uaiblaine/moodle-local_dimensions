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
 * Tests for a move's two requests: what each call becomes, how the answers are told apart, and the end of a wait core never ends.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {load} from '../../src/hubv2/amd';
import {isRefusal} from '../../src/hubv2/moves';
import {
    PATIENCE, browse, childrenOf, countCompetencies, createCompetency, deleteCheck, getNode, getNodes, insights, readForMove,
    sendMoves, updateRule,
} from '../../src/hubv2/repository';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

const call = jest.fn();

describe('a move\'s requests', () => {
    beforeEach(() => {
        call.mockReset();
        (load as unknown as jest.Mock).mockResolvedValue({call});
    });
    afterEach(() => jest.useRealTimers());

    it('send core\'s own calls together, in order, with ids alone', async() => {
        call.mockReturnValue([Promise.resolve(true), Promise.resolve(true), Promise.resolve(false)]);
        await sendMoves(5, [{kind: 'parent', parent: 2}, {kind: 'up'}, {kind: 'down'}]);
        expect(call.mock.calls).toEqual([[[
            {methodname: 'core_competency_set_parent_competency', args: {competencyid: 5, parentid: 2}},
            {methodname: 'core_competency_move_up_competency', args: {id: 5}},
            {methodname: 'core_competency_move_down_competency', args: {id: 5}},
        ]]]);
    });

    it('read competencies and pages in one, and tell the answers apart', async() => {
        const page = {items: [], total: 4};
        call.mockReturnValue([Promise.resolve({found: true}), Promise.resolve({found: false}), Promise.resolve(page)]);
        const answer = await readForMove(9, {nodes: [5, 2], pages: [{parent: 2, from: 50, count: 100}]});
        expect(answer).toEqual({nodes: [{found: true}, {found: false}], pages: [page]});
        expect(call).toHaveBeenCalledTimes(1);
        expect(call.mock.calls[0][0][2]).toEqual({
            methodname: 'local_dimensions_browse_structure', args: {frameworkid: 9, parentid: 2, limitfrom: 50, limitnum: 100},
        });
    });

    it('hand on core\'s refusal as it came', async() => {
        const refused = {errorcode: 'nopermissions', message: 'No.'};
        call.mockReturnValue([Promise.reject(refused)]);
        await expect(sendMoves(5, [{kind: 'up'}])).rejects.toBe(refused);
    });

    // Core cleans the whole record it is sent: a name read back in its escaped spelling would be stored escaped.
    it('saves a rule with the id and the rule\'s fields alone, never the record it came with', async() => {
        call.mockReturnValue([Promise.resolve(true)]);
        const config = {ruletype: 'core_competency\\competency_rule_all', ruleoutcome: 2, ruleconfig: null};
        const record = {...config, id: 4, shortname: 'Read &amp; write', description: '<p>Read &amp; write</p>'};
        await updateRule(7, record);
        expect(call.mock.calls).toEqual([[[
            {methodname: 'core_competency_update_competency', args: {competency: {id: 7, ...config}}},
        ]]]);
    });

    it('read a competency with 300 children in two, each child once and in order, with a sign that the structure can be read',
        async() => {
            /**
             * A page of children.
             *
             * @param {number} from The first one's id.
             * @returns {object} The page.
             */
            const page = (from: number) => ({total: 300, items: Array.from({length: 100}, (none, index) =>
                ({id: from + index, shortname: `C${from + index}`, description: '<p>x</p>'}))});
            const node = {id: 5, shortname: 'Five'};
            // The last page begins with one that the second had: somebody moved it down in between.
            const answers = [[{found: true, node}, page(1), {total: 9, items: [{id: 1}]}], [page(101), page(200)]];
            answers.forEach((batch) => call.mockReturnValueOnce(batch.map((one) => Promise.resolve(one))));
            const read = await childrenOf(9, 5);
            const browsing = (parentid: number, limitfrom: number, limitnum: number) => ({
                methodname: 'local_dimensions_browse_structure', args: {frameworkid: 9, parentid, limitfrom, limitnum}});
            expect(call.mock.calls).toEqual([
                [[{methodname: 'local_dimensions_get_structure_node', args: {competencyid: 5}}, browsing(5, 0, 100),
                    browsing(0, 0, 1)]],
                [[browsing(5, 100, 100), browsing(5, 200, 100)]],
            ]);
            expect([read.answer, read.readable, read.children[0]]).toEqual(
                [{found: true, node: {...node, readat: expect.any(Number)}}, true, {id: 1, shortname: 'C1'}]);
            expect(read.children.map(({id}) => id)).toEqual(Array.from({length: 299}, (none, index) => index + 1));
        });

    it('read one with fewer in one, and tell a structure that cannot be read', async() => {
        call.mockReturnValue([{found: false}, {total: 0, items: []}, {total: 0, items: []}].map((one) => Promise.resolve(one)));
        expect(await childrenOf(9, 5)).toEqual({answer: {found: false}, readable: false, children: []});
        expect(call).toHaveBeenCalledTimes(1);
    });

    const asked: [string, () => Promise<unknown>][] = [
        ['a move\'s calls', () => sendMoves(5, [{kind: 'up'}])],
        ['what a move is decided from', () => readForMove(9, {nodes: [5], pages: []})],
        ['a branch read again after a step', () => browse(9, 2, 0, 100)],
        ['a competency looked for', () => getNode(5)],
        ['a creation', () => createCompetency(9, 2, 'A', 'A1')],
        ['the count after it', () => countCompetencies(9)],
        ['the check before a deletion', () => deleteCheck(5)],
        ['a rule with its children', () => childrenOf(9, 5)],
    ];
    it.each(asked)('give up on an answer that never comes, as on a lost one: %s', async(what, ask) => {
        jest.useFakeTimers();
        call.mockReturnValue([new Promise(() => undefined)]);
        const sent = ask().then(() => 'answered', (error: unknown) => error);
        await jest.advanceTimersByTimeAsync(PATIENCE - 1);
        let settled = false;
        sent.then(() => {
            settled = true;
            return null;
        }).catch(() => null);
        await jest.advanceTimersByTimeAsync(0);
        expect(settled).toBe(false);
        await jest.advanceTimersByTimeAsync(1);
        const error = await sent;
        expect(error).toBeInstanceOf(Error);
        expect(isRefusal(error)).toBe(false);
        // What the hub's error router takes for a connection that failed, and not for a fault to show in a dialogue.
        expect((error as Error).message).toMatch(/^HTTP 5\d\d: /);
    });
});

describe('the readings of competencies and of the insights', () => {
    it('are known by the order they were asked for, whichever is answered first', async() => {
        const answers: (() => void)[] = [];
        // What the server says of a call, of whichever service it is.
        call.mockReset();
        (load as unknown as jest.Mock).mockResolvedValue({call});
        call.mockImplementation((requests: {methodname: string}[]) => requests.map(({methodname}) => new Promise((resolve) => {
            answers.push(() => resolve(methodname.endsWith('_insights') ? {relations: [], rules: []}
                : {found: true, node: {id: 5}, items: [{id: 5}], total: 1}));
        })));
        const asked = [
            getNode(5).then(({node}) => node?.readat),
            insights(9).then(({readat}) => readat),
            browse(9, 0, 0, 1).then(({items}) => items[0].readat),
            getNodes([5]).then(([{node}]) => node?.readat),
            insights(9).then(({readat}) => readat),
            readForMove(9, {nodes: [5], pages: []}).then(({nodes}) => nodes[0].node?.readat),
            readForMove(9, {nodes: [], pages: [{parent: 0, from: 0, count: 1}]}).then(({pages}) => pages[0].items[0].readat),
        ];
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
        expect(answers).toHaveLength(asked.length);
        answers.reverse().forEach((answer) => answer());
        const places = (await Promise.all(asked)).map(Number);
        expect(places).toEqual(places.map((none, index) => places[0] + index));
        expect(places[0]).toBeGreaterThan(0);
    });

    it('are none for a competency that is gone', async() => {
        call.mockReset();
        call.mockReturnValue([Promise.resolve({found: false})]);
        expect(await getNode(5)).toEqual({found: false});
    });
});
