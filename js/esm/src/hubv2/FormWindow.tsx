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
 * A form of core's in a window of the workspace's, in place of core_form/modalform.
 *
 * The window is React's: its frame (Window.tsx), its buttons and the question before something typed is lost. The form
 * is core's, whatever fields a site has added to it: React draws one empty element for it, once, and never looks inside
 * (formhost.ts). Any class of core_form\dynamic_form can be shown; nothing here knows what it edits. What a form needs beside it,
 * as the window that configures a scale, its owner draws (`beside`), and what it says while it waits may be its owner's too
 * (`words`).
 *
 * What it is doing is said in one line that lives as long as it does: words put in the page together with the element
 * that announces them are often not read.
 *
 * @module     local_dimensions/hubv2/FormWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {load, notifyError} from './amd';
import {useAskToLeave} from './askleave';
import {clearRefusals, focusRefused} from './formdom';
import {hostForm} from './formhost';
import type {FormHost} from './formhost';
import {closing} from './formphase';
import type {Phase} from './formphase';
import {escapeHtml} from './html';
import {isRefusal, reasonOf} from './moves';
import {track} from './pending';
import type {Labels} from './strings';
import {tellOnceFree} from './untold';
import Window from './Window';

/**
 * What a form that takes long says of itself, in place of a save's words. What goes wrong is told in the window then, not in core's
 * dialogue over it, and in the page once the window is gone.
 */
export type FormWords = {
    // Said, and shown, from the press on.
    sending: string,
    // Once nobody has answered for a while.
    waiting: string,
    // What is asked before the window is left then.
    leavetitle: string,
    leave: string,
    // No answer came, or none ever will.
    lost: string,
    // It was refused after the window was left; the reason follows.
    refusedlate: string,
    // What takes the place of two of them when a check box of the form was ticked as it was sent: the box's name, and the words.
    ticked?: {box: string, waiting: string, leave: string},
};

/** The window's props. */
export type FormWindowProps = {
    labels: Labels,
    title: string,
    // The form's PHP class and its arguments, read once, as the window opens.
    formclass: string,
    args: Record<string, unknown>,
    // The section or the field to open the form at (formdom.placeNamed); its title has the focus when left out.
    section?: string,
    // What the footer offers beside its buttons.
    links?: ReactNode,
    // The word of the button that sends it, when that is not "Save changes".
    submit?: string,
    words?: FormWords,
    // Whether it is as tall as its fields, for a form of a few; and what is drawn while it is on its way, a row each.
    fits?: boolean,
    rows?: readonly string[],
    // What is drawn beside the window, over it, once the form's element is there: core draws the form in it anew after a refusal.
    // `ready` says that the form takes changes: one made while it is being saved would go with the window, unsaved.
    beside?: (host: HTMLElement, ready: boolean) => ReactNode,
    // The window is closed while nobody has answered a save; what it hands back is run once that save has ended, whichever way.
    onLeft?: () => () => void,
    // The form was saved, with what the server answered; the caller closes the window. It may come after onClose(), when
    // the person stopped waiting for it: `late` says so.
    onSaved: (answer: unknown, late: boolean) => void,
    // The person closed it, or the form could not be read.
    onClose: () => void,
    // The form could not be read; whether the caller said why. Whatever it leaves is told in the server's words.
    onUnread?: (error: unknown) => boolean,
    onLostFocus: () => void,
};

/** The rows drawn while a form is on its way: about those both of the workspace's forms begin with. An editor's is a tall one. */
const SKELETON = ['parent', 'name', 'idnumber', 'editor', 'scale', 'more'];

/**
 * What the window says of itself.
 *
 * Ready is said once the form that was on its way is there: after a refused save the focus is on the field to mend, and
 * what that says is what matters.
 *
 * @param {object} labels The labels.
 * @param {string} phase The form's phase.
 * @param {string} before The phase before it.
 * @param {object} words What the form says of a save, when it has words of its own.
 * @returns {string} The words, '' for nothing to say.
 */
export const statusOf = (labels: Labels, phase: Phase, before: Phase, words?: FormWords): string => {
    switch (phase) {
        case 'loading':
        case 'redrawing':
            return labels.hubv2_form_loading;
        case 'saving':
            return words?.sending ?? labels.hubv2_form_saving;
        case 'unanswered':
            return words?.waiting ?? labels.hubv2_form_unanswered;
        default:
            return before === 'loading' || before === 'redrawing' ? labels.hubv2_form_ready : '';
    }
};

/**
 * Say what went wrong, over whatever is shown.
 *
 * @param {*} reason What a request was rejected with.
 * @returns {void}
 */
const report = (reason: unknown): void => {
    notifyError(reason).catch(() => null);
};

/**
 * Say, in the page, that a save the person stopped waiting for was refused, or lost: its window is gone, and another one that is
 * open by then would take the message with it.
 *
 * @param {string} words What to say, as plain text.
 * @param {object} how More of the message's settings.
 * @returns {void}
 */
const sayLate = (words: string, how: {autohide?: boolean} = {}): void => {
    tellOnceFree(() => {
        load('local_dimensions/central/toast').then((toast) => toast.add(escapeHtml(words), {type: 'danger', ...how}))
            .catch(notifyError);
    });
};

/**
 * The words of a form that has its own, as they are once it was sent.
 *
 * @param {object|undefined} words The words, for a form that has any.
 * @param {boolean} ticked Whether the box they depend on was ticked.
 * @returns {object|undefined} The words to say.
 */
const wordsOf = (words: FormWords | undefined, ticked: boolean): FormWords | undefined =>
    (words?.ticked && ticked ? {...words, waiting: words.ticked.waiting, leave: words.ticked.leave} : words);

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const FormWindow = (props: FormWindowProps): ReactNode => {
    const {labels, title, links, submit, fits, rows = SKELETON, beside, onLostFocus} = props;
    const latest = useRef(props);
    latest.current = props;
    const place = useRef<HTMLDivElement>(null);
    const hosted = useRef<FormHost | null>(null);
    const asking = useRef(false);
    // Whether the box its words depend on was ticked as it was sent.
    const [ticked, setTicked] = useState(false);
    const words = wordsOf(props.words, ticked);
    const question = useAskToLeave(labels, words && {title: words.leavetitle, body: words.leave});
    // Run once a save that was left without an answer has ended.
    const ended = useRef<(() => void) | null>(null);
    const [host, setHost] = useState<HTMLElement | null>(null);
    // Why the last save came to nothing, when the window tells it.
    const [failure, setFailure] = useState('');
    const alert = useRef<HTMLDivElement>(null);
    const [phase, setPhase] = useState<Phase>('loading');
    const before = useRef<Phase>('loading');
    const [status, setStatus] = useState('');

    // After the element is in the page, and after each change of phase: a change is what is read.
    useEffect(() => {
        setStatus(statusOf(labels, phase, before.current, wordsOf(latest.current.words, ticked)));
        before.current = phase;
    }, [labels, phase]);

    // It stands over the fields, which may have been scrolled.
    useEffect(() => {
        alert.current?.scrollIntoView?.({block: 'nearest'});
    }, [failure]);

    useEffect(() => {
        let gone = false;
        const opening = document.activeElement;
        let at: Phase = 'loading';
        /**
         * Take note that a save nobody waits for has ended.
         *
         * @returns {void}
         */
        const end = (): void => {
            ended.current?.();
            ended.current = null;
        };
        /**
         * Tell why a save came to nothing, over the fields or, once the window was left, in the page.
         *
         * @param {string} here What to say in the window.
         * @param {string} late What to say after it.
         * @returns {void}
         */
        const tellFailure = (here: string, late: string): void => {
            if (gone) {
                sayLate(late, {autohide: false});
            } else {
                setFailure(here);
            }
        };
        /**
         * Draw the form with core's modules, and open it at its section.
         *
         * @returns {Promise} Resolves once it is drawn.
         */
        const draw = async(): Promise<void> => {
            const [DynamicForm, checker] = await Promise.all([load('core_form/dynamicform'), load('core_form/changechecker')]);
            if (gone || !place.current) {
                return;
            }
            const {formclass, args, section} = latest.current;
            hosted.current = hostForm(place.current, {DynamicForm, checker}, {formclass, args}, {
                /**
                 * Take the form's phase. An answer that comes under the question whether to wait for it takes the question's place;
                 * the field it is about had no focus to take under it.
                 *
                 * @param {string} next The phase.
                 * @returns {void}
                 */
                phase: (next) => {
                    setPhase(next);
                    // As it is sent, once: the form that comes back refused is drawn while it is still being saved.
                    if (next === 'saving' && at !== 'saving' && latest.current.words && place.current) {
                        const {box} = latest.current.words.ticked ?? {};
                        setFailure('');
                        setTicked(box !== undefined
                            && place.current.querySelector(`input[type="checkbox"][name="${box}"]:checked`) !== null);
                        clearRefusals(place.current);
                    }
                    at = next;
                    if (next === 'ready') {
                        question.answered().then((wasopen) => {
                            const form = wasopen ? place.current?.querySelector('form') : null;
                            return form && focusRefused(form);
                        }).catch(notifyError);
                    }
                },
                /**
                 * Hand the server's answer on.
                 *
                 * @param {*} answer The answer.
                 * @returns {void}
                 */
                saved: (answer) => {
                    end();
                    latest.current.onSaved(answer, gone);
                },
                /**
                 * Tell why a save came to nothing: the server's own words, or that nobody knows.
                 *
                 * @param {*} error What the request was rejected with.
                 * @returns {void}
                 */
                failed: (error) => {
                    const {words: own} = latest.current;
                    end();
                    if (!own) {
                        report(error);
                    } else if (!isRefusal(error)) {
                        tellFailure(own.lost, own.lost);
                    } else {
                        tellFailure(reasonOf(error), `${own.refusedlate} ${reasonOf(error)}`);
                    }
                },
                /**
                 * Say that what the person stopped waiting for was not saved, and why when the form has words of its own.
                 *
                 * @param {string} reason What the refused form says first.
                 * @returns {void}
                 */
                refusedlate: (reason) => {
                    const {words: own} = latest.current;
                    end();
                    if (own) {
                        sayLate(`${own.refusedlate} ${reason}`.trim(), {autohide: false});
                    } else {
                        sayLate(labels.hubv2_form_refusedlate);
                    }
                },
            });
            await hosted.current.drawn;
            if (!gone) {
                setHost(place.current);
            }
            // Not from whoever has moved on in the window meanwhile.
            if (section && !gone && document.activeElement === opening) {
                hosted.current?.openAt(section);
            }
        };
        track('form', draw())
            .catch((error: unknown) => {
                if (!gone) {
                    latest.current.onClose();
                    if (!latest.current.onUnread?.(error)) {
                        report(error);
                    }
                }
            });
        return () => {
            gone = true;
            hosted.current?.stop();
        };
    // What is read of the props is read once, as the window opens, or through `latest`.
    }, []);

    /**
     * Close the window and give up what the form holds.
     *
     * @returns {void}
     */
    const leave = (): void => {
        if (hosted.current?.phase() === 'unanswered') {
            ended.current = latest.current.onLeft?.() ?? null;
        }
        hosted.current?.forget();
        latest.current.onClose();
    };

    /**
     * Ask whether to lose what was changed, or to stop waiting for a save, once, and close if so.
     *
     * @param {boolean} unanswered Whether a save is out that nobody answered.
     * @returns {Promise} Resolves once answered.
     */
    const ask = async(unanswered: boolean): Promise<void> => {
        asking.current = true;
        try {
            if (await question.ask(unanswered)) {
                leave();
            }
        } finally {
            asking.current = false;
        }
    };

    /**
     * Take a wish to close: Escape, the cross or Cancel.
     *
     * @returns {void}
     */
    const dismiss = (): void => {
        const form = hosted.current;
        const answer = closing(form?.phase() ?? 'loading', asking.current, form?.changed() ?? false);
        if (answer === 'close') {
            leave();
        } else if (answer !== 'stay') {
            ask(answer === 'askunanswered').catch(notifyError);
        }
    };

    // Said and not done with `disabled`: a button disabled under the focus would drop it on the page's body.
    const saving = phase === 'saving' ? true : undefined;
    const sent = phase === 'saving' || phase === 'unanswered';
    const isshown = phase === 'unanswered' || (sent && words !== undefined);
    const frame = (
        <Window labels={labels} title={title} busy={phase === 'saving'} fits={fits} width={fits ? 'medium' : undefined}
            onDismiss={dismiss} onLostFocus={onLostFocus}
            foot={(
                <>
                    {links}
                    <span className={isshown ? 'local-dimensions-hubv2-window-status' : 'visually-hidden'}
                        role="status">{status}</span>
                    <button type="button" className="btn btn-outline-secondary" aria-disabled={saving} onClick={dismiss}>
                        {labels['core:cancel']}
                    </button>
                    <button type="button" className="btn btn-primary" aria-disabled={phase === 'ready' ? undefined : true}
                        onClick={() => hosted.current?.submit()}>
                        {sent ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
                        {submit ?? labels['core:savechanges']}
                    </button>
                </>
            )}>
            {failure ? <div ref={alert} className="alert alert-danger" role="alert">{failure}</div> : null}
            {phase === 'loading' ? (
                <div className="local-dimensions-sk local-dimensions-hubv2-window-sk" aria-hidden="true">
                    {rows.map((row) => (
                        <span key={row} className="local-dimensions-hubv2-window-skrow">
                            <span className="local-dimensions-hubv2-window-sklabel">
                                <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                            </span>
                            <span className={`local-dimensions-sk-block local-dimensions-hubv2-window-skfield${
                                row === 'editor' ? ' local-dimensions-hubv2-window-skfield--tall' : ''}`} />
                        </span>
                    ))}
                </div>
            ) : null}
            {/* Core's from here on. The class is the one core_form/modalform gives a dialogue with a form, which the
                plugin's and the themes' rules for such a form are written for. */}
            <div ref={place} className="modal-form-dialogue" />
        </Window>
    );
    return <>{frame}{host && beside ? beside(host, phase === 'ready') : null}{question.layer}</>;
};

export default FormWindow;
