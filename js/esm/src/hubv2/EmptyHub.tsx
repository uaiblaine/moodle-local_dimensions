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
 * The hub where there is no structure to show: the bar with the context alone, and under it why, with the ways on.
 *
 * Either a category is still to be chosen, or the context has no structure the viewer is shown. A person who manages there makes
 * or imports the first one here. Both offer "Refresh", for whoever waits for a colleague's.
 *
 * An import whose window was closed takes nobody anywhere as it ends. There is no list here to look for its structure in, so what
 * said that there is none says that the import is over, with the way to see it.
 *
 * The tab asks this one too before it draws itself again (useredraw.ts): an open list would go with the drawing.
 *
 * @module     local_dimensions/hubv2/EmptyHub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import Bar from './Bar';
import type {BarLayer} from './Bar';
import {useBarFocus} from './barfocus';
import type {BarButtons} from './barfocus';
import {contextName} from './ContextPicker';
import FormWindow from './FormWindow';
import {useImporting} from './importing';
import {fill} from './strings';
import type {Labels} from './strings';
import type {EmptyProps} from './types';
import {useNoList} from './openlist';
import {useLinkGone} from './uselinkgone';
import {usePlaces} from './useplace';
import {useExpandedVisit} from './useexpanded';
import {useRedraw} from './useredraw';
import {useStructures} from './usestructures';
import type {StructureForm} from './usestructures';

/**
 * The hub with no structure.
 *
 * @param {object} props The page's props and the loaded labels.
 * @returns {ReactNode} It.
 */
const EmptyHub = ({labels, context, structures, rtl, linkgone}: EmptyProps & {labels: Labels}): ReactNode => {
    const root = useRef<HTMLDivElement>(null);
    const title = useRef<HTMLParagraphElement>(null);
    const contextbutton = useRef<HTMLButtonElement>(null);
    const none = useRef<HTMLButtonElement>(null);
    const [layer, setLayer] = useState<BarLayer | null>(null);
    const buttons: BarButtons = {context: contextbutton, structure: none, menu: none, commands: none, view: none};
    const places = usePlaces(root, buttons, labels);
    const {show, goTo} = places;
    // The new structure's form: the ref is what a second press reads before React has drawn it.
    const [form, setForm] = useState<StructureForm | null>(null);
    const formRef = useRef<StructureForm | null>(null);
    useRedraw({
        /**
         * Whether a list or the form is open.
         *
         * @returns {boolean} Whether one is.
         */
        busy: () => layer !== null || formRef.current !== null,
    }, [layer, form]);
    // The context's button has it again where that is what was changed. Any other that asked is not here: what it led to is said.
    useBarFocus(root, (place) => (place === 'context' ? contextbutton.current : null) ?? title.current);
    useExpandedVisit(root);
    useNoList(root);
    useLinkGone(root, linkgone, labels);

    /**
     * Open the form's window, or close it with null.
     *
     * @param {object|null} next The form.
     * @returns {void}
     */
    const showForm = (next: StructureForm | null): void => {
        formRef.current = next;
        setForm(next);
    };
    // The structure an import has made since, with what is said of it.
    const [came, setCame] = useState<{id: number, words: string} | null>(null);
    const run = useStructures({
        labels, structures, places, place: contextName(labels, context), openForm: showForm,
        /**
         * Take the structure an import has made.
         *
         * @param {number} id The structure.
         * @param {string} words What is said of it.
         * @returns {void}
         */
        came: (id, words) => setCame({id, words}),
        /**
         * Whether the form is open as of this moment.
         *
         * @returns {boolean} Whether it is.
         */
        formOpen: () => formRef.current !== null,
    });

    const importing = useImporting();
    const waiting = context.needscategory;
    return (
        <div ref={root} className="local-dimensions-hubv2-layout local-dimensions-hubv2-emptyhub">
            <Bar labels={labels} context={context} rtl={rtl} stacked={false} buttons={buttons} layer={layer} onLayer={setLayer}
                onContext={goTo} />
            <div className="local-dimensions-hubv2-oempty" data-region="hub-empty">
                <span className="local-dimensions-hubv2-oempty-icon" aria-hidden="true">
                    <i className={`fa ${waiting ? 'fa-folder' : 'fa-sitemap'}`} />
                </span>
                {/* As long as the page: words that come together with what announces them are often not read. */}
                <div role="status" className="local-dimensions-hubv2-emptysaid">
                    <p ref={title} tabIndex={-1} className="local-dimensions-hubv2-oempty-title">
                        {came?.words ?? (waiting ? labels.managecompetencies_category_placeholder : labels.noframeworks)}
                    </p>
                    {importing ? (
                        <p className="local-dimensions-hubv2-importing">
                            <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                            {labels.central_frameworks_importing}
                        </p>
                    ) : null}
                </div>
                {waiting ? (
                    <>
                        <p className="local-dimensions-hubv2-oempty-text">{labels.managecompetencies_selectcategory_help}</p>
                        <button type="button" className="btn btn-primary" onClick={() => setLayer('context')}>
                            {labels.hubv2_context_choose}
                        </button>
                    </>
                ) : null}
                {/* A hub entered from a category's own menu stays there: no other context to advise, and the bar has the name. */}
                {waiting || context.locked ? null : (
                    <p className="local-dimensions-hubv2-oempty-text">
                        {fill(labels.hubv2_empty_context, contextName(labels, context))}
                    </p>
                )}
                {!waiting && structures.cancreate ? (
                    <div className="local-dimensions-hubv2-emptyways">
                        {came ? (
                            <button type="button" className="btn btn-primary" onClick={() => show(came.id, {from: 'context'})}>
                                {labels.hubv2_import_show}
                            </button>
                        ) : null}
                        <button type="button" className={came ? 'btn btn-outline-secondary' : 'btn btn-primary'}
                            onClick={() => run('fwnew', null, null)}>
                            <i className="fa fa-plus me-1" aria-hidden="true" />{labels.central_frameworks_new}
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => run('fwimport', null, null)}>
                            <i className="fa fa-upload me-1" aria-hidden="true" />{labels.hubv2_structures_import}
                        </button>
                    </div>
                ) : null}
                {!waiting && !structures.cancreate && !context.locked ? (
                    <button type="button" className="btn btn-primary" onClick={() => setLayer('context')}>
                        {labels.hubv2_empty_change}
                    </button>
                ) : null}
                {!waiting && structures.canscalespage ? (
                    <a href={structures.scalesurl}>{labels.hubv2_structures_scales}</a>
                ) : null}
                <div className="local-dimensions-hubv2-emptyways">
                    <button type="button" className="local-dimensions-hubv2-quiet" onClick={() => show(0, {from: 'structure'})}>
                        <i className="fa fa-rotate" aria-hidden="true" />{labels['core:refresh']}
                    </button>
                </div>
            </div>
            {form ? (
                <FormWindow {...form} labels={labels}
                    onSaved={(answer, late) => {
                        // It may come after the person stopped waiting, with another form open.
                        if (formRef.current === form) {
                            showForm(null);
                        }
                        form.saved(answer, late);
                    }}
                    onClose={() => showForm(null)}
                    onLostFocus={() => (contextbutton.current ?? title.current)?.focus()} />
            ) : null}
        </div>
    );
};

export default EmptyHub;
