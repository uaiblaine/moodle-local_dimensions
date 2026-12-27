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
 * The tabs of a window, one for each list it has: one stop for the Tab key, where the arrows, Home and End go from tab to tab and
 * choose (the Design System's underline tabs, tabs.md).
 *
 * @module     local_dimensions/hubv2/Tabs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {KeyboardEvent, ReactNode} from 'react';

/** One tab: what it says, and what it counts, for its small number. */
export type Tab<K extends string> = {key: K, label: string, count?: ReactNode};

/** The chosen tab, for whoever gives it the focus. */
export const CHOSEN_TAB = '[role="tab"][aria-selected="true"]';

/** The tabs' props. */
export type TabsProps<K extends string> = {
    // The window's id, which the tabs' own come from.
    id: string,
    label: string,
    tabs: Tab<K>[],
    chosen: K,
    rtl: boolean,
    // The id of the panel a tab shows.
    panelOf: (key: K) => string,
    onChoose: (key: K) => void,
};

/**
 * The tabs.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The tabs.
 */
const Tabs = <K extends string>({id, label, tabs, chosen, rtl, panelOf, onChoose}: TabsProps<K>): ReactNode => {
    /**
     * Go to another tab, which is chosen as it takes the focus and brought into view where the row scrolls.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        const at = tabs.findIndex(({key}) => key === chosen);
        const count = tabs.length;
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
        onChoose(tabs[to].key);
        const tab = event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[to];
        tab.focus();
        tab.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
    };
    return (
        <div className="local-dimensions-hubv2-usetabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
            {tabs.map(({key, label: words, count}) => (
                <button key={key} type="button" role="tab" id={`${id}-${key}`} aria-selected={key === chosen}
                    aria-controls={panelOf(key)} tabIndex={key === chosen ? 0 : -1}
                    className="local-dimensions-hubv2-usetab" onClick={() => onChoose(key)}>
                    {words}
                    {count === undefined ? null : <span className="local-dimensions-hubv2-usetab-count">{' '}{count}</span>}
                </button>
            ))}
        </div>
    );
};

export default Tabs;
