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
 * Tests for the window of a deletion with what drives it (usedeletion.ts): what is asked, what is deleted and when, and what is
 * told to a person who closed it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {Involved} from '../../src/hubv2/deletion';
import DeletionQuestion from '../../src/hubv2/DeletionQuestion';
import {PATIENCE} from '../../src/hubv2/formphase';
import type {Labels} from '../../src/hubv2/strings';
import {useDeletion} from '../../src/hubv2/usedeletion';
import type {Deletions} from '../../src/hubv2/usedeletion';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn(() => Promise.resolve())}));

const WORDS: Labels = {
    'hubv2_delete_title': 'Delete “{$a}”?', 'hubv2_delete_blocked_title': '“{$a}” cannot be deleted', 'hubv2_delete': 'Delete',
    'hubv2_delete_commit': 'Delete {$a}', 'hubv2_delete_not_changed': '{$a} KEPT, CHANGED',
    'hubv2_delete_not_checked': '{$a} KEPT, UNREAD',
    'core:cancel': 'Cancel', 'core:closebuttontitle': 'Close', 'hubv2_insights_retry': 'Try again', 'hubv2_fw_hide': 'Hide',
    'hubv2_delete_seeuse': 'See', 'hubv2_delete_blocked_courses': 'COURSES {$a}', 'hubv2_delete_blocked_users': 'USERS {$a}',
    'hubv2_delete_confirm_tree': 'WITH {$a}', 'hubv2_delete_changed': 'CHANGED', 'hubv2_delete_parentrule': 'RULE',
    'hubv2_delete_blocked_changed': 'SOMETHING CHANGED', 'hubv2_delete_checking': 'CHECKING', 'hubv2_delete_unread': 'UNREAD',
    'hubv2_delete_doing': 'DELETING', 'hubv2_delete_unanswered': 'UNANSWERED', 'hubv2_delete_blocked_intro_tree': 'IN USE:',
    'hubv2_delete_blocked_hide': 'YOU CAN HIDE IT',
};
const labels = new Proxy(WORDS, {get: (words, key) => words[key as string] ?? String(key)});
const LOST = new Error('HTTP 504: Gateway Timeout');
const NAME = 'A & B <b>';

/**
 * What deleting it involves.
 *
 * @param {number} below How many go with it.
 * @param {object} over What core says otherwise.
 * @returns {object} The same as the check's answer.
 */
const involves = (below: number, over: Partial<Involved> = {}): Involved =>
    ({candelete: true, below, parentrule: false, uses: null, ...over});

/** What core keeps, used in two courses. */
const KEPT = involves(3, {candelete: false, uses: {candelete: false, descendants: 3, parenthasrule: false, exact: true,
    templates: 0, plans: 0, courses: 2, users: 0, badges: false, blockedcompetencies: 1}});

const subject = {
    kind: 'competency' as const, name: NAME, check: jest.fn(), remove: jest.fn(), wrote: jest.fn(), mark: jest.fn(),
    ways: jest.fn(), done: jest.fn(), gone: jest.fn(), unknown: jest.fn(), tell: jest.fn(),
};
let deletions: Deletions;

/**
 * The page: a row that has the focus, and the window.
 *
 * @returns {ReactNode} It.
 */
const Page = (): ReactNode => {
    deletions = useDeletion(labels);
    return (
        <>
            <button type="button">Row</button>
            {deletions.layer ? (
                <DeletionQuestion key={deletions.layer.serial} labels={labels} layer={deletions.layer} onAgain={deletions.again}
                    onAgree={deletions.agree} onDismiss={deletions.dismiss} onLeaveFor={deletions.leaveFor}
                    onLostFocus={jest.fn()} />
            ) : null}
        </>
    );
};

/** A way of closing the window. */
type Way = [string, () => unknown];

/** What the answers are once the window was left, and what is told of it. */
type Ending = [string, () => void, string[]];

/** An answer that comes when the test gives it. */
type Held<T> = {give: (value: T) => Promise<void>, fail: (error: unknown) => Promise<void>};

/**
 * Give an answer as the network does: what follows it runs before React has drawn anything, which it does once this is over.
 *
 * @param {Function} give Gives it.
 * @returns {Promise} Resolves once all is drawn.
 */
const answered = async(give: () => void): Promise<void> => {
    await act(async() => {
        give();
        for (let turn = 0; turn < 20; turn++) {
            await Promise.resolve();
        }
    });
    await act(async() => undefined);
};

/**
 * Hold the next answer of one of the subject's requests.
 *
 * @param {object} request The request.
 * @returns {object} What gives the answer.
 */
const hold = <T, >(request: jest.Mock): Held<T> => {
    let [yes, no]: [(value: T) => void, (error: unknown) => void] = [() => undefined, () => undefined];
    request.mockReturnValueOnce(new Promise<T>((resolve, reject) => {
        [yes, no] = [resolve, reject];
    }));
    return {
        give: (value) => answered(() => yes(value)),
        fail: (error) => answered(() => no(error)),
    };
};

/**
 * Open the window, and let what is not held be answered.
 *
 * @returns {Promise} Resolves then.
 */
const ask = (): Promise<void> => act(async() => deletions.ask(subject));

/**
 * Press a button of the window.
 *
 * @param {string} name The button.
 * @returns {Promise} Resolves once what follows is done.
 */
const press = (name: string): Promise<void> => act(async() => {
    fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button')
        .find((button) => button.textContent === name) as HTMLElement);
});

/**
 * The buttons of the window's foot.
 *
 * @returns {Array} They.
 */
const buttons = (): HTMLElement[] =>
    within(document.querySelector('.local-dimensions-hubv2-dialog-foot') as HTMLElement).getAllByRole('button');

/**
 * What the window says and offers.
 *
 * @returns {Array|null} Its title, its words and its buttons; null when none is open.
 */
const seen = (): unknown[] | null => (screen.queryByRole('dialog') ? [
    screen.getByRole('heading').textContent, document.querySelector('.local-dimensions-hubv2-dialog-body')?.textContent,
    buttons().map((button) => button.textContent),
] : null);

/**
 * Note what the page is as the subject is told how it ended: what an assertion throws there is taken for a failure of the page's.
 *
 * @param {object} told What is called then.
 * @returns {Array} The window and what has the focus, for each call.
 */
const noted = (told: jest.Mock): unknown[] => {
    const page: unknown[] = [];
    told.mockImplementation(() => {
        page.push([seen(), document.activeElement?.textContent]);
    });
    return page;
};

const ASKS = [`Delete “${NAME}”?`, 'WITH 3', ['Cancel', 'Delete 4']];

beforeEach(() => {
    Object.values(subject).forEach((mock) => typeof mock === 'function' && mock.mockReset());
    subject.check.mockResolvedValue(involves(3));
    subject.remove.mockResolvedValue(true);
    subject.ways.mockReturnValue({hide: null, see: null});
    render(<Page />);
    screen.getByRole('button', {name: 'Row'}).focus();
});

describe('the window', () => {
    it('is there from the press on, asks once core was asked, and marks what goes only then', async() => {
        const check = hold<Involved>(subject.check);
        await ask();
        expect(seen()).toEqual([`Delete “${NAME}”?`, 'CHECKING', ['Cancel']]);
        const title = screen.getByRole('heading');
        expect([document.activeElement, subject.mark.mock.calls.some(([on]) => on)]).toEqual([title, false]);
        await check.give(involves(3, {parentrule: true}));
        expect(seen()).toEqual(ASKS);
        expect(screen.getByRole('dialog')).toHaveAccessibleDescription('WITH 3 RULE');
        expect(screen.getByRole('status')).toHaveTextContent('WITH 3 RULE');
        expect([document.activeElement, subject.mark.mock.lastCall]).toEqual([title, [true]]);
        await act(async() => {
            fireEvent.keyDown(title, {key: 'Enter'});
        });
        expect([subject.remove.mock.calls.length, seen()]).toEqual([0, ASKS]);
    });

    it.each<Way>([
        ['Cancel', () => fireEvent.click(buttons()[0])],
        ['the cross', () => fireEvent.click(screen.getByRole('button', {name: 'Close'}))],
        ['Escape', () => fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'})],
        ['a press on the veil', () => fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement)],
    ])('deletes nothing when it is closed by %s, and marks nothing any more', async(name, close) => {
        await ask();
        await act(async() => {
            close();
        });
        expect([seen(), subject.remove.mock.calls, subject.mark.mock.lastCall, document.activeElement?.textContent])
            .toEqual([null, [], [false], 'Row']);
    });

    it('has the button that deletes alone at the end of its foot, and Cancel in one place before and after it comes', async() => {
        /**
         * The parts of the foot that are seen, from its start.
         *
         * @returns {Array} The buttons of each, and whether it pushes the next to the end.
         */
        const parts = () => [...(document.querySelector('.local-dimensions-hubv2-dialog-foot') as HTMLElement).children].slice(1)
            .map((part) => [(part.matches('button') ? [part] : [...part.children]).map((button) => button.textContent),
                part.classList.contains('me-auto')]);
        const check = hold<Involved>(subject.check);
        await ask();
        expect(parts()).toEqual([[['Cancel'], true]]);
        await check.fail(LOST);
        // Pressed twice, the one that checks again must not agree either: it is not in the foot.
        expect(parts()).toEqual([[['Cancel'], true]]);
        await press('Try again');
        expect(parts()).toEqual([[['Cancel'], true], [['Delete 4'], false]]);
        subject.check.mockResolvedValue(KEPT);
        subject.ways.mockReturnValue({hide: jest.fn(), see: jest.fn()});
        await press('Delete 4');
        expect(parts()).toEqual([[['Close', 'See', 'Hide'], true]]);
    });

    it('opens once for two presses', async() => {
        await ask();
        await ask();
        expect([screen.getAllByRole('dialog').length, subject.check.mock.calls.length]).toEqual([1, 1]);
    });

    it('draws nothing for a late check of a question that was closed, whatever it says', async() => {
        for (const late of [involves(3), KEPT, LOST, {errorcode: 'nopermissions', message: 'no'}, {errorcode: 'invalidrecord'}]) {
            const check = hold<Involved>(subject.check);
            await ask();
            await press('Cancel');
            await ('candelete' in late ? check.give(late) : check.fail(late));
            expect(seen()).toBeNull();
        }
        expect(subject.mark.mock.calls.some(([on]) => on)).toBe(false);
        expect([subject.tell.mock.calls, subject.gone.mock.calls]).toEqual([[], []]);
    });

    it('is no concern of the one opened after it', async() => {
        const first = hold<Involved>(subject.check);
        await ask();
        await press('Cancel');
        const second = hold<Involved>(subject.check);
        await ask();
        await first.give(involves(9));
        expect(seen()?.[1]).toBe('CHECKING');
        await second.give(involves(3));
        expect(seen()).toEqual(ASKS);
    });

    it('offers to check again what nobody answered', async() => {
        const check = hold<Involved>(subject.check);
        await ask();
        await check.fail(LOST);
        expect(seen()).toEqual([`Delete “${NAME}”?`, 'UNREADTry again', ['Cancel']]);
        screen.getByRole('button', {name: 'Try again'}).focus();
        await press('Try again');
        expect([seen(), document.activeElement]).toEqual([ASKS, screen.getByRole('heading')]);
    });
});

describe('a deletion', () => {
    it('checks again, deletes once, and takes it out of the page once the focus is back', async() => {
        const deleted = hold<boolean>(subject.remove);
        const page = noted(subject.done);
        await ask();
        expect(deletions.working).toBe(false);
        await press('Delete 4');
        await press('Delete 4');
        expect([subject.check.mock.calls.length, subject.remove.mock.calls.length, deletions.busy()]).toEqual([2, 1, true]);
        expect(subject.wrote.mock.invocationCallOrder[0]).toBeLessThan(subject.remove.mock.invocationCallOrder[0]);
        await deleted.give(true);
        expect([subject.done.mock.calls, subject.mark.mock.lastCall]).toEqual([[[involves(3)]], [false]]);
        expect(page).toEqual([[null, 'Row']]);
        expect([deletions.busy(), deletions.working]).toEqual([false, false]);
    });

    it('deletes nothing when it involves something else by then, and asks again from the title', async() => {
        await ask();
        subject.check.mockResolvedValue(involves(13));
        screen.getByRole('button', {name: 'Delete 4'}).focus();
        await press('Delete 4');
        expect(seen()).toEqual([`Delete “${NAME}”?`, 'WITH 13', ['Cancel', 'Delete 14']]);
        expect(screen.getByRole('dialog')).toHaveAccessibleDescription('WITH 13 CHANGED');
        expect(screen.getByRole('status')).toHaveTextContent('CHANGED');
        // A second Enter, pressed for the first question, agrees to nothing.
        expect(document.activeElement).toBe(screen.getByRole('heading'));
        expect([subject.remove.mock.calls, subject.wrote.mock.calls]).toEqual([[], []]);
        await press('Delete 14');
        expect(subject.done.mock.calls).toEqual([[involves(13)]]);
    });

    it('cannot be closed while it is out, and can be left after eight seconds, to be told where the person is', async() => {
        jest.useFakeTimers();
        const deleted = hold<boolean>(subject.remove);
        await ask();
        await press('Delete 4');
        const ways = [
            () => fireEvent.click(buttons()[0]),
            () => fireEvent.click(screen.getByRole('button', {name: 'Close'})),
            () => fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'}),
            () => fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement),
        ];
        await act(async() => {
            await jest.advanceTimersByTimeAsync(PATIENCE - 1);
        });
        for (const way of ways) {
            await act(async() => {
                way();
            });
            expect(seen()).not.toBeNull();
        }
        expect([seen()?.[2], buttons()[0].getAttribute('aria-disabled')]).toEqual([['Cancel', 'Delete 4'], 'true']);
        expect(screen.getByRole('status')).toHaveTextContent('DELETING');
        await act(async() => {
            await jest.advanceTimersByTimeAsync(1);
        });
        jest.useRealTimers();
        expect([seen()?.[2], buttons()[0].getAttribute('aria-disabled')]).toEqual([['Close', 'Delete 4'], null]);
        expect(screen.getByRole('status')).toHaveTextContent('UNANSWERED');
        await act(async() => {
            fireEvent.click(buttons()[0]);
        });
        expect([seen(), subject.done.mock.calls, deletions.busy()]).toEqual([null, [], true]);
        await deleted.give(true);
        expect([subject.done.mock.calls.length, deletions.busy()]).toEqual([1, false]);
    });

    it('is not known to have been made when nobody answered', async() => {
        const deleted = hold<boolean>(subject.remove);
        await ask();
        await press('Delete 4');
        const page = noted(subject.unknown);
        await deleted.fail(LOST);
        expect([page, subject.done.mock.calls]).toEqual([[[null, 'Row']], []]);
    });

    it('is not made when what it involves could not be checked again', async() => {
        await ask();
        subject.check.mockRejectedValue(LOST);
        await press('Delete 4');
        expect([seen()?.[1], subject.remove.mock.calls]).toEqual(['UNREADTry again', []]);
    });
});

describe('a refusal', () => {
    it('stands where the question was, with the reasons, and the focus on its title', async() => {
        await ask();
        subject.remove.mockResolvedValue(false);
        subject.check.mockResolvedValueOnce(involves(3)).mockResolvedValue(KEPT);
        screen.getByRole('button', {name: 'Delete 4'}).focus();
        await press('Delete 4');
        expect(seen()).toEqual([`“${NAME}” cannot be deleted`, 'IN USE:COURSES 2hubv2_delete_blocked_closing_links', ['Close']]);
        expect(document.activeElement).toBe(screen.getByRole('heading'));
        expect([subject.done.mock.calls, subject.mark.mock.lastCall]).toEqual([[], [false]]);
    });

    it('says that something changed when core refuses what the check allows, or the check does not come', async() => {
        for (const again of [Promise.resolve(involves(3)), Promise.reject(LOST)]) {
            subject.remove.mockResolvedValue(false);
            subject.check.mockReset().mockResolvedValueOnce(involves(3)).mockResolvedValueOnce(involves(3))
                .mockReturnValueOnce(again);
            await ask();
            await press('Delete 4');
            expect(seen()).toEqual([`“${NAME}” cannot be deleted`, 'SOMETHING CHANGED', ['Close']]);
            await press('Close');
        }
    });

    it('is in the server\'s words when it gives some, before and after the person agreed', async() => {
        const refusal = {errorcode: 'nopermissions', message: 'You may not.'};
        subject.check.mockRejectedValueOnce(refusal);
        await ask();
        expect(seen()?.[1]).toBe('You may not.');
        await press('Close');
        await ask();
        subject.remove.mockRejectedValue(refusal);
        await press('Delete 4');
        expect([seen()?.[1], subject.unknown.mock.calls]).toEqual(['You may not.', []]);
    });

    it('offers what helps, which closes it first and gives the focus back', async() => {
        const acts: unknown[] = [];
        const doing = (name: string) => () => acts.push([name, seen(), document.activeElement?.textContent]);
        subject.check.mockResolvedValue(KEPT);
        subject.ways.mockReturnValue({hide: doing('hide'), see: doing('see')});
        for (const [name, what] of [['Hide', 'hide'], ['See', 'see']]) {
            await ask();
            expect(seen()?.[2]).toEqual(['Close', 'See', 'Hide']);
            expect(seen()?.[1]).toContain('YOU CAN HIDE IT');
            await press(name);
            expect(acts.pop()).toEqual([what, null, 'Row']);
        }
        expect(subject.ways).toHaveBeenCalledWith(KEPT);
    });
});

describe('a competency that somebody else deleted', () => {
    const GONE = {errorcode: 'invalidrecord', message: 'x'};

    it('closes the window and is said to be gone, at the check, at the one before the deletion, and by core', async() => {
        const page = noted(subject.gone);
        subject.check.mockRejectedValueOnce(GONE);
        await ask();
        expect(subject.gone).toHaveBeenCalledTimes(1);
        await ask();
        subject.check.mockRejectedValueOnce(GONE);
        await press('Delete 4');
        expect([subject.gone.mock.calls.length, subject.remove.mock.calls]).toEqual([2, []]);
        await ask();
        subject.remove.mockRejectedValueOnce(GONE);
        await press('Delete 4');
        expect([subject.gone.mock.calls.length, subject.done.mock.calls, subject.unknown.mock.calls]).toEqual([3, [], []]);
        expect(page).toEqual(Array(3).fill([null, 'Row']));
    });
});

describe('what became of a deletion whose window was left', () => {
    /**
     * Agree, wait for long, close the window, and give the answers.
     *
     * @param {Function} answers Sets what the subject answers from then on.
     * @returns {Promise} Resolves once all is told.
     */
    const leaveAndAnswer = async(answers: () => void): Promise<void> => {
        jest.useFakeTimers();
        const check = hold<Involved>(subject.check);
        await ask();
        await check.give(involves(3));
        const again = hold<Involved>(subject.check);
        await press('Delete 4');
        await act(async() => {
            await jest.advanceTimersByTimeAsync(PATIENCE);
        });
        jest.useRealTimers();
        await press('Close');
        expect(seen()).toBeNull();
        answers();
        const fresh = await subject.check.getMockImplementation()?.().catch((error: unknown) => ({error}));
        await ('error' in fresh ? again.fail(fresh.error) : again.give(fresh));
        expect(seen()).toBeNull();
    };

    it.each<Ending>([
        ['it was not made, since something else goes by now', () => subject.check.mockImplementation(async() => involves(5)),
            [`${NAME} KEPT, CHANGED`]],
        ['it was not made, since nobody answered the check', () => subject.check.mockImplementation(async() => {
            throw LOST;
        }), [`${NAME} KEPT, UNREAD`]],
        ['core keeps it by now', () => subject.check.mockImplementation(async() => KEPT),
            [`“${NAME}” cannot be deleted. IN USE: COURSES 2`]],
        ['the server refuses it', () => {
            subject.check.mockImplementation(async() => involves(3));
            subject.remove.mockRejectedValue({errorcode: 'nopermissions', message: 'You may not.'});
        }, [`“${NAME}” cannot be deleted. You may not.`]],
        ['it was made', () => subject.check.mockImplementation(async() => involves(3)), []],
    ])('is told where the person is: %s', async(name, answers, told) => {
        await leaveAndAnswer(answers);
        expect(subject.tell.mock.calls.map(([words]) => words)).toEqual(told);
        expect(subject.done).toHaveBeenCalledTimes(told.length === 0 ? 1 : 0);
    });
});
