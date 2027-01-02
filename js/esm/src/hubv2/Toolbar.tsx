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
 * The toolbar an item carries: a card's above it, a row's at its end (itemtools.ts decides what it holds).
 *
 * For the pointer only: every button is out of the Tab order and its action is in the item's menu (Shift+F10), which
 * "More" opens. A press on it never reaches the item around it, so it neither selects the item nor counts as a
 * double click on it, and it never takes the focus: the workspace gives that to the item, which is still there when
 * the menu or the dialogue closes, as the button may not be.
 *
 * @module     local_dimensions/hubv2/Toolbar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {KeyboardEvent, MouseEvent, ReactNode, SyntheticEvent} from 'react';
import type {ActionId, ActionView} from './commands';
import {fill} from './strings';
import type {Labels} from './strings';
import type {ItemTools} from './itemtools';

/** A button pressed: an action, or the item's menu. */
export type ToolPress<A extends string = ActionId> = (action: A | 'menu', event: MouseEvent<HTMLElement>) => void;

/** What opens or closes an item's children, at the map's foot, for a card with no button of its own (cardstep.opensOnCard()). */
export type ToolOpens = {
    // Its name, whole, and how many there are; null when that is not known.
    label: string,
    count: number | null,
    expanded: boolean,
    // A Font Awesome class.
    icon: string,
    run: () => void,
};

/** The toolbar's props. */
export type ToolbarProps<A extends string = ActionId> = {
    labels: Labels,
    // The item's name, which the toolbar's and the menu button's names carry.
    name: string,
    tools: ItemTools<A>,
    // Whether it sits in a row, without a box of its own.
    row: boolean,
    // Where the buttons' tooltips open: below on the list's first row, which has nothing above it.
    tipbelow?: boolean,
    menuopen: boolean,
    rtl: boolean,
    onPress: ToolPress<A>,
    opens?: ToolOpens | null,
    // Whether the item has a menu; a reader's has none.
    menu?: boolean,
};

/**
 * Keep an event from the item around the toolbar.
 *
 * @param {object} event The event.
 * @returns {void}
 */
const keep = (event: SyntheticEvent): void => event.stopPropagation();

/**
 * Keep the pointer from moving the focus to a button.
 *
 * @param {object} event The mouse event.
 * @returns {void}
 */
const keepFocus = (event: MouseEvent): void => {
    event.preventDefault();
    event.stopPropagation();
};

/**
 * Keep Enter and Space on a button from also reaching the item around it.
 *
 * @param {object} event The key event.
 * @returns {void}
 */
const keepKeys = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.stopPropagation();
    }
};

/**
 * The toolbar.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The toolbar.
 */
export const Toolbar = <A extends string = ActionId>(props: ToolbarProps<A>): ReactNode => {
    const {labels, name, tools, row, tipbelow, menuopen, rtl, onPress, opens = null, menu = true} = props;
    const tip = `local-dimensions-hubv2-iconbtn local-dimensions-tip${tipbelow ? ' local-dimensions-tip-bottom' : ''}`;
    /**
     * One action's button: the primary one with its word, any other its icon and a tooltip.
     *
     * @param {object} view The action and its state.
     * @returns {ReactNode} The button.
     */
    const button = (view: ActionView<A>): ReactNode => {
        const {id, icon, label} = view.spec;
        const disabled = view.state === 'disabled';
        const glyph = <i className={`fa ${icon}`} aria-hidden="true" />;
        if (id === tools.primary) {
            // A key of its own: the icon button's element, kept, would fade from its colours to these.
            return (
                <button key={`${id}-primary`} type="button" tabIndex={-1}
                    className="btn btn-primary local-dimensions-hubv2-tool-primary" onClick={(event) => onPress(id, event)}>
                    {glyph}<span>{labels[label]}</span>
                </button>
            );
        }
        return (
            <button key={id} type="button" className={tip} tabIndex={-1}
                aria-label={labels[label]} aria-disabled={disabled ? true : undefined}
                data-dim-tip={disabled && id === 'rule' ? labels.central_rule_nochildren : labels[label]}
                onClick={(event) => onPress(id, event)}>
                {glyph}
            </button>
        );
    };
    return (
        <div
            className={row ? 'local-dimensions-hubv2-tools local-dimensions-hubv2-tools-row' : 'local-dimensions-hubv2-tools'}
            role="toolbar"
            aria-label={fill(labels.hubv2_actionsof, name)}
            dir={rtl ? 'rtl' : undefined}
            onMouseDown={keepFocus}
            onClick={keep}
            onDoubleClick={keep}
            onKeyDown={keepKeys}
        >
            {tools.actions.map(button)}
            {tools.actions.length > 2 ? <span className="local-dimensions-hubv2-tool-sep" aria-hidden="true" /> : null}
            {opens ? (
                <button type="button" className={`${tip} local-dimensions-hubv2-tool-opens`} tabIndex={-1} aria-label={opens.label}
                    aria-expanded={opens.expanded} data-dim-tip={opens.label} onClick={opens.run}>
                    {opens.count === null ? null : <span aria-hidden="true">{opens.count}</span>}
                    <i className={`fa ${opens.icon}`} aria-hidden="true" />
                </button>
            ) : null}
            {menu ? (
                <button type="button" className={tip} tabIndex={-1} aria-label={fill(labels.hubv2_actionsof, name)}
                    data-dim-tip={labels.hubv2_moreactions} aria-haspopup="menu" aria-expanded={menuopen}
                    onClick={(event) => onPress('menu', event)}>
                    <i className="fa fa-ellipsis-vertical" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
};
