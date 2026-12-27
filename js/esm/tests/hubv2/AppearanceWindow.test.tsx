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
 * Tests for the appearance window, of several and of one: what is sent, what it says of what several have, when the list is put
 * in order, what closes it and when, and the way to the full form.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import AppearanceWindow from '../../src/hubv2/AppearanceWindow';
import type {AppearanceWindowProps} from '../../src/hubv2/AppearanceWindow';
import {BULK_MAX} from '../../src/hubv2/bulk';
import {PATIENCE} from '../../src/hubv2/repository';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import type {StructureNode} from '../../src/hubv2/types';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'custombgcolor': 'Background', 'customtextcolor': 'Text', 'tag1': 'Tag 1', 'tag2': 'Tag 2', 'type': 'Label',
    'hubv2_bulk_now': 'Now: {$a}', 'hubv2_bulk_now_on': '{$a->value} on {$a->count}', 'hubv2_bulk_now_none': 'none on {$a}',
    'hubv2_bulk_replaces': 'Replaces {$a}', 'hubv2_bulk_removes': 'Removes {$a}', 'hubv2_bulk_removes_one': 'Removes one',
    'hubv2_bulk_appearance_commit': 'Apply to {$a}', 'hubv2_bulk_appearance_title': 'Appearance of {$a} of them',
    'hubv2_appearance_title': 'Appearance of {$a}', 'hubv2_appearance_notset': 'None', 'core:savechanges': 'Save',
    'core:cancel': 'Cancel', 'core:closebuttontitle': 'Close', 'hubv2_appearance_fullform': 'Full form',
    'hubv2_bulk_more': 'and {$a} more', 'contrast_unmeasured_one': 'ONE LACKS', 'contrast_lowest': 'LOWEST {$a->name}',
    'core_langconfig:decsep': '.',
    'hubv2_form_unanswered': 'UNANSWERED', 'contrast_ratio': 'RATIO', 'contrast_clear_bg': 'Clear background',
    'contrast_apply_text': 'Apply text {$a}',
} as unknown as Labels;

/**
 * A competency.
 *
 * @param {number} id The competency.
 * @param {object} look What it has.
 * @returns {object} The node.
 */
const node = (id: number, look: Partial<StructureNode> = {}): StructureNode =>
    ({id, shortname: `C${id}`, bgcolor: '', textcolor: '', tag1: '', tag2: '', type: '', ...look} as StructureNode);

const THREE = [
    node(1, {bgcolor: '#101418', textcolor: '#ffffff', tag1: 'Core'}), node(2, {bgcolor: '#4fae86', textcolor: '#ffffff'}),
    node(3, {bgcolor: '#c98a2b'}),
];

/**
 * Draw the window.
 *
 * @param {Array} nodes The competencies.
 * @param {object} props Props to override.
 * @returns {object} What it calls, and what draws it again.
 */
const draw = (nodes: StructureNode[], props: Partial<AppearanceWindowProps> = {}) => {
    const calls = {onCommit: jest.fn(async(): Promise<string | null> => null), onClose: jest.fn(), onFullForm: jest.fn(),
        onLostFocus: jest.fn()};
    const all = {labels, subjects: nodes.map((one) => ({node: one, shown: true})), one: false,
        options: {tag1: ['Core', 'Extra'], tag2: ['A'], type: ['Unit']}, ...calls, ...props};
    render(<AppearanceWindow {...all} />);
    return {...calls, ...props};
};

/**
 * One of the fields.
 *
 * @param {string} name Its label.
 * @returns {HTMLElement} The select, or the code of a colour when there is one alone.
 */
const field = (name: string): HTMLSelectElement => screen.getByRole('combobox', {name});

/**
 * The code of a colour.
 *
 * @param {string} name Its label.
 * @returns {HTMLInputElement} The field.
 */
const code = (name: string): HTMLInputElement => screen.getByRole('textbox', {name});

/**
 * Choose in a select.
 *
 * @param {string} name Its label.
 * @param {string} value The entry.
 * @returns {void}
 */
const choose = (name: string, value: string): void => {
    fireEvent.change(field(name), {target: {value}});
};

/**
 * What describes a field.
 *
 * @param {HTMLElement} element The field.
 * @returns {string|null} The words.
 */
const described = (element: HTMLElement): string | null =>
    document.getElementById(element.getAttribute('aria-describedby') ?? '')?.textContent ?? null;

/**
 * The names in the panel's list.
 *
 * @returns {Array} The names.
 */
const listed = (): (string | null)[] =>
    [...document.querySelectorAll('.local-dimensions-contrast-name')].map((name) => name.textContent);

/**
 * The button that writes.
 *
 * @returns {HTMLElement} The button.
 */
const commit = (): HTMLElement => document.querySelector('.local-dimensions-hubv2-dialog-foot .btn-primary') as HTMLElement;

/**
 * The question over the window.
 *
 * @returns {HTMLElement|null} It, null when none is open.
 */
const question = (): HTMLElement | null => screen.queryByRole('dialog', {name: /^hubv2_form_(unsaved|leave)_title$/});

/**
 * Answer the question over the window, by one of its buttons.
 *
 * @param {string} name The button.
 * @returns {Promise} Resolves once what follows is done.
 */
const answerIt = (name: string): Promise<void> => act(async() => {
    fireEvent.click(within(question() as HTMLElement).getByRole('button', {name}));
});

beforeEach(() => {
    jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

describe('the window of several', () => {
    it('leaves every field as it is until one is chosen, and sends that one alone', async() => {
        const {onCommit} = draw(THREE);
        expect(screen.getByRole('dialog', {name: 'Appearance of 3 of them'})).toBeTruthy();
        expect(['Background', 'Text', 'Tag 1', 'Tag 2', 'Label'].map((name) => field(name).value)).toEqual(Array(5).fill('keep'));
        fireEvent.click(commit());
        expect([onCommit.mock.calls.length, commit().getAttribute('aria-disabled')]).toEqual([0, 'true']);
        choose('Tag 2', 'o1');
        await act(async() => {
            fireEvent.click(commit());
        });
        expect(onCommit).toHaveBeenCalledWith([{name: 'tag2', action: 'set', value: '1'}]);
    });

    it('says under each field what they have, and how many lose it to the choice', () => {
        draw(THREE);
        expect(described(field('Tag 1'))).toBe('Now: Core on 1, none on 2');
        choose('Tag 1', 'clear');
        expect(described(field('Tag 1'))).toBe('Now: Core on 1, none on 2Removes one');
        choose('Text', 'set');
        // Nothing is written over before there is a colour.
        expect(described(field('Text'))).not.toContain('Replaces');
        fireEvent.change(code('Text'), {target: {value: '#000000'}});
        expect(described(field('Text'))).toContain('Replaces 2');
    });

    it('measures each as it would be saved, and names those that lack a colour', () => {
        draw(THREE);
        expect(listed()).toEqual(['C2', 'C1']);
        expect(screen.getByText('ONE LACKS').parentElement?.textContent).toContain('C3');
        choose('Text', 'set');
        fireEvent.change(code('Text'), {target: {value: '#ffffff'}});
        expect([listed().length, screen.queryByText('ONE LACKS')]).toEqual([3, null]);
    });

    it('keeps the list in its order while a colour is typed or dragged, and puts it in order once it is settled', () => {
        draw(THREE);
        choose('Text', 'set');
        fireEvent.change(code('Text'), {target: {value: '#101418'}});
        // The darkest one is now the hardest to read: the line over the list says it at once.
        expect([listed(), screen.queryByText('LOWEST C1') !== null]).toEqual([['C2', 'C1', 'C3'], true]);
        fireEvent.blur(code('Text'));
        expect(listed()[0]).toBe('C1');
        const picker = document.querySelector('input[type="color"]') as HTMLInputElement;
        fireEvent.input(picker, {target: {value: '#c98a2b'}});
        expect([listed()[0], screen.queryByText('LOWEST C3') !== null]).toEqual(['C1', true]);
        // Closing the browser's picker.
        act(() => {
            picker.dispatchEvent(new Event('change', {bubbles: true}));
        });
        expect(listed()[0]).toBe('C3');
    });

    it('takes a suggestion into the field it is for, which has the focus then', () => {
        draw(THREE);
        choose('Text', 'set');
        fireEvent.change(code('Text'), {target: {value: '#777777'}});
        choose('Background', 'set');
        fireEvent.change(code('Background'), {target: {value: '#888888'}});
        const button = screen.getByRole('button', {name: /^Apply text/});
        fireEvent.click(button);
        expect(document.activeElement).toBe(code('Text'));
        expect(code('Text').value).toBe(button.getAttribute('aria-label')?.replace('Apply text ', ''));
    });

    it('sends nothing for more than the service takes, and says how many that is', () => {
        const {onCommit} = draw(Array.from({length: BULK_MAX + 1}, (none, index) => node(index + 1)));
        choose('Tag 1', 'o1');
        fireEvent.click(commit());
        expect([onCommit.mock.calls.length, screen.queryByText('hubv2_bulk_toomany') !== null]).toEqual([0, true]);
    });
});

describe('a colour that is none', () => {
    it('is said once its field is left, beside it and in the panel, and nothing is sent', () => {
        const {onCommit} = draw([THREE[0]], {one: true});
        fireEvent.change(code('Text'), {target: {value: '#12'}});
        // Every colour is one of those on its way there: the last one stays measured.
        expect(document.querySelector('.local-dimensions-contrast-ratio')?.textContent).toBe('18.49:1');
        expect(code('Text')).not.toHaveAttribute('aria-invalid');
        fireEvent.blur(code('Text'));
        expect([code('Text').getAttribute('aria-invalid'), screen.queryByText('contrast_invalid_help') !== null,
            screen.queryByText('contrast_invalid_text') !== null]).toEqual(['true', true, true]);
        fireEvent.click(commit());
        expect(onCommit).not.toHaveBeenCalled();
    });
});

describe('the window of one', () => {
    it('opens on what the competency has, and sends only what is another value', async() => {
        const {onCommit} = draw([THREE[0]], {one: true});
        expect([code('Background').value, code('Text').value]).toEqual(['#101418', '#ffffff']);
        expect([...field('Tag 1').options].map((option) => option.text)).toEqual(['Core', 'None', 'Extra']);
        // The same again is no change.
        fireEvent.change(code('Text'), {target: {value: 'FFFFFF'}});
        fireEvent.blur(code('Text'));
        expect(commit()).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(screen.getByRole('button', {name: 'Clear background'}));
        expect([document.activeElement, code('Background').value]).toEqual([code('Background'), '']);
        await act(async() => {
            fireEvent.click(commit());
        });
        expect(onCommit).toHaveBeenCalledWith([{name: 'bgcolor', action: 'clear', value: ''}]);
    });

    it('leads to the full form, asking first when something would be lost', async() => {
        const {onFullForm} = draw([THREE[0]], {one: true});
        fireEvent.click(screen.getByRole('button', {name: 'Full form'}));
        expect([onFullForm.mock.calls.length, question()]).toEqual([1, null]);
        choose('Tag 1', 'o2');
        fireEvent.click(screen.getByRole('button', {name: 'Full form'}));
        await answerIt('Cancel');
        expect([onFullForm.mock.calls.length, question()]).toEqual([1, null]);
        fireEvent.click(screen.getByRole('button', {name: 'Full form'}));
        await answerIt('hubv2_form_discard');
        expect(onFullForm).toHaveBeenCalledTimes(2);
    });
});

describe('leaving it', () => {
    it('closes at once with nothing changed, and asks once when something is', async() => {
        const {onClose} = draw(THREE);
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        expect([onClose.mock.calls.length, question()]).toEqual([1, null]);
        choose('Tag 1', 'o2');
        const box = screen.getByRole('dialog');
        fireEvent.keyDown(box, {key: 'Escape'});
        fireEvent.keyDown(box, {key: 'Escape'});
        expect([onClose.mock.calls.length, screen.getAllByRole('dialog').length]).toEqual([1, 2]);
        await answerIt('Cancel');
        expect([onClose.mock.calls.length, screen.getAllByRole('dialog').length]).toEqual([1, 1]);
    });

    it('is asked no more once the answer came: the question goes, and what went wrong is there to be seen', async() => {
        let answer: (words: string | null) => void = () => undefined;
        const {onClose} = draw(THREE, {onCommit: jest.fn(() => new Promise<string | null>((resolve) => {
            answer = resolve;
        }))});
        choose('Tag 1', 'o2');
        fireEvent.click(commit());
        await act(async() => {
            await jest.advanceTimersByTimeAsync(PATIENCE);
        });
        await act(async() => {
            fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));
        });
        expect(question()).toHaveAccessibleName('hubv2_form_leave_title');
        await act(async() => answer('REFUSED'));
        expect([question(), screen.getByRole('alert').textContent, onClose.mock.calls.length]).toEqual([null, 'REFUSED', 0]);
    });

    it('does nothing while it is written, and after that long is allowed knowing that it may still go through', async() => {
        let answer: (words: string | null) => void = () => undefined;
        const onCommit = jest.fn(() => new Promise<string | null>((resolve) => {
            answer = resolve;
        }));
        const {onClose} = draw(THREE, {onCommit});
        choose('Tag 1', 'o2');
        fireEvent.click(commit());
        fireEvent.click(commit());
        fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));
        fireEvent.click(screen.getByRole('button', {name: 'Close'}));
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        await act(async() => {
            await jest.advanceTimersByTimeAsync(PATIENCE - 1);
        });
        expect([onCommit.mock.calls.length, onClose.mock.calls.length, question()]).toEqual([1, 0, null]);
        await act(async() => {
            await jest.advanceTimersByTimeAsync(1);
        });
        expect(screen.getByText('UNANSWERED')).toBeTruthy();
        await act(async() => {
            fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));
        });
        expect(question()).toHaveAccessibleName('hubv2_form_leave_title');
        await answerIt('hubv2_form_keepwaiting');
        // The answer comes with the window still there: what went wrong is said, and what was chosen is still in it.
        await act(async() => answer('REFUSED'));
        expect([screen.getByRole('alert').textContent, field('Tag 1').value, commit().getAttribute('aria-disabled')])
            .toEqual(['REFUSED', 'o2', null]);
    });
});
