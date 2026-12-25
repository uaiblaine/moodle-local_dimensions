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
 * Tests for the lane: one job at a time, in order, and what an emptied one leaves behind.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createLane} from '../../src/hubv2/lane';

/** A job that ends when it is told to. */
type Held = {job: (live: () => boolean) => Promise<string>, end: (answer: string) => void, fail: (error: Error) => void,
    live: () => boolean, started: () => boolean};

/**
 * A job that ends when it is told to.
 *
 * @returns {object} The job and its ends.
 */
const held = (): Held => {
    let end: Held['end'] = () => undefined;
    let fail: Held['fail'] = () => undefined;
    let asked: (() => boolean) | null = null;
    const ended = new Promise<string>((resolve, reject) => {
        end = resolve;
        fail = reject;
    });
    return {
        job: (live) => {
            asked = live;
            return ended;
        },
        end: (answer) => end(answer),
        fail: (error) => fail(error),
        live: () => asked?.() ?? false,
        started: () => asked !== null,
    };
};

/**
 * Let what is settled be heard.
 *
 * @returns {Promise<void>}
 */
const tick = (): Promise<void> => new Promise((resolve) => {
    setTimeout(resolve, 0);
});

describe('the lane', () => {
    it('starts a job only when the one before it ended, and gives each its own answer', async() => {
        const lane = createLane();
        const [first, second] = [held(), held()];
        const answers = [lane.run(first.job, 5), lane.run(second.job, 6)];
        await tick();
        expect([first.started(), second.started()]).toEqual([true, false]);
        expect([lane.busy(), lane.holds(5), lane.holds(6), lane.holds(7)]).toEqual([true, true, true, false]);
        first.end('one');
        await tick();
        expect(second.started()).toBe(true);
        expect([lane.holds(5), lane.holds(6)]).toEqual([false, true]);
        second.end('two');
        expect(await Promise.all(answers)).toEqual(['one', 'two']);
        await tick();
        expect(lane.busy()).toBe(false);
    });

    it('goes on after a job that fails or throws, and passes its error on', async() => {
        const lane = createLane();
        const failing = held();
        const failed = lane.run(failing.job);
        const thrown = lane.run(() => {
            throw new Error('at once');
        });
        const after = lane.run(() => Promise.resolve('after'));
        failing.fail(new Error('no'));
        await expect(failed).rejects.toThrow('no');
        await expect(thrown).rejects.toThrow('at once');
        await expect(after).resolves.toBe('after');
    });

    it('tells when it is empty: at once when it is, else after the last job', async() => {
        const onempty = jest.fn();
        const lane = createLane(onempty);
        await lane.whenEmpty();
        expect(onempty).not.toHaveBeenCalled();
        const [first, second] = [held(), held()];
        lane.run(first.job);
        lane.run(second.job);
        const waited = jest.fn();
        lane.whenEmpty().then(waited);
        first.end('');
        await tick();
        expect(waited).not.toHaveBeenCalled();
        second.end('');
        await tick();
        expect(waited).toHaveBeenCalledTimes(1);
        expect(onempty).toHaveBeenCalledTimes(1);
    });

    it('lets go of every job when it is emptied: they answer null, the running one learns of it, the waiting one never starts',
        async() => {
            const lane = createLane();
            const [running, waiting, next] = [held(), held(), held()];
            const answers = [lane.run(running.job, 5), lane.run(waiting.job)];
            const waited = lane.whenEmpty();
            await tick();
            expect(running.live()).toBe(true);
            lane.empty();
            expect(running.live()).toBe(false);
            expect([lane.busy(), lane.holds(5)]).toEqual([false, false]);
            expect(await Promise.all(answers)).toEqual([null, null]);
            await waited;

            // A new job is not held up by the old one, nor let go of when that one ends after all.
            const answer = lane.run(next.job);
            await tick();
            expect([next.started(), next.live(), waiting.started()]).toEqual([true, true, false]);
            running.end('late');
            await tick();
            expect(lane.busy()).toBe(true);
            next.end('new');
            expect(await answer).toBe('new');
        });
});
