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
 * The one message of the Learning plans tab, as MoveToast.tsx draws it: what was done, with "Undo" or with a way to it, or what
 * went wrong.
 *
 * There is one offer to undo, of the last thing done. It ends with another message, with any later write of the page (end()), and
 * as the message goes: after its time, or closed. What went wrong is the exception: until it is closed it stands over what is told
 * after it, or until who told it knows more (forget()). Nothing else is stored, and no message opens anything.
 *
 * What is long on its way is told too (wait()), for as long as it is.
 *
 * @module     local_dimensions/plans/usenotice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import type {Standing, Toast} from '../hubv2/usemoves';

/** What is told. */
export type Telling = {
    text: string,
    // What a screen reader is told beside the words, as the key that undoes it.
    more?: string,
    failed?: boolean,
    // What the message's button does: undo what it tells, or go to it, with the button's word. One of the two.
    undo?: () => void,
    way?: {word: string, go: () => void},
    // Gives the focus to what it is about, as its buttons go.
    back?: () => unknown,
};

/** The message, and what changes it. */
export type Notices = {
    toast: Toast | null,
    // It answers with the message's number, for forget(): what it said of what was not known is known now.
    tell: (telling: Telling) => number,
    forget: (serial: number) => void,
    // Say that something is long on its way; and that it is no longer.
    wait: (text: string) => void,
    waited: () => void,
    // Something is written: what was done before cannot be undone from here any more. It answers with the number of this write,
    // by which isLast() says whether nothing was written since: what was done before that is not told over what came after it.
    end: () => number,
    isLast: (write: number) => boolean,
    // The button of the message was pressed (MoveToast's onUndo); the person closed it; its time is up.
    press: () => void,
    close: () => void,
    told: () => void,
    // Undo the last thing done, by the key; answers whether there was anything to undo.
    undo: () => boolean,
};

/**
 * What goes wrong and is not closed, with a message's own words last. The same words are not kept twice.
 *
 * @param {object|null} toast The message.
 * @returns {Array} What stands over the next one.
 */
const standingOf = (toast: Toast | null): Standing[] => {
    if (!toast?.failed) {
        return toast?.standing ?? [];
    }
    const {serial, text, said} = toast;
    return [...toast.standing.filter((item) => item.said !== said), {serial, text, said, flight: null}];
};

/**
 * What is left once a message goes: what went wrong before it, as a message of its own.
 *
 * @param {object} toast The message.
 * @returns {object|null} The message, null for none.
 */
const leftOf = ({standing}: Toast): Toast | null => {
    const last = standing[standing.length - 1];
    return last ? {...last, failed: true, undo: false, standing: standing.slice(0, -1)} : null;
};

/**
 * The message.
 *
 * @param {Function} announce What says something to a screen reader (useannouncer.ts).
 * @returns {object} It, and what changes it. What changes it is the same on every draw, and `toast` is what is drawn now.
 */
export const useNotice = (announce: (message: string) => void): Notices => {
    const [toast, setToast] = useState<Toast | null>(null);
    const shown = useRef<Toast | null>(null);
    const way = useRef<(() => void) | null>(null);
    const count = useRef(0);
    const writes = useRef(0);
    const say = useRef(announce);
    useEffect(() => {
        say.current = announce;
    });

    const ways = useMemo((): Omit<Notices, 'toast'> => {
        /**
         * Show a message.
         *
         * @param {object|null} next The message, null for none.
         * @returns {void}
         */
        const post = (next: Toast | null): void => {
            shown.current = next;
            setToast(next);
        };
        /**
         * Do what the button does, once: the focus leaves it first, as it goes.
         *
         * @param {Function} run What it does.
         * @returns {void}
         */
        const take = (run: () => void): void => {
            const toast = shown.current as Toast;
            way.current = null;
            post(leftOf(toast));
            toast.notice?.back();
            run();
        };
        /**
         * What the last thing done is undone by, while it is offered.
         *
         * @returns {Function|null} It, null for nothing.
         */
        const offer = (): (() => void) | null => shown.current?.notice?.undo ?? null;
        return {
            /**
             * Tell something, in the place of what was told.
             *
             * @param {object} telling What.
             * @returns {number} The message's number.
             */
            tell: ({text, more, failed = false, undo, way: leads, back = () => undefined}) => {
                const said = more ? `${text} ${more}` : text;
                way.current = leads?.go ?? null;
                post({
                    text, said, failed, whole: true, serial: ++count.current, flight: null,
                    undo: undo !== undefined || leads !== undefined,
                    notice: {undo: undo ?? null, back: back as () => void, ...(leads ? {way: leads.word} : {})},
                    standing: standingOf(shown.current),
                });
                say.current(said);
                return count.current;
            },
            /**
             * Take a message away, wherever it stands.
             *
             * @param {number} serial Its number.
             * @returns {void}
             */
            forget: (serial) => {
                const {current: toast} = shown;
                if (toast?.serial === serial) {
                    post(leftOf(toast));
                } else if (toast?.standing.some((item) => item.serial === serial)) {
                    post({...toast, standing: toast.standing.filter((item) => item.serial !== serial)});
                }
            },
            /**
             * Say that something is long on its way.
             *
             * @param {string} text The words.
             * @returns {void}
             */
            wait: (text) => {
                way.current = null;
                post({text, said: text, failed: false, going: true, whole: true, serial: ++count.current, flight: null, undo: false,
                    standing: standingOf(shown.current)});
                say.current(text);
            },
            /**
             * It is no longer: what went wrong before is left.
             *
             * @returns {void}
             */
            waited: () => {
                if (shown.current?.going) {
                    post(leftOf(shown.current));
                }
            },
            /**
             * End the offer to undo; the words stay for their time.
             *
             * @returns {number} The number of the write that ends it.
             */
            end: () => {
                if (shown.current?.notice && offer()) {
                    post({...shown.current, undo: false, notice: {...shown.current.notice, undo: null}});
                }
                return ++writes.current;
            },
            /**
             * Whether nothing was written since.
             *
             * @param {number} write The number of a write.
             * @returns {boolean} Whether it is the last one.
             */
            isLast: (write) => write === writes.current,
            /**
             * Do what the message's button does.
             *
             * @returns {void}
             */
            press: () => {
                const run = offer() ?? way.current;
                if (run) {
                    take(run);
                }
            },
            /**
             * Close it, with what went wrong before.
             *
             * @returns {void}
             */
            close: () => {
                const back = shown.current?.notice?.back;
                way.current = null;
                post(null);
                back?.();
            },
            /**
             * Take what was told for long enough away.
             *
             * @returns {void}
             */
            told: () => {
                if (shown.current) {
                    way.current = null;
                    post(leftOf(shown.current));
                }
            },
            /**
             * Undo the last thing done.
             *
             * @returns {boolean} Whether there was anything to undo.
             */
            undo: () => {
                const run = offer();
                if (run) {
                    take(run);
                }
                return run !== null;
            },
        };
    }, []);
    return useMemo(() => ({toast, ...ways}), [toast, ways]);
};
