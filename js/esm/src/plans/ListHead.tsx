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
 * The head of the list: how many templates there are, what makes one, the list's options, and under them what the list is filtered
 * by.
 *
 * The count says how many are listed and how many more are hidden, the latter to who manages them. With one context shown and a
 * filter in force, a button looks for the same in every context.
 *
 * @module     local_dimensions/plans/ListHead
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {heldKey} from '../hubv2/gestures';
import Menu from '../hubv2/Menu';
import {fill, fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {optionItems} from './commands';
import type {OptionAction} from './commands';
import type {ListState} from './types';
import type {Plans} from './useplans';

/** The head's props. */
export type ListHeadProps = {
    labels: Labels,
    list: ListState,
    plans: Pick<Plans, 'goTo' | 'unfilter' | 'showHidden' | 'sortBy'>,
    // Whether the list was read, and whether it is being read again for longer than a moment.
    known: boolean,
    slow: boolean,
    // What is being done with the list meanwhile, in the count's place; empty for nothing.
    doing: string,
    // Whether the options' menu is open.
    open: boolean,
    onOpen: (open: boolean) => void,
    // Each with the button, which the question about the place hangs from.
    onNew: (button: HTMLElement) => void,
    onImport: (button: HTMLElement) => void,
    onExport: () => void,
    // The options' button, which has the focus once the last filter was taken away.
    optionsRef: RefObject<HTMLButtonElement | null>,
    rtl: boolean,
    mac: boolean,
};

/**
 * How many templates are listed, in words, and how many of what is asked for are hidden.
 *
 * @param {object} labels The labels.
 * @param {object} list The list.
 * @returns {object} Both, the second one empty for none, or where the first has them.
 */
export const countWords = (labels: Labels, {asked, total, hiddenmatching}: ListState): {listed: string, hidden: string} => ({
    listed: fillCount(labels, 'hubplans_count', total),
    hidden: hiddenmatching > 0 && !asked.withhidden ? fillCount(labels, 'hubplans_counthidden', hiddenmatching) : '',
});

/**
 * The competencies the list is filtered by, each with what takes it away, and the way to every context.
 *
 * @param {object} props The props.
 * @returns {ReactNode} They, or nothing.
 */
const Chips = ({labels, list: {asked}, plans, optionsRef}: Pick<ListHeadProps, 'labels' | 'list' | 'plans' | 'optionsRef'>):
    ReactNode => {
    const box = useRef<HTMLDivElement>(null);
    if (asked.has.length === 0) {
        return null;
    }
    /**
     * Take one away. It stays until the list has come, and the focus goes on before it goes with it.
     *
     * @param {number} index Which.
     * @returns {void}
     */
    const remove = (index: number): void => {
        const chips = [...(box.current?.querySelectorAll<HTMLElement>('.local-dimensions-plans-chip') ?? [])];
        (chips[index + 1] ?? chips[index - 1] ?? optionsRef.current)?.focus();
        plans.unfilter(asked.has[index].id);
    };
    return (
        <div ref={box} className="local-dimensions-plans-chips" data-region="plans-chips">
            {asked.has.map(({id, name}, index) => (
                <button key={id} type="button" className="local-dimensions-plans-chip" title={name}
                    aria-label={fill(labels.central_plans_removefilter, name)} onKeyDown={heldKey} onClick={() => remove(index)}>
                    <span className="local-dimensions-plans-chipname">{name}</span>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            ))}
            {asked.scope.kind === 'context' ? (
                <button type="button" className="local-dimensions-hubv2-quiet" onClick={() => {
                    optionsRef.current?.focus();
                    plans.goTo({kind: 'whole'});
                }}>
                    <i className="fa fa-layer-group" aria-hidden="true" />{labels.hubplans_allcontexts}
                </button>
            ) : null}
        </div>
    );
};

/**
 * The head.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const ListHead = (props: ListHeadProps): ReactNode => {
    const {labels, list, plans, known, slow, doing, open, onOpen, onNew, onImport, onExport, optionsRef, rtl, mac} = props;
    const {asked, status, total, hidden, cancreate} = list;
    // What was pressed of the hidden ones, until the list answers: the store has it with the answer.
    const [pressed, setPressed] = useState<boolean | null>(null);
    useEffect(() => {
        if (status !== 'reading') {
            setPressed(null);
        }
    }, [status, asked]);
    const withhidden = pressed ?? asked.withhidden;
    const count = countWords(labels, list);

    /**
     * Close the menu, with the focus on its button unless a press elsewhere closed it.
     *
     * @param {boolean} outside Whether one did.
     * @returns {void}
     */
    const close = (outside: boolean): void => {
        onOpen(false);
        if (!outside) {
            optionsRef.current?.focus();
        }
    };

    /**
     * Do what an option does. A choice of the hidden ones keeps the menu open.
     *
     * @param {string} id The option.
     * @returns {void}
     */
    const run = (id: OptionAction): void => {
        if (id === 'showhidden') {
            setPressed(!withhidden);
            plans.showHidden(!withhidden);
            return;
        }
        close(false);
        if (id === 'import' && optionsRef.current) {
            onImport(optionsRef.current);
        } else if (id === 'exportlist') {
            onExport();
        } else if (id === 'sortname' || id === 'sortdue') {
            plans.sortBy(id === 'sortname' ? 'name' : 'due');
        }
    };

    return (
        <div className="local-dimensions-plans-head">
            <div className="local-dimensions-plans-headline">
                <p className="local-dimensions-plans-count">
                    {doing !== '' ? <span>{doing}</span> : null}
                    {known && doing === '' ? (
                        <>
                            <span>{count.listed}</span>
                            {count.hidden ? <> <span className="local-dimensions-plans-counthidden">{count.hidden}</span></> : null}
                        </>
                    ) : null}
                    {slow || doing !== '' ? <> <span className="spinner-border spinner-border-sm" aria-hidden="true" /></> : null}
                </p>
                <div className="local-dimensions-plans-headtools">
                    {cancreate ? (
                        <button type="button" className="local-dimensions-hubv2-barbtn local-dimensions-plans-new"
                            onClick={(event) => onNew(event.currentTarget)}>
                            <i className="fa fa-plus" aria-hidden="true" />{labels.hubplans_new}
                        </button>
                    ) : null}
                    <button
                        ref={optionsRef}
                        type="button"
                        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom
                            local-dimensions-plans-options"
                        aria-label={labels.hubplans_options}
                        data-dim-tip={labels.hubplans_options}
                        aria-haspopup="menu"
                        aria-expanded={open}
                        onClick={() => (open ? close(false) : onOpen(true))}
                    >
                        <i className="fa fa-sliders" aria-hidden="true" />
                        <i className="fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron" aria-hidden="true" />
                    </button>
                </div>
            </div>
            <Chips labels={labels} list={list} plans={plans} optionsRef={optionsRef} />
            {open && optionsRef.current ? (
                <Menu label={labels.hubplans_options} name="plans-options" anchor={optionsRef.current} pane={null} rtl={rtl}
                    mac={mac} items={optionItems(labels, {sort: asked.sort, withhidden, hidden, cancreate, total})}
                    groups={{sort: {label: labels.hubplans_sort, heading: true}}}
                    onClose={close}
                    onRun={(id) => run(id as OptionAction)} />
            ) : null}
        </div>
    );
};

export default ListHead;
