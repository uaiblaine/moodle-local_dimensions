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

import {
    asModalform, clearRefusals, editorsIn, firstRefused, focusRefused, isChanged, placeNamed, quietValues, refusalIn,
} from '../../src/hubv2/formdom';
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
        expect(isChanged(form, quietValues(form), [editorOn('d', false, false)])).toBe(false);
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
        const before = quietValues(form);
        const [scale, section] = [...form.querySelectorAll('input')];
        section.value = '0';
        expect(isChanged(form, before, [])).toBe(false);
        scale.value = '[{"scaleid":2}]';
        expect(isChanged(form, before, [])).toBe(true);
        // Before the first press or key there is nothing to compare with.
        expect(isChanged(form, null, [])).toBe(false);
    });
});

describe('a select a script sets', () => {
    it('counts, though it reports no change, as the days of core\'s calendar do not', () => {
        const form = formOf('<select name="review[day]"><option value="1">1</option><option value="2">2</option></select>'
            + '<select name="mform_x"><option value="1">1</option><option value="2">2</option></select>');
        const before = quietValues(form);
        const [day, shown] = [...form.querySelectorAll('select')];
        shown.selectedIndex = 1;
        expect(isChanged(form, before, [])).toBe(false);
        day.selectedIndex = 1;
        expect(isChanged(form, before, [])).toBe(true);
    });
});

describe('placeNamed', () => {
    /**
     * Every element is drawn.
     *
     * @returns {boolean} True.
     */
    const all = (): boolean => true;
    const html = '<input id="name" name="shortname">'
        + '<fieldset id="id_scale_x_Ab12"><input id="other"></fieldset>'
        + '<fieldset id="id_scale_Ab12"><div class="ftoggler">'
        + '<a class="fheader" aria-expanded="false" href="#" id="open"></a></div>'
        + '<div class="fcontainer"><div class="fitem" id="row"><div class="form-label-addon"><a href="#" id="help"></a></div>'
        + '<select name="scaleid" id="scale" disabled></select></div>'
        + '<div class="fitem"><button type="button" id="configure"></button></div></div></fieldset>'
        + '<fieldset id="id_open_Zz9"><a class="fheader" aria-expanded="true" href="#"></a>'
        + '<div class="fcontainer"><input name="colour" id="colour"></div></fieldset>';

    it('finds a section by its header\'s name, with the button that opens it and its first control', () => {
        const found = placeNamed(formOf(html), 'scale', all);
        expect(found?.place.id).toBe('id_scale_Ab12');
        expect(found?.opener?.id).toBe('open');
        // Not the button of the header, nor the help, nor a select that takes no focus.
        expect(found?.control()?.id).toBe('configure');
    });

    it('finds a field and the section it is in, closed or open', () => {
        const form = formOf(html);
        const found = placeNamed(form, 'scaleid', all);
        expect(found?.place.id).toBe('row');
        expect(found?.opener?.id).toBe('open');
        expect(found?.control()?.id).toBe('configure');
        (document.getElementById('scale') as HTMLSelectElement).disabled = false;
        expect(found?.control()?.id).toBe('scale');
        expect(placeNamed(form, 'colour', all)).toBeNull();
        expect(placeNamed(form, 'open', all)?.opener).toBeNull();
        expect(placeNamed(form, 'open', all)?.control()?.id).toBe('colour');
    });

    it('gives the focus to the field and not to what stands before it in its line', () => {
        const form = formOf('<div class="fitem" id="line"><input type="color" id="swatch"><input name="colour" id="colour"></div>');
        const found = placeNamed(form, 'colour', all);
        expect(found?.place.id).toBe('line');
        expect(found?.control()?.id).toBe('colour');
    });

    it('is nothing for a name the form does not have', () => {
        expect(placeNamed(formOf(html), 'appearance', all)).toBeNull();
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

describe('focusRefused', () => {
    const all = (): boolean => true;
    // Core's file picker, as its template and core_renderer::render_file_picker() draw it once refused, and a text field.
    const PICKER = '<div class="fitem has-danger"><fieldset><legend>CSV file</legend>'
        + '<input type="button" class="fp-btn-choose" value="Choose a file..."></fieldset>'
        + '<div class="form-control-feedback invalid-feedback" id="id_error_importfile">Already here.</div></div>';
    const NAME = '<div class="fitem has-danger"><input id="name" aria-label="Name" aria-describedby="id_error_name">'
        + '<div class="form-control-feedback invalid-feedback" id="id_error_name">Taken.</div></div>';

    it('has the reason read after a button that says nothing of it, and takes it back as the form is sent again', () => {
        const form = formOf(PICKER);
        const button = form.querySelector('.fp-btn-choose') as HTMLElement;
        expect(focusRefused(form, all)).toBe(button);
        expect(button).toHaveFocus();
        expect(button).toHaveAccessibleDescription('Already here.');
        // By this attribute core would refuse to send the form.
        expect(button).not.toHaveAttribute('aria-invalid');
        clearRefusals(form);
        expect(button).not.toHaveAttribute('aria-describedby');
        const described = formOf(PICKER.replace('class="fp-', 'aria-describedby="outside" class="fp-'));
        const other = focusRefused(described, all);
        expect(other).toHaveAttribute('aria-describedby', 'outside id_error_importfile');
        clearRefusals(described);
        expect(other).toHaveAttribute('aria-describedby', 'outside');
    });

    it('leaves a control that core has described as it is, and a field with none its words', () => {
        const form = formOf(NAME);
        expect(focusRefused(form, all)).toHaveAttribute('aria-describedby', 'id_error_name');
        clearRefusals(form);
        expect(form.querySelector('#name')).toHaveAttribute('aria-describedby', 'id_error_name');
        const words = focusRefused(formOf(PICKER), () => false);
        expect([words?.id, words?.hasAttribute('aria-describedby')]).toEqual(['id_error_importfile', false]);
        expect(focusRefused(formOf('<div class="fitem"><input></div>'), all)).toBeNull();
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

describe('refusalIn', () => {
    it('is the first thing the form says, as text, and nothing of it is run or fetched', () => {
        const ran = jest.fn();
        (window as unknown as {ran: () => void}).ran = ran;
        const page = document.body.innerHTML;
        expect(refusalIn('<form><div class="form-control-feedback"> </div><img src="x" onerror="ran()"><script>ran()</script>'
            + '<div class="form-control-feedback">\n  Taken: A &amp;amp; B\n  here </div>'
            + '<div class="form-control-feedback">Two</div></form>'))
            .toBe('Taken: A &amp; B here');
        expect(refusalIn('<form><div class="form-control-feedback"></div></form>')).toBe('');
        expect([ran.mock.calls, document.body.innerHTML]).toEqual([[], page]);
    });
});

describe('clearRefusals', () => {
    it('takes the words and the marks of a refusal back, and leaves the values', () => {
        const form = formOf('<div class="fitem has-danger"><input class="form-control is-invalid" value="A">'
            + '<div class="form-control-feedback" style="display: block">Taken.</div></div>');
        clearRefusals(form);
        const field = form.querySelector('.fitem') as HTMLElement;
        expect([field.className, field.querySelector('input')?.className, field.querySelector('input')?.value, field.textContent])
            .toEqual(['fitem', 'form-control', 'A', '']);
        expect(field.querySelector('.form-control-feedback')?.getAttribute('style')).toBe('');
        expect(firstRefused(form)).toBeNull();
    });
});
