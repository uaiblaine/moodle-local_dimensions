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
 * Tests for the one ledger of what is being read: one reader of a branch at a time, whoever it is.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readLedger} from '../../src/hubv2/readledger';

/**
 * A reading that ends when it is told to.
 *
 * @returns {object} It, and what ends it.
 */
const later = (): {read: jest.Mock<Promise<void>>, come: () => void, fail: (reason: Error) => void} => {
    let [come, fail] = [(): void => undefined, (reason: Error): void => {
        throw reason;
    }];
    const promise = new Promise<void>((resolve, reject) => {
        [come, fail] = [resolve, reject];
    });
    return {read: jest.fn(() => promise), come: () => come(), fail: (reason) => fail(reason)};
};
const turns = async(): Promise<void> => {
    for (let turn = 0; turn < 10; turn++) {
        await Promise.resolve();
    }
};

describe('who asks for a branch', () => {
    it('reads it at once where nobody does, and has it noted for as long as that takes', async() => {
        const ledger = readLedger();
        const one = later();
        const end = ledger.ask(1, () => false, one.read);
        expect([one.read.mock.calls.length, ledger.isOut(1), ledger.isOut(2)]).toEqual([1, true, false]);
        one.come();
        await end;
        expect(ledger.isOut(1)).toBe(false);
    });

    it('waits for one that is on its way, and asks nothing more where that brought it', async() => {
        const ledger = readLedger();
        const [one, other] = [later(), later()];
        let there = false;
        const first = ledger.hold([1, 2], one.read);
        const second = ledger.ask(2, () => there, other.read);
        await turns();
        expect(other.read).not.toHaveBeenCalled();
        there = true;
        one.come();
        await first;
        await turns();
        expect(other.read).not.toHaveBeenCalled();
        await second;
    });

    it('asks once that is over where it did not, as when it was lost, and is not told of that loss', async() => {
        const ledger = readLedger();
        const [one, other] = [later(), later()];
        const first = ledger.ask(1, () => false, one.read);
        const lost = expect(first).rejects.toThrow('lost');
        const second = ledger.ask(1, () => false, other.read);
        await turns();
        expect(other.read).not.toHaveBeenCalled();
        one.fail(new Error('lost'));
        await lost;
        await turns();
        expect([other.read.mock.calls.length, ledger.isOut(1)]).toEqual([1, true]);
        other.come();
        await second;
        await ledger.over(1);
        expect(ledger.isOut(1)).toBe(false);
    });
});
