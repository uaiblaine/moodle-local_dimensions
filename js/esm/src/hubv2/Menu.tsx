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
 * A menu of the workspace: a node's actions, the outline's display options, or the lens.
 *
 * The fleet Design System's menu (menu.md): an icon before every action, a check box before every
 * on/off choice, a tick after the one in force of a few, separators between groups, the destructive item last, shortcuts at
 * the line's end.
 * The ARIA Menu pattern: role menu, one item holding the tab stop, the keys of menukeys.ts, Escape, Tab or
 * a press outside closes it and gives the focus back to what opened it (the caller's onClose).
 *
 * It is drawn in a layer of its own on the page's body, fixed to the viewport under its anchor's real
 * bottom (menukeys.placeMenu), so neither the map nor the outline, both of which clip what overflows them,
 * can cut it. In a window too low for it, it scrolls, and what the arrows reach is brought into sight, as is the active item when
 * the window gets another height. One opened by a right
 * click hangs from the pointer's place on its anchor instead, and follows it as the page scrolls. React still delivers its events
 * through the workspace.
 *
 * @module     local_dimensions/hubv2/Menu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {CSSProperties, KeyboardEvent, ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {ariaShortcut, iconClass, shortcutCaps} from './commands';
import type {Shortcut} from './commands';
import Keys from './Keys';
import {firstActive, menuKey, placeAtPoint, placeMenu} from './menukeys';
import type {Box} from './menukeys';
import {scrollToShow} from './outlinerows';
import {WINDOW} from './visibleheight';

/** How long a pause ends a type-ahead query, in milliseconds (as the outline's). */
const TYPE_AHEAD_PAUSE = 500;

/** One item of a menu. */
export type MenuItem = {
    id: string,
    label: string,
    // A Font Awesome class, and whether it turns with the page; an on/off choice draws its check box instead.
    icon?: string,
    turns?: boolean,
    shortcut?: Shortcut,
    disabled?: boolean,
    danger?: boolean,
    // Whether a separator comes before the item, and words drawn over it and those after it; the menu's name says them.
    separator?: boolean,
    heading?: string,
    // An on/off choice: a press toggles it and keeps the menu open.
    checkbox?: boolean,
    checked?: boolean,
    // One choice of a few: the key of its group, whose items follow each other. The one in force has its tick at the end.
    radio?: string,
    // A short word at the line's end: what is in force, or how many.
    hint?: string,
    // What it opens, a page of this menu or a list: it has a chevron at its end, and the arrow towards that end opens it too.
    opens?: 'menu' | 'dialog',
};

/** The menu's props. */
export type MenuProps = {
    // The menu's accessible name.
    label: string,
    items: MenuItem[],
    // The groups its choices stand in, by key: the name of each, and whether it is drawn over them.
    groups?: Record<string, {label: string, heading: boolean}>,
    // The element the menu hangs from.
    anchor: HTMLElement,
    // Where on the anchor a right click opened it, from the anchor's top left corner; absent under the anchor.
    at?: {x: number, y: number},
    // The anchor's pane, whose bottom decides whether the menu goes above.
    pane: HTMLElement | null,
    rtl: boolean,
    mac: boolean,
    // The item it opens on, by its id; the choice in force or the first that can run when left out.
    first?: string,
    // What it is known by in the page (turn.ts).
    name?: string,
    onRun: (id: string) => void,
    // Go back to the page of the menu this one was opened from; left out where there is none.
    onOut?: () => void,
    // The menu is closing, by a key or by a press outside it (true); the caller gives the focus back.
    onClose: (outside: boolean) => void,
};

/**
 * An element's box in viewport pixels.
 *
 * @param {HTMLElement} element The element.
 * @returns {object} Its box.
 */
const boxOf = (element: HTMLElement): Box => {
    const rect = element.getBoundingClientRect();
    return {left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom};
};

/**
 * The class of an item, written whole for the stylesheet's test.
 *
 * @param {object} item The item.
 * @returns {string} The classes.
 */
const itemClass = (item: MenuItem): string => (item.danger
    ? 'local-dimensions-hubv2-menu-item local-dimensions-hubv2-menu-item--danger'
    : 'local-dimensions-hubv2-menu-item');

/**
 * The role of an item.
 *
 * @param {object} item The item.
 * @returns {string} The role.
 */
const roleOf = (item: MenuItem): string => {
    if (item.radio) {
        return 'menuitemradio';
    }
    return item.checkbox ? 'menuitemcheckbox' : 'menuitem';
};

/** Items drawn together: the choices of one group, or a single item, with the place of the first among them all. */
type Block = {radio: string | undefined, first: number, items: MenuItem[]};

/**
 * The items in the blocks they are drawn in.
 *
 * @param {Array} items The items.
 * @returns {Array} The blocks.
 */
const blocksOf = (items: MenuItem[]): Block[] => items.reduce<Block[]>((blocks, item, index) => {
    const last = blocks[blocks.length - 1];
    return item.radio !== undefined && last?.radio === item.radio
        ? [...blocks.slice(0, -1), {...last, items: [...last.items, item]}]
        : [...blocks, {radio: item.radio, first: index, items: [item]}];
}, []);

/**
 * What stands before an item's label: its icon, or the box of an on/off choice. A choice of a few may have neither.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const Glyph = ({item}: {item: MenuItem}): ReactNode => {
    if (item.checkbox) {
        return <span className="local-dimensions-hubv2-menu-box" aria-hidden="true"><i className="fa fa-check" /></span>;
    }
    return item.radio && !item.icon ? null
        : <i className={`${iconClass(item)} local-dimensions-hubv2-menu-icon`} aria-hidden="true" />;
};

/**
 * The menu.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The menu, in a portal.
 */
const Menu = (props: MenuProps): ReactNode => {
    const {label, items, groups = {}, anchor, at, pane, rtl, mac, first, name, onRun, onOut, onClose} = props;
    const [active, setActive] = useState(() => {
        const asked = items.findIndex((item) => item.id === first);
        return asked >= 0 ? asked : firstActive(items.map((item) =>
            ({label: item.label, disabled: !!item.disabled, checked: !!item.radio && !!item.checked})));
    });
    // Placed before the first paint (the layout effect below); never hidden meanwhile, since a hidden item
    // cannot take the focus the menu gives its first item on opening.
    const [place, setPlace] = useState<CSSProperties>({left: 0, top: 0});
    const box = useRef<HTMLDivElement>(null);
    const buttons = useRef<(HTMLButtonElement | null)[]>([]);
    const typed = useRef({text: '', at: 0});
    const latest = useRef({onClose, anchor, at, pane, rtl, active});
    latest.current = {onClose, anchor, at, pane, rtl, active};

    /**
     * Bring the active item into sight: the menu alone scrolls for it, never the page. The first one brings what is written over
     * it.
     *
     * @returns {void}
     */
    const showActive = useCallback((): void => {
        const {active: index} = latest.current;
        const menu = box.current;
        const item = buttons.current[index];
        if (!menu || !item) {
            return;
        }
        const top = index === 0 ? 0 : item.offsetTop;
        menu.scrollTop = scrollToShow(top, item.offsetTop + item.offsetHeight - top, menu.scrollTop, menu.clientHeight)
            ?? menu.scrollTop;
    }, []);

    /**
     * Put the menu under its anchor, above it or at the pointer; it closes when its anchor has left the page. It is no taller
     * than the window it is placed in, which a phone's own measure of the window is, with its bars.
     *
     * @param {object} event The scroll or the resize that moved it; none as it opens. Its own scroll moves nothing.
     * @returns {void}
     */
    const position = useCallback((event?: Event): void => {
        const {anchor: from, at: point, pane: around, rtl: backwards} = latest.current;
        const element = box.current;
        if (!element || event?.target === element) {
            return;
        }
        if (!from.isConnected) {
            latest.current.onClose(false);
            return;
        }
        const view = {width: window.innerWidth, height: window.innerHeight};
        element.style.setProperty(WINDOW, `${view.height}px`);
        const size = {width: element.offsetWidth, height: element.offsetHeight};
        const frombox = boxOf(from);
        const placement = point
            ? placeAtPoint({x: frombox.left + point.x, y: frombox.top + point.y}, size, view, backwards)
            : placeMenu(frombox, size, view, around ? boxOf(around) : null, backwards);
        setPlace({left: placement.left, top: placement.top});
        if (event?.type === 'resize') {
            showActive();
        }
    }, [showActive]);

    useLayoutEffect(() => {
        position();
    }, [position, items.length, anchor, at]);

    // The view moving under the menu (a scroll, a resize) moves the menu with its anchor.
    useEffect(() => {
        window.addEventListener('resize', position);
        window.addEventListener('scroll', position, true);
        return () => {
            window.removeEventListener('resize', position);
            window.removeEventListener('scroll', position, true);
        };
    }, [position]);

    // A press outside the menu closes it; a press on the button it hangs from is the button's own toggle.
    useEffect(() => {
        /**
         * Close on a press outside.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onPointer = (event: PointerEvent): void => {
            const target = event.target as Node | null;
            const from = latest.current.anchor;
            if (target && (box.current?.contains(target) || (from instanceof HTMLButtonElement && from.contains(target)))) {
                return;
            }
            latest.current.onClose(true);
        };
        document.addEventListener('pointerdown', onPointer, true);
        return () => document.removeEventListener('pointerdown', onPointer, true);
    }, []);

    // The active item holds the focus, and is in sight. One that is taken out of the menu while it is open leaves the focus to what
    // has its place.
    const holder = items[active]?.id;
    useEffect(() => {
        buttons.current[active]?.focus({preventScroll: true});
        showActive();
    }, [active, holder, showActive]);

    /**
     * The menu's keys (menukeys.menuKey).
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        let query = '';
        if (event.key.length === 1 && event.key !== ' ') {
            const previous = typed.current;
            query = event.timeStamp - previous.at > TYPE_AHEAD_PAUSE ? event.key : previous.text + event.key;
            typed.current = {text: query, at: event.timeStamp};
        }
        const step = menuKey(items.map((item) => ({label: item.label, disabled: !!item.disabled, opens: !!item.opens})), active,
            event, query, {rtl, inner: onOut !== undefined});
        if (!step.handled) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (step.close) {
            onClose(false);
            return;
        }
        if (step.out) {
            onOut?.();
            return;
        }
        if (step.run !== null) {
            onRun(items[step.run].id);
            return;
        }
        setActive(step.active);
    };

    /**
     * One item's button.
     *
     * @param {object} item The item.
     * @param {number} index Its place among them all.
     * @returns {ReactNode} The button.
     */
    const button = (item: MenuItem, index: number): ReactNode => (
        <button
            key={item.id}
            ref={(element) => {
                buttons.current[index] = element;
            }}
            type="button"
            className={itemClass(item)}
            role={roleOf(item)}
            tabIndex={index === active ? 0 : -1}
            aria-checked={item.checkbox || item.radio ? !!item.checked : undefined}
            aria-disabled={item.disabled ? true : undefined}
            aria-haspopup={item.opens}
            aria-keyshortcuts={item.shortcut ? ariaShortcut(item.shortcut, mac) : undefined}
            onClick={() => {
                setActive(index);
                if (!item.disabled) {
                    onRun(item.id);
                }
            }}
        >
            <Glyph item={item} />
            <span className="local-dimensions-hubv2-menu-label">{item.label}</span>
            {item.hint ? <>{' '}<span className="local-dimensions-hubv2-menu-hint">{item.hint}</span></> : null}
            {item.radio && item.checked ? (
                <i className="fa fa-check local-dimensions-hubv2-menu-tick" aria-hidden="true" />
            ) : null}
            {item.shortcut ? <Keys caps={shortcutCaps(item.shortcut, mac)} /> : null}
            {item.opens ? (
                <i className="fa fa-chevron-right local-dimensions-hubv2-chevron local-dimensions-hubv2-menu-opens"
                    aria-hidden="true" />
            ) : null}
        </button>
    );

    return createPortal(
        <div
            ref={box}
            className="local-dimensions-hubv2-menu"
            role="menu"
            data-menu={name}
            aria-label={label}
            style={place}
            onKeyDown={onKeyDown}
        >
            {blocksOf(items).map(({radio, first, items: block}) => {
                const group = radio === undefined ? undefined : groups[radio];
                const drawn = block.map((item, index) => button(item, first + index));
                return (
                    <Fragment key={block[0].id}>
                        {block[0].separator ? <div className="local-dimensions-hubv2-menu-sep" role="separator" /> : null}
                        {block[0].heading ? (
                            <div className="local-dimensions-hubv2-menu-head" aria-hidden="true">{block[0].heading}</div>
                        ) : null}
                        {group?.heading ? (
                            <div className="local-dimensions-hubv2-menu-head" aria-hidden="true">{group.label}</div>
                        ) : null}
                        {group ? <div role="group" aria-label={group.label}>{drawn}</div> : drawn}
                    </Fragment>
                );
            })}
        </div>,
        document.body
    );
};

export default Menu;
