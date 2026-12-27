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
 * The structures of the context, in a popover of the bar: which one to show, what can be done to each, and what is not about
 * one of them.
 *
 * Down enters the list; Enter in the field takes its first row: one that answers the text typed, and not a text before it.
 * Pressed while the answer is on its way, it waits for it. On a row Alt+Enter edits the structure and Shift+F10 opens its
 * menu, as on an item of the tree; so does a right click, at the pointer.
 *
 * Hiding a structure keeps it in the list and the focus on its button, so that the next press undoes it. What opens something
 * closes the list first (the caller's onAct()). It opens again with the text that was typed, selected, and at the row visited
 * last: somebody who works through several of them goes on from there. The rows are read again each time.
 *
 * @module     local_dimensions/hubv2/StructurePicker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useImperativeHandle, useLayoutEffect, useRef, useState} from 'react';
import type {CSSProperties, KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {shortcutAction, specOf} from './commands';
import type {ActionId} from './commands';
import {useHeldFocus} from './heldfocus';
import Menu from './Menu';
import type {MenuItem} from './Menu';
import {enterGrid} from './pickgrid';
import PickList from './PickList';
import type {PickListHandle, PickRow, PickTool} from './PickList';
import Popover from './Popover';
import {useImporting} from './importing';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {PAGE, left, rowCount, unlistedMatches} from './structurelist';
import type {StructureItem, Structures} from './types';
import {useStructureList} from './usestructurelist';

/** How wide the list is, and how much of its rows is kept in sight: five of them, in pixels. */
const LIST_WIDTH = 460;
const LIST_ROOM = 240;

/** The property with how much of the list's end the message lies over: a row that is walked to stops short of it. */
const COVERED_PROPERTY = '--local-dimensions-hubv2-popcovered';

/** The row's button that opens its menu. */
const MENU = 'menu';

/** What the list opens with again, for the visit: where it was, the text and the row. */
let kept: {contextid: number, text: string, row: string} | null = null;

/**
 * Forget what the list would open with again.
 *
 * @returns {void}
 */
export const forgetPicker = (): void => {
    kept = null;
};

/** What the workspace tells the list while it is open. */
export type StructurePickerHandle = {
    // A structure was hidden or shown.
    changed: (id: number, visible: boolean) => void,
    // Something else changed on the server: read the rows again.
    readAgain: () => void,
    // Give the button of a row that hides or shows the focus; whether the row is there.
    focusRow: (id: number) => boolean,
};

/** The picker's props. */
export type StructurePickerProps = {
    labels: Labels,
    // What is listed, what may be done there, and the name of the place.
    structures: Structures,
    place: string,
    // The structure shown.
    shown: StructureItem,
    id: string,
    anchor: HTMLElement,
    rtl: boolean,
    mac: boolean,
    pickerRef?: RefObject<StructurePickerHandle | null>,
    // The workspace's message about the last thing done, which the list would hide; it is told where its height goes.
    message?: (onRoom: (height: number) => void) => ReactNode,
    onClose: () => void,
    // A structure to show, never the one shown already. The list is closed by the caller, as with the others.
    onChoose: (id: number) => void,
    // The actions on a structure that are offered now, as its menu has them.
    menuOf: (item: StructureItem) => MenuItem[],
    onAct: (id: ActionId, item: StructureItem) => void,
    // What an answer says of the structure shown; it is not there any more.
    onShown: (item: StructureItem) => void,
    onGone: () => void,
    onNew: () => void,
    onImport: () => void,
};

/** A row, with its structure. */
type Row = PickRow & {item: StructureItem};

/** A row's menu while it is open: what it hangs from and, for a right click, where on it the pointer was. */
type RowMenu = {row: string, item: StructureItem, anchor: HTMLElement, at?: {x: number, y: number}};

/** What stands at the list's foot. */
type FootProps = Pick<StructurePickerProps, 'labels' | 'structures' | 'onNew' | 'onImport'> & {
    // Whether an import goes on whose window was closed.
    importing: boolean,
    // How many hidden ones the person manages here, null until it is known; whether they are listed, and what changes it.
    hidden: number | null,
    withhidden: boolean,
    onHidden: (on: boolean) => void,
};

/**
 * The list's foot: what is not about one structure.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The foot.
 */
const Foot = ({labels, structures, importing, hidden, withhidden, onHidden, onNew, onImport}: FootProps): ReactNode => (
    <>
        {/* Its room is kept until the answer says whether there are any, or the list would rise with it in a short window. */}
        {hidden === null && structures.cancreate ? <div className="local-dimensions-hubv2-poproom" /> : null}
        {hidden !== null && hidden > 0 ? (
            <label className="local-dimensions-hubv2-popitem">
                <input type="checkbox" className="local-dimensions-hubv2-popbox" checked={withhidden}
                    onChange={(event) => onHidden(event.target.checked)} />
                {labels.managecompetencies_showhiddenframeworks}
                <span className="local-dimensions-hubv2-popnote">{hidden}</span>
            </label>
        ) : null}
        {importing ? (
            <p className="local-dimensions-hubv2-popline local-dimensions-hubv2-importing" role="status">
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />{labels.central_frameworks_importing}
            </p>
        ) : null}
        {structures.cancreate ? (
            <div className="local-dimensions-hubv2-popline">
                <button type="button" className="local-dimensions-hubv2-quiet" onClick={onNew}>
                    <i className="fa fa-plus" aria-hidden="true" />{labels.central_frameworks_new}
                </button>
                <button type="button" className="local-dimensions-hubv2-quiet" onClick={onImport}>
                    <i className="fa fa-upload" aria-hidden="true" />{labels.hubv2_structures_import}
                </button>
            </div>
        ) : null}
        {structures.canscalespage ? (
            <div className="local-dimensions-hubv2-popline">
                <a className="local-dimensions-hubv2-quiet" href={structures.scalesurl}>
                    <i className="fa fa-scale-balanced" aria-hidden="true" />{labels.hubv2_structures_scales}
                </a>
            </div>
        ) : null}
    </>
);

/**
 * The foot, or nothing: a reader has nothing there, and no line is drawn over nothing.
 *
 * @param {object} props The foot's props.
 * @returns {ReactNode} It.
 */
const footOf = (props: FootProps): ReactNode => {
    const {structures, hidden, importing} = props;
    return importing || structures.cancreate || structures.canscalespage || (hidden ?? 0) > 0 ? <Foot {...props} /> : null;
};

/** What stands under the rows. */
type UnderProps = {
    labels: Labels,
    place: string,
    // Which of them there is to say; none of them most of the time.
    failed: boolean,
    loading: boolean,
    none: boolean,
    unlisted: number,
    onRetry: () => void,
    onHidden: () => void,
};

/**
 * What the rows do not say by themselves: that they could not be read or are on their way, that none matches, and that hidden
 * ones do.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The lines.
 */
const UnderRows = ({labels, place, failed, loading, none, unlisted, onRetry, onHidden}: UnderProps): ReactNode => (
    <>
        {failed ? (
            <p className="local-dimensions-hubv2-popline" role="alert">
                {labels.hubv2_fw_failed}
                <button type="button" className="btn btn-link btn-sm" onClick={onRetry}>{labels.hubv2_insights_retry}</button>
            </p>
        ) : null}
        {loading ? <p className="local-dimensions-hubv2-popline" role="status">{labels.hubv2_fw_loading}</p> : null}
        {none ? <p className="local-dimensions-hubv2-popline">{fill(labels.hubv2_fw_none, place)}</p> : null}
        {unlisted > 0 ? (
            <p className="local-dimensions-hubv2-popline">
                {fillCount(labels, 'hubv2_fw_hiddenmatch', unlisted)}
                <button type="button" className="btn btn-link btn-sm" aria-label={labels.managecompetencies_showhiddenframeworks}
                    onClick={onHidden}>{labels['core:show']}</button>
            </p>
        ) : null}
    </>
);

/**
 * The picker.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The picker, in a popover.
 */
const StructurePicker = (props: StructurePickerProps): ReactNode => {
    const {labels, structures, place, shown, id, anchor, rtl, mac, pickerRef, message, onClose, onChoose, menuOf, onAct, onShown,
        onGone, onNew, onImport} = props;
    const {contextid} = structures;
    const [before] = useState(() => (kept?.contextid === contextid ? kept : {contextid, text: '', row: ''}));
    const field = useRef<HTMLInputElement>(null);
    const list = useRef<PickListHandle>(null);
    const [menu, setMenu] = useState<RowMenu | null>(null);
    const importing = useImporting();
    // How much of the list's end the message lies over.
    const [covered, setCovered] = useState(0);
    // The text Enter was pressed for before its answer came, the row the first Down goes to, and where the rows asked for begin.
    const entered = useRef<string | null>(null);
    const back = useRef(before.row);
    const grown = useRef<number | null>(null);
    const {text, withhidden, list: found, answered, reading, failed, ...read} =
        useStructureList({structures, currentid: shown.id, text: before.text, onShown, onGone});
    const query = text.trim();
    const items = found?.items ?? (query === '' ? [shown] : []);
    const rows: Row[] = items.map((item) => ({
        key: String(item.id), name: item.shortname, note: '', hidden: !item.visible, hiddentip: labels.hubv2_fw_hiddentip,
        current: item.id === shown.id, item,
        under: [item.idnumber, fillCount(labels, 'hubv2_competencies', item.competencycount)].filter(Boolean),
    }));
    const remaining = found ? left(found) : 0;
    const unlisted = found && answered ? unlistedMatches(found) : 0;
    // What is said of a search: the rows there are, which a structure hidden here is still one of, and the hidden ones that match.
    const said = found && answered && query !== '' ? [
        fillCount(labels, 'hubv2_fw_count', rowCount(found)),
        ...(unlisted > 0 ? [fillCount(labels, 'hubv2_fw_hiddenmatch', unlisted)] : []),
    ].join('. ') : '';
    const heldfocus = useHeldFocus(() => field.current);

    /**
     * Remember something for the next opening.
     *
     * @param {object} what The text or the row.
     * @returns {void}
     */
    const keep = (what: {text?: string, row?: string}): void => {
        kept = {contextid, text, row: '', ...(kept?.contextid === contextid ? kept : null), ...what};
    };

    useImperativeHandle(pickerRef, () => ({
        changed: read.changed,
        readAgain: read.again,
        /**
         * Give a row's button the focus.
         *
         * @param {number} wanted The structure.
         * @returns {boolean} Whether its row is there.
         */
        focusRow: (wanted) => (list.current?.focusTool(String(wanted), 'fwhide') ?? false),
    }));

    // Typing replaces what was typed before. Where the list itself has the focus, a phone would open its keyboard for it.
    useEffect(() => {
        if (document.activeElement === field.current) {
            field.current?.select();
        }
    }, []);

    // An import that went on without its window has ended, whichever workspace asked for it: its structure is in no row yet.
    const wasimporting = useRef(importing);
    useEffect(() => {
        if (wasimporting.current && !importing) {
            read.again();
        }
        wasimporting.current = importing;
    }, [importing]);

    // The row the keys are on comes out from under the message. One under the pointer stays where it is.
    useEffect(() => {
        const active = document.activeElement;
        if (covered > 0 && active?.closest('[role="grid"]') && active.matches(':focus-visible')) {
            active.scrollIntoView({block: 'nearest'});
        }
    }, [covered]);

    // The row visited last, once the rows are there: the list is at it, and Tab goes to it.
    useEffect(() => {
        if (found && back.current !== '') {
            list.current?.stopAt(back.current);
        }
    }, [found !== null]);

    /**
     * Show a row's structure; the one shown only closes the list.
     *
     * @param {object} row The row.
     * @returns {void}
     */
    const choose = (row: Row): void => {
        keep({row: row.key});
        if (row.current) {
            anchor.focus();
            onClose();
        } else {
            onChoose(row.item.id);
        }
    };

    // Enter pressed before the answer to what was typed came: it is what it was pressed for.
    useEffect(() => {
        if (failed) {
            entered.current = null;
        } else if (answered && entered.current === query) {
            entered.current = null;
            if (rows.length > 0) {
                choose(rows[0]);
            }
        }
    }, [answered, failed, query]);

    // The first of the rows that one more press brought, unless the person has gone on.
    useLayoutEffect(() => {
        const at = grown.current;
        if (at === null || reading) {
            return;
        }
        grown.current = null;
        if (rows.length > at && (list.current?.isOnMore() ?? false)) {
            list.current?.enter(rows[at].key);
        }
    });

    /**
     * The field's keys: Down enters the list, Enter takes its first row.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onFieldKey = (event: KeyboardEvent): void => {
        if (enterGrid(rows.length, event)) {
            event.preventDefault();
            list.current?.enter(back.current);
            back.current = '';
        } else if (event.key === 'Enter' && !event.altKey) {
            event.preventDefault();
            if (answered && rows.length > 0) {
                choose(rows[0]);
            } else if (!answered) {
                entered.current = query;
            }
        }
    };

    /**
     * Do something to a row's structure, if it is offered now.
     *
     * @param {string} action The action.
     * @param {object} row The row.
     * @returns {boolean} Whether it was.
     */
    const act = (action: ActionId, row: Pick<Row, 'key' | 'item'>): boolean => {
        if (!menuOf(row.item).some((entry) => entry.id === action)) {
            return false;
        }
        keep({row: row.key});
        onAct(action, row.item);
        return true;
    };

    /**
     * Open a row's menu, where it has one.
     *
     * @param {object} row The row.
     * @param {HTMLElement} from What it hangs from, which has the focus again afterwards.
     * @param {object} at Where on it the pointer is, for a right click.
     * @returns {boolean} Whether there is one.
     */
    const openMenu = (row: Row, from: HTMLElement, at?: {x: number, y: number}): boolean => {
        if (menuOf(row.item).length === 0) {
            return false;
        }
        setMenu({row: row.key, item: row.item, anchor: from, at});
        return true;
    };

    /**
     * The buttons at a row's end: edit, hide or show, and the menu, for whoever manages that structure.
     *
     * @param {object} row The row.
     * @returns {Array} The buttons.
     */
    const toolsOf = (row: Row): PickTool[] => {
        const offered = menuOf(row.item).map((entry) => entry.id);
        if (offered.length === 0) {
            return [];
        }
        const quick = (['fwedit', offered.includes('fwshow') ? 'fwshow' : 'fwhide'] as ActionId[]).map(specOf);
        return [
            // One button in two states: it keeps the focus as its row changes.
            ...quick.map((spec) => ({id: spec.id === 'fwshow' ? 'fwhide' : spec.id, label: labels[spec.label], icon: spec.icon})),
            {id: MENU, label: labels.hubv2_moreactions, icon: 'fa-ellipsis-vertical', expanded: menu?.row === row.key},
        ];
    };

    /**
     * Take a press on one of a row's buttons.
     *
     * @param {object} row The row.
     * @param {string} tool The button.
     * @param {HTMLElement} button Its element.
     * @returns {void}
     */
    const onTool = (row: Row, tool: string, button: HTMLElement): void => {
        if (tool === MENU) {
            if (menu?.anchor === button) {
                setMenu(null);
            } else {
                openMenu(row, button);
            }
        } else if (tool === 'fwhide') {
            act(row.item.visible ? 'fwhide' : 'fwshow', row);
        } else {
            act('fwedit', row);
        }
    };

    /**
     * Edit a row's structure or open its menu, by the keys that do so on an item of the tree.
     *
     * @param {object} row The row.
     * @param {object} event The key event.
     * @param {HTMLElement} cell The cell with the focus.
     * @returns {boolean} Whether it was one of them.
     */
    const onRowKey = (row: Row, event: KeyboardEvent, cell: HTMLElement): boolean => {
        const command = shortcutAction(event, 'map');
        if (command === 'edit') {
            // Where nothing is offered the key is not a press of the button either.
            act('fwedit', row);
            return true;
        }
        return command === 'menu' && openMenu(row, cell);
    };

    /**
     * Open a row's menu at the pointer; where it has none the browser's own stays.
     *
     * @param {object} row The row.
     * @param {object} event The right click.
     * @returns {void}
     */
    const onRowContext = (row: Row, event: MouseEvent): void => {
        const element = event.currentTarget as HTMLElement;
        const from = (event.target as Element).closest<HTMLElement>('button') ?? element.querySelector<HTMLElement>('button');
        const box = from?.getBoundingClientRect();
        if (from && box && openMenu(row, from, {x: event.clientX - box.left, y: event.clientY - box.top})) {
            event.preventDefault();
        }
    };

    const head = (
        <div className="local-dimensions-hubv2-popsearch">
            <i className="fa fa-magnifying-glass" aria-hidden="true" />
            <input ref={field} type="search" autoComplete="off" value={text} aria-label={labels.hubv2_fw_search}
                placeholder={labels.hubv2_fw_search} onKeyDown={onFieldKey} onChange={(event) => {
                    entered.current = null;
                    back.current = '';
                    keep({text: event.target.value, row: ''});
                    read.search(event.target.value);
                }} />
        </div>
    );
    return (
        <Popover label={labels.central_frameworks_tab} region="structure-picker" id={id} anchor={anchor} width={LIST_WIDTH}
            listroom={LIST_ROOM} initialFocus={field} rtl={rtl} head={head} onClose={onClose}
            foot={footOf({labels, structures, importing, hidden: found?.hidden ?? null, withhidden: withhidden === true,
                onHidden: read.showHidden, onNew, onImport})}>
            <div {...heldfocus} style={{[COVERED_PROPERTY]: `${covered}px`} as CSSProperties}>
                <div className="visually-hidden" aria-live="polite">{said}</div>
                {rows.length > 0 ? (
                    <PickList labels={labels} label={labels.central_frameworks_tab} rows={rows} busy={reading} rtl={rtl}
                        listRef={list} onChoose={choose} onLeave={() => field.current?.focus()} toolsOf={toolsOf} onTool={onTool}
                        onRowKey={onRowKey} onRowContext={onRowContext} onVisit={(row) => keep({row: row.key})}
                        rowcount={found ? rowCount(found) : rows.length}
                        more={remaining > 0 ? {
                            label: fill(labels.hubv2_showmore, String(Math.min(PAGE, remaining))),
                            /**
                             * Ask for the next rows.
                             *
                             * @returns {void}
                             */
                            onMore: () => {
                                grown.current = rows.length;
                                read.more();
                            },
                        } : null} />
                ) : null}
                <UnderRows labels={labels} place={place} failed={failed} unlisted={unlisted}
                    loading={reading && (found === null || rows.length === 0)} none={answered && rows.length === 0}
                    onRetry={() => {
                        field.current?.focus();
                        read.again();
                    }} onHidden={() => {
                        field.current?.focus();
                        read.showHidden(true);
                    }} />
                {message?.(setCovered)}
            </div>
            {menu ? (
                <Menu
                    label={fill(labels.hubv2_actionsof, menu.item.shortname)}
                    items={menuOf(menu.item)}
                    anchor={menu.anchor}
                    at={menu.at}
                    pane={null}
                    rtl={rtl}
                    mac={mac}
                    onRun={(action) => {
                        menu.anchor.focus();
                        setMenu(null);
                        act(action as ActionId, {key: menu.row, item: menu.item});
                    }}
                    onClose={(outside) => {
                        setMenu(null);
                        if (!outside) {
                            menu.anchor.focus();
                        }
                    }}
                />
            ) : null}
        </Popover>
    );
};

export default StructurePicker;
