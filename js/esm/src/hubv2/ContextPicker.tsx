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
 * Where the hub is, in the workspace's bar: a button that opens the list of the places it can go to, or plain text where the
 * hub was entered from a category and stays in it.
 *
 * The list has the site, the category shown and the categories a text finds, by the hub's own search
 * (local_dimensions_search_categories), which gives 25 of them and no total: when it gave that many, the list says that a text
 * finds others. A row says the category's own name first and its place under it, since a nested name cut at its end would keep
 * the parents and lose the category.
 *
 * Another workspace may ask more of it: a first row for everything at once, the count of templates in place of structures, rows
 * left out, and a name of its own. Without any of these it is the Competencies tab's.
 *
 * Down enters the list, Enter in the field takes its first row: one that answers the text typed, and not a text before it. Pressed
 * while the answer is on its way, it waits for it.
 *
 * @module     local_dimensions/hubv2/ContextPicker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode, RefObject} from 'react';
import {load, notifyError} from './amd';
import {BAR_TIP} from './barfit';
import {track} from './pending';
import {enterGrid} from './pickgrid';
import PickList from './PickList';
import type {PickListHandle, PickRow} from './PickList';
import Popover from './Popover';
import {CATEGORY_PAGE, searchCategories} from './repository';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {CategoryHit, HubContext} from './types';

/** A place chosen: the site, or a category, whose counts are -1 when the search did not bring it. */
export type ContextChoice = {type: 'system'} | {type: 'coursecat', category: CategoryHit};

/** Everything at once, above the places: its name, whether it is what is shown, and what choosing it does. */
export type ContextWhole = {label: string, current: boolean, onChoose: () => void};

/** What a row counts of its category. */
export type ContextNoun = 'frameworks' | 'templates';

/** The string of each count, and the member of the category that has it. */
const COUNTS: Record<ContextNoun, {words: string, of: 'frameworkcount' | 'templatecount'}> = {
    frameworks: {words: 'hubv2_fw_count', of: 'frameworkcount'},
    templates: {words: 'hubplans_count', of: 'templatecount'},
};

/** What another workspace asks of the rows. */
export type ContextRowsOptions = {
    whole?: ContextWhole,
    noun?: ContextNoun,
    // Whether a category is offered. One that the search did not bring is asked about by its name alone.
    offers?: (hit: CategoryHit) => boolean,
};

/** The wait after the last key before the search runs, in milliseconds. */
const DEBOUNCE_MS = 300;

/** How wide the list is, and how much of its rows is kept in sight: five of them, in pixels. */
const LIST_WIDTH = 384;
const LIST_ROOM = 240;

/**
 * The name of where the hub is.
 *
 * @param {object} labels The labels.
 * @param {object} context Where it is.
 * @returns {string} The name.
 */
export const contextName = (labels: Labels, context: HubContext): string =>
    (context.type === 'system' ? labels.managecompetencies_context_system : context.name);

/** The button's props. */
export type ContextButtonProps = {
    labels: Labels,
    context: HubContext,
    open: boolean,
    listid: string,
    buttonRef: RefObject<HTMLButtonElement | null>,
    onPress: () => void,
    whole?: ContextWhole,
};

/**
 * The context in the bar.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button, or the name alone where there is nowhere to go.
 */
export const ContextButton = ({labels, context, open, listid, buttonRef, onPress, whole}: ContextButtonProps): ReactNode => {
    // Where the hub stays in a category there is no more than that.
    const all = whole?.current && !context.locked ? whole.label : null;
    const choosing = context.needscategory && all === null;
    const name = all ?? (choosing ? labels.hubv2_context_choose : contextName(labels, context));
    const placeicon = context.type === 'system' ? 'fa-globe' : 'fa-folder';
    const icon = <i className={`fa ${all === null ? placeicon : 'fa-layer-group'} local-dimensions-hubv2-bar-icon`}
        aria-hidden="true" />;
    const word = <span className="local-dimensions-hubv2-bar-contextname">{name}</span>;
    const tip = all ?? (context.path || name);
    if (context.locked) {
        return (
            <span className={`${BAR_TIP} local-dimensions-hubv2-bar-context local-dimensions-hubv2-bar-fixed`}
                data-dim-tip={tip} data-said={tip === name ? '' : undefined} data-region="bar-context">
                {icon}{word}
            </span>
        );
    }
    return (
        <button
            ref={buttonRef}
            type="button"
            className={`${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-context`}
            data-region="bar-context"
            data-dim-tip={tip}
            // The tooltip would only repeat the word beside it, while that is there.
            data-said={tip === name ? '' : undefined}
            aria-label={choosing ? name : fill(labels.hubv2_context_button, name)}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? listid : undefined}
            onClick={onPress}
        >
            {icon}{word}
            <i className="fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron" aria-hidden="true" />
        </button>
    );
};

/** The list's props. */
export type ContextListProps = {
    labels: Labels,
    context: HubContext,
    id: string,
    anchor: HTMLElement,
    rtl: boolean,
    onClose: () => void,
    // Another place was chosen; the list is closed by then.
    onChoose: (choice: ContextChoice) => void,
    // The list's name, when it is not for where the hub is.
    title?: string,
    // What is said over the search, when the name alone would not be seen.
    intro?: ReactNode,
} & ContextRowsOptions;

/** A row: the site, or a category, or everything at once, which is no place (null); the one shown has the tick. */
type Row = PickRow & {choice: ContextChoice | null};

/** What was found, and for which text and which box. */
type Found = {query: string, hidden: boolean, items: CategoryHit[]};

/**
 * The rows of the list. A text is answered by what matches it alone, the site included: its first row is what Enter takes.
 *
 * @param {object} labels The labels.
 * @param {object} context Where the hub is.
 * @param {string} query The text the categories were found by.
 * @param {Array} hits The categories.
 * @param {object} options What else is asked of them.
 * @returns {Array} The rows.
 */
export const contextRows = (labels: Labels, context: HubContext, query: string, hits: CategoryHit[],
    {whole, noun = 'frameworks', offers = () => true}: ContextRowsOptions = {}): Row[] => {
    const site = labels.managecompetencies_context_system;
    const {words, of} = COUNTS[noun];
    // With everything shown, no place is.
    const placed = !whole?.current;
    /**
     * A category's row.
     *
     * @param {object} hit The category.
     * @returns {object} The row.
     */
    const rowOf = (hit: CategoryHit): Row => ({
        key: String(hit.id), name: hit.ownname, under: hit.name === hit.ownname ? [] : [hit.name],
        note: hit[of] < 0 ? '' : fillCount(labels, words, hit[of]), hidden: hit.hidden,
        current: placed && context.type === 'coursecat' && context.id === hit.id, choice: {type: 'coursecat', category: hit},
    });
    const offered = hits.filter(offers);
    if (query === '' && context.id > 0) {
        const shown = offered.findIndex((hit) => hit.id === context.id);
        // Nobody counted the one shown when the search did not bring it.
        const own = shown < 0 ? {id: context.id, name: context.path, ownname: context.name, hidden: context.hidden,
            frameworkcount: -1, templatecount: -1} : offered.splice(shown, 1)[0];
        if (shown >= 0 || offers(own)) {
            offered.unshift(own);
        }
    }
    const rows = offered.map(rowOf);
    if (context.cansystem && site.toLowerCase().includes(query.toLowerCase())) {
        rows.unshift({key: 'system', name: site, under: [], note: '', hidden: false, current: placed && context.type === 'system',
            choice: {type: 'system'}});
    }
    if (whole && whole.label.toLowerCase().includes(query.toLowerCase())) {
        rows.unshift({key: 'whole', name: whole.label, under: [], note: '', hidden: false, current: whole.current, choice: null});
    }
    return rows;
};

/**
 * The list of the places the hub can go to.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list, in a popover.
 */
export const ContextList = (props: ContextListProps): ReactNode => {
    const {labels, context, id, anchor, rtl, onClose, onChoose, whole, noun, offers, intro,
        title = labels.managecompetencies_context} = props;
    const [text, setText] = useState('');
    const [withhidden, setWithhidden] = useState<boolean | null>(null);
    const [found, setFound] = useState<Found | null>(null);
    const [failed, setFailed] = useState(false);
    const [tries, setTries] = useState(0);
    const field = useRef<HTMLInputElement>(null);
    const list = useRef<PickListHandle>(null);
    const asked = useRef(0);
    // The text Enter was pressed for before its answer came.
    const entered = useRef<string | null>(null);
    const query = text.trim();
    const rows = contextRows(labels, context, found?.query ?? '', found?.items ?? [], {whole, noun, offers});
    const answered = found !== null && found.query === query && found.hidden === withhidden;

    // The box is the viewer's saved one; without it nothing is asked, or hidden ones would come and go.
    useEffect(() => {
        load('local_dimensions/central/preferences')
            .then((preferences) => setWithhidden(context.offershidden && preferences.getNav().showhiddencats === true))
            .catch(notifyError);
    }, [context.offershidden]);

    useEffect(() => {
        if (withhidden === null) {
            return undefined;
        }
        const ask = ++asked.current;
        const timer = window.setTimeout(() => {
            track('categories', searchCategories(query, withhidden)).then((items) => {
                if (ask === asked.current) {
                    setFound({query, hidden: withhidden, items});
                    setFailed(false);
                }
                return null;
            }, () => {
                if (ask === asked.current) {
                    entered.current = null;
                    setFailed(true);
                }
                return null;
            }).catch(notifyError);
        }, query === '' ? 0 : DEBOUNCE_MS);
        return () => {
            asked.current++;
            window.clearTimeout(timer);
        };
    }, [query, withhidden, tries]);

    /**
     * Go to a row's place; the one shown only closes the list.
     *
     * @param {object} row The row.
     * @returns {void}
     */
    const choose = (row: Row): void => {
        if (row.current) {
            anchor.focus();
            onClose();
        } else if (row.choice === null) {
            whole?.onChoose();
        } else {
            onChoose(row.choice);
        }
    };

    // Enter pressed before the answer to what was typed came: it is what it was pressed for.
    useEffect(() => {
        if (answered && entered.current === query) {
            entered.current = null;
            if (rows.length > 0) {
                choose(rows[0]);
            }
        }
    }, [answered, query]);

    /**
     * The field's keys: Down enters the list, Enter takes its first row.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onFieldKey = (event: KeyboardEvent): void => {
        if (enterGrid(rows.length, event)) {
            event.preventDefault();
            list.current?.enter();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            if (answered && rows.length > 0) {
                choose(rows[0]);
            } else if (!answered) {
                entered.current = query;
            }
        }
    };

    /**
     * Show the hidden categories or leave them out, and keep the choice, which the page's own line shares.
     *
     * @param {boolean} on Whether they are shown.
     * @returns {void}
     */
    const showHidden = (on: boolean): void => {
        setWithhidden(on);
        load('local_dimensions/central/context').then((page) => page.keepHiddenCategories(on)).catch(notifyError);
    };

    const head = (
        <div className="local-dimensions-hubv2-popsearch">
            <i className="fa fa-magnifying-glass" aria-hidden="true" />
            <input ref={field} type="search" autoComplete="off" value={text} aria-label={labels.hubv2_context_search}
                placeholder={labels.hubv2_context_search} onKeyDown={onFieldKey} onChange={(event) => {
                    entered.current = null;
                    setText(event.target.value);
                }} />
        </div>
    );
    const foot = context.offershidden ? (
        <label className="local-dimensions-hubv2-popitem">
            <input type="checkbox" className="local-dimensions-hubv2-popbox" checked={withhidden === true}
                onChange={(event) => showHidden(event.target.checked)} />
            {labels.central_bar_showhiddencategories}
        </label>
    ) : null;

    return (
        <Popover label={title} region="context-picker" id={id} anchor={anchor} width={LIST_WIDTH}
            listroom={LIST_ROOM} initialFocus={field} rtl={rtl} foot={foot} onClose={onClose}
            head={intro ? <>{intro}{head}</> : head}>
            <div className="visually-hidden" aria-live="polite">
                {answered && query !== '' ? fillCount(labels, 'hubv2_searchresults', rows.length) : ''}
            </div>
            {rows.length > 0 ? (
                <PickList labels={labels} label={title} rows={rows} busy={!answered && !failed}
                    rtl={rtl} listRef={list} onChoose={choose} onLeave={() => field.current?.focus()} />
            ) : null}
            {failed ? (
                <p className="local-dimensions-hubv2-popline" role="alert">
                    {labels.hubv2_context_failed}
                    <button type="button" className="btn btn-link btn-sm" onClick={() => {
                        field.current?.focus();
                        setFailed(false);
                        setTries((count) => count + 1);
                    }}>{labels.hubv2_insights_retry}</button>
                </p>
            ) : null}
            {!failed && answered && rows.length === 0 && found.items.length < CATEGORY_PAGE ? (
                <p className="local-dimensions-hubv2-popline">{labels.hubv2_context_none}</p>
            ) : null}
            {answered && found.items.length >= CATEGORY_PAGE ? (
                <p className="local-dimensions-hubv2-popline">{labels.hubv2_context_more}</p>
            ) : null}
        </Popover>
    );
};
