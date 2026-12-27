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
 * Asking a question with two answers, one at a time.
 *
 * The answer is given once the question is out of the page and the focus is back where it was: what a yes leads to, a form, an
 * editor, the end of the window that asked, comes after that. A question whose window goes away is answered no, and so is one that
 * is asked while another is open.
 *
 * Whoever asks draws `layer` beside its own window, never inside it (dialogstack.ts).
 *
 * @module     local_dimensions/hubv2/usequestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createElement, useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {notifyError} from './amd';
import Question from './Question';
import type {Asked} from './Question';
import type {Labels} from './strings';
import {useWhenGone} from './whengone';

/** Whoever waits for an answer, and whether it was given already and only waits for the question to go. */
type Waiting = {give: (yes: boolean) => void, answered: boolean};

/** The questions of a window, or of the workspace. */
export type Questions = {
    ask: (asked: Asked) => Promise<boolean>,
    // Take the open one away, answered no: what it asks about is no longer so.
    drop: () => void,
    // The question that is open, for the caller to draw; null for none.
    layer: ReactNode,
    // Whether one is open as of this moment, and not as last drawn.
    open: () => boolean,
};

/**
 * Ask questions.
 *
 * @param {object} labels The labels.
 * @param {Function} onLostFocus Places the focus when what had it is gone. Left out where what is under the question does so by
 *     itself, as a window with a form does (layerfocus.ts).
 * @returns {object} What asks, and what to draw.
 */
export const useQuestion = (labels: Labels, onLostFocus: () => void = () => undefined): Questions => {
    const [asked, setAsked] = useState<Asked | null>(null);
    const waiting = useRef<Waiting | null>(null);
    const whenGone = useWhenGone(asked);
    useEffect(() => () => {
        waiting.current?.give(false);
        waiting.current = null;
    }, []);

    /**
     * Take the answer, once: the question goes first.
     *
     * @param {boolean} yes The answer.
     * @returns {void}
     */
    const take = (yes: boolean): void => {
        const asker = waiting.current;
        if (!asker || asker.answered) {
            return;
        }
        asker.answered = true;
        whenGone().then(() => {
            // The window may have gone with it, and its no was given then.
            if (waiting.current === asker) {
                waiting.current = null;
                asker.give(yes);
            }
            return undefined;
        }).catch(notifyError);
        setAsked(null);
    };

    return {
        /**
         * Ask.
         *
         * @param {object} next What to say.
         * @returns {Promise} Resolves with whether the answer was yes; never rejects.
         */
        ask: (next) => {
            if (waiting.current) {
                return Promise.resolve(false);
            }
            return new Promise((resolve) => {
                waiting.current = {give: resolve, answered: false};
                setAsked(next);
            });
        },
        /**
         * Take the open one away.
         *
         * @returns {void}
         */
        drop: () => take(false),
        layer: asked ? createElement(Question, {labels, asked, onAnswer: take, onLostFocus}) : null,
        /**
         * Whether one is open.
         *
         * @returns {boolean} Whether it is.
         */
        open: () => waiting.current !== null,
    };
};
