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
 * The second click of a double click on something its first one closed (usesecondclick.ts): nothing of what lies there hears it,
 * and what is a press of its own is heard.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createEvent, fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import type {ReactNode} from 'react';
import {useSecondClick} from '../../src/hubv2/usesecondclick';

const heard = jest.fn();

/**
 * A card with something over it that closes at a press.
 *
 * @param {object} props Whether it stays all the same.
 * @returns {ReactNode} Them.
 */
const Page = ({stays = false}: {stays?: boolean}): ReactNode => {
    const [open, setOpen] = useState(true);
    const pressed = useSecondClick();
    return (
        <>
            <p onMouseDown={() => heard('mousedown')} onClick={() => heard('click')} onDoubleClick={() => heard('dblclick')}>
                card
            </p>
            {open ? <div onClickCapture={pressed}><button onClick={() => setOpen(stays)}>close</button></div> : null}
        </>
    );
};

/**
 * One event of the mouse on something.
 *
 * @param {string} words What it is on.
 * @param {string} kind The event.
 * @param {object} how Where, which click it is, and when, in milliseconds.
 * @returns {boolean} Whether the browser does what it does by itself, the focus among it.
 */
const mouse = (words: string, kind: 'mouseDown' | 'click' | 'dblClick', {x, detail, at}: {x: number, detail: number, at: number}):
boolean => {
    const event = createEvent[kind](screen.getByText(words), {clientX: x, clientY: 10, detail});
    Object.defineProperty(event, 'timeStamp', {value: at});
    return fireEvent(screen.getByText(words), event);
};

/**
 * Press the button at 100, then the card.
 *
 * @param {object} next Where the card is pressed, which click that is, and how long after.
 * @returns {Array} What the card heard, and whether the press was left to the browser.
 */
const then = ({x = 100, detail = 2, after = 150}: {x?: number, detail?: number, after?: number}): [string[], boolean] => {
    mouse('close', 'click', {x: 100, detail: 1, at: 1000});
    const left = mouse('card', 'mouseDown', {x, detail, at: 1000 + after});
    mouse('card', 'click', {x, detail, at: 1000 + after});
    if (detail > 1) {
        mouse('card', 'dblClick', {x, detail, at: 1000 + after});
    }
    return [heard.mock.calls.map(([kind]) => kind), left];
};

beforeEach(() => heard.mockClear());

describe('a click where something was closed by the one before', () => {
    it.each([
        ['the second of a double click', {}, false],
        ['one as quick that the browser counts anew', {detail: 1}, false],
        ['a double click of a system that gives it longer', {after: 900}, false],
        ['a hand that did not stay quite still', {x: 104}, false],
        ['a later press', {after: 900, detail: 1}, true],
        ['a press elsewhere', {x: 140, detail: 1}, true],
    ])('%s', (name, next, hears) => {
        render(<Page />);
        expect(then(next)).toEqual(hears ? [['mousedown', 'click'], true] : [[], false]);
    });

    it('is the next one\'s own again after that', () => {
        render(<Page />);
        then({});
        mouse('card', 'click', {x: 100, detail: 1, at: 5000});
        expect(heard.mock.calls).toEqual([['click']]);
    });

    it('is heard as ever where nothing was closed', () => {
        render(<Page stays />);
        expect(then({})).toEqual([['mousedown', 'click', 'dblclick'], true]);
    });

    it('is nothing to who pressed it by a key', () => {
        render(<Page />);
        mouse('close', 'click', {x: 100, detail: 0, at: 1000});
        mouse('card', 'click', {x: 100, detail: 1, at: 1100});
        expect(heard.mock.calls).toEqual([['click']]);
    });
});
