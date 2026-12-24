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
 * Tests for what the window reads from core's form: whether somebody changed it, where an error is, what is sent.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {asModalform, editorsIn, firstRefused, hiddenValues, isChanged} from '../../src/hubv2/formdom';
import type {TinyEditor} from '../../src/hubv2/formdom';

/**
 * A form on the page.
 *
 * @param {string} html Its content.
 * @returns {HTMLFormElement} The form.
 */
const formOf = (html: string): HTMLFormElement => {
    document.body.innerHTML = `<form>${html}</form><input id="outside">`;
    return document.querySelector('form') as HTMLFormElement;
};

/**
 * An editor on a field.
 *
 * @param {string} id The field.
 * @param {boolean} dirty Whether it says it is dirty.
 * @param {boolean} undo Whether it has something to undo.
 * @returns {object} The editor.
 */
const editorOn = (id: string, dirty: boolean, undo: boolean): TinyEditor => ({
    getElement: () => document.getElementById(id) as HTMLElement,
    isDirty: () => dirty,
    undoManager: {hasUndo: () => undo},
});

describe('isChanged', () => {
    it('is false for a form nobody touched, its hidden fields read and its editor drawn', () => {
        const form = formOf('<input type="hidden" name="id" value="4"><textarea id="d"></textarea>');
        expect(isChanged(form, null, [])).toBe(false);
        expect(isChanged(form, hiddenValues(form), [editorOn('d', false, false)])).toBe(false);
        form.dataset.formDirty = 'false';
        expect(isChanged(form, null, [])).toBe(false);
    });

    it('is true once core says a field changed', () => {
        const form = formOf('<input name="shortname">');
        form.dataset.formDirty = 'true';
        expect(isChanged(form, null, [])).toBe(true);
    });

    it('sees what is typed in the field that still has the focus, and only in this form', () => {
        const form = formOf('<input id="name" name="shortname" value="Old">');
        const field = document.getElementById('name') as HTMLInputElement;
        field.focus();
        field.dataset.initialValue = 'Old';
        expect(isChanged(form, null, [])).toBe(false);
        field.value = 'New';
        expect(isChanged(form, null, [])).toBe(true);

        const outside = document.getElementById('outside') as HTMLInputElement;
        field.value = 'Old';
        outside.focus();
        outside.dataset.initialValue = '';
        outside.value = 'typed';
        expect(isChanged(form, null, [])).toBe(false);
    });

    it('sees an editor written in, also once it has saved its text to the field', () => {
        const form = formOf('<textarea id="d"></textarea>');
        expect(isChanged(form, null, [editorOn('d', true, false)])).toBe(true);
        expect(isChanged(form, null, [editorOn('d', false, true)])).toBe(true);
        expect(isChanged(form, null, [{getElement: () => form, isDirty: () => false}])).toBe(false);
    });

    it('sees a hidden field a script filled, but not a section opened or closed', () => {
        const form = formOf('<input type="hidden" name="scaleconfiguration" value="">'
            + '<input type="hidden" name="mform_isexpanded_id_general" value="1">');
        const before = hiddenValues(form);
        const [scale, section] = [...form.querySelectorAll('input')];
        section.value = '0';
        expect(isChanged(form, before, [])).toBe(false);
        scale.value = '[{"scaleid":2}]';
        expect(isChanged(form, before, [])).toBe(true);
        // Before the first press or key there is nothing to compare with.
        expect(isChanged(form, null, [])).toBe(false);
    });
});

describe('editorsIn', () => {
    afterEach(() => {
        delete (window as unknown as {tinyMCE?: unknown}).tinyMCE;
    });

    it('has none before TinyMCE is on the page, and only the form\'s own after', () => {
        const form = formOf('<textarea id="d"></textarea>');
        expect(editorsIn(form)).toEqual([]);
        const own = editorOn('d', false, false);
        (window as unknown as {tinyMCE: unknown}).tinyMCE = {get: () => [own, editorOn('outside', true, true)]};
        expect(editorsIn(form)).toEqual([own]);
    });
});

describe('firstRefused', () => {
    /**
     * Every element is drawn.
     *
     * @returns {boolean} True.
     */
    const all = (): boolean => true;

    it('is the control of the first field with an error, not the help beside its label', () => {
        const form = formOf('<div class="fitem"><input id="fine"></div>'
            + '<div class="fitem has-danger"><div class="form-label-addon"><a href="#" id="help"></a></div>'
            + '<input type="hidden" id="hidden"><input id="wrong"></div>'
            + '<div class="fitem has-danger"><input id="later"></div>');
        expect(firstRefused(form, all)?.id).toBe('wrong');
    });

    it('is the words of the error when the field has no control to focus', () => {
        const form = formOf('<div class="fitem has-danger"><input id="closed"><div class="form-control-feedback" id="words">'
            + 'No</div></div>');
        const words = firstRefused(form, () => false);
        expect(words?.id).toBe('words');
        expect(words).toHaveAttribute('tabindex', '-1');
    });

    it('is nothing when no field has an error', () => {
        expect(firstRefused(formOf('<div class="fitem"><input></div>'), all)).toBeNull();
    });
});

describe('asModalform', () => {
    it('writes every line end as CRLF, keeps the order and the repeated names, and leaves files out', () => {
        const data = new FormData();
        data.append('text', 'one\ntwo\r\nthree');
        data.append('pick[]', 'a');
        data.append('pick[]', 'b');
        data.append('file', new Blob(['x']), 'x.txt');
        data.append('last', '');
        asModalform(data);
        expect([...data.entries()]).toEqual([
            ['text', 'one\r\ntwo\r\nthree'], ['pick[]', 'a'], ['pick[]', 'b'], ['last', ''],
        ]);
    });
});
