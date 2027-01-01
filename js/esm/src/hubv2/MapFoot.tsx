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
 * not fit one line. In a low window they always share one, for which both give up what they can do without (toolgroups.isTight()).
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import type {MapNote as Note} from './boardnote';
import {MiniMap} from '../../vendor/xyflow/xyflow.js';
import Legend from './Legend';
import type {LegendProps} from './Legend';
import MapNote from './MapNote';
import MapTools from './MapTools';
import type {MapToolsProps} from './MapTools';
import {fewTools} from './itemtools';
import type {ItemTools} from './itemtools';
import {Toolbar} from './Toolbar';
import type {ToolOpens, ToolPress} from './Toolbar';
import {CRAMPED, isTight} from './toolgroups';
import type {ToolId} from './toolgroups';
import {useScantMap} from './useframing';
import {useRoom} from './useroom';
import {useWords} from './usewords';

/** The overview map's size, in pixels. */
const MINIMAP = {width: 140, height: 96};

/** Under this width of map, in pixels, the legend is folded; a common window with a drawer of Moodle's open leaves about 470. */
export const NARROW = 400;

/** The toolbar of who may do nothing to a card but open it. */
const NO_TOOLS: ItemTools = {actions: [], primary: null, replaces: false};

/** The foot's props. */
export type MapFootProps = Omit<MapToolsProps, 'facts'> & {
    facts: Omit<MapToolsProps['facts'], 'minimap' | 'worded' | 'tight' | 'cramped'>,
    // Whether the window is a low one (toolgroups.LOW_PAGE); it is not when not said.
    low?: boolean,
    minimap: boolean,
    onMinimap: (shown: boolean) => void,
    // The current card's toolbar while it stands here, with the card's name, null while it does not; and what opens the card's
    // children, which is all of it for a reader.
    far?: {name: string, tools: ItemTools | null, menuopen: boolean, onPress: ToolPress, opens?: ToolOpens | null} | null,
    // The toolbar of the relation's line that is open while it stands here, null while it does not: it has the place of the card's.
    line?: ReactNode,
    // What of the structure the map does not show, and why; null or absent for nothing.
    note?: Note | null,
    // The legend, null without a lens.
    legend: LegendProps | null,
    // Whether the legend is folded whatever the map's width, which it is not when not said: cards are about to be pressed on a low
    // map. It can be opened again.
    folds?: boolean,
    // Whether cards are pressed one after another meanwhile: where the page's text leaves the map little height the legend, which
    // takes lines of it, is folded too.
    pressing?: boolean,
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
};

/**
 * Whether the map is narrower than some widths, measured before it is painted and as it changes.
 *
 * @param {object} foot The foot, in a box as wide as the map.
 * @param {boolean} low Whether the window is a low one, where the toolbars share one line.
 * @returns {object} Whether it is a narrow one, whether the toolbars give way, and whether the map's own hardly fits.
 */
const useNarrow = (foot: RefObject<HTMLElement | null>, low: boolean
): {narrow: boolean, tight: boolean, cramped: boolean} => {
    const [narrow, setNarrow] = useState(false);
    const [tight, setTight] = useState(false);
    const [cramped, setCramped] = useState(false);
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
            setTight(isTight(low, box.clientWidth));
            setCramped(box.clientWidth < CRAMPED);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);
        return () => observer.disconnect();
    }, [foot, low]);
    return {narrow, tight, cramped};
};

/**
 * Whether the legend is folded whatever the map's width.
 *
 * @param {object} props The foot's.
 * @param {boolean} shallow Whether the size of the page's text leaves the map little height.
 * @returns {boolean} Whether it is.
 */
const foldsIn = ({folds = false, pressing = false}: Pick<MapFootProps, 'folds' | 'pressing'>, shallow: boolean): boolean =>
    folds || (pressing && shallow);

/**
 * The foot.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The foot.
 */
const MapFoot = (props: MapFootProps): ReactNode => {
    const {labels, rtl, facts, read, subscribe, isWhole, onRun, arrange, onMinimap, far = null, line = null, note = null, legend,
        onRoom, low = false} = props;
    const {stacked = false} = facts;
    const box = useRef<HTMLDivElement>(null);
    const {cramped, ...room} = useNarrow(box, low);
    const worded = useWords(box, low, facts.arrange?.now ?? '');
    const shallow = useScantMap(box);
    const folds = foldsIn(props, shallow);
    const narrow = [room.narrow, stacked, folds].includes(true);
    const {tight} = room;
    // A network may have two cards, and nothing to see but them.
    const scant = shallow && facts.arrange?.now === 'network';
    const minimap = props.minimap && !stacked && !tight;
    const tools = far?.tools ?? NO_TOOLS;
    const [opened, setOpened] = useState(false);
    useRoom(box, onRoom);
    useLayoutEffect(() => {
        if (folds) {
            setOpened(false);
        }
    }, [folds]);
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
            <MapTools labels={labels} rtl={rtl} facts={{...facts, minimap, worded, tight, cramped}} read={read}
                subscribe={subscribe} isWhole={isWhole} onRun={run} arrange={arrange} />
            {/* Two toolbars there would be of two things at once: the card's comes back as the line closes. */}
            {line}
            {far && !line ? (
                <div className={tight ? 'local-dimensions-hubv2-fartools local-dimensions-hubv2-fartools--tight'
                    : 'local-dimensions-hubv2-fartools'}>
                    <Toolbar labels={labels} name={far.name} tools={tight ? fewTools(tools, !!far.opens) : tools} row={false}
                        menuopen={far.menuopen} rtl={rtl} onPress={far.onPress} opens={far.opens} menu={far.tools !== null} />
                </div>
            ) : null}
            {note ? <MapNote note={note} gives={(room.narrow || low) && (far !== null || !!line)} scant={scant} /> : null}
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
