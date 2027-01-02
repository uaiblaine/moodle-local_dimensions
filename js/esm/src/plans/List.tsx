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
 * The list of templates: one tree with one Tab stop, its rows under the context each lives in.
 *
 * A press, or Enter, opens a template and the focus stays; the keys, the menus, the toolbars and the double click do what
 * commands.ts offers and nothing else. Whatever opens something gives the focus to the row first: the window that comes gives it
 * back there, as the button that was pressed may be gone by then.
 *
 * What could not be read stands in the rows' place and is never none (EmptyPlans.tsx), until it was read: a press on its button
 * leads to the rows that come. The next page has a button of its own after the tree, which is no item of it.
 *
 * It decides nothing of what is asked: the store (useplans.ts), the stop (usestop.ts) and which menu is open are whoever draws
 * it's.
 *
 * @module     local_dimensions/plans/List
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {CSSProperties, KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {stayedPut} from '../hubv2/focusreturn';
import Menu from '../hubv2/Menu';
import {moreWords} from '../hubv2/morewords';
import {WHOLE_TOOLBAR} from '../hubv2/outlinewidth';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useSlowly} from '../hubv2/useslowly';
import {EDITS, actionState, keyCommand, menuItems, templateItem} from './commands';
import type {PlanAction, TemplateAction} from './commands';
import EmptyPlans, {useLost} from './EmptyPlans';
import ListHead, {countWords} from './ListHead';
import Row from './Row';
import type {RowActions} from './Row';
import {PAGE, emptyOf, groupsOf, left, placeOf, sameAsked} from './store';
import type {DrawnRow} from './store';
import type {Asked, Group, ListState, Scope, State} from './types';
import type {Plans} from './useplans';
import type {Stop} from './usestop';

/** The menu that is open: of the list's options, or of a template, with what it hangs from and where a right click was on that. */
export type ListMenu = {kind: 'options'} | {kind: 'row', id: number, anchor: HTMLElement, at?: {x: number, y: number}};

/** The list's props. */
export type ListProps = {
    labels: Labels,
    state: State,
    plans: Pick<Plans, 'select' | 'goTo' | 'unfilter' | 'showHidden' | 'sortBy' | 'more' | 'again'>,
    // The list's Tab stop, over the rows in the order of rowIds(), and the element it looks for them in.
    stop: Stop,
    listRef: RefObject<HTMLDivElement | null>,
    // Which of its menus is open: one of the workspace's layers.
    menu: ListMenu | null,
    onMenu: (menu: ListMenu | null) => void,
    // Something is done to a template; the focus is on its row.
    onAct: (action: TemplateAction, row: DrawnRow) => void,
    // A key on a row that is not the list's to answer: open it and go to its first competency, undo, or the list of the keys.
    onKey: (key: 'into' | 'undo' | 'keys', id: number) => void,
    // With the button, which the question about the place hangs from.
    onNew: (button: HTMLElement) => void,
    onImport: (button: HTMLElement) => void,
    onExport: () => void,
    // The message about the last thing done, over the list's foot, and how tall it is, in pixels.
    message?: ReactNode,
    room?: number,
    // What is being done with the list, as it is read for the export; empty for nothing.
    doing?: string,
    rtl: boolean,
    mac: boolean,
};

/** The list's id, which its divider names. */
export const LIST_ID = 'local-dimensions-plans-list';

/** How many grey rows stand for the list while nothing of it is there. */
const GREY = 7;

/** How far the message stands off the list's foot, and a little air above it, in pixels. */
const MESSAGE_STANDS = 12;

/** What the message covers of the list's foot (styles.css), for the last row and for one the keyboard comes to. */
const FOOT_PROPERTY = '--local-dimensions-hubv2-treefoot';
const COVER_PROPERTY = '--local-dimensions-hubv2-treecover';

/**
 * The templates in the order they are drawn, for the Tab stop: that of the contexts, and not of the store's rows.
 *
 * @param {object} state The store.
 * @returns {Array} Their ids.
 */
export const rowIds = (state: State): number[] => groupsOf(state).flatMap(({rows}) => rows.map(({id}) => id));

/**
 * What a context is called.
 *
 * @param {object} labels The labels.
 * @param {object} group The context.
 * @param {boolean} whole Whether by all its path, or by its own name.
 * @returns {string} The name.
 */
const placeName = (labels: Labels, {kind, name, path}: Group, whole: boolean): string =>
    (kind === 'system' ? labels.managecompetencies_context_system : (whole && path) || name);

/**
 * What the place the list is of is called.
 *
 * @param {object} labels The labels.
 * @param {object} scope The place.
 * @returns {string} The name.
 */
const scopeName = (labels: Labels, scope: Scope): string => {
    if (scope.kind === 'whole') {
        return labels.hubplans_wholesite;
    }
    return scope.context.type === 'system' ? labels.managecompetencies_context_system : scope.context.name;
};

/**
 * The grey rows.
 *
 * @returns {ReactNode} They.
 */
const Grey = (): ReactNode => (
    <div className="local-dimensions-plans-grey local-dimensions-sk" aria-hidden="true" aria-busy="true">
        {Array.from({length: GREY}, (_, index) => (
            <div key={index} className="local-dimensions-plans-greyrow">
                <span className="local-dimensions-sk-block local-dimensions-plans-band" />
                <span className="local-dimensions-plans-text">
                    <span className="local-dimensions-sk-block local-dimensions-plans-greyname" />
                    <span className="local-dimensions-sk-block local-dimensions-plans-greyfacts" />
                </span>
            </div>
        ))}
    </div>
);

/** What the pointer and the room leave of a row's toolbar. */
type Fit = {touch: boolean, narrow: boolean};

/**
 * What the pointer and the room leave of a row's toolbar: where nothing hovers, and in a narrow list, the button of its menu alone.
 *
 * @param {object} box The list.
 * @returns {object} It.
 */
const useFit = (box: RefObject<HTMLElement | null>): Fit => {
    const [narrow, setNarrow] = useState(false);
    useLayoutEffect(() => {
        const element = box.current;
        if (!element || typeof ResizeObserver === 'undefined') {
            return undefined;
        }
        const observer = new ResizeObserver(() => setNarrow(element.offsetWidth > 0 && element.offsetWidth < WHOLE_TOOLBAR));
        observer.observe(element);
        return () => observer.disconnect();
    }, [box]);
    return {touch: window.matchMedia?.('(hover: none), (pointer: coarse)').matches ?? false, narrow};
};

/**
 * The button of the next page, with how many are left, or that it did not come.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It, or nothing when all were read.
 */
const More = ({labels, list, onMore}: {labels: Labels, list: ListState, onMore: () => void}): ReactNode => {
    const remaining = left(list);
    if (remaining === 0) {
        return null;
    }
    const words = moreWords(labels, {remaining, failed: list.status === 'morefailed', of: ''}, list.status === 'more', PAGE);
    const busy = words.state === 'busy';
    return (
        <div className="local-dimensions-plans-more" data-region="plans-more">
            {words.state === 'failed' ? <p role="alert">{words.line}</p> : null}
            {/* Asked while it is on its way, the store asks for nothing (useplans.ts more()). */}
            <button type="button" className="local-dimensions-hubv2-quiet" aria-disabled={busy ? true : undefined} onClick={onMore}>
                {busy ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
                {busy ? words.line : words.action}
            </button>
            {words.state === 'more' ? <span>{words.line}</span> : null}
        </div>
    );
};

/** What can be done on a row, and by its menu. */
type RowWork = {actions: RowActions, act: (action: TemplateAction, id: number) => void};

/**
 * A function that is the same for every drawing and does what the last one's does.
 *
 * @param {Function} run What it does.
 * @returns {Function} It.
 */
const useSame = <T extends unknown[]>(run: (...args: T) => void): ((...args: T) => void) => {
    const latest = useRef(run);
    latest.current = run;
    return useCallback((...args: T) => latest.current(...args), []);
};

/**
 * What a press, a key and a toolbar do on a row, by what commands.ts offers.
 *
 * @param {object} props The list's props.
 * @param {Array} rows The templates as they are drawn.
 * @returns {object} It; what a row is given is the same for every drawing.
 */
const useRowWork = ({labels, state, plans, stop, menu, onMenu, onAct, onKey, rtl}: ListProps, rows: DrawnRow[]): RowWork => {
    const {detail} = state.detail;
    /**
     * Do something to a template, if it is offered.
     *
     * @param {string} action What.
     * @param {number} id The template.
     * @returns {void}
     */
    const act = (action: TemplateAction, id: number): void => {
        const row = rows.find((one) => one.id === id);
        if (row && actionState(action, templateItem(row, detail)) === 'enabled') {
            stop.focus(id);
            onAct(action, row);
        }
    };

    /**
     * Open a template's menu, if it has one.
     *
     * @param {number} id The template.
     * @param {HTMLElement} anchor What it hangs from.
     * @param {object} at Where on that a right click was.
     * @returns {boolean} Whether it has.
     */
    const openMenu = (id: number, anchor: HTMLElement, at?: {x: number, y: number}): boolean => {
        const row = rows.find((one) => one.id === id);
        if (!row || menuItems(labels, templateItem(row, detail)).length === 0) {
            return false;
        }
        stop.focus(id);
        onMenu({kind: 'row', id, anchor, at});
        return true;
    };

    /**
     * Take a right click: the browser's own menu stays where there is none of ours.
     *
     * @param {number} id The template.
     * @param {object} event The mouse event.
     * @returns {void}
     */
    const rightClick = (id: number, event: MouseEvent<HTMLElement>): void => {
        const box = event.currentTarget.getBoundingClientRect();
        if (openMenu(id, event.currentTarget, {x: event.clientX - box.left, y: event.clientY - box.top})) {
            event.preventDefault();
        }
    };

    /**
     * Take a press on a row's toolbar: a second one on the button of the menu closes that.
     *
     * @param {number} id The template.
     * @param {string} action The action, or `menu`.
     * @param {object} event The click.
     * @returns {void}
     */
    const press = (id: number, action: PlanAction | 'menu', event: MouseEvent<HTMLElement>): void => {
        if (action !== 'menu') {
            act(action as TemplateAction, id);
        } else if (menu?.kind === 'row' && menu.id === id) {
            onMenu(null);
            stop.focus(id);
        } else {
            openMenu(id, event.currentTarget);
        }
    };

    /**
     * Take a key on a row: a command, or a step of the walk.
     *
     * @param {number} id The template.
     * @param {object} event The key event.
     * @returns {void}
     */
    const keyDown = (id: number, event: KeyboardEvent<HTMLElement>): void => {
        const command = event.target === event.currentTarget ? keyCommand(event, 'list', rtl) : null;
        if (command === null) {
            stop.walk(event);
            return;
        }
        event.preventDefault();
        if (command === 'select') {
            plans.select(id);
        } else if (command === 'menu') {
            openMenu(id, event.currentTarget);
        } else if (command === 'into' || command === 'undo' || command === 'keys') {
            onKey(command, id);
        } else if (command !== 'held' && command !== 'out') {
            act(command as TemplateAction, id);
        }
    };

    /**
     * Take a double click on a row, which edits it.
     *
     * @param {number} id The template.
     * @returns {void}
     */
    const doubleClick = (id: number): void => act(EDITS.list as TemplateAction, id);

    // A step of the keyboard draws two rows then, and not all of them.
    const same = {select: useSame(plans.select), doubleClick: useSame(doubleClick), rightClick: useSame(rightClick),
        press: useSame(press), keyDown: useSame(keyDown)};
    const actions = useMemo((): RowActions => same, Object.values(same));
    return {actions, act};
};

/**
 * Give the focus of a press on what stood in the rows' place, or on the button of the last page, to the row that comes: what was
 * pressed is gone by then.
 *
 * @param {object} list The list.
 * @param {Array} rows The templates as they are drawn.
 * @param {object} stop The Tab stop.
 * @returns {Function} Owes it: to the row at a place, or to the stop.
 */
const useOwedFocus = (list: ListState, rows: DrawnRow[], stop: Stop): ((to: number | 'stop') => void) => {
    const owed = useRef<number | 'stop' | null>(null);
    useEffect(() => {
        const to = owed.current;
        if (to === null || list.status === 'reading' || list.status === 'more') {
            return;
        }
        owed.current = null;
        if (to === 'stop') {
            stop.rescue();
        } else if (rows[to] && stayedPut(null, document.activeElement)) {
            stop.focus(rows[to].id);
        }
    }, [list, rows, stop]);
    return useCallback((to) => {
        owed.current = to;
    }, []);
};

/** What the tree is drawn with. */
type TreeProps = Pick<ListProps, 'labels' | 'state' | 'stop' | 'listRef' | 'rtl'> & {
    parts: ReturnType<typeof groupsOf>,
    count: number,
    fit: Fit,
    // The template whose menu is open.
    menuof: number | undefined,
    actions: RowActions,
};

/**
 * The tree: the rows, each context's under its name where there is more than the one asked for.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const Tree = ({labels, state, stop, listRef, rtl, parts, count, fit, menuof, actions}: TreeProps): ReactNode => {
    const {list, detail: {id: openid, detail}} = state;
    const named = useId();
    const {scope} = list.asked;
    const headed = scope.kind === 'whole' || list.groups.some(({contextid}) => contextid !== placeOf(scope));
    const places = new Map(list.groups.map((group) => [group.contextid, group]));
    const size = count + left(list);
    let at = 0;
    /**
     * A row.
     *
     * @param {object} row The template.
     * @param {object|null} group The context it stands under, null for none.
     * @returns {ReactNode} The row.
     */
    const draw = (row: DrawnRow, group: Group | null): ReactNode => {
        const lives = group === null && headed ? places.get(row.contextid) : undefined;
        at += 1;
        return (
            <Row key={row.id} labels={labels} row={row} place={lives ? placeName(labels, lives, false) : ''}
                open={row.id === openid} canread={detail?.template.id === row.id ? detail.template.canread : undefined}
                active={row.id === stop.active} at={at} of={size} {...fit} menuopen={menuof === row.id} rtl={rtl}
                actions={actions} />
        );
    };
    return (
        <div ref={listRef} role="tree" aria-label={labels.hubplans_list} onFocus={stop.onFocus} onBlur={stop.onBlur}>
            {parts.map(({group, rows}, index) => {
                if (group === null || !headed) {
                    return rows.map((row) => draw(row, group));
                }
                return (
                    <div key={group.contextid} role="group" aria-labelledby={`${named}-${index}`}>
                        <div id={`${named}-${index}`} className="local-dimensions-plans-place">
                            <i className={`fa ${group.kind === 'system' ? 'fa-globe' : 'fa-folder'}`} aria-hidden="true" />
                            <bdi className="local-dimensions-plans-placename">{placeName(labels, group, true)}</bdi>{' '}
                            <span className="local-dimensions-plans-placecount">{group.count}</span>
                        </div>
                        {rows.map((row) => draw(row, group))}
                    </div>
                );
            })}
        </div>
    );
};

/**
 * What is said of the list to a screen reader: a wait that lasts, and how many there are once something else was asked for. Of what
 * the page opened with nothing is said.
 *
 * @param {object} labels The labels.
 * @param {object} list The list.
 * @param {string} waits The words of the wait, empty until it lasts.
 * @returns {string} The words, empty for none.
 */
const useSaid = (labels: Labels, list: ListState, waits: string): string => {
    // What was asked for as the page opened, until something else is.
    const opened = useRef<Asked | null>(list.asked);
    if (opened.current !== null && !sameAsked(list.asked, opened.current)) {
        opened.current = null;
    }
    if (waits !== '' || list.status !== 'ready' || opened.current !== null) {
        return waits;
    }
    const {listed, hidden} = countWords(labels, list);
    return [listed, hidden].filter((words) => words !== '').join(', ');
};

/**
 * The menu of a template. It closes once that is not listed any more, and gives the focus back to the row.
 *
 * @param {object} props The list's props, the template, undefined for none, and what does something to it.
 * @returns {ReactNode} It, or nothing while none is open.
 */
const RowMenu = (props: ListProps & {row: DrawnRow | undefined, act: RowWork['act']}): ReactNode => {
    const {labels, state, stop, listRef, menu, onMenu, row, act, rtl, mac} = props;
    const stranded = menu?.kind === 'row' && row === undefined;
    useEffect(() => {
        if (stranded) {
            onMenu(null);
        }
    }, [stranded, onMenu]);
    return menu?.kind === 'row' && row ? (
        <Menu label={fill(labels.hubv2_actionsof, row.shortname)} name="plans-row" anchor={menu.anchor} at={menu.at}
            items={menuItems(labels, templateItem(row, state.detail.detail))} pane={listRef.current?.parentElement ?? null}
            rtl={rtl} mac={mac}
            onClose={(outside) => {
                onMenu(null);
                if (!outside) {
                    stop.focus(row.id);
                }
            }}
            onRun={(action) => {
                onMenu(null);
                act(action as TemplateAction, row.id);
            }} />
    ) : null;
};

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const List = (props: ListProps): ReactNode => {
    const {labels, state, plans, stop, listRef, menu, onMenu, onNew, onImport, onExport, message, room = 0, doing = '', rtl,
        mac} = props;
    const {list} = state;
    const {scope, has} = list.asked;
    const titleid = useId();
    const section = useRef<HTMLElement>(null);
    const optionsRef = useRef<HTMLButtonElement>(null);
    const fit = useFit(section);
    const parts = useMemo(() => groupsOf(state), [state]);
    const rows = useMemo(() => parts.flatMap((part) => part.rows), [parts]);
    const {lost, again} = useLost(list.status);
    const empty = lost ? 'failed' : emptyOf(list);
    const first = list.status === 'reading' && rows.length === 0 && !lost;
    const waits = useSlowly(list.status === 'reading' ? labels.hubplans_loading : '');
    const said = useSaid(labels, list, waits);
    const owe = useOwedFocus(list, rows, stop);
    const {actions, act} = useRowWork(props, rows);

    const open = menu?.kind === 'row' ? rows.find(({id}) => id === menu.id) : undefined;

    /**
     * Do something that takes what was pressed away.
     *
     * @param {Function} run It.
     * @returns {Function} It, with the focus owed to the rows.
     */
    const owing = (run: () => void) => (): void => {
        owe('stop');
        run();
    };

    const covered = `calc(0.5rem + ${room === 0 ? 0 : room + MESSAGE_STANDS}px)`;
    return (
        <section ref={section} id={LIST_ID} data-region="plans-list"
            className="local-dimensions-hubv2-outline local-dimensions-plans-list" aria-labelledby={titleid}
            style={{[FOOT_PROPERTY]: covered, [COVER_PROPERTY]: covered} as CSSProperties}>
            <h3 id={titleid} className="visually-hidden">{labels.hubplans_list}</h3>
            <ListHead labels={labels} list={list} plans={plans} known={!first && !lost} slow={waits !== '' && !first && !lost}
                doing={doing}
                open={menu?.kind === 'options'} onOpen={(on) => onMenu(on ? {kind: 'options'} : null)} onNew={onNew}
                onImport={onImport} onExport={onExport} optionsRef={optionsRef} rtl={rtl} mac={mac} />
            <div className="visually-hidden" aria-live="polite">{said}</div>
            <div className="local-dimensions-hubv2-tree local-dimensions-plans-scroll">
                {first ? <Grey /> : null}
                {empty ? (
                    <EmptyPlans labels={labels} kind={empty} place={scopeName(labels, scope)} cancreate={list.cancreate}
                        busy={again} onNew={onNew} onImport={onImport} onAgain={owing(plans.again)}
                        onShowHidden={owing(() => plans.showHidden(true))}
                        // With a filter in force the head has that way.
                        onWhole={scope.kind === 'context' && has.length === 0
                            ? owing(() => plans.goTo({kind: 'whole'})) : undefined} />
                ) : null}
                {rows.length > 0 && !lost ? (
                    <Tree labels={labels} state={state} stop={stop} listRef={listRef} rtl={rtl} parts={parts} count={rows.length}
                        fit={fit} menuof={open?.id} actions={actions} />
                ) : null}
                {lost ? null : (
                    <More labels={labels} list={list} onMore={() => {
                        owe(rows.length);
                        plans.more();
                    }} />
                )}
            </div>
            <div className="local-dimensions-hubv2-treestand">
                <div className="local-dimensions-hubv2-messageslot">{message}</div>
            </div>
            <RowMenu {...props} row={open} act={act} />
        </section>
    );
};

export default List;
