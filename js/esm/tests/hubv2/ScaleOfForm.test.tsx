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
 * Tests for the scale of a structure's form: what its button opens, what another scale does, and which form is filled.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import ScaleOfForm from '../../src/hubv2/ScaleOfForm';
import type {ScaleWindowProps} from '../../src/hubv2/ScaleWindow';
import type {Labels} from '../../src/hubv2/strings';

// The window has its own tests: here only what it is given, and what it hands on, count.
let shown: ScaleWindowProps | null = null;
jest.mock('../../src/hubv2/ScaleWindow', () => ({
    __esModule: true,
    'default': (props: ScaleWindowProps) => {
        shown = props;
        return <div role="dialog" />;
    },
}));

const labels = new Proxy({
    'hubv2_scale_title': 'Configure scale: {$a}', 'hubv2_scale_default_of': '{$a}: Default',
    'hubv2_scale_proficient_of': '{$a}: Proficient', 'hubv2_scale_nodefault': 'NO DEFAULT',
    'hubv2_scale_noproficient': 'NONE PROFICIENT', 'hubv2_scale_notproficient': 'NOT PROFICIENT', 'hubv2_scale_inuse': 'IN USE',
    'hubv2_scale_unread': 'UNREAD', 'core:apply': 'Apply', 'core:cancel': 'Cancel', 'hubv2_form_discard': 'Discard',
    'core:closebuttontitle': 'Close', 'hubv2_insights_retry': 'Try again', 'hubv2_form_unsaved_title': 'Unsaved?',
    'hubv2_scale_choose': 'CHOOSE', 'central_frameworks_scaleconfigured': 'Configured',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

let drawn: ReturnType<typeof render>;

// Two forms on a page have no id in common.
let serial = 0;

/**
 * A form as the server draws it, as far as its scale goes.
 *
 * @param {string} attributes The select's.
 * @param {string} summary What the form says of the configuration; null in the competency's, which says nothing.
 * @returns {string} The markup.
 */
const formOf = (attributes: string = '', summary: string | null = 'Configured'): string => `<form>
    <div class="fitem"><select name="scaleid" ${attributes}><option value=""></option><option value="5" selected>Grades</option>
        <option value="6">Marks</option></select><div class="form-control-feedback" id="wrong${++serial}"></div></div>
    <input type="hidden" name="scaleconfiguration" value="STORED">
    <button type="button" data-action="configure-scale"><i class="fa"></i> Configure scale</button>
    ${summary === null ? '' : `<span data-region="scaleconfig-summary">${summary}</span>`}</form>`;

/**
 * Draw a form in the window's element, with another of the same names beside it.
 *
 * @param {string} html The form.
 * @returns {HTMLElement} The element.
 */
const draw = (html: string): HTMLElement => {
    document.body.innerHTML = `<div id="other">${formOf()}</div><div id="host">${html}</div>`;
    const host = document.getElementById('host') as HTMLElement;
    drawn = render(<ScaleOfForm labels={labels} host={host} ready={true} />);
    return host;
};
const scaleIn = (host: Element): HTMLSelectElement => host.querySelector('select') as HTMLSelectElement;
const heldIn = (host: Element): unknown[] =>
    [host.querySelector('input')?.value, host.querySelector('[data-region]')?.textContent?.trim()];
const press = (host: Element): boolean => fireEvent.click(host.querySelector('i') as HTMLElement);
const other = (): HTMLElement => document.getElementById('other') as HTMLElement;

beforeEach(() => {
    shown = null;
});

describe('the button of the form', () => {
    it('opens the window over what the form holds, and takes the press', () => {
        expect(press(draw(formOf()))).toBe(false);
        expect(shown).toMatchObject({scaleid: 5, name: 'Grades', config: 'STORED', inuse: false});
    });

    it('opens nothing while the form is being saved, whose window would take the marks with it', () => {
        const host = draw(formOf());
        drawn.rerender(<ScaleOfForm labels={labels} host={host} ready={false} />);
        expect(press(host)).toBe(false);
        expect(shown).toBeNull();
        drawn.rerender(<ScaleOfForm labels={labels} host={host} ready={true} />);
        press(host);
        expect(shown).toMatchObject({scaleid: 5});
    });

    it('says that ratings were given on a scale the form froze', () => {
        press(draw(formOf('readonly disabled')));
        expect(shown).toMatchObject({scaleid: 5, inuse: true});
    });

    it('asks for a scale first when none is chosen, on its field, until one is', () => {
        const host = draw(formOf().replace(' selected', ''));
        press(host);
        const scale = scaleIn(host);
        expect(shown).toBeNull();
        expect(document.activeElement).toBe(scale);
        expect(scale).toHaveAccessibleDescription('CHOOSE');
        expect(host.querySelector('.form-control-feedback')).toHaveStyle({display: 'block'});
        // By this attribute core would refuse to send the form.
        expect(scale).not.toHaveAttribute('aria-invalid');
        fireEvent.change(scale, {target: {value: '6'}});
        expect([scale.className, scale.hasAttribute('aria-describedby'), host.querySelector('.form-control-feedback')?.textContent])
            .toEqual(['', false, '']);
    });

    it('is another form\'s own where nothing is said of the configuration', () => {
        const host = draw(formOf('', null));
        expect(press(host)).toBe(true);
        fireEvent.change(scaleIn(host), {target: {value: '6'}});
        expect([shown, host.querySelector('input')?.value]).toEqual([null, 'STORED']);
    });
});

describe('the marks', () => {
    it('fill the field of its own form alone, which says so', () => {
        const host = draw(formOf('', ''));
        press(host);
        act(() => shown?.onApply('NEW'));
        expect([heldIn(host), heldIn(other())]).toEqual([['NEW', 'Configured'], ['STORED', 'Configured']]);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('fill the form core drew anew meanwhile, and none that has another scale by then', () => {
        const host = draw(formOf());
        press(host);
        host.innerHTML = formOf('', '');
        act(() => shown?.onLostFocus());
        expect(document.activeElement).toBe(host.querySelector('button'));
        act(() => shown?.onApply('NEW'));
        expect(heldIn(host)).toEqual(['NEW', 'Configured']);
        press(host);
        scaleIn(host).value = '6';
        act(() => shown?.onApply('NEWER'));
        expect(heldIn(host)).toEqual(['NEW', 'Configured']);
    });

    it('go with another scale, and stay with a frozen one', () => {
        const host = draw(formOf());
        fireEvent.change(scaleIn(host), {target: {value: '6'}});
        expect([heldIn(host), heldIn(other())]).toEqual([['', ''], ['STORED', 'Configured']]);
        host.innerHTML = formOf('readonly');
        fireEvent.change(scaleIn(host), {target: {value: '6'}});
        expect(heldIn(host)).toEqual(['STORED', 'Configured']);
    });
});
