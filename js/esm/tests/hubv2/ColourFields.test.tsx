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
 * Tests for the two colour fields of a form of core's: what is read from them, what is written in them, and that core
 * hears of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import ColourFields, {readField} from '../../src/hubv2/ColourFields';
import type {ColourFieldsProps} from '../../src/hubv2/ColourFields';

const words = {
    heading: 'Accessibility contrast', ratio: 'Contrast ratio', missing: 'Choose both colours to measure', min: 'min. {$a}',
    suggest: 'Suggestions to reach {$a}', applytext: 'Apply: change the text colour to {$a}',
    applybackground: 'Apply: change the background colour to {$a}', apply: 'Apply', decsep: ',', pass: 'Pass', fail: 'Fail',
    aa: 'WCAG AA', aaa: 'WCAG AAA', invalid: 'Use a code', invalidbackground: 'The background is no colour',
    invalidtext: 'The text is no colour', invalidboth: 'Neither is a colour', meanspass: 'Easy to read for most',
    meansfail: 'Hard to read',
};
const labels = new Proxy(words, {get: (target, key) => target[key as keyof typeof words] ?? String(key)}) as unknown as
    ColourFieldsProps['labels'];

const changed = jest.fn();

/**
 * Draw the fields as core does, with the place of the panel after them, and mount the component in it.
 *
 * @param {string} background What the background's field holds.
 * @param {string} text What the text's holds.
 * @param {string} html The form, for one that is not the usual.
 * @returns {object} The two fields, and what unmounts the component.
 */
const draw = (background: string, text: string, html?: string) => {
    document.body.innerHTML = `<input name="bg" value="#111111"><form>${html
        ?? '<div class="felement"><input type="text" name="bg" class="form-control" aria-describedby="own">'
            + '<div id="own"></div></div><div class="felement"><input type="text" name="fg" class="form-control"></div>'
    }<div id="place"></div></form>`;
    const form = document.querySelector('form') as HTMLFormElement;
    const [bg, fg] = ['bg', 'fg'].map((name) => form.elements.namedItem(name) as HTMLInputElement | null);
    if (bg) {
        bg.value = background;
    }
    if (fg) {
        fg.value = text;
    }
    form.addEventListener('change', (event) => changed((event.target as HTMLInputElement).name));
    const view = render(<ColourFields background="bg" text="fg" labels={labels} />,
        {container: document.getElementById('place') as HTMLElement});
    return {bg: bg as HTMLInputElement, fg: fg as HTMLInputElement, unmount: view.unmount};
};

/**
 * The panel.
 *
 * @returns {HTMLElement} The panel.
 */
const panel = (): HTMLElement => screen.getByRole('region', {name: 'Accessibility contrast'});

describe('what a field holds', () => {
    const before = {value: '#1d7a46', colour: '#1d7a46', refused: false};

    it('is a colour as the server reads it, with or without its sign, or none', () => {
        expect(readField(before, ' fff ', true)).toEqual({value: ' fff ', colour: '#fff', refused: false});
        expect(readField(before, '', true)).toEqual({value: '', colour: '', refused: false});
    });

    it('keeps the last colour under a text that is none, refused only once the field is left', () => {
        expect(readField(before, '#1d7a', false)).toEqual({value: '#1d7a', colour: '#1d7a46', refused: false});
        const left = readField(before, 'green', true);
        expect(left).toEqual({value: 'green', colour: '#1d7a46', refused: true});
        expect(readField(left, 'green', false).refused).toBe(true);
        expect(readField(left, 'gree', false).refused).toBe(false);
        expect(readField(left, '#0f0', false)).toEqual({value: '#0f0', colour: '#0f0', refused: false});
    });

    it('keeps the last colour while the field is emptied to type another, and none once it is left empty', () => {
        const emptied = readField(before, '', false);
        expect(emptied).toEqual({value: '', colour: '#1d7a46', refused: false});
        expect(readField(emptied, '#c9', false)).toEqual({value: '#c9', colour: '#1d7a46', refused: false});
        expect(readField(emptied, '', true)).toEqual({value: '', colour: '', refused: false});
    });

    it('stays refused while it is mended when it never held a colour, there being nothing else to say', () => {
        const stored = readField({value: '', colour: '', refused: false}, 'green', true);
        expect(readField(stored, 'gree', false).refused).toBe(true);
        expect(readField(stored, '', false).refused).toBe(false);
        // One that is being filled for the first time is only on its way.
        expect(readField({value: '', colour: '', refused: false}, '#1', false).refused).toBe(false);
    });
});

describe('the panel in a form', () => {
    it('measures the form\'s own two fields, and follows what is typed', () => {
        const {fg} = draw('#1d7a46', '#ffffff');
        expect(within(panel()).getByText('5,35:1')).toBeInTheDocument();
        expect(panel()).toHaveTextContent('Contrast ratioPassEasy to read for most');
        // The ratio reads left to right in a page that does not, as the codes in the fields do.
        expect(within(panel()).getByText('5,35:1')).toHaveAttribute('dir', 'ltr');
        expect(fg).toHaveAttribute('dir', 'ltr');
        // AAA fails and AA passes: said, and not drawn as an alarm.
        const [aa, aaa] = within(panel()).getAllByRole('listitem');
        expect(aa).toHaveClass('local-dimensions-contrast--success');
        expect(aaa).toHaveTextContent('Fail');
        expect(aaa).toHaveClass('local-dimensions-contrast--neutral');
        expect(within(panel()).queryByRole('button')).toBeNull();
        fireEvent.input(fg, {target: {value: '#1d7a46'}});
        expect(within(panel()).getByText('1,00:1')).toBeInTheDocument();
        expect(panel()).toHaveTextContent('Hard to read');
        expect(within(panel()).getAllByText(/^#[0-9a-f]{6} · /)[0]).toHaveAttribute('dir', 'ltr');
        within(panel()).getAllByRole('listitem').forEach((level) => expect(level).toHaveClass('local-dimensions-contrast--danger'));
    });

    it('says what it needs while a colour is missing', () => {
        draw('#1d7a46', '');
        expect(panel()).toHaveTextContent('Choose both colours to measure');
        expect(within(panel()).queryAllByRole('listitem')).toHaveLength(0);
    });

    it('writes a suggestion in core\'s field, which core hears and which takes the focus', () => {
        const {fg} = draw('#c98a2b', '#ffffff');
        const buttons = within(panel()).getAllByRole('button');
        expect(buttons.map((button) => button.textContent)).toEqual(['Apply', 'Apply']);
        const name = buttons[0].getAttribute('aria-label') ?? '';
        expect(name).toMatch(/^Apply: change the text colour to #[0-9a-f]{6}$/);
        changed.mockClear();
        fireEvent.click(buttons[0]);
        expect(fg.value).toBe(name.slice(-7));
        expect(changed.mock.calls).toEqual([['fg']]);
        expect(document.activeElement).toBe(fg);
        expect(within(panel()).queryAllByRole('button')).toHaveLength(0);
    });

    it('picks and clears a colour from beside its field, saying so to core', () => {
        const {bg} = draw('#1d7a46', '#ffffff');
        changed.mockClear();
        const picker = screen.getByLabelText('pickbackground') as HTMLInputElement;
        expect(picker.value).toBe('#1d7a46');
        // It would be sent beside core's field otherwise.
        expect(picker).not.toHaveAttribute('name');
        fireEvent.input(picker, {target: {value: '#000000'}});
        expect(bg.value).toBe('#000000');
        expect(changed).toHaveBeenCalledWith('bg');
        changed.mockClear();
        fireEvent.click(screen.getByRole('button', {name: 'clearbackground'}));
        expect(bg.value).toBe('');
        expect(document.activeElement).toBe(bg);
        expect(changed.mock.calls).toEqual([['bg']]);
        expect(panel()).toHaveTextContent('Choose both colours to measure');
    });

    /**
     * Type in a field and leave it.
     *
     * @param {HTMLInputElement} input The field.
     * @param {string} value What to type.
     * @returns {void}
     */
    const leaveWith = (input: HTMLInputElement, value: string): void => {
        fireEvent.input(input, {target: {value}});
        act(() => {
            input.dispatchEvent(new Event('change', {bubbles: true}));
        });
    };

    it('keeps the last ratio while a colour is typed, and once the field is left says which one is none', () => {
        const {bg, fg} = draw('#1d7a46', '#ffffff');
        fireEvent.input(bg, {target: {value: 'green'}});
        expect(screen.queryByText('Use a code')).toBeNull();
        expect(within(panel()).getByText('5,35:1')).toBeInTheDocument();
        leaveWith(bg, 'green');
        const said = screen.getByText('Use a code');
        // Core's own description of the field stays, and nothing here stops core from saving it.
        expect(bg.getAttribute('aria-describedby')).toBe(`own ${said.id}`);
        expect(bg).not.toHaveAttribute('aria-invalid');
        expect(bg).toHaveClass('form-control', 'local-dimensions-colour-refused');
        expect(fg).not.toHaveClass('local-dimensions-colour-refused');
        expect(panel()).toHaveTextContent('The background is no colour');
        expect(panel()).not.toHaveTextContent(':1');
        leaveWith(fg, 'white');
        expect(panel()).toHaveTextContent('Neither is a colour');
        leaveWith(bg, '#000');
        expect(panel()).toHaveTextContent('The text is no colour');
        expect(bg.getAttribute('aria-describedby')).toBe('own');
        expect(bg).not.toHaveClass('local-dimensions-colour-refused');
        // On its way to a colour, the last pair is measured again.
        fireEvent.input(fg, {target: {value: '#ff'}});
        expect(within(panel()).getByText('21,00:1')).toBeInTheDocument();
    });

    it('offers no suggestion while a field holds no colour', () => {
        const {bg} = draw('#c98a2b', '#ffffff');
        expect(within(panel()).getAllByRole('button')).toHaveLength(2);
        leaveWith(bg, 'green');
        expect(within(panel()).queryAllByRole('button')).toHaveLength(0);
    });

    it('takes back only its own words from a field\'s description, which core writes in too', () => {
        const {fg} = draw('#1d7a46', '#ffffff');
        leaveWith(fg, 'white');
        // Core's rule for a required field, as theme_boost/form-display-errors answers it.
        fg.setAttribute('aria-describedby', `${fg.getAttribute('aria-describedby')} id_error_fg`);
        fireEvent.click(screen.getByRole('button', {name: 'cleartext'}));
        expect(fg.getAttribute('aria-describedby')).toBe('id_error_fg');
        fg.removeAttribute('aria-describedby');
        leaveWith(fg, 'white');
        leaveWith(fg, '#fff');
        expect(fg).not.toHaveAttribute('aria-describedby');
    });

    it('has a swatch and no panel for a form with one of the two', () => {
        draw('', '#ffffff', '<div class="felement"><input type="text" name="fg" class="form-control"></div>');
        expect(screen.getByLabelText('picktext')).toBeInTheDocument();
        expect(screen.queryByLabelText('pickbackground')).toBeNull();
        expect(screen.queryByRole('region')).toBeNull();
    });

    it('leaves core\'s fields as it found them', () => {
        const {bg, unmount} = draw('green', '#ffffff');
        expect(screen.getByText('Use a code')).toBeInTheDocument();
        unmount();
        expect(bg).not.toHaveAttribute('dir');
        expect(bg.className).toBe('form-control');
        expect(bg.parentElement?.children).toHaveLength(2);
        expect(bg.getAttribute('aria-describedby')).toBe('own');
    });
});
