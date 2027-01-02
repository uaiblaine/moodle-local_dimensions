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
 * What stands in the workspace's place: the bar with the names the server knows and the way out, and under it grey blocks in the
 * shape of the panes with what is said of the wait, or what is said once the wait is over in vain.
 *
 * The page's template draws the same tree before any script runs (templates/central/workspace_skeleton.mustache), and this one
 * takes its place: tests/fixtures/hub_frames.json holds the two equal, or the page would move as the script comes. The words that
 * say that the wait is long, or over, are in the tree from the start and shown by an attribute of the tab's region
 * (amd/src/central/context.js watchWorkspace()): a script that never comes could not write them.
 *
 * @module     local_dimensions/hubv2/Skeleton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment} from 'react';
import type {CSSProperties, ReactNode, RefObject} from 'react';
import type {FrameFacts, WayOut} from './types';

/** The frame's props. */
export type FrameProps = {
    wayout: WayOut,
    frame: FrameFacts,
    // Its element, for whoever asks whether it is in the page.
    place?: RefObject<HTMLDivElement | null>,
    // What stands under the bar once nothing is waited for any more.
    children?: ReactNode,
};

/**
 * How many rows, how many cards in each column, how many numbers, how many sections and how many competencies of a template stand
 * for those that come.
 */
const ROWS = 8;
const COLUMNS = [4, 3];
const NUMBERS = 3;
const SECTIONS = 2;
const ITEMS = 5;

/**
 * A thing drawn some number of times.
 *
 * @param {number} count How many times.
 * @param {ReactNode} thing The thing.
 * @returns {ReactNode[]} The things.
 */
const times = (count: number, thing: ReactNode): ReactNode[] =>
    Array.from({length: count}, (_, index) => <Fragment key={index}>{thing}</Fragment>);

/** The class of a name in the bar. */
const WORD = 'local-dimensions-hubv2-frameword';

const BLOCK = <span className="local-dimensions-sk-block" />;
const LINE = <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />;
const MARK = <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-mark" />;

/**
 * The grey blocks.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The blocks.
 */
const Blocks = ({frame}: {frame: FrameFacts}): ReactNode => (
    <div className="local-dimensions-hubv2-frameblocks local-dimensions-sk" aria-hidden="true" aria-busy="true">
        {frame.outline ? (
            <div className="local-dimensions-hubv2-frametree">
                {times(ROWS, <div className="local-dimensions-hubv2-framerow">{MARK}{LINE}</div>)}
            </div>
        ) : null}
        {frame.map ? (
            <div className="local-dimensions-hubv2-framemap">
                {COLUMNS.map((cards, index) => (
                    <div key={index} className="local-dimensions-hubv2-framecolumn">
                        {times(cards, (
                            <div className="local-dimensions-hubv2-framecard">
                                {MARK}<div className="local-dimensions-hubv2-framelines">{LINE}{LINE}</div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        ) : null}
        {frame.work ? (
            <div className="local-dimensions-hubv2-framemiddle">
                {LINE}{LINE}
                {times(ITEMS, <div className="local-dimensions-hubv2-frameitem">{MARK}{LINE}</div>)}
            </div>
        ) : null}
        {frame.panel ? (
            <div className="local-dimensions-hubv2-framepanel">
                {LINE}{LINE}{LINE}
                <div className="local-dimensions-hubv2-framenumbers">{times(NUMBERS, BLOCK)}</div>
                {times(SECTIONS, <div className="local-dimensions-hubv2-framesection">{LINE}{LINE}</div>)}
            </div>
        ) : null}
        {frame.rail ? <div className="local-dimensions-hubv2-framerail" /> : null}
        {frame.none ? <div className="local-dimensions-hubv2-framenone">{BLOCK}{LINE}{LINE}</div> : null}
    </div>
);

/**
 * The frame.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The frame.
 */
const Skeleton = ({wayout, frame, place, children}: FrameProps): ReactNode => {
    const widths = {
        ...(frame.outlinewidth ? {'--local-dimensions-hubv2-outline-width': `${frame.outlinewidth}px`} : {}),
        ...(frame.panelwidth ? {'--local-dimensions-hubv2-panel-width': `${frame.panelwidth}px`} : {}),
    } as CSSProperties;
    return (
        <div ref={place} style={widths}
            className={`local-dimensions-hubv2-layout local-dimensions-hubv2-frame local-dimensions-hubv2-frame-${frame.layout}`}>
            <div className="local-dimensions-hubv2-framebar">
                <span className="local-dimensions-hubv2-framename local-dimensions-hubv2-framename-context">
                    <i className={`fa ${frame.contexticon}`} aria-hidden="true" />
                    <span className={WORD}>{frame.context}</span>
                </span>
                {frame.none ? null : (
                    <>
                        {frame.work ? null : (
                            <span className="local-dimensions-hubv2-framename local-dimensions-hubv2-framename-structure">
                                <span className={WORD}>{frame.structure}</span>
                            </span>
                        )}
                        <span className="local-dimensions-hubv2-framefind local-dimensions-sk" aria-hidden="true">{BLOCK}</span>
                        {frame.work ? null : (
                            <span className="local-dimensions-hubv2-framename local-dimensions-hubv2-framename-view">
                                <span className={`${WORD} ${WORD}-wide`}>{frame.view}</span>
                                <span className={`${WORD} ${WORD}-narrow`}>{frame.narrowview}</span>
                            </span>
                        )}
                    </>
                )}
                <a className="local-dimensions-hubv2-frameway" href={wayout.url} title={wayout.label}>{wayout.label}</a>
            </div>
            <div className="local-dimensions-hubv2-framebody">
                {children ?? (
                    <>
                        <p className="local-dimensions-hubv2-framesaid" role="status">
                            <span className="local-dimensions-hubv2-framewait">{wayout.waiting}</span>
                            <span className="local-dimensions-hubv2-frameslow">{wayout.slow}</span>
                            <span className="local-dimensions-hubv2-framelost">{wayout.lost}</span>
                        </p>
                        <Blocks frame={frame} />
                    </>
                )}
            </div>
        </div>
    );
};

export default Skeleton;
