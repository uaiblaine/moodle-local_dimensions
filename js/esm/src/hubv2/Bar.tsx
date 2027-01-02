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
 * The workspace's bar: where the hub is, which structure is shown, the search, the views and the tools, on one line.
 *
 * It measures itself and lets its words give way until it fits (usebarfit.ts). The last to go is the search's field, for which
 * a button stands that opens the same search in a popover. With no structure to show it has the context alone (EmptyHub.tsx).
 *
 * On a narrow workspace it is two lines, the structure on the first and the views, the search and the view options on the second
 * (BarMenu.tsx), which have the context and the tools. The parts keep their keys as the bar changes, so that what is typed in the
 * search is still there on a page made wide again.
 *
 * One of its layers is open at a time, told by whoever draws the bar: the tab is not drawn again over an open one.
 *
 * The page's own context line is covered while the bar is there. A bar that comes late, after that line was brought back for
 * want of one, covers it again.
 *
 * @module     local_dimensions/hubv2/Bar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useEffect, useId, useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {load, notifyError} from './amd';
import {BAR_TIP, SEARCH_STEP} from './barfit';
import type {BarButtons} from './barfocus';
import {ContextButton, ContextList} from './ContextPicker';
import type {ContextChoice, ContextNoun, ContextWhole} from './ContextPicker';
import Popover from './Popover';
import Search from './Search';
import type {Labels} from './strings';
import {TAB_REGION} from './tabregion';
import type {HubContext, PathItem} from './types';
import {useBarFit} from './usebarfit';

/**
 * What of the bar is open over the page: the context's list, the structures', the structure's menu, the search, or the view
 * options of a narrow workspace. The menu of the bulk dock is no part of the bar, and takes its turn with these: one of them is
 * open at a time.
 */
export type BarLayer = 'context' | 'structure' | 'menu' | 'search' | 'view' | 'dock';

/**
 * A search of another workspace's: its name, and how it is drawn, in the bar and in the popover alike. It gives its field the ref,
 * and says with `done` that something was chosen, which closes the popover.
 */
export type SearchSlot = {label: string, draw: (fieldRef: RefObject<HTMLInputElement | null>, done: () => void) => ReactNode};

/** The bar's props. */
export type BarProps = {
    labels: Labels,
    context: HubContext,
    rtl: boolean,
    stacked: boolean,
    // What changes its width besides its words (usebarfit.ts).
    weight?: string,
    buttons: BarButtons,
    layer: BarLayer | null,
    onLayer: (layer: BarLayer | null) => void,
    onContext: (choice: ContextChoice) => void,
    // Where competencies are searched for, and what a hit does; absent with no structure.
    search?: {frameworkid: number, onChoose: (item: PathItem) => void},
    // What stands in that search's place.
    searchslot?: SearchSlot,
    // What the context's list counts, structures when not said, and its first row for everything at once.
    noun?: ContextNoun,
    whole?: ContextWhole,
    // The structure's buttons.
    structure?: ReactNode,
    // The switch between the views.
    views?: ReactNode,
    // The view options, which a narrow workspace has in place of the context and the tools.
    options?: ReactNode,
    // The tools.
    children?: ReactNode,
};

/** How wide the search's popover is, in pixels, and how much of its hits it keeps in sight. */
const SEARCH_WIDTH = 360;
const SEARCH_ROOM = 160;

/**
 * Give the focus from one of the search's two forms to the other, as one takes the other's place.
 *
 * @param {HTMLElement|null} from The one that goes.
 * @param {HTMLElement|null} to The one that comes.
 * @returns {void}
 */
const handOver = (from: HTMLElement | null, to: HTMLElement | null): void => {
    if (from !== null && from.contains(document.activeElement)) {
        to?.focus({preventScroll: true});
    }
};

/**
 * The bar.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The bar.
 */
const Bar = (props: BarProps): ReactNode => {
    const {labels, context, rtl, stacked, weight = '', buttons, layer, onLayer, onContext, search, searchslot, noun,
        whole, structure, views, options, children} = props;
    const bar = useRef<HTMLDivElement>(null);
    const inline = useRef<HTMLDivElement>(null);
    const searchbutton = useRef<HTMLButtonElement>(null);
    const field = useRef<HTMLInputElement>(null);
    const popfield = useRef<HTMLInputElement>(null);
    const [small, setSmall] = useState(false);
    const id = useId();
    const searchid = `${id}-search`;
    const finder = searchslot ?? (search && {
        label: labels.hubv2_search,
        /**
         * The search for a competency.
         *
         * @param {object} fieldRef Takes its field.
         * @param {Function} done Told of a choice.
         * @returns {ReactNode} The search.
         */
        draw: (fieldRef: RefObject<HTMLInputElement | null>, done: () => void) => (
            <Search labels={labels} frameworkid={search.frameworkid} fieldRef={fieldRef} onChoose={(item) => {
                done();
                search.onChoose(item);
            }} />
        ),
    });

    useBarFit(bar, {
        stacked,
        weight,
        /**
         * Take the step: the search is its field or its button, and what had the focus in the one gives it to the other.
         *
         * @param {number} step The step.
         * @returns {void}
         */
        onStep: (step) => {
            const next = step >= SEARCH_STEP;
            if (next) {
                handOver(inline.current, searchbutton.current);
            } else {
                handOver(searchbutton.current, field.current);
                handOver(document.getElementById(searchid), field.current);
            }
            setSmall(next);
        },
    });

    const searching = layer === 'search' && small && finder !== undefined;
    useEffect(() => {
        if (layer === 'search' && !small) {
            onLayer(null);
        }
    }, [layer, small, onLayer]);

    // The page brought its own line back while there was no bar (context.js); there is one now.
    useEffect(() => {
        const region = bar.current?.closest<HTMLElement>(TAB_REGION);
        if (region?.dataset.stalled) {
            delete region.dataset.stalled;
            load('local_dimensions/central/context').then((page) => page.follow()).catch(notifyError);
        }
    }, []);

    // In the order of the lines they stand on: the search is at the side of the views on a narrow workspace.
    const parts: Record<string, ReactNode> = {
        views,
        field: finder ? (
            <div ref={inline} className="local-dimensions-hubv2-bar-search">{finder.draw(field, () => undefined)}</div>
        ) : null,
        find: finder ? (
            <button
                ref={searchbutton}
                type="button"
                className={`${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-find`}
                data-dim-tip={finder.label}
                aria-label={finder.label}
                aria-haspopup="dialog"
                aria-expanded={searching}
                aria-controls={searching ? searchid : undefined}
                onClick={() => onLayer(layer === 'search' ? null : 'search')}
            >
                <i className="fa fa-magnifying-glass" aria-hidden="true" />
            </button>
        ) : null,
    };
    // The context's list hangs from what stands for its button.
    const contextfrom = buttons.context.current ?? buttons.view.current;
    /**
     * Close the context's list for what was chosen in it, and have the focus where the list hung.
     *
     * @returns {void}
     */
    const leaveContext = (): void => {
        contextfrom?.focus();
        onLayer(null);
    };
    const wholerow = whole && {
        ...whole,
        /**
         * Show everything.
         *
         * @returns {void}
         */
        onChoose: () => {
            leaveContext();
            whole.onChoose();
        },
    };

    return (
        <div ref={bar} data-region="hub-bar"
            className={stacked ? 'local-dimensions-hubv2-bar local-dimensions-hubv2-bar-stacked' : 'local-dimensions-hubv2-bar'}>
            {options ? null : (
                <ContextButton labels={labels} context={context} open={layer === 'context'} listid={`${id}-context`}
                    buttonRef={buttons.context} whole={whole}
                    onPress={() => onLayer(layer === 'context' ? null : 'context')} />
            )}
            {structure}
            {(options ? ['field', 'views', 'find'] : ['field', 'find', 'views']).map((part) => (
                <Fragment key={part}>{parts[part]}</Fragment>
            ))}
            {options ?? children}
            {searching && searchbutton.current ? (
                <Popover label={finder.label} region="bar-search" id={searchid} anchor={searchbutton.current}
                    width={SEARCH_WIDTH} listroom={SEARCH_ROOM} initialFocus={popfield} rtl={rtl} onClose={() => onLayer(null)}
                    head={null}>
                    {finder.draw(popfield, () => onLayer(null))}
                </Popover>
            ) : null}
            {layer === 'context' && contextfrom ? (
                <ContextList labels={labels} context={context} id={`${id}-context`} anchor={contextfrom} rtl={rtl}
                    noun={noun} whole={wholerow} onClose={() => onLayer(null)} onChoose={(choice) => {
                        leaveContext();
                        onContext(choice);
                    }} />
            ) : null}
        </div>
    );
};

export default Bar;
