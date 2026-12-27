/**
 * Tests for the question before a window is closed over what it holds: a save that is answered under it ends it, whatever was
 * answered to it a moment before.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import {useAskToLeave} from '../../src/hubv2/askleave';
import type {AskToLeave} from '../../src/hubv2/askleave';
import type {Labels} from '../../src/hubv2/strings';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn(() => Promise.resolve())}));

const labels = new Proxy({} as Labels, {get: (target, key) => String(key)});
let question: AskToLeave;

/**
 * A window that asks.
 *
 * @returns {ReactNode} It.
 */
const Asker = (): ReactNode => {
    question = useAskToLeave(labels);
    return <><button type="button">Cancel</button>{question.layer}</>;
};

/**
 * Ask, do something, and let what follows arrive.
 *
 * @param {boolean} unanswered Whether a save is out.
 * @param {Function} what What to do under the question.
 * @returns {Promise} Resolves with the answers so far, of the question and of what was done.
 */
const ask = async(unanswered: boolean, what: () => Promise<unknown> | void): Promise<unknown[]> => {
    const answers: unknown[] = [];
    await act(async() => {
        question.ask(unanswered).then((yes) => answers.push(['leave', yes])).catch(() => null);
    });
    await act(async() => {
        what()?.then((was) => answers.push(['was open', was, document.activeElement?.textContent])).catch(() => null);
    });
    return answers;
};

/**
 * Answer yes.
 *
 * @returns {void}
 */
const yes = (): void => {
    fireEvent.click(screen.getByRole('button', {name: /_(leave_button|discard)$/}));
};

beforeEach(() => {
    render(<Asker />);
    screen.getByRole('button', {name: 'Cancel'}).focus();
});

describe('whether to stop waiting', () => {
    it('is asked no more once the save was answered, and the focus is back before the answer is shown', async() => {
        const answers = await ask(true, () => question.answered());
        expect([answers, screen.queryByRole('dialog')]).toEqual([[['leave', false], ['was open', true, 'Cancel']], null]);
    });

    it('leaves nothing for a yes that the answer overtook', async() => {
        const answers = await ask(true, () => {
            yes();
            return question.answered();
        });
        expect(answers).toEqual([['leave', false], ['was open', true, 'Cancel']]);
        // The control: a yes while there is nothing but silence, and one to what is not of a save.
        expect(await ask(true, yes)).toEqual([['leave', true]]);
        expect(await ask(false, yes)).toEqual([['leave', true]]);
    });

    it('is nothing to take away when nobody asks', async() => {
        const answers = await ask(true, () => {
            fireEvent.click(screen.getByRole('button', {name: 'hubv2_form_keepwaiting'}));
        });
        await act(async() => {
            answers.push(await question.answered());
        });
        expect(answers).toEqual([['leave', false], false]);
    });
});
