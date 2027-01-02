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
 * Core's windows for the tests of the Learning plans tab: they stand in the page, answer core's own event names through core's
 * jQuery, and end as core's do, by one closing event however they were closed.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import {PLUGIN, amdPage} from '../hubv2/amdpage';
import type {AmdModule} from '../hubv2/amdpage';

/** What of jQuery is used here. */
type JQuery = {
    [at: number]: HTMLElement,
    on: (name: string, ...rest: unknown[]) => JQuery,
    one: (name: string, listener: () => void) => JQuery,
    trigger: (event: unknown) => JQuery,
    addClass: (name: string) => JQuery,
};
type Library = {(element: HTMLElement): JQuery, Event: (name: string) => {isDefaultPrevented: () => boolean}};

const folder = join(PLUGIN, '../../lib/jquery');
const file = readdirSync(folder).find((name) => /^jquery-[\d.]+\.js$/.test(name)) as string;
const $ = require(join(folder, file)) as Library;

/** Core's names of a window's events. */
const events = amdPage({})('core/modal_events').default as Record<string, string>;

/** What a window is made of. */
type Given = {title?: unknown, body?: string, show?: boolean};

/** One window of core's. */
export class CoreWindow {
    root: HTMLElement;

    constructor({title, body = ''}: Given) {
        this.root = document.createElement('div');
        this.root.className = 'modal';
        this.root.innerHTML = `<div class="modal-dialog"><div class="modal-header"><h5></h5><button class="btn-close"></button>
            </div><div class="modal-body">${body}</div>
            <div class="modal-footer"><button data-action="save"></button><button data-action="cancel"></button></div></div>`;
        // Core takes a promise of the title too.
        void (async() => {
            (this.root.querySelector('h5') as HTMLElement).textContent = String(await title);
        })();
        opened.push(this);
    }

    static create = async(given: Given): Promise<CoreWindow> => {
        const made = new CoreWindow(given);
        if (given.show) {
            made.show();
        }
        return made;
    };

    getRoot = (): JQuery => $(this.root);
    getBody = (): JQuery => $(this.root.querySelector('.modal-body') as HTMLElement);
    getFooter = (): JQuery => $(this.root.querySelector('.modal-footer') as HTMLElement);
    getActionSelector = (action: string): string => `[data-action="${action}"]`;
    setRemoveOnClose = (): void => undefined;
    setSaveButtonText = (): void => undefined;
    setButtonText = (): void => undefined;

    setBody = (html: string): void => {
        (this.root.querySelector('.modal-body') as HTMLElement).innerHTML = html;
    };

    setButtonDisabled = (action: string, disabled: boolean): void => {
        (this.root.querySelector(`.modal-footer [data-action="${action}"]`) as HTMLButtonElement).disabled = disabled;
    };

    show = (): void => {
        document.body.append(this.root);
        this.getRoot().trigger(events.shown);
    };

    /** Close it, by Escape, its cross or a click outside: core tells of no button. */
    close = (): void => {
        this.getRoot().trigger(events.hidden);
        this.root.remove();
    };

    /** Press one of its two buttons: core tells of it, then closes unless a listener prevented that. */
    press = (button: 'save' | 'delete' | 'cancel'): void => {
        const event = $.Event(events[button]);
        this.getRoot().trigger(event);
        if (!event.isDefaultPrevented()) {
            this.close();
        }
    };
}

/** Every window that was made, in order. */
export const opened: CoreWindow[] = [];

/** The last one made. */
export const last = (): CoreWindow => opened[opened.length - 1];

/** Every form's window that was made, in order. */
export const forms: ModalForm[] = [];

/** Core's window round a form: the test says what was saved. */
export class ModalForm extends EventTarget {
    events = {FORM_SUBMITTED: 'saved', LOADED: 'loaded'};
    modal: CoreWindow | null = null;

    constructor(public given: {formClass: string, args: Record<string, unknown>, modalConfig: {title: string}}) {
        super();
        forms.push(this);
    }

    show = (): void => {
        this.modal = new CoreWindow({title: this.given.modalConfig.title});
        this.modal.show();
        this.dispatchEvent(new CustomEvent('loaded'));
    };

    /** The server saved it, and answered this. */
    save = (answer: object): void => {
        this.dispatchEvent(new CustomEvent('saved', {detail: answer}));
        this.modal?.close();
    };
}

/** Core's question with two buttons, over one window. */
const ask = (yes: 'save' | 'delete') => async(title: string, body: string, label: string, onyes: () => void, onno: () => void):
Promise<CoreWindow> => {
    const made = await CoreWindow.create({title, body, show: true});
    made.getRoot().on(events[yes], onyes).on(events.cancel, onno);
    return made;
};

/** What core gives a module that opens windows. */
export const coreWindows: Record<string, AmdModule> = {
    'core/modal': {'__esModule': true, 'default': CoreWindow},
    'core/modal_save_cancel': {'__esModule': true, 'default': CoreWindow},
    'core/modal_delete_cancel': {'__esModule': true, 'default': CoreWindow},
    'core/notification': {'__esModule': true, 'default': {deleteCancel: ask('delete'), saveCancel: ask('save')}},
    'core_form/modalform': {'__esModule': true, 'default': ModalForm},
};

/** Let every answer arrive. */
export const settle = async(): Promise<void> => {
    await new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
};
