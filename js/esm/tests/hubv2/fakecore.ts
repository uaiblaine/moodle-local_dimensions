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
 * A small copy of core's competency tree and of its three move services, with the workspace's reads over it, for the tests of
 * every move.
 *
 * It follows core_competency\api and core_competency\competency line by line, the odd parts included: a new parent gives the
 * count of its children as the number, a step swaps with everybody who has the next number, and a parent inside the
 * competency is accepted. fakecore.test.ts runs tests/fixtures/core_move_cases.json against it, the table
 * tests/local/core_move_facts_test.php runs against core itself, so the copy cannot drift.
 *
 * Its relations follow api::add_related_competency(), api::remove_related_competency() and the hub's own list the same way, over
 * tests/fixtures/core_relation_cases.json and tests/local/core_relation_facts_test.php. relate() answers a request as core/ajax
 * does: the calls run in order, and from the first refusal on each is rejected with it.
 *
 * Siblings with one number come in no order core promises; here they come by id, or the other way round with `ties`.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {MoveCall} from '../../src/hubv2/movesteps';
import type {MoveDeps} from '../../src/hubv2/moves';
import type {NodePage, PathItem, StructureNode} from '../../src/hubv2/types';

/** One competency to start with; one without a number goes after its siblings so far. One elsewhere is of another structure. */
export type Seed = {id: number, parent?: number, number?: number, rule?: boolean, name?: string, elsewhere?: boolean};

/** What core stores of a competency, as far as a move touches it. */
export type Row = {id: number, parent: number, number: number, rule: boolean, name: string};

/** Core's refusal, as core/ajax rejects with it: a plain object, not an Error. */
export const refusal = (errorcode: string, message: string = `core says ${errorcode}`): {errorcode: string, message: string} =>
    ({errorcode, message});

/** What core rejects with on a site with no debugging for a record that is not there, whatever the record. */
export const GONE = refusal('invalidrecordunknown', 'Can not find data record in database.');

/** One call of a request about relations. */
export type RelationCall = {methodname: string, args: Record<string, unknown>};

/** What can go wrong with one call of a request: core refuses it, or the request is lost before, or after, it runs. */
export type Fault = 'refuse' | 'lose' | 'lose after';

/** The copy of core, with what the tests ask of it. */
export type FakeCore = ReturnType<typeof fakeCore>;

/**
 * Build the copy.
 *
 * @param {Array} seeds The competencies, each after its parent.
 * @param {object} options `canmanage` false for a reader; `ties` 'reversed' to draw equal numbers the other way round.
 * @returns {object} The copy.
 */
export const fakeCore = (seeds: Seed[], options: {canmanage?: boolean, ties?: 'reversed'} = {}) => {
    const {canmanage = true, ties} = options;
    const rows = new Map<number, Row>();
    /** What the server still does of a request whose answer was lost; each wait of the client lets some of it run. */
    let running: {id: number, call: MoveCall}[] = [];
    let writes = 0;
    let reads = 0;
    const log = {
        // Every call core ran or refused, as `parent 5 to 2` or `up 5`.
        calls: [] as string[],
        // How many calls each request carried.
        requests: [] as number[],
        // How many calls each reading carried.
        reads: [] as number[],
        waits: [] as number[],
    };
    const plan = {
        // What somebody else does right before the call or the reading of that number, counted from 1.
        beforeCall: {} as Record<number, () => void>,
        beforeRead: {} as Record<number, () => void>,
        // What goes wrong with the call of that number.
        faults: {} as Record<number, Fault>,
        // The readings that are lost.
        lostReads: [] as number[],
        // How many calls of a request lost 'after' go on while the client waits; null runs them all at once.
        pace: null as number | null,
        // Whether the framework can be read at all.
        readable: true,
    };
    const elsewhere = new Set(seeds.filter((seed) => seed.elsewhere).map(({id}) => id));
    /** The rows of the relations, the lower id first. Two people who press at once leave two of a pair. */
    let related: [number, number][] = [];
    let relates = 0;
    const relations = {
        // Every call that ran or was refused, as `add 1 2`, `remove 1 2` or `list 1`; and how many calls each request had.
        calls: [] as string[],
        requests: [] as number[],
        // What somebody else does right before the call of that number, counted from 1; what core refuses it with.
        before: {} as Record<number, () => void>,
        refuses: {} as Record<number, {errorcode: string, message: string}>,
        // The requests that are lost, before anything ran or after all did.
        lost: {} as Record<number, 'before' | 'after'>,
        // What the requests wait for.
        gate: null as Promise<unknown> | null,
    };

    /**
     * The children of a parent, in the order the hub's service gives them.
     *
     * @param {number} parent The parent.
     * @returns {Array} The rows.
     */
    const children = (parent: number): Row[] => [...rows.values()].filter((row) => row.parent === parent).sort((a, b) =>
        a.number - b.number || (ties === 'reversed' ? b.id - a.id : a.id - b.id));

    /**
     * A competency's ancestors, root first.
     *
     * @param {number} id The competency.
     * @returns {Array} The ids.
     */
    const pathOf = (id: number): number[] => {
        const parent = rows.get(id)?.parent ?? 0;
        return parent === 0 ? [] : [...pathOf(parent), parent];
    };

    /**
     * Store a new parent as competency::update() does: the count of the new parent's children is the number, and the
     * numbers after the old one close up.
     *
     * @param {object} row The competency.
     * @param {number} parent The new parent.
     * @returns {void}
     */
    const reparent = (row: Row, parent: number): void => {
        const {parent: oldparent, number: oldnumber} = row;
        row.number = children(parent).length;
        row.parent = parent;
        children(oldparent).filter((other) => other.number > oldnumber).forEach((other) => other.number--);
    };

    /**
     * Run api::set_parent_competency().
     *
     * @param {number} id The competency.
     * @param {number} parent The new parent, 0 for the top level.
     * @returns {boolean} Core's answer.
     */
    const setParent = (id: number, parent: number): boolean => {
        const row = rows.get(id) as Row;
        if (parent === id || parent === row.parent) {
            throw refusal('codingerror');
        }
        if (parent !== 0 && !rows.has(parent)) {
            throw refusal('invalidrecord');
        }
        const oldparent = row.parent;
        if (pathOf(parent).includes(id)) {
            children(id).sort((a, b) => a.id - b.id).forEach((child) => reparent(child, oldparent));
            row.rule = false;
        }
        [oldparent, parent].forEach((touched) => {
            const other = rows.get(touched);
            if (other) {
                other.rule = false;
            }
        });
        reparent(row, parent);
        return true;
    };

    /**
     * Run api::move_up_competency() or api::move_down_competency().
     *
     * @param {number} id The competency.
     * @param {number} by -1 for up, 1 for down.
     * @returns {boolean} Core's answer: false at an end.
     */
    const step = (id: number, by: -1 | 1): boolean => {
        const row = rows.get(id) as Row;
        const siblings = children(row.parent);
        if (by < 0 ? row.number === 0 : row.number >= siblings.length - 1) {
            return false;
        }
        const wanted = row.number + by;
        siblings.filter((other) => other.number === wanted).forEach((other) => {
            other.number = row.number;
        });
        row.number = wanted;
        return true;
    };

    /**
     * Run one call as the web service does: the capability first, in the competency's own context.
     *
     * @param {number} id The competency.
     * @param {object} call The call.
     * @returns {boolean} Core's answer.
     */
    const run = (id: number, call: MoveCall): boolean => {
        log.calls.push(call.kind === 'parent' ? `parent ${id} to ${call.parent}` : `${call.kind} ${id}`);
        if (!rows.has(id)) {
            throw refusal('invalidrecord');
        }
        if (!canmanage) {
            throw refusal('nopermissions');
        }
        return call.kind === 'parent' ? setParent(id, call.parent) : step(id, call.kind === 'up' ? -1 : 1);
    };

    /**
     * Let the server go on with what it still has of a lost request.
     *
     * @param {number} most How many calls.
     * @returns {void}
     */
    const goOn = (most: number): void => {
        running.splice(0, most).forEach(({id, call}) => run(id, call));
    };

    /**
     * Send one request: its calls run in order and stop at the first refusal, and those before it stay done.
     *
     * @param {number} id The competency.
     * @param {Array} calls The calls.
     * @returns {Promise} Resolves with the answers, or rejects as core/ajax does.
     */
    const send = async(id: number, calls: MoveCall[]): Promise<unknown> => {
        log.requests.push(calls.length);
        const answers: boolean[] = [];
        for (const [index, call] of calls.entries()) {
            writes++;
            plan.beforeCall[writes]?.();
            const fault = plan.faults[writes];
            if (fault === 'refuse') {
                throw refusal('refused');
            }
            if (fault === 'lose') {
                throw new Error('HTTP 504: Gateway Timeout');
            }
            if (fault === 'lose after') {
                running = calls.slice(index).map((left) => ({id, call: left}));
                goOn(plan.pace === null ? running.length : 0);
                throw new Error('HTTP 504: Gateway Timeout');
            }
            answers.push(run(id, call));
        }
        return answers;
    };

    /**
     * A competency as the hub's services answer it.
     *
     * @param {object} row The row.
     * @returns {object} The node.
     */
    const nodeOf = (row: Row): StructureNode => ({
        id: row.id, parentid: row.parent, shortname: row.name, idnumber: `ID${row.id}`, taxonomy: 'Competency', scale: '',
        description: '', coursecount: 0, activitycount: 0, templatecount: 0, depth: pathOf(row.id).length, indent: 0,
        haschildren: children(row.id).length > 0, childcount: children(row.id).length, canmanage,
        ruletype: row.rule ? 'core_competency\\competency_rule_all' : null,
        ruleoutcome: row.rule ? 3 : 0, ruleconfig: null, rulelabel: row.rule ? 'All' : '', type: '', tag1: '', tag2: '',
        bgcolor: '', textcolor: '',
    });

    /**
     * One page of a parent's children, at most 100 of them.
     *
     * @param {number} parent The parent.
     * @param {number} from The first index.
     * @param {number} count How many.
     * @returns {object} The page.
     */
    const browse = (parent: number, from: number, count: number): NodePage => {
        const all = plan.readable ? children(parent) : [];
        return {items: all.slice(from, from + Math.min(count, 100)).map(nodeOf), total: all.length};
    };

    /**
     * What a competency is related to, as the hub's list has it: one of a pair stored twice once, by the path.
     *
     * @param {number} id The competency.
     * @returns {Array} The items.
     */
    const listOf = (id: number): PathItem[] => {
        const ids = new Set(related.filter((pair) => pair.includes(id)).map(([a, b]) => (a === id ? b : a)));
        return [...ids].map((other) => rows.get(other) as Row).map((row) => ({
            id: row.id, shortname: row.name, idnumber: `ID${row.id}`, pathids: pathOf(row.id),
            path: pathOf(row.id).map((above) => rows.get(above)?.name).join(' / '),
        }));
    };

    /**
     * Run one call about relations as the web service does.
     *
     * @param {object} request The call.
     * @returns {*} The answer.
     */
    const runRelation = ({methodname, args}: RelationCall): unknown => {
        const [a, b] = [Number(args.competencyid), Number(args.relatedcompetencyid ?? 0)];
        const what = methodname === 'local_dimensions_list_related_competencies' ? 'list' : methodname.split('_')[2];
        relations.calls.push(what === 'list' ? `list ${a}` : `${what} ${a} ${b}`);
        relations.before[++relates]?.();
        if (relations.refuses[relates]) {
            throw relations.refuses[relates];
        }
        if (!rows.has(a) || (what === 'add' && !rows.has(b))) {
            throw GONE;
        }
        if (what === 'list') {
            return {items: listOf(a)};
        }
        if (!canmanage) {
            throw refusal('nopermissions');
        }
        const at = related.findIndex((pair) => pair[0] === Math.min(a, b) && pair[1] === Math.max(a, b));
        if (what === 'remove') {
            related = related.filter((pair, index) => index !== at);
            return at >= 0;
        }
        if (a === b || elsewhere.has(a) !== elsewhere.has(b)) {
            throw refusal('invalidpersistenterror', 'Invalid data');
        }
        if (at < 0) {
            related.push([Math.min(a, b), Math.max(a, b)]);
        }
        return true;
    };

    /**
     * Send one request about relations as core/ajax does.
     *
     * @param {Array} requests The calls.
     * @returns {Array} A promise for each.
     */
    const relate = (requests: RelationCall[]): Promise<unknown>[] => {
        relations.requests.push(requests.length);
        const lost = relations.lost[relations.requests.length];
        const answers = (async() => {
            await relations.gate;
            const done: (() => unknown)[] = [];
            for (const request of lost === 'before' ? [] : requests) {
                try {
                    const answer = runRelation(request);
                    done.push(() => answer);
                } catch (error) {
                    while (done.length < requests.length) {
                        done.push(() => {
                            throw error;
                        });
                    }
                    break;
                }
            }
            return done;
        })();
        return requests.map((request, index) => answers.then((done) => {
            if (lost) {
                throw new Error('HTTP 504: Gateway Timeout');
            }
            return done[index]();
        }));
    };

    const deps: MoveDeps = {
        read: async({nodes, pages}) => {
            reads++;
            log.reads.push(nodes.length + pages.length);
            plan.beforeRead[reads]?.();
            if (plan.lostReads.includes(reads)) {
                throw new Error('Failed to fetch');
            }
            return {
                nodes: nodes.map((id) => {
                    const row = plan.readable ? rows.get(id) : undefined;
                    return row ? {found: true, node: nodeOf(row), pathids: pathOf(id)} : {found: false, pathids: []};
                }),
                pages: pages.map(({parent, from, count}) => browse(parent, from, count)),
            };
        },
        send,
        wait: async(time) => {
            log.waits.push(time);
            goOn(plan.pace ?? 0);
        },
    };

    seeds.forEach(({id, parent = 0, number, rule = false, name = `C${id}`}) =>
        rows.set(id, {id, parent, number: number ?? children(parent).length, rule, name}));

    return {
        deps, log, plan, browse, relate, relations,
        /** The relations stored, sorted, a copy. */
        related: (): [number, number][] => [...related].sort((one, other) => one[0] - other[0] || one[1] - other[1]),
        /** What is stored, a copy. */
        stored: (): Row[] => [...rows.values()].map((row) => ({...row})),
        order: (parent: number): number[] => children(parent).map((row) => row.id),
        parentOf: (id: number): number | undefined => rows.get(id)?.parent,
        ruleOf: (id: number): boolean | undefined => rows.get(id)?.rule,
        pathOf,
        /** What somebody else does, past the capability and the log. */
        others: {
            setParent, step,
            relate: (...pairs: [number, number][]): void => {
                related.push(...pairs);
            },
            part: (a: number, b: number): void => {
                related = related.filter((pair) => !(pair.includes(a) && pair.includes(b)));
            },
            setRule: (id: number, rule: boolean): void => {
                (rows.get(id) as Row).rule = rule;
            },
            remove: (id: number): void => {
                const {parent, number} = rows.get(id) as Row;
                [...rows.keys()].filter((other) => pathOf(other).includes(id)).forEach((other) => rows.delete(other));
                rows.delete(id);
                related = related.filter((pair) => pair.every((end) => rows.has(end)));
                children(parent).filter((other) => other.number > number).forEach((other) => other.number--);
            },
            add: (id: number, parent: number): void => {
                rows.set(id, {id, parent, number: children(parent).length, rule: false, name: `C${id}`});
            },
        },
    };
};
