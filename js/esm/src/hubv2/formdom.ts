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
 * What the window around one of core's forms reads from the form's own markup, and the one thing it writes back: the
 * line ends of what is sent.
 *
 * Whether somebody changed something is core_form/changechecker's answer for this form alone (its own question,
 * isAnyWatchedFormDirty(), is about every form of the page), with what it cannot see: an editor whose text was saved to
 * its field as it lost the focus, and a field a script filled for the person without a word, as "Configure scale" fills
 * a hidden one and the calendar the three selects of a date.
 *
 * @module     local_dimensions/hubv2/formdom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The part of a TinyMCE editor that tells whether somebody wrote in it; undoManager is missing until it is drawn. */
export type TinyEditor = {
    getElement: () => HTMLElement,
    isDirty: () => boolean,
    undoManager?: {hasUndo: () => boolean},
};

/** What takes the focus inside a field of core's. */
const CONTROL = 'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), '
    + 'button:not([disabled]), a[href], [tabindex="0"]';

/** Hidden fields in which core's form keeps what it shows: which sections are open, whether "Show more" is. */
const DISPLAY_FIELDS = /^mform_/;

/**
 * The TinyMCE editors of a form. Another editor writes in its field itself, and the field reports the change.
 *
 * @param {HTMLElement} form The form.
 * @returns {Array} Its editors; none before TinyMCE has loaded.
 */
export const editorsIn = (form: HTMLElement): TinyEditor[] => {
    const tiny = (window as unknown as {tinyMCE?: {get?: () => TinyEditor[]}}).tinyMCE;
    return (tiny?.get?.() ?? []).filter((editor) => form.contains(editor.getElement()));
};

/**
 * The values of the fields core's scripts fill without reporting a change: the hidden ones, but for those that keep what
 * the form shows, and the selects.
 *
 * @param {HTMLElement} form The form.
 * @returns {string} The values, to be compared with a later reading.
 */
export const quietValues = (form: HTMLElement): string =>
    JSON.stringify([...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[type="hidden"], select')]
        .filter((field) => !DISPLAY_FIELDS.test(field.name))
        .map((field) => [field.name, field instanceof HTMLSelectElement
            ? [...field.options].filter((option) => option.selected).map((option) => option.value) : field.value]));

/**
 * Whether the field that has the focus holds something typed since it got it: it reports a change only as it loses
 * the focus, and Escape is pressed before that. The value it had is the one changechecker keeps on it.
 *
 * @param {HTMLElement} form The form.
 * @returns {boolean} Whether it does.
 */
const typing = (form: HTMLElement): boolean => {
    const active = document.activeElement;
    if (!(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement)) {
        return false;
    }
    const before = active.dataset.initialValue;
    return form.contains(active) && before !== undefined && before !== active.value;
};

/**
 * Whether somebody changed something in a form since it was drawn.
 *
 * @param {HTMLElement} form The form, watched by core_form/changechecker.
 * @param {string|null} quiet The quiet fields' values at the first press or key in the form; null before it.
 * @param {Array} editors The form's editors.
 * @returns {boolean} Whether somebody did.
 */
export const isChanged = (form: HTMLElement, quiet: string | null, editors: TinyEditor[]): boolean =>
    form.dataset.formDirty === 'true'
    || typing(form)
    || (quiet !== null && quiet !== quietValues(form))
    || editors.some((editor) => editor.isDirty() || editor.undoManager?.hasUndo() === true);

/**
 * Whether an element is drawn, a closed section's content being none.
 *
 * @param {HTMLElement} element The element.
 * @returns {boolean} Whether it is.
 */
const isDrawn = (element: HTMLElement): boolean => element.getClientRects().length > 0;

/**
 * Where the focus goes once the server refused the values: the control of the first field with an error, never the
 * help button beside its label; an error of a field without a control takes it itself.
 *
 * @param {HTMLElement} form The form as the server drew it again.
 * @param {Function} drawn Whether an element is drawn.
 * @returns {HTMLElement|null} What to focus, null when no field has an error.
 */
export const firstRefused = (form: HTMLElement, drawn: (element: HTMLElement) => boolean = isDrawn): HTMLElement | null => {
    const field = form.querySelector<HTMLElement>('.fitem.has-danger');
    if (!field) {
        return null;
    }
    const control = [...field.querySelectorAll<HTMLElement>(CONTROL)]
        .find((element) => !element.closest('.form-label-addon') && drawn(element));
    if (control) {
        return control;
    }
    const words = field.querySelector<HTMLElement>('.form-control-feedback');
    words?.setAttribute('tabindex', '-1');
    return words;
};

/** The attribute that keeps what a control was described by before a refusal was added to it. */
const DESCRIBED = 'data-described';

/**
 * Send the focus to what the server refused, with the reason read after its name. Core's file picker is a button with no word of
 * it: whoever hears the button alone does not know that anything was refused.
 *
 * Never by aria-invalid, which would keep core from sending the form.
 *
 * @param {HTMLElement} form The form as the server drew it again.
 * @param {Function} drawn Whether an element is drawn.
 * @returns {HTMLElement|null} What has the focus, null when no field has an error.
 */
export const focusRefused = (form: HTMLElement, drawn?: (element: HTMLElement) => boolean): HTMLElement | null => {
    const control = firstRefused(form, drawn);
    const words = control?.closest('.fitem')?.querySelector('.form-control-feedback');
    if (control && words && words !== control && words.id !== '') {
        const before = control.getAttribute('aria-describedby') ?? '';
        if (!before.split(' ').includes(words.id)) {
            control.setAttribute(DESCRIBED, before);
            control.setAttribute('aria-describedby', `${before} ${words.id}`.trim());
        }
    }
    control?.focus();
    return control;
};

/**
 * The first thing a refused form says, for whoever has no form to read it in any more.
 *
 * @param {string} html The form as the server drew it again. It is read in a document of its own, which runs and fetches nothing.
 * @returns {string} The words, as plain text; '' for none.
 */
export const refusalIn = (html: string): string =>
    [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.form-control-feedback')]
        .map((words) => (words.textContent ?? '').replace(/\s+/g, ' ').trim()).find((words) => words !== '') ?? '';

/**
 * Take back what a form was refused for, as it is sent again: for the minutes that takes, the words of the time before would stand
 * beside it.
 *
 * @param {HTMLElement} form The form.
 * @returns {void}
 */
export const clearRefusals = (form: HTMLElement): void => {
    form.querySelectorAll<HTMLElement>('.fitem.has-danger').forEach((field) => {
        field.classList.remove('has-danger');
        field.querySelectorAll('.is-invalid').forEach((control) => control.classList.remove('is-invalid'));
        field.querySelectorAll<HTMLElement>('.form-control-feedback').forEach((words) => {
            words.textContent = '';
            words.style.display = '';
        });
        field.querySelectorAll(`[${DESCRIBED}]`).forEach((control) => {
            const before = control.getAttribute(DESCRIBED) ?? '';
            control.removeAttribute(DESCRIBED);
            if (before === '') {
                control.removeAttribute('aria-describedby');
            } else {
                control.setAttribute('aria-describedby', before);
            }
        });
    });
};

/**
 * Where a form is opened at: a section of it, or one of its fields, which stands for the place it is in. A custom field's
 * section has no name to go by, so its first field names it.
 *
 * The focus goes to the first control that takes it, from the section's or the field's own on: the scale of a structure
 * in use is a select that takes none, and the button to configure it follows.
 *
 * @param {HTMLElement} form The form.
 * @param {string} name The name of a section's header or of a field.
 * @param {Function} drawn Whether an element is drawn.
 * @returns {object|null} The place, the control in it, and the button that opens its section when that is closed; null
 *     when the form has no such place.
 */
export const placeNamed = (form: HTMLElement, name: string, drawn: (element: HTMLElement) => boolean = isDrawn):
    {place: HTMLElement, control: () => HTMLElement | null, opener: HTMLElement | null} | null => {
    // Core gives a section's element its header's name, as id_<name>, and a random end to every id of such a form.
    const section = [...form.querySelectorAll<HTMLElement>('fieldset[id]')]
        .find(({id}) => id === `id_${name}` || (id.startsWith(`id_${name}_`) && !id.slice(name.length + 4).includes('_')));
    const field = [...form.querySelectorAll<HTMLElement>('[name]')].find((element) => element.getAttribute('name') === name);
    const place = section ?? field?.closest<HTMLElement>('.fitem') ?? null;
    if (!place) {
        return null;
    }
    const toggle = place.closest('fieldset')?.querySelector<HTMLElement>('.fheader[aria-expanded="false"]') ?? null;
    return {
        place,
        opener: toggle,
        /**
         * The control the focus goes to, asked for once the section is open.
         *
         * @returns {HTMLElement|null} The control.
         */
        control: () => {
            const all = [...form.querySelectorAll<HTMLElement>('*')];
            // Past the section's header, which has a button and may have a help of its own, and past what stands before the field
            // in its line, as a colour's swatch does once it is drawn.
            const from = (section ? section.querySelector<HTMLElement>('.fcontainer') : field) ?? place;
            return all.slice(all.indexOf(from)).find((element) => element.matches(CONTROL)
                && !element.closest('.form-label-addon') && drawn(element)) ?? null;
        },
    };
};

/**
 * Hold a field in view, and the focus on it, while the form still grows: the editors are drawn after the form, and
 * push down what is under them. The person's first press, key or turn of the wheel lets go.
 *
 * @param {HTMLElement} form The form.
 * @param {HTMLElement} field The field that has the focus.
 * @param {HTMLElement} place What to show from its top; the field itself, wherever it is in view, when left out.
 * @returns {Function} Lets go.
 */
export const keepInView = (form: HTMLElement, field: HTMLElement, place: HTMLElement | null = null): (() => void) => {
    if (typeof ResizeObserver === 'undefined') {
        return (): void => undefined;
    }
    const observer = new ResizeObserver(() => {
        // An editor drawn over its field takes the field away, and the focus with it.
        const target = document.getElementById(`${field.id}_ifr`) ?? field;
        if (document.activeElement === document.body) {
            target.focus({preventScroll: true});
        }
        (place ?? target).scrollIntoView({block: place ? 'start' : 'nearest'});
    });
    const letgo = new AbortController();
    /**
     * Stop holding.
     *
     * @returns {void}
     */
    const stop = (): void => {
        observer.disconnect();
        letgo.abort();
    };
    observer.observe(form);
    ['pointerdown', 'keydown', 'wheel'].forEach((type) =>
        document.addEventListener(type, stop, {capture: true, passive: true, signal: letgo.signal}));
    return stop;
};

/**
 * Give what is about to be sent the line ends and the fields core_form/modalform sends.
 *
 * It serialises with jQuery, which writes every line end as CRLF and leaves file inputs out; core_form/dynamicform
 * reads a FormData, where a line ends in LF and a file input is an entry. Without this the same text would be stored
 * differently by the hub's two views.
 *
 * @param {FormData} data What the form gathered, changed in place.
 * @returns {void}
 */
export const asModalform = (data: FormData): void => {
    const entries = [...data.entries()];
    entries.forEach(([name]) => data.delete(name));
    entries.forEach(([name, value]) => {
        if (typeof value === 'string') {
            data.append(name, value.replace(/\r?\n/g, '\r\n'));
        }
    });
};
