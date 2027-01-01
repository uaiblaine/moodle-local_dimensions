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
 * The map's own toolbar: zoom, fit, the overview map, how the map is arranged, and relating two (toolgroups.ts says what it
 * holds). On a narrow workspace it is zoom and fit alone, and fit leads back from the whole tree.
 *
 * One Tab stop, right after the map's, with the arrows between its buttons (toolbarkeys.ts); the menu that one of them opens has
 * its own keys, which React brings here all the same. It hears the map's view and keeps
 * the whole per cent alone, and whether that is the view of the whole tree, so a pan draws nothing here again.
 *
 * @module     local_dimensions/hubv2/MapTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import ArrangeButton from './ArrangeButton';
import type {ArrangeMenu} from './ArrangeButton';
import {iconClass} from './commands';
import type {Viewport} from './keynav';
import {mapTools} from './toolgroups';
import type {Tool, ToolFacts, ToolId} from './toolgroups';
import type {Labels} from './strings';
import {toolbarKey} from './toolbarkeys';
import {useViewValue} from './useviewvalue';
import type {ViewportFeed} from './viewportfeed';

/** The toolbar's props. */
export type MapToolsProps = {
    labels: Labels,
    rtl: boolean,
    facts: Omit<ToolFacts, 'percent' | 'whole'>,
    // The view now, and every later one.
    read: () => Viewport,
    subscribe: ViewportFeed['subscribe'],
    // Whether a view is that of the whole tree, where the map was last taken over it; none is when not said.
    isWhole?: (viewport: Viewport) => boolean,
    onRun: (id: ToolId) => void,
    // The menu of how the map is arranged; absent where that is not said.
    arrange?: ArrangeMenu,
};

/**
 * The zoom in whole per cent.
 *
 * @param {object} viewport The view.
 * @returns {number} The per cent.
 */
const percentOf = (viewport: Viewport): number => Math.round(viewport.zoom * 100);

/**
 * The classes of a button: an icon's, or one as wide as its words.
 *
 * @param {object} tool The tool.
 * @returns {string} The classes.
 */
const looksOf = ({text, word}: Tool): string => {
    if (text !== undefined) {
        return 'local-dimensions-hubv2-iconbtn local-dimensions-hubv2-percent local-dimensions-tip';
    }
    return word === undefined ? 'local-dimensions-hubv2-iconbtn local-dimensions-tip'
        : 'local-dimensions-hubv2-iconbtn local-dimensions-hubv2-worded local-dimensions-tip';
};

/**
 * No view is that of the whole tree, where nobody says which is.
 *
 * @returns {boolean} False.
 */
const never = (): boolean => false;

/**
 * The toolbar.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The toolbar.
 */
const MapTools = ({labels, rtl, facts, read, subscribe, isWhole = never, onRun, arrange}: MapToolsProps): ReactNode => {
    const percent = useViewValue(read, subscribe, percentOf);
    const whole = useViewValue(read, subscribe, isWhole);
    const [stop, setStop] = useState<ToolId>('zoomout');
    const buttons = useRef<Partial<Record<ToolId, HTMLButtonElement | null>>>({});
    const groups = mapTools(labels, {...facts, percent, whole});
    const tools = groups.flat();
    // A tool that left with the tree's coming back leaves the stop to the first one.
    const active = Math.max(0, tools.findIndex((tool) => tool.id === stop));

    /**
     * Walk the buttons; a key that is the toolbar's goes no further, and one of a menu's is not the toolbar's.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (!event.currentTarget.contains(event.target as Node)) {
            return;
        }
        const next = toolbarKey(tools.length, active, event, rtl);
        if (next !== null) {
            event.preventDefault();
            event.stopPropagation();
            buttons.current[tools[next].id]?.focus();
        }
    };

    /**
     * One button.
     *
     * @param {object} tool The tool.
     * @returns {ReactNode} The button.
     */
    const button = (tool: Tool): ReactNode => (tool.opens && arrange ? (
        <ArrangeButton key={tool.id} labels={labels} rtl={rtl} tool={tool} menu={arrange} stop={tools[active].id === tool.id}
            keep={(element) => {
                buttons.current[tool.id] = element;
            }}
            onFocus={() => setStop(tool.id)} />
    ) : (
        <button
            key={tool.id}
            ref={(element) => {
                buttons.current[tool.id] = element;
            }}
            type="button"
            className={looksOf(tool)}
            data-tool={tool.id}
            data-dim-tip={tool.tip}
            aria-label={tool.name}
            aria-pressed={tool.pressed}
            aria-disabled={tool.disabled ? true : undefined}
            tabIndex={tools[active].id === tool.id ? 0 : -1}
            onFocus={() => setStop(tool.id)}
            onClick={() => {
                if (!tool.disabled) {
                    onRun(tool.id);
                }
            }}
        >
            {tool.text ?? <i className={iconClass(tool)} aria-hidden="true" />}
            {tool.word === undefined ? null : <span>{tool.word}</span>}
        </button>
    ));

    return (
        <div className="local-dimensions-hubv2-maptools" role="toolbar" aria-label={labels.hubv2_a11y_controls}
            onKeyDown={onKeyDown}>
            {groups.map((group, index) => (
                <Fragment key={group[0].id}>
                    {index > 0 ? <span className="local-dimensions-hubv2-tool-sep" aria-hidden="true" /> : null}
                    {group.map(button)}
                </Fragment>
            ))}
        </div>
    );
};

export default MapTools;
