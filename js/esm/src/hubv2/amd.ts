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
 * The one door from the canvas's ES modules to Moodle's AMD modules.
 *
 * A component cannot import an AMD module: the import map Moodle serves resolves `@moodle/lms/`,
 * react and react-dom, and nothing of RequireJS, so `import Ajax from 'core/ajax'` in a .tsx fails
 * to resolve in the browser and the canvas never mounts. AMD is reached through core's loader
 * (`@moodle/lms/core/amd`) instead, and only from this file. Every module the canvas may load is a
 * key of `Modules`, so any other name is a type error under the tsc gate; the hub's dialogues are
 * reached here and never copied. Strings and the pending counter are core's ES modules
 * (`@moodle/lms/core/stringUtils`, `@moodle/lms/core/pending`) and are imported, not bridged.
 *
 * @module     local_dimensions/hubv2/amd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {requireAsync} from '@moodle/lms/core/amd';
import {track} from './pending';
import type {CategoryHit} from './types';

/** One web-service call for core/ajax. */
export type AjaxRequest = {methodname: string, args: Record<string, unknown>};

/** The part of core/ajax the canvas uses. */
export type AjaxModule = {call: (requests: AjaxRequest[]) => Promise<unknown>[]};

/** One form of core_form/dynamicform, which dispatches its events on the element it draws the form in. */
export type DynamicFormInstance = {
    events: Record<'FORM_SUBMITTED' | 'CLIENT_VALIDATION_ERROR' | 'SERVER_VALIDATION_ERROR' | 'ERROR' | 'NOSUBMIT_BUTTON_PRESSED'
        | 'SUBMIT_BUTTON_PRESSED', string>,
    load: (args: Record<string, unknown>) => Promise<unknown>,
    updateForm: (answer: {html: string, js: string}) => unknown,
    enableButtons: () => void,
    notifyResetFormChanges: () => void,
};

/** Core_form/dynamicform: its module is the class. */
export type DynamicFormModule = new (container: HTMLElement, formClass: string) => DynamicFormInstance;

/** The part of core_form/changechecker the workspace uses. */
export type ChangeCheckerModule = {
    watchForm: (form: HTMLElement) => void,
    markFormAsDirty: (form: HTMLElement) => void,
    resetFormDirtyState: (form: HTMLElement) => void,
};

/** Local_dimensions/central/errors. */
export type ErrorsModule = {notifyError: (error: unknown) => Promise<void>};

/**
 * Local_dimensions/central/preferences: the hub's saved display choices, among them the outline's display options
 * (structure.id, .tax, .rule), the workspace's lens, how its map is arranged and its panes (structure.lens, .arrangement,
 * .outlinewidth, .panelwidth, .panelhidden). Only a store the page seeded knows the viewer's. `classicgone` is written false once
 * the line that says that the classic view is gone was closed, and never anything else.
 *
 * The Learning plans tab keeps its own in a section of its own, `plans`, with whether its list has the hidden templates; a store
 * that knows neither has none.
 */
export type PreferencesModule = {
    getDisplay: () => {structure: Record<string, unknown>, plans?: Record<string, unknown>, plansshowdisabled?: boolean},
    getNav: () => {showhiddencats: boolean},
    isInitialised: () => boolean,
    saveDisplay: (partial: {structure: Record<string, boolean | string | number>} | {classicgone: false}
        | {plans: Record<string, boolean | string | number>} | {plansshowdisabled: boolean}) => void,
};

/**
 * Local_dimensions/central/frameworks: the copy of a framework and its file (usestructures.tsx). Each goes through a service that
 * checks the right in the framework's own context.
 */
export type FrameworksModule = {
    duplicate: (id: number) => Promise<unknown>,
    exportFramework: (id: number) => Promise<void>,
};

/**
 * Local_dimensions/central/structure: the Competencies tab, which shows a framework by reloading its pane. A reload that fails
 * rejects, with the tab, the address and the saved place as they were.
 */
export type StructureTabModule = {
    showFramework: (pane: HTMLElement, frameworkid: number) => Promise<void>,
    showView: (view: 'outline' | 'map' | 'both') => void,
    whenNothingIsOpen: (task: () => void) => void,
};

/**
 * Local_dimensions/central/context: the page's own context line, which the workspace's bar covers and keeps in step. follow()
 * covers it or brings it back, as the tab on the page says.
 */
export type ContextModule = {
    showContext: (contexttype: 'system' | 'coursecat', category: CategoryHit | null) => Promise<void>,
    keepHiddenCategories: (on: boolean) => void,
    follow: () => void,
};

/**
 * Local_dimensions/central/plans: where the Learning plans tab is, kept in the pane, the address and the saved preference once its
 * workspace is there. Without `whole` or a context, only the open template has changed.
 */
export type PlansTabModule = {
    keepPlace: (place: {templateid: number, whole?: undefined, contexttype?: undefined, category?: undefined}
        | {templateid: number, whole: true, contexttype?: undefined, category?: undefined}
        | {templateid: number, whole?: false, contexttype: 'system' | 'coursecat', category: CategoryHit | null}) => void,
};

/** Local_dimensions/central/tabs: a tab's pane is read and drawn again. It rejects when it could not be read. */
export type TabsModule = {
    reloadPane: (pane: HTMLElement, args?: object | null, options?: {quiet?: boolean, uncovered?: boolean}) => Promise<void>,
};

/** Local_dimensions/central/toast: the hub's toasts, in the page's region, which outlives the workspace. */
export type ToastModule = {add: (message: string, configuration?: Record<string, unknown>) => Promise<void>};

/**
 * Local_dimensions/central/plans_windows: the windows of the Learning plans tab, one function each. None answers to who opened
 * it, which may be gone by then: each ends by an event of the document. askPosition() alone answers, with the competency whose
 * place was chosen, or null. The export ends by none, since it changes nothing.
 */
export type PlansWindowsModule = {
    openTemplate: (args: {contextid: number, token: number} | {templateid: number, token: number}) => unknown,
    openCompetency: (args: {templateid: number, competencyid: number, frameworkid: number}) => unknown,
    deleteTemplate: (args: {templateid: number, name: string}) => unknown,
    removeCompetency: (args: {templateid: number, competencyid: number, name: string}) => unknown,
    askPosition: (args: {items: {id: number, name: string}[], competencyid: number}) => Promise<number | null>,
    addCompetencies: (args: {templateid: number, contextid: number, excludeids: number[]}) => unknown,
    manageParticipants: (args: {
        templateid: number, templatename: string, contextid: number, tab?: 'cohorts' | 'users' | 'roles' | 'enrol',
        rights: Record<'canassignroles' | 'canmanageenrol' | 'cancohortpage' | 'canuserpage' | 'canenrolpage', boolean>,
    }) => unknown,
    importTemplates: (args: {contextid: number}) => unknown,
    exportTemplates: (args: {
        contextid: number, templates: {id: number, name: string, idnumber: string}[], selectedids: number[],
    }) => unknown,
};

/** Every AMD module the canvas may load, by its RequireJS name. */
export interface Modules {
    'core/ajax': AjaxModule,
    'core_form/changechecker': ChangeCheckerModule,
    'core_form/dynamicform': DynamicFormModule,
    'local_dimensions/central/errors': ErrorsModule,
    'local_dimensions/central/preferences': PreferencesModule,
    'local_dimensions/central/frameworks': FrameworksModule,
    'local_dimensions/central/structure': StructureTabModule,
    'local_dimensions/central/context': ContextModule,
    'local_dimensions/central/tabs': TabsModule,
    'local_dimensions/central/plans': PlansTabModule,
    'local_dimensions/central/plans_windows': PlansWindowsModule,
    'local_dimensions/central/toast': ToastModule,
}

/** The name of an AMD module the canvas may load. */
export type ModuleName = keyof Modules;

/**
 * Load one AMD module, once core/first has loaded.
 *
 * With the JavaScript cache on, every AMD module the page loads arrives in one bundle, reached as
 * core/first; asked for by name before RequireJS knows the module is inside it, a module would be
 * fetched a second time on its own. The footer has already asked for core/first, so waiting for it
 * costs no request.
 *
 * RequireJS answers on a timer of its own, a module already there included, so the page is pending from
 * the call to the answer: what the caller does with the module, a choice to write down, has not begun
 * in between, and nothing else on the page says that it will.
 *
 * @param {string} name The module's RequireJS name, one of `Modules`.
 * @returns {Promise} Resolves with the module; rejects with RequireJS's error when it cannot load.
 */
export const load = <K extends ModuleName>(name: K): Promise<Modules[K]> =>
    track('load', requireAsync('core/first').then(() => requireAsync<Modules[K]>(name)));

/**
 * Report a failure through the hub's own error router (a toast when offline, core's dialogue
 * otherwise), falling back to the console when even that cannot load.
 *
 * @param {*} error The rejection value.
 * @returns {Promise} Resolves once reported.
 */
export const notifyError = async(error: unknown): Promise<void> => {
    try {
        const errors = await load('local_dimensions/central/errors');
        await errors.notifyError(error);
    } catch {
        window.console.error(error);
    }
};
