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
 * Core's form inside an element the workspace drew: core_form/dynamicform draws, validates and saves it, and this
 * module gives it what core_form/modalform gives a form in a dialogue.
 *
 * - One save at a time, and one no-submit button at a time.
 * - What was typed survives a refusal, and so does the knowledge that it was typed: the server draws a new form, which
 *   core_form/changechecker takes for untouched.
 * - After a refusal of the server the focus goes to the field it is about; before one, core's validation sends it.
 * - A failed request frees the form's own buttons, which dynamicform leaves disabled.
 * - The same values are sent (formdom.asModalform).
 * - The help icons work as in a dialogue of core's.
 * - While a save is out the page still asks before it is left: core takes the form for saved as it is sent, and an
 *   expired session sends the page to the login without an answer.
 *
 * Nothing here knows React: the element is the caller's, and its content core's.
 *
 * @module     local_dimensions/hubv2/formhost
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ChangeCheckerModule, DynamicFormModule} from './amd';
import {
    asModalform, editorsIn, firstRefused, isChanged, keepInView, placeNamed, quietValues, refusalIn,
} from './formdom';
import {PATIENCE, nextPhase, takes} from './formphase';
import type {Happening, Phase} from './formphase';

/** Core's modules that draw the form and watch it. */
export type FormModules = {DynamicForm: DynamicFormModule, checker: ChangeCheckerModule};

/** What the window is told. */
export type FormListener = {
    phase: (phase: Phase) => void,
    // The form was saved; what its process_dynamic_submission() answered.
    saved: (answer: unknown) => void,
    // A request of the form was lost or refused; the form stays as it is.
    failed: (error: unknown) => void,
    // The server refused the values after the window was let go of: nobody sees its form, nor what it says first.
    refusedlate: (reason: string) => void,
};

/** A form being shown. */
export type FormHost = {
    phase: () => Phase,
    // Settles once the form is drawn; rejects when it could not be read.
    drawn: Promise<unknown>,
    // Save, as a press on the form's own submit button would.
    submit: () => void,
    // Whether closing now would lose something.
    changed: () => boolean,
    // Open the form at a section or a field, and give it the focus; false when it has no such place.
    openAt: (name: string) => boolean,
    // Tell core the values are given up, so neither the page nor the editor's draft keeps them.
    forget: () => void,
    // Let go of the element.
    stop: () => void,
};

/** What core/modal dispatches once a dialogue's body is drawn; theme_boost sets up the help icons in it then. */
const BODY_RENDERED = 'core/modal:bodyRendered';

/**
 * Show a form.
 *
 * @param {HTMLElement} host The element whose content becomes core's.
 * @param {object} modules Core's modules.
 * @param {object} request The form's PHP class and its arguments, as modalform takes them.
 * @param {object} tell What the window is told.
 * @returns {object} The form.
 */
export const hostForm = (host: HTMLElement, modules: FormModules, request: {formclass: string, args: Record<string, unknown>},
    tell: FormListener): FormHost => {
    const {DynamicForm, checker} = modules;
    const core = new DynamicForm(host, request.formclass);
    let phase: Phase = 'loading';
    let form: HTMLFormElement | null = null;
    // Whether a form drawn before this one held changes that are not saved.
    let carried = false;
    let quiet: string | null = null;
    let patience: number | undefined;
    let stopped = false;
    let pressed = '';
    // What a form refused after the window was let go of says first.
    let unread = '';
    let letgo: (() => void) | null = null;

    /**
     * Take what happened, and tell the window the phase it leads to.
     *
     * @param {string} happening What happened.
     * @returns {void}
     */
    const happen = (happening: Happening): void => {
        phase = nextPhase(phase, happening);
        window.clearTimeout(patience);
        if (phase === 'saving') {
            patience = window.setTimeout(() => happen('waited'), PATIENCE);
        }
        tell.phase(phase);
    };

    /**
     * Whether closing now would lose something.
     *
     * @returns {boolean} Whether it would.
     */
    const changed = (): boolean => carried || (form !== null && isChanged(form, quiet, editorsIn(form)));

    /**
     * Have the page's own question on leaving ask about a form again: core takes one that was sent for saved, and
     * asks about no form of the page while it does.
     *
     * @returns {void}
     */
    const watchAgain = (): void => {
        if (form) {
            checker.resetFormDirtyState(form);
            if (carried) {
                checker.markFormAsDirty(form);
            }
        }
    };

    /**
     * Take the form core has just drawn, once: the first, or one that takes the place of another.
     *
     * @returns {void}
     */
    const onDrawn = (): void => {
        const next = host.querySelector('form');
        if (!next || next === form) {
            return;
        }
        if (form) {
            checker.resetFormDirtyState(form);
        }
        const redrawn = phase === 'redrawing';
        form = next;
        quiet = null;
        checker.watchForm(form);
        watchAgain();
        host.dispatchEvent(new CustomEvent(BODY_RENDERED, {bubbles: true}));
        happen('drawn');
        if (redrawn) {
            // The button pressed went with the form it was in.
            [...form.querySelectorAll<HTMLElement>('[name]')].find((field) => field.getAttribute('name') === pressed)?.focus();
        }
    };

    const observer = new MutationObserver(onDrawn);
    observer.observe(host, {childList: true});

    // The quiet fields are read as the person begins, after the form's own scripts have filled them.
    ['pointerdown', 'keydown'].forEach((type) => host.addEventListener(type, () => {
        if (quiet === null && form) {
            quiet = quietValues(form);
        }
    }, true));

    /**
     * Undo what core's own listener on the document has just done to the form being sent (watchAgain). On the window: it
     * hears the event after the document, whichever of the two listened first.
     *
     * @param {Event} event The form's submit.
     * @returns {void}
     */
    const onSent = (event: Event): void => {
        if (event.target === form && phase === 'saving') {
            watchAgain();
        }
    };
    window.addEventListener('submit', onSent);

    host.addEventListener('formdata', (event) => asModalform((event as FormDataEvent).formData));

    host.addEventListener(core.events.SUBMIT_BUTTON_PRESSED, (event) => {
        if (!takes(phase, 'submit')) {
            event.preventDefault();
            return;
        }
        letgo?.();
        carried = changed();
        happen('submit');
    });

    host.addEventListener(core.events.NOSUBMIT_BUTTON_PRESSED, (event) => {
        if (!takes(phase, 'nosubmit')) {
            event.preventDefault();
            return;
        }
        carried = changed();
        pressed = ((event as CustomEvent).detail as Element | null)?.getAttribute('name') ?? '';
        happen('nosubmit');
    });

    host.addEventListener(core.events.CLIENT_VALIDATION_ERROR, () => {
        watchAgain();
        happen('refused');
    });

    host.addEventListener(core.events.SERVER_VALIDATION_ERROR, () => {
        if (stopped) {
            tell.refusedlate(unread);
            return;
        }
        // Dynamicform has drawn the new form by now, and the observer has not been told yet.
        onDrawn();
        happen('refused');
        const field = form ? firstRefused(form) : null;
        if (form && field) {
            field.focus();
            letgo = keepInView(form, field);
        }
    });

    host.addEventListener(core.events.ERROR, (event) => {
        // Prevented: core would show the exception itself, a lost connection included.
        event.preventDefault();
        core.enableButtons();
        watchAgain();
        happen('failed');
        tell.failed((event as CustomEvent).detail);
    });

    host.addEventListener(core.events.FORM_SUBMITTED, (event) => {
        // Prevented: core would empty the element, which goes with its window.
        event.preventDefault();
        window.clearTimeout(patience);
        tell.saved((event as CustomEvent).detail);
    });

    return {
        /**
         * The form's phase now, ahead of the window's next drawing.
         *
         * @returns {string} The phase.
         */
        phase: () => phase,
        drawn: core.load(request.args),
        /**
         * Ask for a save. An event and not requestSubmit(), which would put the browser's own validation in front of
         * core's; modalform does not either.
         *
         * @returns {void}
         */
        submit: () => {
            if (takes(phase, 'submit')) {
                form?.dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));
            }
        },
        changed,
        /**
         * Open the form at a place, once: its section opened, the place brought into view and held there while the
         * editors above it are drawn, the focus on its first control.
         *
         * @param {string} name The name of a section or a field.
         * @returns {boolean} Whether the form has such a place.
         */
        openAt: (name) => {
            const found = form ? placeNamed(form, name) : null;
            if (!form || !found) {
                return false;
            }
            found.opener?.click();
            const control = found.control();
            control?.focus({preventScroll: true});
            found.place.scrollIntoView({block: 'start'});
            letgo?.();
            letgo = control ? keepInView(form, control, found.place) : null;
            return true;
        },
        /**
         * Give the values up.
         *
         * @returns {void}
         */
        forget: () => {
            if (form) {
                core.notifyResetFormChanges();
            }
        },
        /**
         * Let go of the element. An answer still on its way would draw a form nobody sees, and its scripts would look
         * for its fields in the page. What it says is still told: a save the person stopped waiting for may go through.
         *
         * @returns {void}
         */
        stop: () => {
            stopped = true;
            observer.disconnect();
            letgo?.();
            window.clearTimeout(patience);
            window.removeEventListener('submit', onSent);
            /**
             * Draw nothing, and keep what it would have said.
             *
             * @param {object} answer The form as the server drew it, for the first time or again.
             * @returns {null} Nothing.
             */
            core.updateForm = (answer): null => {
                unread = refusalIn(answer?.html ?? '');
                return null;
            };
        },
    };
};
