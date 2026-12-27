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
 * Tests for the window around a form of core's: what closing asks, where the focus goes, one save at a time.
 *
 * Core's form is stood in for by one that draws, dispatches and answers in the order core_form/dynamicform does; the
 * scenarios of tests/behat/hub_form_window.feature run the real one.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import FormWindow, {statusOf} from '../../src/hubv2/FormWindow';
import type {FormWindowProps} from '../../src/hubv2/FormWindow';
import {load, notifyError} from '../../src/hubv2/amd';
import {PATIENCE} from '../../src/hubv2/formphase';
import type {Labels} from '../../src/hubv2/strings';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn(() => Promise.resolve())}));

const EVENTS = {
    FORM_SUBMITTED: 'formsubmitted',
    CLIENT_VALIDATION_ERROR: 'clientvalidationerror',
    SERVER_VALIDATION_ERROR: 'validationerror',
    ERROR: 'error',
    NOSUBMIT_BUTTON_PRESSED: 'nosubmitbutton',
    SUBMIT_BUTTON_PRESSED: 'submitbutton',
};

const labels: Labels = new Proxy({} as Labels, {get: (target, key) => String(key)});

/** The form's content as the server draws it. */
const FORM = '<div class="fitem"><input name="shortname" id="shortname" value="Old"></div><input type="submit" data-no-submit="1" '
    + 'name="more" value="More">';

/** A form with its scale in a closed section, as a structure's would be, and a scale that takes no focus. */
const SCALED = '<div class="fitem"><input name="shortname" id="shortname" value="Old"></div><fieldset id="id_scale_Ab12">'
    + '<a class="fheader" id="toggle" href="#" aria-expanded="false"></a><div class="fcontainer"><div class="fitem">'
    + '<select name="scaleid" disabled></select><button type="button" id="configure">Configure</button></div></div></fieldset>';

/** The same, refused. */
const REFUSED = '<div class="fitem has-danger"><input name="shortname" id="shortname" value="New"></div>';

/** The same with its reason, which core does not tie to every control. */
const SAID = REFUSED.replace('></div>', '><div class="form-control-feedback" id="error_shortname">Taken.</div></div>');

/** Core_form/dynamicform, as far as the window sees it: the order of its events and of its drawing is core's. */
class FakeForm {
    static last: FakeForm;
    static failing = false;
    static html = FORM;
    events = EVENTS;
    sent = 0;
    forgotten = 0;
    enabled = 0;
    constructor(readonly container: HTMLElement, readonly formClass: string) {
        FakeForm.last = this;
        container.addEventListener('submit', (event) => {
            event.preventDefault();
            if (this.trigger(EVENTS.SUBMIT_BUTTON_PRESSED)) {
                this.sent++;
            }
        });
        container.addEventListener('click', (event) => {
            const button = event.target as HTMLElement;
            if (button.dataset.noSubmit) {
                event.preventDefault();
                this.trigger(EVENTS.NOSUBMIT_BUTTON_PRESSED, button);
            }
        });
    }
    trigger(name: string, detail: unknown = null): boolean {
        return this.container.dispatchEvent(new CustomEvent(name, {detail, cancelable: true}));
    }
    draw(html: string): void {
        this.container.innerHTML = `<form>${html}</form>`;
    }
    load(): Promise<unknown> {
        return FakeForm.failing ? Promise.reject(new Error('refused')) : Promise.resolve().then(() => this.updateForm());
    }
    updateForm(answer: {html: string} = {html: FakeForm.html}): void {
        this.draw(answer.html);
    }
    // As core does, through what the window may have put in its place.
    refuse(html: string = REFUSED): void {
        this.updateForm({html});
        this.trigger(EVENTS.SERVER_VALIDATION_ERROR);
    }
    enableButtons(): void {
        this.enabled++;
    }
    notifyResetFormChanges(): void {
        this.forgotten++;
    }
}

/** Core_form/changechecker, on the attribute core keeps its answer in. */
const checker = {
    watchForm: jest.fn(),
    markFormAsDirty: (form: HTMLElement): void => {
        form.dataset.formDirty = 'true';
    },
    resetFormDirtyState: (form: HTMLElement): void => {
        form.dataset.formDirty = 'false';
        form.dataset.formSubmitted = 'false';
    },
};

const addToast = jest.fn();
const onSaved = jest.fn();
const onClose = jest.fn();
const onLostFocus = jest.fn();

/**
 * Open the window from a button of the page, and wait for its form.
 *
 * @param {object} extra More of the window's props.
 * @returns {Promise} Resolves with what closes it as its owner would.
 */
const open = async(extra: Partial<FormWindowProps> = {}): Promise<{close: () => void}> => {
    const page = document.createElement('div');
    page.id = 'page-wrapper';
    page.innerHTML = '<button id="opener">Row</button><div id="root"></div>';
    document.body.appendChild(page);
    document.getElementById('opener')?.focus();
    const view = render(
        <FormWindow labels={labels} title="Edit competency" formclass="a\form" args={{id: 4}} onSaved={onSaved}
            onClose={onClose} onLostFocus={onLostFocus} {...extra} />,
        {container: document.getElementById('root') as HTMLElement}
    );
    await waitFor(() => expect(FakeForm.last?.container.querySelector('form')).not.toBeNull());
    await act(async() => undefined);
    return {close: () => view.unmount()};
};

/**
 * Type a name and leave the field, as core's changechecker then notes.
 *
 * @returns {void}
 */
const type = (): void => {
    const form = FakeForm.last.container.querySelector('form') as HTMLFormElement;
    (form.querySelector('#shortname') as HTMLInputElement).value = 'New';
    form.dataset.formDirty = 'true';
};

/**
 * The window's box.
 *
 * @returns {HTMLElement} The box.
 */
const box = (): HTMLElement => screen.getByRole('dialog', {name: 'Edit competency'});

/**
 * The Save button.
 *
 * @returns {HTMLElement} The button.
 */
const save = (): HTMLElement => screen.getByRole('button', {name: 'core:savechanges'});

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
const answer = (name: string): Promise<void> => act(async() => {
    fireEvent.click(within(question() as HTMLElement).getByRole('button', {name}));
});

beforeEach(() => {
    document.body.innerHTML = '';
    FakeForm.failing = false;
    FakeForm.html = FORM;
    FakeForm.last = undefined as unknown as FakeForm;
    addToast.mockResolvedValue(undefined);
    const modules: Record<string, unknown> = {
        'core_form/dynamicform': FakeForm,
        'core_form/changechecker': checker,
        'local_dimensions/central/toast': {add: addToast},
    };
    (load as jest.Mock).mockImplementation((name: string) => Promise.resolve(modules[name]));
    (notifyError as jest.Mock).mockResolvedValue(undefined);
});

describe('the window', () => {
    it('is a named modal dialogue over an inert page, its title focused, and gives the page and the focus back', async() => {
        const {close} = await open();
        expect(box()).toHaveAttribute('aria-modal', 'true');
        expect(document.activeElement).toBe(screen.getByRole('heading', {name: 'Edit competency'}));
        const page = document.getElementById('page-wrapper');
        expect(page).toHaveAttribute('inert');
        // Core's dialogues find what they must stand above by this class.
        expect(box().parentElement).toHaveClass('moodle-has-zindex');
        expect(FakeForm.last.formClass).toBe('a\\form');
        close();
        expect(page).not.toHaveAttribute('inert');
        expect(document.activeElement).toBe(document.getElementById('opener'));
        expect(onLostFocus).not.toHaveBeenCalled();
    });

    it('tells its owner to place the focus when what opened it is gone', async() => {
        const {close} = await open();
        document.getElementById('opener')?.remove();
        close();
        expect(onLostFocus).toHaveBeenCalledTimes(1);
    });

    it('keeps Tab between its cross and its Save, whatever the form holds', async() => {
        await open();
        const cross = screen.getByRole('button', {name: 'core:closebuttontitle'});
        save().focus();
        fireEvent.keyDown(save(), {key: 'Tab'});
        expect(document.activeElement).toBe(cross);
        fireEvent.keyDown(cross, {key: 'Tab', shiftKey: true});
        expect(document.activeElement).toBe(save());
    });

    it('goes back from its title to its Save, and from the box a press beside the fields focused', async() => {
        await open();
        const title = screen.getByRole('heading', {name: 'Edit competency'});
        expect(document.activeElement).toBe(title);
        fireEvent.keyDown(title, {key: 'Tab', shiftKey: true});
        expect(document.activeElement).toBe(save());
        box().focus();
        expect(document.activeElement).toBe(box());
        fireEvent.keyDown(box(), {key: 'Tab', shiftKey: true});
        expect(document.activeElement).toBe(save());
        // From the middle the browser goes on by itself.
        const field = document.getElementById('shortname') as HTMLElement;
        field.focus();
        expect(fireEvent.keyDown(field, {key: 'Tab', shiftKey: true})).toBe(true);
    });

    it('holds the page behind still while it is open, and lets it go', async() => {
        const {close} = await open();
        expect(document.body).toHaveClass('local-dimensions-hubv2-held');
        expect(document.body.style.getPropertyValue('--local-dimensions-hubv2-scrollbar')).toMatch(/px$/);
        close();
        expect(document.body).not.toHaveClass('local-dimensions-hubv2-held');
        expect(document.body.style.getPropertyValue('--local-dimensions-hubv2-scrollbar')).toBe('');
    });

    it('keeps the focus on a press on the veil', async() => {
        await open();
        expect(fireEvent.mouseDown(box().parentElement as HTMLElement)).toBe(false);
        expect(fireEvent.mouseDown(box())).toBe(true);
    });

    it('takes the focus back from a layer that is gone with it, on the button that opened it', async() => {
        FakeForm.html = SCALED;
        await open();
        const button = document.getElementById('configure') as HTMLElement;
        button.focus();
        const layer = document.createElement('div');
        layer.innerHTML = '<button id="within">Close</button>';
        document.body.prepend(layer);
        document.getElementById('within')?.focus();
        layer.remove();
        expect(document.activeElement).toBe(document.body);
        await waitFor(() => expect(document.activeElement).toBe(button));
    });

    it('offers what its owner puts beside its buttons', async() => {
        await open({links: <a href="https://example.com/scales">Scales</a>});
        expect(screen.getByRole('link', {name: 'Scales'}).closest('.local-dimensions-hubv2-dialog-foot')).not.toBeNull();
    });

    it('has the help icons set up as core does for its own dialogues, once for each drawing', async() => {
        const rendered = jest.fn();
        document.addEventListener('core/modal:bodyRendered', rendered);
        await open();
        expect(rendered).toHaveBeenCalledTimes(1);
        fireEvent.click(save());
        act(() => FakeForm.last.refuse());
        await act(async() => undefined);
        expect(rendered).toHaveBeenCalledTimes(2);
        document.removeEventListener('core/modal:bodyRendered', rendered);
    });
});

describe('the form opened at a place', () => {
    it('opens the section, shows it and focuses its first control', async() => {
        FakeForm.html = SCALED;
        const rects = jest.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
        const scrolled = jest.fn();
        Element.prototype.scrollIntoView = scrolled;
        const pressed = jest.fn((event: Event) => event.preventDefault());
        document.addEventListener('click', pressed, {once: true});
        await open({section: 'scale'});
        rects.mockRestore();
        expect((pressed.mock.calls[0][0].target as HTMLElement).id).toBe('toggle');
        expect(document.activeElement?.id).toBe('configure');
        expect(scrolled.mock.instances[0]).toBe(document.getElementById('id_scale_Ab12'));
        expect(scrolled).toHaveBeenCalledWith({block: 'start'});
    });

    it('leaves the focus on its title when it has no such place', async() => {
        await open({section: 'scale'});
        expect(document.activeElement).toBe(screen.getByRole('heading', {name: 'Edit competency'}));
    });
});

describe('what the window says of itself', () => {
    it('is one line that lives as long as the window: on its way, ready, saving', async() => {
        const view = render(<FormWindow labels={labels} title="Edit competency" formclass="a\form" args={{id: 4}} onSaved={onSaved}
            onClose={onClose} onLostFocus={onLostFocus} />);
        const line = screen.getByRole('dialog').querySelector('.local-dimensions-hubv2-dialog-foot [role="status"]');
        expect(line).toHaveTextContent('hubv2_form_loading');
        await waitFor(() => expect(line).toHaveTextContent('hubv2_form_ready'));
        fireEvent.click(save());
        expect(line).toHaveTextContent('hubv2_form_saving');
        expect(line?.isConnected).toBe(true);
        view.unmount();
    });

    it('is nothing after a refused save, whose field says it', () => {
        expect(statusOf(labels, 'ready', 'saving')).toBe('');
        expect(statusOf(labels, 'ready', 'unanswered')).toBe('');
        expect(statusOf(labels, 'ready', 'redrawing')).toBe('hubv2_form_ready');
    });
});

describe('closing', () => {
    it('asks nothing for an untouched form, by Escape, the cross or Cancel, and gives its draft up', async() => {
        await open();
        fireEvent.keyDown(box(), {key: 'Escape'});
        fireEvent.click(screen.getByRole('button', {name: 'core:closebuttontitle'}));
        fireEvent.click(screen.getByRole('button', {name: 'core:cancel'}));
        expect(onClose).toHaveBeenCalledTimes(3);
        expect(FakeForm.last.forgotten).toBe(3);
        expect(question()).toBeNull();
    });

    it('asks first when something was typed, by each of the three, and stays when the answer is no', async() => {
        await open();
        type();
        const ways = [
            () => fireEvent.keyDown(box(), {key: 'Escape'}),
            () => fireEvent.click(screen.getByRole('button', {name: 'core:closebuttontitle'})),
            () => fireEvent.click(screen.getByRole('button', {name: 'core:cancel'})),
        ];
        for (const way of ways) {
            way();
            expect(question()).toHaveTextContent('hubv2_form_unsaved');
            await answer('core:cancel');
            expect(question()).toBeNull();
        }
        expect(onClose).not.toHaveBeenCalled();
        expect(FakeForm.last.forgotten).toBe(0);

        fireEvent.keyDown(box(), {key: 'Escape'});
        await answer('hubv2_form_discard');
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(FakeForm.last.forgotten).toBe(1);
    });

    it('asks over the form, which is out of reach meanwhile and has the focus back, with the page still held', async() => {
        const {close} = await open();
        type();
        const field = document.getElementById('shortname') as HTMLElement;
        field.focus();
        fireEvent.keyDown(field, {key: 'Escape'});
        const title = screen.getByRole('heading', {name: 'hubv2_form_unsaved_title'});
        expect(document.activeElement).toBe(title);
        expect(box().parentElement).toHaveAttribute('inert');
        // Its keys are its own: the form's window would have an Escape asked again, and a Tab go to its own Save.
        fireEvent.keyDown(title, {key: 'Tab', shiftKey: true});
        expect(document.activeElement).toBe(screen.getByRole('button', {name: 'hubv2_form_discard'}));
        await act(async() => {
            fireEvent.keyDown(document.activeElement as HTMLElement, {key: 'Escape'});
        });
        expect([question(), document.activeElement, onClose.mock.calls.length]).toEqual([null, field, 0]);
        expect(box().parentElement).not.toHaveAttribute('inert');
        expect(document.getElementById('page-wrapper')).toHaveAttribute('inert');
        expect(document.body).toHaveClass('local-dimensions-hubv2-held');
        close();
        expect(document.getElementById('page-wrapper')).not.toHaveAttribute('inert');
        expect(document.body).not.toHaveClass('local-dimensions-hubv2-held');
    });

    it('lets go of the page whichever goes first, when the window goes with its question', async() => {
        const {close} = await open();
        type();
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).not.toBeNull();
        await act(async() => close());
        expect([question(), onClose.mock.calls.length]).toEqual([null, 0]);
        expect(document.getElementById('page-wrapper')).not.toHaveAttribute('inert');
        expect(document.activeElement).toBe(document.getElementById('opener'));
    });

    it('leaves an Escape a control inside has used, and a press on the veil, alone', async() => {
        await open();
        const field = document.getElementById('shortname') as HTMLElement;
        field.addEventListener('keydown', (event) => event.preventDefault(), {once: true});
        fireEvent.keyDown(field, {key: 'Escape'});
        fireEvent.mouseDown(box().parentElement as HTMLElement);
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.keyDown(field, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe('a save nobody answers', () => {
    /**
     * Open the window, type, save, and wait for longer than the window does.
     *
     * @returns {Promise} Resolves with what closes it.
     */
    const waitInVain = async(): Promise<{close: () => void}> => {
        const view = await open();
        type();
        jest.useFakeTimers();
        fireEvent.click(save());
        act(() => {
            jest.advanceTimersByTime(PATIENCE - 1);
        });
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).toBeNull();
        act(() => {
            jest.advanceTimersByTime(1);
        });
        jest.useRealTimers();
        return view;
    };

    it('is said, and can be left, knowing it may still go through', async() => {
        await waitInVain();
        expect(screen.getByText('hubv2_form_unanswered')).not.toHaveClass('visually-hidden');
        expect(save()).toHaveAttribute('aria-disabled', 'true');
        expect(screen.getByRole('button', {name: 'core:cancel'})).not.toHaveAttribute('aria-disabled');
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).toHaveAccessibleDescription('hubv2_form_leave');
        await answer('hubv2_form_keepwaiting');
        expect([question(), onClose.mock.calls.length]).toEqual([null, 0]);
        fireEvent.click(screen.getByRole('button', {name: 'core:cancel'}));
        await answer('hubv2_form_leave_button');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('is asked about no more once it was refused: the question goes, and the field to mend has the focus', async() => {
        await waitInVain();
        const rects = jest.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).toHaveAccessibleDescription('hubv2_form_leave');
        await act(async() => FakeForm.last.refuse(SAID));
        expect([question(), onClose.mock.calls.length]).toEqual([null, 0]);
        expect(document.activeElement).toBe(document.getElementById('shortname'));
        expect(document.activeElement).toHaveAccessibleDescription('Taken.');
        rects.mockRestore();
    });

    it('still tells its owner when it goes through after the window closed', async() => {
        const {close} = await waitInVain();
        const form = FakeForm.last;
        close();
        form.trigger(EVENTS.FORM_SUBMITTED, {competencyid: 7});
        expect(onSaved).toHaveBeenCalledWith({competencyid: 7}, true);
    });

    it('says when it was refused after the window closed, and draws nothing', async() => {
        const {close} = await waitInVain();
        const form = FakeForm.last;
        close();
        form.refuse();
        expect(form.container.innerHTML).not.toContain('has-danger');
        await waitFor(() => expect(addToast).toHaveBeenCalledWith('hubv2_form_refusedlate', {type: 'danger'}));
    });
});

describe('saving', () => {
    it('keeps the page asking before it is left while the request is out, though core takes the form for saved', async() => {
        // Core's listener, as core_form/changechecker has it.
        const core = (event: Event): void => {
            (event.target as HTMLElement).dataset.formSubmitted = 'true';
        };
        await open();
        // Heard after the window's own would be, were that on the document too.
        document.addEventListener('submit', core);
        type();
        fireEvent.click(save());
        const form = FakeForm.last.container.querySelector('form');
        expect(FakeForm.last.sent).toBe(1);
        expect(form?.dataset.formSubmitted).toBe('false');
        expect(form?.dataset.formDirty).toBe('true');
        document.removeEventListener('submit', core);
    });


    it('sends once, waits for the answer, and asks nothing after it', async() => {
        await open();
        type();
        fireEvent.click(save());
        fireEvent.click(save());
        // Nor from inside the form, as Enter in a field may ask.
        fireEvent.submit(FakeForm.last.container.querySelector('form') as HTMLFormElement);
        expect(FakeForm.last.sent).toBe(1);
        expect(save()).toHaveAttribute('aria-disabled', 'true');
        fireEvent.keyDown(box(), {key: 'Escape'});
        fireEvent.click(screen.getByRole('button', {name: 'core:cancel'}));
        expect(onClose).not.toHaveBeenCalled();
        act(() => {
            FakeForm.last.trigger(EVENTS.FORM_SUBMITTED, {competencyid: 7});
        });
        expect(onSaved).toHaveBeenCalledWith({competencyid: 7}, false);
        expect(question()).toBeNull();
    });

    it('puts the focus on the field the server refused, open to be saved again, and still knows it was changed', async() => {
        await open();
        type();
        // Jsdom lays nothing out: every element is drawn.
        const rects = jest.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
        fireEvent.click(save());
        act(() => FakeForm.last.refuse(SAID));
        rects.mockRestore();
        expect(document.activeElement).toBe(document.getElementById('shortname'));
        expect(document.activeElement).toHaveAccessibleDescription('Taken.');
        expect(save()).not.toHaveAttribute('aria-disabled');
        // Leaving the page asks too: core reads it on the form.
        expect(FakeForm.last.container.querySelector('form')?.dataset.formDirty).toBe('true');
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).not.toBeNull();
        await answer('core:cancel');
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.click(save());
        expect(FakeForm.last.sent).toBe(2);
    });

    it('goes back to the form when the page refuses the values or the request is lost', async() => {
        await open();
        type();
        fireEvent.click(save());
        act(() => {
            FakeForm.last.trigger(EVENTS.CLIENT_VALIDATION_ERROR);
        });
        expect(save()).not.toHaveAttribute('aria-disabled');
        fireEvent.click(save());
        const lost = new TypeError('Failed to fetch');
        act(() => {
            expect(FakeForm.last.trigger(EVENTS.ERROR, lost)).toBe(false);
        });
        expect(notifyError).toHaveBeenCalledWith(lost);
        expect(FakeForm.last.enabled).toBe(1);
        expect(save()).not.toHaveAttribute('aria-disabled');
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).not.toBeNull();
    });
});

describe('a button of the form that draws it again', () => {
    it('is pressed once, keeps the focus, and does not forget that something was typed', async() => {
        await open();
        type();
        const more = (): HTMLElement => screen.getByRole('button', {name: 'More'});
        const pressed = jest.fn();
        FakeForm.last.container.addEventListener(EVENTS.NOSUBMIT_BUTTON_PRESSED, (event) => pressed(event.defaultPrevented));
        fireEvent.click(more());
        fireEvent.click(more());
        expect(pressed.mock.calls).toEqual([[false], [true]]);
        await act(async() => FakeForm.last.draw(FORM));
        expect(document.activeElement).toBe(more());
        expect(save()).not.toHaveAttribute('aria-disabled');
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect(question()).not.toBeNull();
    });
});

describe('a form that does not come', () => {
    it('closes the window and says why', async() => {
        FakeForm.failing = true;
        render(<FormWindow labels={labels} title="Edit competency" formclass="a\form" args={{id: 4}} onSaved={onSaved}
            onClose={onClose} onLostFocus={onLostFocus} />);
        await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
        expect(notifyError).toHaveBeenCalledWith(new Error('refused'));
    });

    it('leaves the words to its caller, when that has better ones', async() => {
        FakeForm.failing = true;
        const onUnread = jest.fn(() => true);
        render(<FormWindow labels={labels} title="Edit competency" formclass="a\form" args={{id: 4}} onSaved={onSaved}
            onClose={onClose} onUnread={onUnread} onLostFocus={onLostFocus} />);
        await waitFor(() => expect(onUnread).toHaveBeenCalledWith(new Error('refused')));
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(notifyError).not.toHaveBeenCalled();
    });

    it('is not drawn once the window has closed', async() => {
        const {unmount} = render(<FormWindow labels={labels} title="Edit competency" formclass="a\form" args={{id: 4}}
            onSaved={onSaved} onClose={onClose} onLostFocus={onLostFocus} />);
        await waitFor(() => expect(FakeForm.last).toBeDefined());
        const {container} = FakeForm.last;
        container.innerHTML = '';
        unmount();
        FakeForm.last.updateForm();
        expect(container.querySelector('form')).toBeNull();
    });
});

describe('a form that takes long', () => {
    const WORDS = {sending: 'SENDING', waiting: 'STILL', leavetitle: 'hubv2_form_leave_title', leave: 'GOES ON', lost: 'LOST',
        refusedlate: 'REFUSED.'};
    const BUSY = {errorcode: 'busy', message: 'Another <one> is running.'};
    const send = (): HTMLElement => screen.getByRole('button', {name: 'Import'});
    const line = (): Element | null => box().querySelector('.local-dimensions-hubv2-dialog-foot [role="status"]');

    /**
     * Send it, and close its window once it was waited for for long enough.
     *
     * @returns {Promise} Resolves with the form, which goes on, and with what is run as it ends.
     */
    const leave = async(): Promise<{form: FakeForm, ended: jest.Mock}> => {
        const ended = jest.fn();
        const onLeft = jest.fn(() => ended);
        const {close} = await open({submit: 'Import', words: WORDS, fits: true, onLeft});
        jest.useFakeTimers();
        fireEvent.click(send());
        act(() => {
            jest.advanceTimersByTime(PATIENCE);
        });
        jest.useRealTimers();
        const form = FakeForm.last;
        fireEvent.keyDown(box(), {key: 'Escape'});
        expect([question(), onLeft.mock.calls.length]).toEqual([expect.anything(), 0]);
        expect(question()).toHaveAccessibleDescription('GOES ON');
        await answer('hubv2_form_leave_button');
        expect([onLeft.mock.calls.length, onClose.mock.calls.length, ended.mock.calls.length]).toEqual([1, 1, 0]);
        close();
        return {form, ended};
    };

    it('says its own words while it waits, in sight, and has its own button', async() => {
        await open({submit: 'Import', words: WORDS, fits: true});
        expect(screen.queryByRole('button', {name: 'core:savechanges'})).toBeNull();
        expect(line()).toHaveClass('visually-hidden');
        jest.useFakeTimers();
        fireEvent.click(send());
        expect(line()).toHaveTextContent('SENDING');
        expect(line()).not.toHaveClass('visually-hidden');
        act(() => {
            jest.advanceTimersByTime(PATIENCE);
        });
        jest.useRealTimers();
        expect(line()).toHaveTextContent('STILL');
        expect(line()).not.toHaveClass('visually-hidden');
    });

    it('tells in the window why it came to nothing, the server\'s words or that nobody knows, and is sent again', async() => {
        await open({submit: 'Import', words: WORDS});
        fireEvent.click(send());
        act(() => {
            FakeForm.last.trigger(EVENTS.ERROR, BUSY);
        });
        expect(screen.getByRole('alert')).toHaveTextContent('Another <one> is running.');
        expect(notifyError).not.toHaveBeenCalled();
        fireEvent.click(send());
        expect(screen.queryByRole('alert')).toBeNull();
        act(() => {
            FakeForm.last.trigger(EVENTS.ERROR, new Error('Failed to fetch'));
        });
        expect(screen.getByRole('alert')).toHaveTextContent('LOST');
        expect(FakeForm.last.sent).toBe(2);
        // What a field was refused for goes as it is sent again, and not from a form that is saved in a moment.
        fireEvent.click(send());
        act(() => FakeForm.last.refuse());
        await act(async() => undefined);
        expect(FakeForm.last.container.querySelector('.has-danger')).not.toBeNull();
        fireEvent.click(send());
        expect(FakeForm.last.container.querySelector('.has-danger')).toBeNull();
    });

    it('says so to its owner as it is left, and again as it ends, with the answer that came after', async() => {
        const {form, ended} = await leave();
        form.trigger(EVENTS.FORM_SUBMITTED, {frameworkid: 7});
        expect([onSaved.mock.calls, ended.mock.calls.length]).toEqual([[[{frameworkid: 7}, true]], 1]);
    });

    const ENDS: [string, (form: FakeForm) => void, string][] = [
        ['refused on a field', (form) => form.refuse(`${REFUSED}<div class="form-control-feedback">Taken &amp; gone.</div>`),
            'REFUSED. Taken &amp; gone.'],
        ['refused', (form) => form.trigger(EVENTS.ERROR, BUSY), 'REFUSED. Another &lt;one&gt; is running.'],
        ['lost', (form) => form.trigger(EVENTS.ERROR, new Error('Failed to fetch')), 'LOST'],
    ];
    it.each(ENDS)('is named in the page, with the reason, when it was left and then %s', async(name, end, words) => {
        const {form, ended} = await leave();
        end(form);
        await waitFor(() => expect(addToast.mock.calls).toEqual([[words, {type: 'danger', autohide: false}]]));
        expect([ended.mock.calls.length, (notifyError as jest.Mock).mock.calls.length]).toEqual([1, 0]);
    });

    it('is told of in the page once the window that is open by then has closed, and not in it', async() => {
        const {form} = await leave();
        document.getElementById('page-wrapper')?.remove();
        const {close} = await open();
        expect(FakeForm.last).not.toBe(form);
        form.trigger(EVENTS.ERROR, BUSY);
        await act(async() => undefined);
        expect(addToast).not.toHaveBeenCalled();
        close();
        await waitFor(() => expect(addToast.mock.calls)
            .toEqual([['REFUSED. Another &lt;one&gt; is running.', {type: 'danger', autohide: false}]]));
    });

    it.each([[false, 'STILL', 'GOES ON'], [true, 'WAITS', 'ALL WAITS']])('has other words when its box is ticked: %s',
        async(ticked, waiting, leaving) => {
            FakeForm.html = `${FORM}<input type="hidden" name="update" value="0"><input type="checkbox" name="update" value="1">`;
            await open({submit: 'Import', words: {...WORDS, ticked: {box: 'update', waiting: 'WAITS', leave: 'ALL WAITS'}}});
            (FakeForm.last.container.querySelector('[type="checkbox"]') as HTMLInputElement).checked = ticked;
            jest.useFakeTimers();
            fireEvent.click(send());
            expect(line()).toHaveTextContent('SENDING');
            act(() => {
                jest.advanceTimersByTime(PATIENCE);
            });
            jest.useRealTimers();
            expect(line()).toHaveTextContent(new RegExp(`^${waiting}$`));
            fireEvent.keyDown(box(), {key: 'Escape'});
            expect(question()).toHaveAccessibleDescription(leaving);
        });

    it('is no import that goes on when it is closed before it is sent', async() => {
        const onLeft = jest.fn();
        await open({submit: 'Import', words: WORDS, onLeft});
        fireEvent.click(screen.getByRole('button', {name: 'core:cancel'}));
        expect([onLeft.mock.calls.length, onClose.mock.calls.length]).toEqual([0, 1]);
    });
});

describe('what stands beside the window', () => {
    it('is told whether the form takes changes: not while it is being saved, and again once it was refused', async() => {
        await open({beside: (host, ready) => <output>{ready ? 'READY' : 'BUSY'}</output>});
        expect(await screen.findByText('READY')).toBeInTheDocument();
        fireEvent.click(save());
        expect(screen.getByText('BUSY')).toBeInTheDocument();
        act(() => FakeForm.last.refuse());
        await act(async() => undefined);
        expect(screen.getByText('READY')).toBeInTheDocument();
    });

    it('comes once the form is there, is given its element, and has its own keys', async() => {
        const hosts: HTMLElement[] = [];
        await open({beside: (host) => {
            hosts.push(host);
            return <button type="button">Beside</button>;
        }});
        const beside = await screen.findByRole('button', {name: 'Beside'});
        expect(hosts[0].querySelector('form')).not.toBeNull();
        expect(box()).not.toContainElement(beside);
        fireEvent.keyDown(beside, {key: 'Escape'});
        expect(onClose).not.toHaveBeenCalled();
    });
});
