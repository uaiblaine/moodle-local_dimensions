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
 * The view options of a narrow workspace: the button at the end of its bar and the menu that hangs from it (viewmenu.ts).
 *
 * A page of the menu takes the place of the one it was opened from, under the same button, since beside it there is no room. It
 * begins with the way back, whose arrow key works from any of its items, and going back puts the focus on the item it came from.
 *
 * It is a layer of the bar's, as the others are: whoever draws the bar knows that it is open, and one of them is at a time.
 *
 * @module     local_dimensions/hubv2/BarMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useState} from 'react';
import type {KeyboardEvent, ReactNode, RefObject} from 'react';
import {BAR_TIP} from './barfit';
import {LENSES, MEASURES} from './insights';
import type {Lens, Measure} from './insights';
import Menu from './Menu';
import type {DisplayOption} from './outlinerows';
import {DISPLAY_LABELS, arrangeGroups, lensGroups, viewItems} from './viewmenu';
import type {ViewFacts, ViewPage} from './viewmenu';

/** What the menu's items do; an action is one of the registry's, `commands` and `context` open what they name. */
export type ViewRun = {
    lens: (lens: Lens) => void,
    measure: (measure: Measure) => void,
    display: (option: DisplayOption) => void,
    action: (id: string) => void,
};

/** The menu's props. */
export type BarMenuProps = {
    facts: ViewFacts,
    // The lenses offered now.
    offered: Lens[],
    open: boolean,
    rtl: boolean,
    mac: boolean,
    buttonRef: RefObject<HTMLButtonElement | null>,
    onOpen: (open: boolean) => void,
    run: ViewRun,
};

/**
 * The menu while it is open, on one of its pages.
 *
 * @param {object} props The button's, without whether it is open.
 * @returns {ReactNode} The menu.
 */
const Pages = ({facts, offered, rtl, mac, buttonRef, onOpen, run}: Omit<BarMenuProps, 'open'>): ReactNode => {
    const {labels} = facts;
    const [page, setPage] = useState<ViewPage>('top');
    // The page gone back from, whose item has the focus.
    const [from, setFrom] = useState<ViewPage>('top');
    const [lenses] = useState(offered);
    const names: Record<ViewPage, string> = {
        top: labels.hubv2_viewmenu, lens: labels.hubv2_lens, arrange: labels.hubv2_arrange,
        display: labels.managecompetencies_displayoptions,
    };

    /**
     * Go back to the first page.
     *
     * @returns {void}
     */
    const out = (): void => {
        setFrom(page);
        setPage('top');
    };

    /**
     * Take a choice. A display option leaves the menu open, as every on/off choice of its kind does; what else is chosen closes it,
     * with the focus on its button before what comes next takes it. Picking several does too: the rows it is for lie under it.
     *
     * @param {string} id The item.
     * @returns {void}
     */
    const choose = (id: string): void => {
        if (id === 'back') {
            out();
            return;
        }
        if (page === 'top' && (id === 'lens' || id === 'arrange' || id === 'display')) {
            setPage(id);
            return;
        }
        if (id in DISPLAY_LABELS) {
            run.display(id as DisplayOption);
            return;
        }
        onOpen(false);
        buttonRef.current?.focus();
        const [lens, measure] = [LENSES.find((value) => value === id), MEASURES.find((value) => value === id)];
        if (page === 'lens' && lens) {
            run.lens(lens);
        } else if (page === 'lens' && measure) {
            run.measure(measure);
        } else {
            run.action(id);
        }
    };

    return buttonRef.current ? (
        <Menu
            key={page}
            name="view"
            label={names[page]}
            items={viewItems(facts, page, lenses)}
            groups={{...lensGroups(labels), ...arrangeGroups(labels)}}
            anchor={buttonRef.current}
            pane={null}
            rtl={rtl}
            mac={mac}
            first={page === 'top' ? from : undefined}
            onRun={choose}
            onOut={page === 'top' ? undefined : out}
            onClose={(outside) => {
                onOpen(false);
                if (!outside) {
                    buttonRef.current?.focus();
                }
            }}
        />
    ) : null;
};

/**
 * The button and, while it is open, its menu.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
const BarMenu = (props: BarMenuProps): ReactNode => {
    const {facts, open, buttonRef, onOpen} = props;
    const name = facts.labels.hubv2_viewmenu;

    /**
     * Open the menu with Down or Up; Enter and Space press the button.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (!open && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            onOpen(true);
        }
    };

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                className={`${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-options`}
                data-action="view-options"
                data-dim-tip={name}
                aria-label={name}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => onOpen(!open)}
                onKeyDown={onKeyDown}
            >
                <i className="fa fa-ellipsis-vertical" aria-hidden="true" />
            </button>
            {open ? <Pages {...props} /> : null}
        </>
    );
};

export default BarMenu;
