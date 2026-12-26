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
 * Tests for a question with two answers: what is a yes and what is a no, and when the answer comes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import type {ReactNode} from 'react';
import type {Labels} from '../../src/hubv2/strings';
import {useQuestion} from '../../src/hubv2/usequestion';
import type {Questions} from '../../src/hubv2/usequestion';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn(() => Promise.resolve())}));

const labels = new Proxy({} as Labels, {get: (target, key) => String(key)});
const ASKED = {title: 'Add <b>&?', body: 'The rule of A & B <i> goes.', yes: 'Go on'};

/** A way of answering, and whether it is a yes. */
type Way = [string, boolean, () => unknown];

let questions: Questions;
let take: (drawn: boolean) => void;
const lost = jest.fn();

/**
 * What asks, beside the button that has the focus.
 *
 * @returns {ReactNode} It.
 */
const Asker = (): ReactNode => {
    questions = useQuestion(labels, lost);
    return <><button type="button">Row</button>{questions.layer}</>;
};

/**
 * A page that may let go of what asks.
 *
 * @returns {ReactNode} It.
 */
const Page = (): ReactNode => {
    const [drawn, setDrawn] = useState(true);
    take = setDrawn;
    return drawn ? <Asker /> : null;
};

/**
 * Ask, and follow the answer.
 *
 * @returns {Promise} Resolves with what each answer is, and where the focus was as it came.
 */
const ask = async(): Promise<unknown[]> => {
    const answers: unknown[] = [];
    await act(async() => {
        questions.ask(ASKED).then((yes) => answers.push(yes, document.activeElement?.textContent)).catch(() => null);
    });
    return answers;
};

/**
 * Do something to the question, and let what follows arrive.
 *
 * @param {Function} what What to do.
 * @returns {Promise} Resolves then.
 */
const then = (what: () => unknown): Promise<void> => act(async() => {
    what();
});

beforeEach(() => {
    lost.mockReset();
    render(<Page />);
    screen.getByRole('button', {name: 'Row'}).focus();
});

describe('a question', () => {
    it('is read by its title and its words, as text, with no button focused: Enter on the title answers nothing', async() => {
        const answers = await ask();
        const box = screen.getByRole('dialog', {name: 'Add <b>&?'});
        expect(box).toHaveAccessibleDescription('The rule of A & B <i> goes.');
        const title = screen.getByRole('heading', {name: 'Add <b>&?'});
        expect(document.activeElement).toBe(title);
        await then(() => fireEvent.keyDown(title, {key: 'Enter'}));
        expect([answers, screen.queryByRole('dialog')]).toEqual([[], box]);
    });

    it.each<Way>([
        ['its button', true, () => fireEvent.click(screen.getByRole('button', {name: 'Go on'}))],
        ['Cancel', false, () => fireEvent.click(screen.getByRole('button', {name: 'core:cancel'}))],
        ['the cross', false, () => fireEvent.click(screen.getByRole('button', {name: 'core:closebuttontitle'}))],
        ['Escape', false, () => fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'})],
        ['a press on the veil', false, () => fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement)],
    ])('is answered by %s: %s, once it is gone and the focus is back', async(name, yes, press) => {
        const answers = await ask();
        await then(press);
        expect(answers).toEqual([yes, 'Row']);
        expect([screen.queryByRole('dialog'), questions.open(), lost.mock.calls]).toEqual([null, false, []]);
    });

    it('keeps the focus from the browser on a press on the veil, which would take it to the body', async() => {
        await ask();
        let stood = true;
        await then(() => {
            stood = fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement);
        });
        expect([stood, screen.queryByRole('dialog')]).toEqual([false, null]);
    });

    it('is answered no when its window goes away', async() => {
        const answers = await ask();
        await then(() => take(false));
        expect(answers[0]).toBe(false);
    });

    it('is not answered yes by a window that goes with the answer', async() => {
        const answers = await ask();
        await then(() => {
            fireEvent.click(screen.getByRole('button', {name: 'Go on'}));
            take(false);
        });
        // Its yes would act for a window that is not there.
        expect(answers[0]).toBe(false);
    });

    it('answers no to a second one, and goes on asking the first', async() => {
        const first = await ask();
        const second = await ask();
        expect([second[0], first, screen.getAllByRole('dialog').length]).toEqual([false, [], 1]);
        await then(() => fireEvent.click(screen.getByRole('button', {name: 'Go on'})));
        expect(first[0]).toBe(true);
        expect((await ask()).length).toBe(0);
    });
});
