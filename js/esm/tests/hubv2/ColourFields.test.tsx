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
    aa: 'WCAG AA', aaa: 'WCAG AAA', invalid: 'Enter a colour',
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
});

describe('the panel in a form', () => {
    it('measures the form\'s own two fields, and follows what is typed', () => {
        const {fg} = draw('#1d7a46', '#ffffff');
        expect(within(panel()).getByText('5,35:1')).toBeInTheDocument();
        expect(panel()).toHaveTextContent('Contrast ratioPass');
        // AAA fails and AA passes: said, and not drawn as an alarm.
        const [aa, aaa] = within(panel()).getAllByRole('listitem');
        expect(aa).toHaveClass('local-dimensions-contrast--success');
        expect(aaa).toHaveTextContent('Fail');
        expect(aaa).toHaveClass('local-dimensions-contrast--neutral');
        expect(within(panel()).queryByRole('button')).toBeNull();
        fireEvent.input(fg, {target: {value: '#1d7a46'}});
        expect(within(panel()).getByText('1,00:1')).toBeInTheDocument();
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

    it('says beside a field left with no colour that it holds none, and keeps the last ratio', () => {
        const {bg} = draw('#1d7a46', '#ffffff');
        fireEvent.input(bg, {target: {value: 'green'}});
        expect(screen.queryByText('Enter a colour')).toBeNull();
        fireEvent.change(bg);
        act(() => {
            bg.dispatchEvent(new Event('change', {bubbles: true}));
        });
        const said = screen.getByText('Enter a colour');
        // Core's own description of the field stays, and nothing here stops core from saving it.
        expect(bg.getAttribute('aria-describedby')).toBe(`own ${said.id}`);
        expect(bg).not.toHaveAttribute('aria-invalid');
        expect(within(panel()).getByText('5,35:1')).toBeInTheDocument();
        fireEvent.input(bg, {target: {value: '#000'}});
        expect(screen.queryByText('Enter a colour')).toBeNull();
        expect(bg.getAttribute('aria-describedby')).toBe('own');
    });

    it('has a swatch and no panel for a form with one of the two', () => {
        draw('', '#ffffff', '<div class="felement"><input type="text" name="fg" class="form-control"></div>');
        expect(screen.getByLabelText('picktext')).toBeInTheDocument();
        expect(screen.queryByLabelText('pickbackground')).toBeNull();
        expect(screen.queryByRole('region')).toBeNull();
    });

    it('leaves core\'s fields as it found them', () => {
        const {bg, unmount} = draw('green', '#ffffff');
        expect(screen.getByText('Enter a colour')).toBeInTheDocument();
        unmount();
        expect(bg.parentElement?.children).toHaveLength(2);
        expect(bg.getAttribute('aria-describedby')).toBe('own');
    });
});
