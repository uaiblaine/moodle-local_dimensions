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
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit one
 * line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the legend
 * is folded, and it and the overview map are not both open: opening one closes the other. On a narrow workspace there is no
 * overview map, the legend is folded whatever the map's width, and over the map's toolbar stands the current card's while the cards
 * are too small to carry it (toolgroups.toolsAway()); on a wide one it stands beside that toolbar, and over it only where both do
 * not fit one line.
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {MiniMap} from '../../vendor/xyflow/xyflow.js';
import Legend from './Legend';
import type {LegendProps} from './Legend';
import MapTools from './MapTools';
import type {MapToolsProps} from './MapTools';
import type {ItemTools} from './itemtools';
import {Toolbar} from './Toolbar';
import type {ToolOpens, ToolPress} from './Toolbar';
import type {ToolId} from './toolgroups';
import {useRoom} from './useroom';

/** The overview map's size, in pixels. */
const MINIMAP = {width: 140, height: 96};

/** Under this width of map, in pixels, the legend is folded; a common window with a drawer of Moodle's open leaves about 470. */
export const NARROW = 400;

/** Under this one the word of a tool of the map's goes, and its icon stays (the Design System's canvas toolbar). */
export const WORDED = 480;

/** The toolbar of who may do nothing to a card but open it. */
const NO_TOOLS: ItemTools = {actions: [], primary: null, replaces: false};

/** The foot's props. */
export type MapFootProps = Omit<MapToolsProps, 'facts'> & {
    facts: Omit<MapToolsProps['facts'], 'minimap' | 'relate'> & {relate?: {on: boolean, usable: boolean} | null},
    minimap: boolean,
    onMinimap: (shown: boolean) => void,
    // The current card's toolbar while it stands here, with the card's name, null while it does not; and what opens the card's
    // children, which is all of it for a reader.
    far?: {name: string, tools: ItemTools | null, menuopen: boolean, onPress: ToolPress, opens?: ToolOpens | null} | null,
    // The toolbar of the relation's line that is open while it stands here, null while it does not: it has the place of the card's.
    line?: ReactNode,
    // What of the structure the map does not show, and why; '' or absent for nothing.
    note?: string,
    // The legend, null without a lens.
    legend: LegendProps | null,
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
};

/**
 * Whether the map is narrower than some widths, measured before it is painted and as it changes.
 *
 * @param {object} foot The foot, in a box as wide as the map.
 * @returns {object} Whether it is a narrow one, and whether a tool's word has room.
 */
const useNarrow = (foot: RefObject<HTMLElement | null>): {narrow: boolean, worded: boolean} => {
    const [narrow, setNarrow] = useState(false);
    const [worded, setWorded] = useState(false);
    useLayoutEffect(() => {
        const box = foot.current?.parentElement;
        if (!box) {
            return undefined;
        }
        /**
         * Measure it.
         *
         * @returns {void}
         */
        const measure = (): void => {
            setNarrow(box.clientWidth < NARROW);
            setWorded(box.clientWidth >= WORDED);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);
        return () => observer.disconnect();
    }, [foot]);
    return {narrow, worded};
};

/**
 * The foot.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The foot.
 */
const MapFoot = (props: MapFootProps): ReactNode => {
    const {labels, rtl, facts, read, subscribe, isWhole, onRun, onMinimap, far = null, line = null, legend, onRoom} = props;
    const {stacked = false} = facts;
    const minimap = props.minimap && !stacked;
    const box = useRef<HTMLDivElement>(null);
    const room = useNarrow(box);
    const narrow = room.narrow || stacked;
    const relate = facts.relate ? {...facts.relate, worded: room.worded} : null;
    const [opened, setOpened] = useState(false);
    useRoom(box, onRoom);
    const folded = !opened;

    /**
     * Open the legend of a narrow map, which closes the overview map, or fold it.
     *
     * @returns {void}
     */
    const toggle = (): void => {
        setOpened(folded);
        if (folded && minimap) {
            onMinimap(false);
        }
    };

    /**
     * Run a tool; the overview map is the foot's own.
     *
     * @param {string} id The tool.
     * @returns {void}
     */
    const run = (id: ToolId): void => {
        if (id !== 'minimap') {
            onRun(id);
            return;
        }
        setOpened(false);
        onMinimap(!minimap);
    };

    return (
        <div ref={box} className="local-dimensions-hubv2-mapfoot">
            <MapTools labels={labels} rtl={rtl} facts={{...facts, minimap, relate}} read={read} subscribe={subscribe}
                isWhole={isWhole} onRun={run} />
            {/* Two toolbars there would be of two things at once: the card's comes back as the line closes. */}
            {line}
            {far && !line ? (
                <div className="local-dimensions-hubv2-fartools">
                    <Toolbar labels={labels} name={far.name} tools={far.tools ?? NO_TOOLS} row={false} menuopen={far.menuopen}
                        rtl={rtl} onPress={far.onPress} opens={far.opens} menu={far.tools !== null} />
                </div>
            ) : null}
            {props.note ? <p className="local-dimensions-hubv2-mapnote" data-region="map-note">{props.note}</p> : null}
            {minimap || legend ? (
                <div className="local-dimensions-hubv2-mapend">
                    {minimap ? <MiniMap pannable zoomable ariaLabel={labels.hubv2_minimap} style={MINIMAP} /> : null}
                    {legend ? <Legend {...legend} place="map" fold={narrow ? {folded, toggle} : null} /> : null}
                </div>
            ) : null}
        </div>
    );
};

export default MapFoot;
