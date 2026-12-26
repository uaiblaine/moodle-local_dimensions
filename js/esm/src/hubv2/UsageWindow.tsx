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
 * The window of where a competency is used, whatever the number: a tab for each kind the viewer is told of, a search, and
 * a table whose heading stays and whose first column sorts.
 *
 * It opens from a number of the panel, on that number's kind. What it holds and asks next is usagepages.ts's; here are
 * the requests, the keys and the focus. The next page is read as the end of the table comes into view, and by a button
 * there, which is the keyboard's way. The activities of further courses are read by a press alone: that is the costly step.
 *
 * The focus never leaves it for the page's body, where Escape is unheard (heldfocus.ts). A control that goes while the
 * rows it asked for are read leaves the focus on the list's region, and the answer gives it to that control again if it is
 * back, else to the first new row, else to the button that tries again. A search that was let go of leaves it there too.
 *
 * What the service says of the viewer's access while it is open is the panel's to know: a kind they lost goes from both, and
 * the window goes to the first one left, or closes.
 *
 * It is a dialogue of the workspace's own (Dialog.tsx): Escape clears the search first and closes it after.
 *
 * @module     local_dimensions/hubv2/UsageWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useId, useLayoutEffect, useReducer, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import Dialog from './Dialog';
import {useHeldDialogue} from './heldfocus';
import {track} from './pending';
import {readUsage} from './repository';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import type {AccessWord, UsageKind} from './types';
import {isPartial} from './usage';
import {COLUMNS, UsageSkeleton, UsageTable} from './UsageRows';
import {PAGE, countsOf, nextStep, openWindow, orderOf, shownRows, windowReducer} from './usagepages';
import type {WindowState} from './usagepages';

/** The wait after the last key before the search runs, in milliseconds. */
const DEBOUNCE_MS = 300;

/** How long the page is held as busy after it, for the request to be made, in milliseconds. */
const SETTLE_MS = 50;

/** What each kind says when nothing uses the competency. */
const EMPTY: Record<UsageKind, string> = {
    courses: 'central_links_nocourses',
    activities: 'central_usage_noactivities',
    templates: 'central_usage_noplans',
};

/** One number of a tab: how many, and whether more may follow. */
export type TabCount = {total: number, partial: boolean};

/** The window's props. */
export type UsageWindowProps = {
    labels: Labels,
    rtl: boolean,
    competency: {id: number, shortname: string},
    // The kind it opens on, and the ones offered, in order.
    kind: UsageKind,
    kinds: UsageKind[],
    // The numbers the panel has, null for one still being read.
    counts: Partial<Record<UsageKind, TabCount | null>>,
    // The lines naming the kinds the viewer has no access to, and the one that says the numbers may leave something out.
    withheld: string[],
    scoped: boolean,
    // The whole list's number as the service now gives it: the panel may show an older one.
    onCount: (kind: UsageKind, count: TabCount) => void,
    // The viewer's word for a kind as the service now gives it.
    onAccess: (kind: UsageKind, access: AccessWord) => void,
    onClose: () => void,
    onLostFocus: () => void,
};

/**
 * A number and what may follow it: "214+", said as "214 or more".
 *
 * @param {object} props The props.
 * @returns {ReactNode} The number.
 */
export const Floor = ({labels, total, partial}: {labels: Labels} & TabCount): ReactNode => (
    <>
        {total}
        {partial ? (
            <><span aria-hidden="true">+</span><span className="visually-hidden"> {labels.hubv2_usage_ormore}</span></>
        ) : null}
    </>
);

/**
 * What a text found, as the spoken line says it: never a last number while courses are left to read.
 *
 * @param {object} labels The labels.
 * @param {object} state The window.
 * @returns {string} The words.
 */
const foundWords = (labels: Labels, state: WindowState): string => {
    const {matching} = countsOf(state);
    if (!isPartial(state)) {
        return fillCount(labels, 'hubv2_searchresults', matching);
    }
    const read = {read: String(state.coursesread), total: String(state.coursestotal)};
    return matching === 0
        ? fillObject(labels.hubv2_usage_nothingyet, read)
        : fillObject(labels.hubv2_usage_foundsofar, {...read, count: String(matching)});
};

/**
 * What the window's spoken line says after something happened in it.
 *
 * @param {object} labels The labels.
 * @param {object} state The window.
 * @returns {string} The words, '' for nothing.
 */
const spoken = (labels: Labels, state: WindowState): string => {
    const {matching} = countsOf(state);
    const partial = isPartial(state);
    const read = {read: String(state.coursesread), total: String(state.coursestotal)};
    switch (state.said) {
        case 'found':
            return foundWords(labels, state);
        case 'page':
            return fillObject(labels.hubv2_usage_shown, {
                shown: String(shownRows(state).length),
                total: partial ? `${matching} ${labels.hubv2_usage_ormore}` : String(matching),
            });
        case 'courses':
            // With a text in the field, what it found is what the reading was for.
            if (state.query === '') {
                return fillObject(labels.hubv2_usage_read, read);
            }
            return partial
                ? foundWords(labels, state)
                : `${fillObject(labels.hubv2_usage_read, read)} ${foundWords(labels, state)}`;
        case 'failed':
            return labels.hubv2_usage_failed;
        default:
            return '';
    }
};

/**
 * What the window's foot says of the rows: how many are shown, of how many, and where their links open.
 *
 * @param {object} labels The labels.
 * @param {object} state The window.
 * @returns {string} The words.
 */
const shownWords = (labels: Labels, state: WindowState): string => {
    const {total, matching} = countsOf(state);
    const words = fillObject(labels.hubv2_usage_shown, {
        shown: String(shownRows(state).length),
        total: `${state.query === '' ? total : matching}${isPartial(state) ? '+' : ''}`,
    });
    return state.kind === 'templates' ? `${words}.` : `${words}. ${labels.hubv2_usage_newtab}`;
};

/**
 * What stands in place of the rows when there are none: never that nothing matches while courses are left to read.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words and what can be done.
 */
const Nothing = ({labels, state, onward, onClear}: {
    labels: Labels,
    state: WindowState,
    // The button that reads on, null when everything was read.
    onward: ReactNode,
    onClear: () => void,
}): ReactNode => {
    const finding = state.query !== '';
    let words = finding ? fill(labels.hubv2_usage_nomatch, state.query) : labels[EMPTY[state.kind]];
    if (isPartial(state)) {
        words = fillObject(labels.hubv2_usage_nothingyet, {read: String(state.coursesread), total: String(state.coursestotal)});
    }
    return (
        <div className="local-dimensions-hubv2-oempty">
            <span className="local-dimensions-hubv2-oempty-icon">
                <i className={`fa ${finding ? 'fa-magnifying-glass' : 'fa-link-slash'}`} aria-hidden="true" />
            </span>
            <p className="local-dimensions-hubv2-oempty-title">{words}</p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
                {onward}
                {finding ? (
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClear}>
                        {labels.hubv2_usage_clear}
                    </button>
                ) : null}
            </div>
        </div>
    );
};

/** The tabs' props. */
type TabsProps = {
    labels: Labels,
    // The window's id, which the tabs' own and their panel's come from.
    id: string,
    kinds: UsageKind[],
    chosen: UsageKind,
    counts: UsageWindowProps['counts'],
    rtl: boolean,
    onChoose: (kind: UsageKind) => void,
};

/**
 * A tab for each kind, with its number. One stop for the Tab key: the arrows, Home and End go from tab to tab and choose.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The tabs.
 */
const Tabs = ({labels, id, kinds, chosen, counts, rtl, onChoose}: TabsProps): ReactNode => {
    /**
     * Go to another tab, which is chosen as it takes the focus and brought into view where the row scrolls.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        const at = kinds.indexOf(chosen);
        const count = kinds.length;
        const places: Record<string, number> = {
            Home: 0,
            End: count - 1,
            [rtl ? 'ArrowLeft' : 'ArrowRight']: (at + 1) % count,
            [rtl ? 'ArrowRight' : 'ArrowLeft']: (at + count - 1) % count,
        };
        const to = places[event.key];
        if (to === undefined) {
            return;
        }
        event.preventDefault();
        onChoose(kinds[to]);
        const tab = event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[to];
        tab.focus();
        tab.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
    };
    return (
        <div className="local-dimensions-hubv2-usetabs" role="tablist" aria-label={labels.hubv2_usage} onKeyDown={onKeyDown}>
            {kinds.map((kind) => {
                const count = counts[kind];
                const one = count?.total === 1 && !count.partial ? '_one' : '';
                return (
                    <button key={kind} type="button" role="tab" id={`${id}-${kind}`} aria-selected={kind === chosen}
                        aria-controls={`${id}-list`} tabIndex={kind === chosen ? 0 : -1}
                        className="local-dimensions-hubv2-usetab" onClick={() => onChoose(kind)}>
                        {labels[`hubv2_usage_${kind}${one}`]}
                        {count ? (
                            <span className="local-dimensions-hubv2-usetab-count">
                                {' '}<Floor labels={labels} total={count.total} partial={count.partial} />
                            </span>
                        ) : null}
                    </button>
                );
            })}
        </div>
    );
};

/** The attribute a control of the list carries, by which the one that takes its place is found, and the chosen tab. */
const CONTROL = 'data-control';
const CHOSEN_TAB = '[role="tab"][aria-selected="true"]';

/**
 * What each tab says: the number its whole list was last read with here, or else the panel's, which also wins once it
 * changes after that reading.
 *
 * @param {object} counts The panel's numbers.
 * @returns {Array} The numbers the tabs say, and what takes one the window read.
 */
const useTabCounts = (counts: UsageWindowProps['counts']): [
    UsageWindowProps['counts'], (kind: UsageKind, count: TabCount) => void
] => {
    const [own, setOwn] = useState<Partial<Record<UsageKind, TabCount>>>({});
    const told = useRef<Partial<Record<UsageKind, TabCount>>>({});
    const {courses, activities, templates} = counts;
    useEffect(() => {
        const now = {courses, activities, templates};
        (Object.keys(now) as UsageKind[]).forEach((kind) => {
            const [before, after] = [told.current[kind], now[kind]];
            if (!after) {
                return;
            }
            told.current[kind] = after;
            if (before && (before.total !== after.total || before.partial !== after.partial)) {
                setOwn((current) => ({...current, [kind]: undefined}));
            }
        });
    }, [courses, activities, templates]);
    const take = useCallback((kind: UsageKind, count: TabCount): void => setOwn((current) => ({...current, [kind]: count})), []);
    return [{
        courses: own.courses ?? courses, activities: own.activities ?? activities, templates: own.templates ?? templates,
    }, take];
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const UsageWindow = (props: UsageWindowProps): ReactNode => {
    const {labels, rtl, competency, kinds, withheld, scoped, onCount, onAccess, onClose, onLostFocus} = props;
    const id = useId();
    const [state, send] = useReducer(windowReducer, props.kind, openWindow);
    const [counts, takeCount] = useTabCounts(props.counts);
    const heading = useRef<HTMLHeadingElement>(null);
    const field = useRef<HTMLInputElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const sentinel = useRef<HTMLDivElement>(null);
    // What lost the focus while rows are read, and the row that would be the first new one; how many the last draw had.
    const parked = useRef<{gone: HTMLElement, row: number} | null>(null);
    const drawn = useRef(0);
    const report = useRef({onCount, onAccess, onClose});
    report.current = {onCount, onAccess, onClose};
    const rows = shownRows(state);
    const partial = isPartial(state);
    const next = nextStep(state);
    const step = next?.step;
    const waiting = state.status === 'loading' || state.status === 'more';

    // Every request of the window: its number changes with each, and an answer to an earlier one is dropped.
    const {ask, request} = state;
    useEffect(() => {
        track('usagewindow', readUsage([{competencyid: competency.id, ...request, limitnum: PAGE}]).then(([answer]) => {
            send({type: 'answer', ask, answer, origin: window.location.origin});
            return null;
        })).catch(() => null);
    }, [ask, request, competency.id]);

    // The tab says what its whole list holds, never what a text finds in it; the panel is told, as it may show less.
    const {kind, status, group, before} = state;
    const readtotal = before.total + group.total;
    const firstgroup = group.from === 0;
    const unasked = request.query === '';
    useEffect(() => {
        if (status !== 'ready' || !unasked) {
            return;
        }
        takeCount(kind, {total: readtotal, partial});
        if (firstgroup) {
            report.current.onCount(kind, {total: readtotal, partial});
        }
    }, [status, unasked, kind, readtotal, partial, firstgroup, takeCount]);

    const {access} = state;
    useEffect(() => {
        if (access !== null) {
            report.current.onAccess(kind, access);
        }
    }, [access, kind]);

    // A kind the viewer is no longer told of has no tab to be on.
    const [firstkind] = kinds;
    const offered = kinds.includes(kind);
    useEffect(() => {
        if (offered) {
            return;
        }
        if (firstkind) {
            send({type: 'tab', kind: firstkind});
        } else {
            report.current.onClose();
        }
    }, [offered, firstkind]);

    // The search runs once the text has rested.
    const {typed} = state;
    useEffect(() => {
        /**
         * Drop the wait; replaced once it begins.
         *
         * @returns {void}
         */
        let done = (): void => undefined;
        track('usagewindow', new Promise<void>((resolve) => {
            const timer = window.setTimeout(() => {
                send({type: 'find'});
                // The request it leads to is made once React has drawn: until then this is what says that one is to come.
                window.setTimeout(resolve, SETTLE_MS);
            }, typed === '' ? 0 : DEBOUNCE_MS);
            /**
             * Drop the wait.
             *
             * @returns {void}
             */
            done = () => {
                window.clearTimeout(timer);
                resolve();
            };
        })).catch(() => null);
        return () => done();
    }, [typed]);

    // The end of the table coming into view brings the next rows; further courses wait for a press.
    useEffect(() => {
        const end = sentinel.current;
        if (!end || status !== 'ready' || step !== 'rows' || typeof IntersectionObserver === 'undefined') {
            return undefined;
        }
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                send({type: 'more'});
            }
        }, {root: scroller.current});
        observer.observe(end);
        return () => observer.disconnect();
    }, [status, step, rows.length]);

    /**
     * The control that stands where one that is gone was: of the same name in the list, or the chosen tab for a tab.
     *
     * @param {HTMLElement} gone The control that is gone.
     * @returns {HTMLElement|null|undefined} The control, none when there is no such one.
     */
    const twinOf = (gone: HTMLElement): HTMLElement | null | undefined => {
        const box = scroller.current;
        if (gone.getAttribute('role') === 'tab') {
            return box?.closest('[role="dialog"]')?.querySelector<HTMLElement>(CHOSEN_TAB);
        }
        const control = gone.getAttribute(CONTROL);
        return control === null ? null : box?.querySelector<HTMLElement>(`[${CONTROL}="${control}"]`);
    };

    /**
     * Where the focus goes once the rows are here, or are not coming.
     *
     * @param {HTMLElement} gone The control that lost it.
     * @param {number} row The first new row.
     * @returns {HTMLElement|null|undefined} The element.
     */
    const landing = (gone: HTMLElement, row: number): HTMLElement | null | undefined => twinOf(gone)
        ?? scroller.current?.querySelectorAll('tbody tr')[row]?.querySelector<HTMLElement>('a[href]')
        ?? scroller.current?.querySelector<HTMLElement>(`[${CONTROL}="again"]`)
        ?? scroller.current;

    const held = useHeldDialogue((gone) => {
        if (gone.isConnected) {
            // The search, let go of: the list hears the keys, and opens no keyboard.
            return scroller.current;
        }
        const row = Math.min(drawn.current, rows.length);
        if (!waiting) {
            return landing(gone, row);
        }
        parked.current = {gone, row};
        return twinOf(gone) ?? scroller.current;
    });

    useLayoutEffect(() => {
        const wait = parked.current;
        if (wait && status === 'loading') {
            // The list is read from its beginning: every row of the answer is new.
            wait.row = 0;
        }
        if (wait && !waiting) {
            parked.current = null;
            if (document.activeElement === scroller.current) {
                landing(wait.gone, wait.row)?.focus();
            }
        }
        drawn.current = rows.length;
    });

    // A new list starts at its beginning.
    useLayoutEffect(() => {
        if (status === 'loading' && scroller.current) {
            scroller.current.scrollTop = 0;
        }
    }, [status, ask]);

    /**
     * Empty the search and leave the focus in it.
     *
     * @returns {void}
     */
    const clearSearch = (): void => {
        send({type: 'type', text: ''});
        field.current?.focus();
    };

    const order = orderOf(state);
    const name = labels[COLUMNS[state.kind][0]];
    /**
     * The button that reads on, named after what it brings.
     *
     * @returns {ReactNode} The button, or nothing when everything is here.
     */
    const onward = (): ReactNode => (next ? (
        <button key={next.step} type="button" className="btn btn-sm btn-outline-secondary"
            data-control={next.step} aria-disabled={waiting ? true : undefined} onClick={() => send({type: 'more'})}>
            {next.step === 'rows'
                ? fill(labels.hubv2_loadmore, String(next.count))
                : fillCount(labels, 'hubv2_usage_readnext', next.count)}
        </button>
    ) : null);
    const readwords = {read: String(state.coursesread), total: String(state.coursestotal)};

    return (
        <Dialog labelledby={`${id}-title`} className="local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin"
            initialFocus={heading} returnTo="opener" onClose={onClose} onLostFocus={onLostFocus}
            held={held}>
            <div className="local-dimensions-hubv2-dialog-head">
                <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="local-dimensions-hubv2-dialog-title"
                    data-region="title">
                    {fill(labels.hubv2_usage_title, competency.shortname)}
                </h2>
                <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                    onClick={onClose}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <Tabs labels={labels} id={id} kinds={kinds} chosen={state.kind} counts={counts} rtl={rtl}
                onChoose={(each) => send({type: 'tab', kind: each})} />
            <div className="local-dimensions-hubv2-usebar">
                {withheld.map((key) => <p key={key} className="text-muted small mb-0">{labels[key]}</p>)}
                <label className="visually-hidden" htmlFor={`${id}-search`}>
                    {labels[`hubv2_usage_search_${state.kind}`]}
                </label>
                <span className="local-dimensions-hubv2-usefield">
                    <i className="fa fa-magnifying-glass" aria-hidden="true" />
                    <input ref={field} id={`${id}-search`} type="search" className="form-control" autoComplete="off"
                        maxLength={100} placeholder={labels[`hubv2_usage_find_${state.kind}`]} value={state.typed}
                        onChange={(event) => send({type: 'type', text: event.target.value})}
                        onKeyDown={(event) => {
                            // Escape empties the search first; the dialogue closes on the next one.
                            if (event.key === 'Escape' && state.typed !== '') {
                                event.preventDefault();
                                clearSearch();
                            }
                        }} />
                </span>
            </div>
            <div ref={scroller} id={`${id}-list`} className="local-dimensions-hubv2-uselist" role="tabpanel" tabIndex={0}
                aria-labelledby={`${id}-${state.kind}`} aria-busy={waiting ? true : undefined}>
                {rows.length > 0 ? (
                    <UsageTable labels={labels} kind={state.kind} rows={rows} label={labels[`hubv2_usage_${state.kind}`]} sort={{
                        order,
                        busy: state.stale && waiting,
                        head: (
                            <button type="button" className="local-dimensions-hubv2-usesort" data-control="sort"
                                onClick={() => send({type: 'sort'})}>
                                {name}
                                {order === 'other' ? null : (
                                    <i className={`fa ${order === 'descending' ? 'fa-chevron-down' : 'fa-chevron-up'}`}
                                        aria-hidden="true" />
                                )}
                            </button>
                        ),
                    }} />
                ) : null}
                {waiting && rows.length === 0 ? <UsageSkeleton labels={labels} lines={6} /> : null}
                {state.status === 'ready' && rows.length === 0 ? (
                    <Nothing labels={labels} state={state} onward={onward()} onClear={clearSearch} />
                ) : null}
                {state.status === 'failed' ? (
                    <div className="local-dimensions-hubv2-usefailed">
                        <p className="mb-2">{labels.hubv2_usage_failed}</p>
                        <button type="button" className="btn btn-sm btn-outline-secondary" data-control="again"
                            onClick={() => send({type: 'again'})}>
                            {labels.hubv2_insights_retry}
                        </button>
                    </div>
                ) : null}
                {rows.length > 0 && next && state.status !== 'failed' ? (
                    <div ref={sentinel} className="local-dimensions-hubv2-useend">
                        {next.step === 'courses' ? <span>{fillObject(labels.hubv2_usage_read, readwords)}</span> : null}
                        {onward()}
                    </div>
                ) : null}
            </div>
            <div className="local-dimensions-hubv2-usefoot">
                {rows.length > 0 ? (
                    <p className="mb-0">{shownWords(labels, state)}</p>
                ) : null}
                {scoped ? <p className="mb-0">{labels.hubv2_usage_scoped}</p> : null}
                <span className="visually-hidden" role="status">{spoken(labels, state)}</span>
            </div>
        </Dialog>
    );
};

export default UsageWindow;
