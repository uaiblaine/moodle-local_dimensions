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
 * The list in a popover of the bar: rows under a search, each with a name, what stands under it and what can be done to it.
 *
 * A grid, whose keys (pickgrid.ts) a screen reader hands to the page: one Tab stop, the cell last visited; Down and Up walk the
 * rows in one column, the sideways ones the buttons of a row. While there are more to read, the last row brings them.
 *
 * What had the focus may go with a reading: the row that takes its place has it then.
 *
 * @module     local_dimensions/hubv2/PickList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useImperativeHandle, useRef, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {useHeldFocus} from './heldfocus';
import {gridStep} from './pickgrid';
import type {Labels} from './strings';

/** One row. */
export type PickRow = {
    key: string,
    name: string,
    // What stands under the name, in its parts: one that has no room on the line goes to the next.
    under: string[],
    // What stands at the end, empty for nothing.
    note: string,
    hidden: boolean,
    // What the mark of a hidden one says of it, when it is more than that.
    hiddentip?: string,
    // Whether it is what the page shows.
    current: boolean,
};

/** One of the buttons at a row's end. */
export type PickTool = {
    id: string,
    label: string,
    icon: string,
    // Whether what it opens is open; absent for one that opens no menu.
    expanded?: boolean,
};

/** What is around the list does with it: give a row the focus, by its key, or bring one in sight for the next Tab. */
export type PickListHandle = {
    // The first row when no key is given, or when its row is gone.
    enter: (key?: string) => void,
    // One of a row's buttons, its name's when that button is gone; whether the row is there.
    focusTool: (key: string, tool: string) => boolean,
    stopAt: (key: string) => void,
    // Whether the focus is on what brings more.
    isOnMore: () => boolean,
};

/** The list's props. */
export type PickListProps<Row extends PickRow> = {
    labels: Labels,
    label: string,
    rows: Row[],
    // Whether they are about to change.
    busy: boolean,
    rtl: boolean,
    listRef?: RefObject<PickListHandle | null>,
    onChoose: (row: Row) => void,
    // Up from the first row.
    onLeave?: () => void,
    toolsOf?: (row: Row) => PickTool[],
    onTool?: (row: Row, tool: string, button: HTMLElement) => void,
    // A key on a row before the walk takes it; answers whether it was used.
    onRowKey?: (row: Row, event: KeyboardEvent, cell: HTMLElement) => boolean,
    onRowContext?: (row: Row, event: MouseEvent) => void,
    // A row was come to.
    onVisit?: (row: Row) => void,
    // How many rows there are in all, when not all of them are here, and what brings more.
    rowcount?: number,
    more?: {label: string, onMore: () => void} | null,
};

/** The key of the row that brings more. */
const MORE = '+more';

/** The class of a row, and of the one the page shows, written whole for the stylesheet's test. */
const ROW_CLASSES = {
    plain: 'local-dimensions-hubv2-poprow',
    current: 'local-dimensions-hubv2-poprow local-dimensions-hubv2-poprow-current',
};

/** The class of a name, and of a hidden one's. */
const TITLE_CLASSES = {
    plain: 'local-dimensions-hubv2-poptitle',
    hidden: 'local-dimensions-hubv2-poptitle local-dimensions-hubv2-poptitle-hidden',
};

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list.
 */
const PickList = <Row extends PickRow>(props: PickListProps<Row>): ReactNode => {
    const {labels, label, rows, busy, rtl, listRef, onChoose, onLeave, toolsOf, onTool, onRowKey, onRowContext, onVisit, rowcount,
        more} = props;
    // By key, so that the stop stays on what it was on when the rows change; on the first row once that is gone.
    const [stop, setStop] = useState({key: '', column: 0});
    const box = useRef<HTMLDivElement>(null);
    // The row visited last, by its place: another may stand there once it is gone.
    const visited = useRef(0);
    const tools = rows.map((row) => toolsOf?.(row) ?? []);
    const keys = [...rows.map((row) => row.key), ...(more ? [MORE] : [])];
    const widths = [...tools.map((list) => list.length + 1), ...(more ? [1] : [])];
    const active = Math.max(0, keys.indexOf(stop.key));
    const column = keys[active] === stop.key && stop.column < widths[active] ? stop.column : 0;

    /**
     * A cell's button.
     *
     * @param {number} row The row.
     * @param {number} place Its place in the row, the name's being 0.
     * @returns {HTMLElement|undefined} The button.
     */
    const cellAt = (row: number, place: number): HTMLElement | undefined =>
        box.current?.querySelectorAll<HTMLElement>('[role="row"]')[row]?.querySelectorAll<HTMLElement>('button')[place];

    useImperativeHandle(listRef, () => ({
        /**
         * Give a row's name the focus.
         *
         * @param {string|undefined} key The row; the first one when it is not said, or gone.
         * @returns {void}
         */
        enter: (key) => cellAt(Math.max(0, keys.indexOf(key ?? '')), 0)?.focus(),
        /**
         * Give one of a row's buttons the focus.
         *
         * @param {string} key The row.
         * @param {string} tool The button.
         * @returns {boolean} Whether the row is there.
         */
        focusTool: (key, tool) => {
            const row = keys.indexOf(key);
            const place = row < 0 ? -1 : (tools[row] ?? []).findIndex((item) => item.id === tool);
            cellAt(row, place + 1)?.focus();
            return row >= 0;
        },
        /**
         * Bring a row in sight, where Tab then enters the list.
         *
         * @param {string} key The row.
         * @returns {void}
         */
        stopAt: (key) => {
            const row = keys.indexOf(key);
            if (row >= 0) {
                setStop({key, column: 0});
                cellAt(row, 0)?.scrollIntoView?.({block: 'nearest'});
            }
        },
        /**
         * Whether the focus is on what brings more.
         *
         * @returns {boolean} Whether it is.
         */
        isOnMore: () => cellAt(rows.length, 0) === document.activeElement,
    }));

    const heldfocus = useHeldFocus(() => cellAt(Math.min(visited.current, keys.length - 1), 0));

    /**
     * Take note of where the focus is.
     *
     * @param {number} row The row.
     * @param {number} place The place in the row.
     * @returns {void}
     */
    const visit = (row: number, place: number): void => {
        visited.current = row;
        setStop({key: keys[row], column: place});
        if (rows[row]) {
            onVisit?.(rows[row]);
        }
    };

    /**
     * Walk the rows, or do to one what a key does.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (rows[active] && onRowKey?.(rows[active], event, event.target as HTMLElement)) {
            event.preventDefault();
            return;
        }
        const step = gridStep(widths, {row: active, column}, event, rtl);
        if (!step) {
            return;
        }
        event.preventDefault();
        if (step.to === 'cell') {
            cellAt(step.cell.row, step.cell.column)?.focus();
        } else {
            onLeave?.();
        }
    };

    /**
     * What a cell's button has of the walk.
     *
     * @param {number} row The row.
     * @param {number} place The place in the row.
     * @returns {object} The attributes.
     */
    const walked = (row: number, place: number) => ({
        tabIndex: row === active && place === column ? 0 : -1,
        /**
         * Come to the cell.
         *
         * @returns {void}
         */
        onFocus: () => visit(row, place),
    });

    return (
        <div ref={box} role="grid" aria-label={label} aria-busy={busy} aria-rowcount={rowcount} onKeyDown={onKeyDown}
            {...heldfocus}>
            {rows.map((row, index) => (
                <div key={row.key} role="row" className={row.current ? ROW_CLASSES.current : ROW_CLASSES.plain}
                    aria-rowindex={rowcount === undefined ? undefined : index + 1}
                    onContextMenu={onRowContext ? (event) => onRowContext(row, event) : undefined}>
                    <div role="gridcell" className="local-dimensions-hubv2-popcell">
                        <button
                            type="button"
                            className="local-dimensions-hubv2-popname"
                            aria-current={row.current ? 'true' : undefined}
                            {...walked(index, 0)}
                            onClick={() => onChoose(row)}
                        >
                            <span className="local-dimensions-hubv2-poptick" aria-hidden="true">
                                {row.current ? <i className="fa fa-check" /> : null}
                            </span>
                            <span className="local-dimensions-hubv2-poptext">
                                {/* Two lines at most, and whole in the tooltip: on the words, since the button's own would
                                    be read after its name as a description of it. */}
                                <span className={row.hidden ? TITLE_CLASSES.hidden : TITLE_CLASSES.plain} title={row.name}>
                                    {row.name}
                                </span>
                                {row.under.length > 0 || row.hidden ? (
                                    <span className="local-dimensions-hubv2-popunder">
                                        {row.hidden ? (
                                            <span className="local-dimensions-hubv2-status" title={row.hiddentip}>
                                                <i className="fa fa-eye-slash" aria-hidden="true" />{labels.hubv2_fw_hidden}
                                            </span>
                                        ) : null}
                                        {row.under.map((part, at) => (
                                            <Fragment key={part}>
                                                {at > 0 ? ' ' : null}
                                                <span className="local-dimensions-hubv2-popfact">{part}</span>
                                            </Fragment>
                                        ))}
                                    </span>
                                ) : null}
                            </span>
                            {row.note ? <span className="local-dimensions-hubv2-popnote">{row.note}</span> : null}
                        </button>
                    </div>
                    {tools[index].map((tool, place) => (
                        <div key={tool.id} role="gridcell" className="local-dimensions-hubv2-poptoolcell">
                            <button
                                type="button"
                                className="local-dimensions-hubv2-iconbtn local-dimensions-hubv2-poptool"
                                aria-label={`${tool.label}: ${row.name}`}
                                aria-haspopup={tool.expanded === undefined ? undefined : 'menu'}
                                aria-expanded={tool.expanded}
                                {...walked(index, place + 1)}
                                onClick={(event) => onTool?.(row, tool.id, event.currentTarget)}
                            >
                                {/* As large as the button, for the pointer alone: the button's name says it already. */}
                                <span className="local-dimensions-hubv2-popface" title={tool.label} aria-hidden="true">
                                    <i className={`fa ${tool.icon}`} />
                                </span>
                            </button>
                        </div>
                    ))}
                </div>
            ))}
            {more ? (
                <div role="row" aria-rowindex={rows.length + 1} className={ROW_CLASSES.plain}>
                    <div role="gridcell" className="local-dimensions-hubv2-popcell">
                        <button type="button" className="local-dimensions-hubv2-popmore" {...walked(rows.length, 0)}
                            onClick={more.onMore}>
                            {more.label}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default PickList;
