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
 * How the map is arranged, a button of its toolbar that opens the menu of the ways, and of what is done to the whole tree.
 *
 * It is one stop of the toolbar's walk (MapTools.tsx), which says what it is called and draws; Enter, Space, Down and Up open the
 * menu on the way in force. Every choice closes it and gives the focus back to the button, whose name is the new one's by then.
 * With nothing to arrange it stays where it is and opens nothing.
 *
 * @module     local_dimensions/hubv2/ArrangeButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import {iconClass} from './commands';
import type {ActionId} from './commands';
import Menu from './Menu';
import type {MenuItem} from './Menu';
import type {Labels} from './strings';
import type {Tool} from './toolgroups';
import {arrangeGroups} from './viewmenu';

/** What its menu needs of the workspace. */
export type ArrangeMenu = {
    items: MenuItem[],
    // Whether a question or the commands are open, over everything: the menu closes.
    asked: boolean,
    mac: boolean,
    // Run what was chosen, one of the registry's actions.
    onRun: (id: ActionId) => void,
};

/** The button's props. */
export type ArrangeButtonProps = {
    labels: Labels,
    rtl: boolean,
    tool: Tool,
    menu: ArrangeMenu,
    // Whether it is the toolbar's Tab stop, and what keeps it and hears that it has the focus.
    stop: boolean,
    keep: (element: HTMLButtonElement | null) => void,
    onFocus: () => void,
};

/**
 * The button and, while it is open, its menu.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
const ArrangeButton = ({labels, rtl, tool, menu, stop, keep, onFocus}: ArrangeButtonProps): ReactNode => {
    const {items, asked, mac, onRun} = menu;
    const [open, setOpen] = useState(false);
    // Whether the focus came back to it from its menu: its tooltip would lie over what the map says of what was chosen.
    const [back, setBack] = useState(false);
    const button = useRef<HTMLButtonElement | null>(null);
    const {disabled} = tool;

    useEffect(() => {
        if (asked || disabled) {
            setOpen(false);
        }
    }, [asked, disabled]);

    /**
     * Open the menu with Down or Up; Enter and Space press the button.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (!open && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            setOpen(!disabled);
        }
    };

    /**
     * Close the menu; the focus goes back to the button unless a press elsewhere closed it.
     *
     * @param {boolean} outside Whether one did.
     * @returns {void}
     */
    const close = (outside: boolean): void => {
        setOpen(false);
        if (!outside) {
            setBack(true);
            button.current?.focus();
        }
    };

    return (
        <>
            <button
                ref={(element) => {
                    button.current = element;
                    keep(element);
                }}
                type="button"
                className={tool.word === undefined
                    ? 'local-dimensions-hubv2-iconbtn local-dimensions-hubv2-arrange local-dimensions-tip'
                    : 'local-dimensions-hubv2-iconbtn local-dimensions-hubv2-worded local-dimensions-tip'}
                data-tool={tool.id}
                data-dim-tip={tool.tip}
                aria-label={tool.name}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-disabled={disabled ? true : undefined}
                data-back={back ? true : undefined}
                tabIndex={stop ? 0 : -1}
                onFocus={onFocus}
                onBlur={() => setBack(false)}
                onClick={() => (open ? close(false) : setOpen(!disabled))}
                onKeyDown={onKeyDown}
            >
                <i className={iconClass(tool)} aria-hidden="true" />
                {tool.word === undefined ? null : <span>{tool.word}</span>}
                <i className="fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron" aria-hidden="true" />
            </button>
            {open && button.current ? (
                <Menu
                    name="arrange"
                    label={labels.hubv2_arrange}
                    items={items}
                    groups={arrangeGroups(labels)}
                    anchor={button.current}
                    pane={null}
                    rtl={rtl}
                    mac={mac}
                    onRun={(id) => {
                        close(false);
                        onRun(id as ActionId);
                    }}
                    onClose={close}
                />
            ) : null}
        </>
    );
};

export default ArrangeButton;
