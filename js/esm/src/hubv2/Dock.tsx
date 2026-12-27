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
 * The bulk dock: the count of the competencies picked and the actions over them (the fleet Design System's data
 * report, "Bulk dock", D133 to D135).
 *
 * Drawn by the workspace after its panes while something is picked, and only for a manager (the registry's `bulk`
 * scope); sticky 12 px above the viewport's bottom while the panes scroll, never fixed. Its count comes first, in a
 * polite live region, saying how many picks sit in closed branches when some do, with the button that lists them in the panel,
 * always drawn, so that it never goes from under the focus; then the actions as core's buttons,
 * the main one the only solid fill, "Clear selection", and the destructive one last, outlined. It takes no focus
 * when it appears and follows the panes in the Tab order. An action needing more input opens a dialogue; the dock never
 * grows fields.
 *
 * Where the actions have no room on one line they are two, the main one and "More", whose menu has the others in the same order
 * (usedockfit.ts): four buttons one under the other would cover a phone's page. The workspace knows of that menu, as of the bar's:
 * it is one of its layers. It goes with its button, and the focus stays in the dock when the two forms change places.
 *
 * On a narrow workspace it is one line at the window's foot, in the peek's place: the count, the list's button, and one whose menu
 * has every action. While competencies are picked by pressing them it is there with none picked too, and says how, with the
 * button that ends that; the words change in the same live region.
 *
 * While an action is being written the others say that they do nothing, and keep the focus.
 *
 * @module     local_dimensions/hubv2/Dock
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {MouseEvent, ReactNode, RefObject} from 'react';
import type {ActionId, ActionView} from './commands';
import {dockCount} from './bulk';
import {useHeldFocus} from './heldfocus';
import Menu from './Menu';
import type {MenuItem} from './Menu';
import type {Labels} from './strings';
import {useDockFit} from './usedockfit';
import {useRoom} from './useroom';

/** The dock's props. */
export type DockProps = {
    labels: Labels,
    // How many competencies are picked, and how many of them sit in closed branches.
    count: number,
    hidden: number,
    // The bulk actions the registry offers, in its order.
    actions: ActionView[],
    onRun: (id: ActionId) => void,
    onClear: () => void,
    // Whether the panel lists the picks now, by its id, and the button that lists them there or stops.
    listed: boolean,
    panelid: string,
    onList: () => void,
    // Whether the menu of the folded actions is open, what opens and closes it, and its button.
    open: boolean,
    onOpen: (open: boolean) => void,
    more: RefObject<HTMLButtonElement | null>,
    rtl: boolean,
    mac: boolean,
    // Whether the workspace is narrow, and whether a press picks there: the dock is there with nothing picked then.
    stacked?: boolean,
    mode?: boolean,
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom?: (height: number) => void,
};

/** The item of the menu that lets go of the picks, which is no action of the registry. */
const CLEAR = 'clear';

/**
 * A bulk action's button classes: the first one the solid main action, a destructive one outlined in danger, the
 * rest outlined, written whole for the stylesheet's test.
 *
 * @param {object} view The action.
 * @param {number} index Its place in the dock.
 * @returns {string} The classes.
 */
const buttonClass = (view: ActionView, index: number): string => {
    if (view.spec.danger) {
        return 'btn btn-outline-danger';
    }
    return index === 0 ? 'btn btn-primary' : 'btn btn-outline-secondary';
};

/**
 * The dock as it is drawn.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dock.
 */
const Bar = (props: DockProps): ReactNode => {
    const {labels, count, hidden, actions, onRun, onClear, listed, panelid, onList, open, onOpen, more, rtl, mac, stacked = false,
        onRoom} = props;
    const box = useRef<HTMLDivElement>(null);
    const row = useRef<HTMLDivElement>(null);
    useRoom(box, onRoom);
    const unfit = useDockFit(row, !stacked);
    const none = count === 0;
    // Whether actions are in the menu of a button that is drawn.
    const folded = (stacked || unfit) && !none;
    // From an action that was folded to "More", and from that or its menu to the first action.
    const held = useHeldFocus(() => more.current ?? row.current?.querySelector('button'));
    const latest = useRef(onOpen);
    latest.current = onOpen;
    // The menu goes with its button, or it would be open when that comes back.
    useEffect(() => {
        if (!folded) {
            return undefined;
        }
        return () => latest.current(false);
    }, [folded]);
    const plain = actions.filter((view) => !view.spec.danger);
    const danger = actions.filter((view) => view.spec.danger);
    /**
     * One action's button.
     *
     * @param {object} view The action.
     * @param {number} index Its place among the actions.
     * @returns {ReactNode} The button.
     */
    const button = (view: ActionView, index: number): ReactNode => (
        <button
            key={view.spec.id}
            type="button"
            className={buttonClass(view, index)}
            aria-haspopup="dialog"
            aria-disabled={view.state === 'disabled' ? true : undefined}
            onClick={(event: MouseEvent<HTMLButtonElement>) => {
                if (view.state !== 'disabled') {
                    // WebKit gives a pressed button no focus, which is where what it opens gives it back.
                    event.currentTarget.focus();
                    onRun(view.spec.id);
                }
            }}
        >
            <i className={`fa ${view.spec.icon} me-1`} aria-hidden="true" />{labels[view.spec.label]}
        </button>
    );
    /**
     * An action as the menu has it.
     *
     * @param {object} view The action.
     * @returns {object} The item.
     */
    const item = (view: ActionView): MenuItem => ({
        id: view.spec.id, label: labels[view.spec.label], icon: view.spec.icon, disabled: view.state === 'disabled',
        danger: view.spec.danger, separator: view.spec.danger,
    });
    const inmenu = stacked ? plain : plain.slice(1);
    /**
     * What stands at the dock's end: the actions, or the main one and a menu of the others, or the menu alone; and with nothing
     * picked what ends the picking.
     *
     * @returns {ReactNode} The buttons.
     */
    const buttons = (): ReactNode => {
        if (none) {
            return (
                <button key="done" type="button" data-action="end-picking" className="btn btn-outline-secondary" onClick={onClear}>
                    {labels.hubv2_several_done}
                </button>
            );
        }
        if (folded) {
            return (
                <>
                    {stacked ? null : plain.slice(0, 1).map(button)}
                    {/* Its key, and the others': the same place in the forms, and not the same button. */}
                    <button key="more" ref={more} type="button" aria-haspopup="menu" aria-expanded={open}
                        className={stacked ? 'btn btn-primary' : 'btn btn-outline-secondary'} onClick={() => onOpen(!open)}>
                        {stacked ? labels['core:actions'] : labels.hubv2_bulk_others}
                        <i className={`fa ${stacked ? 'fa-chevron-up' : 'fa-chevron-down'} ms-1`} aria-hidden="true" />
                    </button>
                </>
            );
        }
        return (
            <>
                {plain.map(button)}
                <button key={CLEAR} type="button" className="btn btn-outline-secondary" onClick={onClear}>
                    {labels.hubv2_bulk_clear}
                </button>
                {danger.map((view) => button(view, plain.length))}
            </>
        );
    };
    return (
        <div ref={box} role="region" aria-label={labels.hubv2_bulk_dock}
            className={stacked ? 'local-dimensions-hubv2-dock local-dimensions-hubv2-dock--line' : 'local-dimensions-hubv2-dock'}
            data-region="bulk-dock" {...held}>
            <div className="local-dimensions-hubv2-docksay">
                <span className={none ? 'local-dimensions-hubv2-dockcount local-dimensions-hubv2-dockask'
                    : 'local-dimensions-hubv2-dockcount'} aria-live="polite">
                    {none ? labels.hubv2_several_none : dockCount(labels, count, hidden)}
                </span>
                {none ? null : (
                    <button type="button" className="local-dimensions-hubv2-iconbtn local-dimensions-tip"
                        data-action="list-picks" aria-label={labels.hubv2_bulk_list} data-dim-tip={labels.hubv2_bulk_list}
                        aria-expanded={listed} aria-controls={listed ? panelid : undefined} onClick={onList}>
                        <i className="fa fa-list-ul" aria-hidden="true" />
                    </button>
                )}
            </div>
            <div ref={row} className="local-dimensions-hubv2-dockactions">
                {buttons()}
            </div>
            {folded && open && more.current ? (
                <Menu
                    label={labels.hubv2_bulk_dock}
                    items={[...inmenu.map(item), {id: CLEAR, label: labels.hubv2_bulk_clear, icon: 'fa-xmark'},
                        ...danger.map(item)]}
                    anchor={more.current}
                    pane={null}
                    rtl={rtl}
                    mac={mac}
                    onRun={(id) => {
                        onOpen(false);
                        more.current?.focus();
                        if (id === CLEAR) {
                            onClear();
                        } else {
                            onRun(id as ActionId);
                        }
                    }}
                    onClose={(outside) => {
                        onOpen(false);
                        if (!outside) {
                            more.current?.focus();
                        }
                    }}
                />
            ) : null}
        </div>
    );
};

/**
 * The dock.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The dock, or nothing when no action is offered and none is about to be.
 */
const Dock = (props: DockProps): ReactNode => (props.actions.length === 0 && !props.mode ? null : <Bar {...props} />);

export default Dock;
