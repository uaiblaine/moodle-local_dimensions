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
 * The tools at the end of the bar: read all again, the list of the keys, and the workspace over the whole page. A narrow page has
 * them in a menu.
 *
 * @module     local_dimensions/plans/BarTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode, RefObject} from 'react';
import {BAR_TIP} from '../hubv2/barfit';
import {iconClass} from '../hubv2/commands';
import Menu from '../hubv2/Menu';
import type {Labels} from '../hubv2/strings';

/** What they do. */
export type ToolRun = {refresh: () => void, keys: () => void, expand: () => void};

/** The tools' props. */
export type BarToolsProps = {
    labels: Labels,
    stacked: boolean,
    expanded: boolean,
    // The menu's button, and whether that is open: one of the bar's layers.
    buttonRef: RefObject<HTMLButtonElement | null>,
    open: boolean,
    onOpen: (open: boolean) => void,
    rtl: boolean,
    mac: boolean,
    run: ToolRun,
};

/** A tool: its name and its tooltip, which says what a press does, its icon and how it is told. */
type Tool = {id: keyof ToolRun, label: string, tip: string, icon: string, opens?: boolean, pressed?: boolean, key?: string};

/**
 * The tools.
 *
 * @param {object} props The props.
 * @returns {ReactNode} They, or the button of their menu.
 */
const BarTools = ({labels, stacked, expanded, buttonRef, open, onOpen, rtl, mac, run}: BarToolsProps): ReactNode => {
    const tools: Tool[] = [
        {id: 'refresh', label: labels['core:refresh'], tip: labels['core:refresh'], icon: 'fa-rotate-right'},
        {id: 'keys', label: labels.hubv2_keys, tip: `${labels.hubv2_keys} (?)`, icon: 'fa-regular fa-circle-question', opens: true,
            key: '?'},
        {id: 'expand', label: labels.hubv2_expandview, tip: expanded ? labels.hubv2_restoreview : labels.hubv2_expandview,
            icon: expanded ? 'fa-compress' : 'fa-expand', pressed: expanded},
    ];
    if (!stacked) {
        return (
            <div className="local-dimensions-hubv2-bartools">
                {tools.map(({id, label, tip, icon, opens, pressed, key}) => (
                    <button key={id} type="button" data-action={id}
                        className={`${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`}
                        data-dim-tip={tip} aria-label={label} aria-haspopup={opens ? 'dialog' : undefined}
                        aria-keyshortcuts={key} aria-pressed={pressed} onClick={run[id]}>
                        <i className={iconClass({icon})} aria-hidden="true" />
                    </button>
                ))}
            </div>
        );
    }
    return (
        <>
            <button ref={buttonRef} type="button" data-action="view-options" aria-label={labels.hubv2_viewmenu}
                data-dim-tip={labels.hubv2_viewmenu} aria-haspopup="menu" aria-expanded={open}
                className={`${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-plans-baroptions`}
                onClick={() => onOpen(!open)}>
                <i className="fa fa-ellipsis-vertical" aria-hidden="true" />
            </button>
            {open && buttonRef.current ? (
                <Menu label={labels.hubv2_viewmenu} name="plans-view" anchor={buttonRef.current} pane={null} rtl={rtl} mac={mac}
                    items={tools.map(({id, tip, icon, label, pressed}) => ({id, label: pressed === undefined ? label : tip, icon}))}
                    onClose={(outside) => {
                        onOpen(false);
                        if (!outside) {
                            buttonRef.current?.focus();
                        }
                    }}
                    onRun={(id) => {
                        onOpen(false);
                        buttonRef.current?.focus();
                        run[id as keyof ToolRun]();
                    }} />
            ) : null}
        </>
    );
};

export default BarTools;
