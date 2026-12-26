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
 * What the workspace is drawn in before it is there, and when it cannot be.
 *
 * Frame has the workspace's edge, its bar's room and its height, so nothing moves as the bar arrives; the page draws the same
 * one until the script runs (templates/central/structure.mustache). Each has the same link in its bar, to core's own page of the
 * structures, and says the same while it waits: the way out is there from the first paint until the workspace is. The address
 * and the words are the page's, since the workspace's own words may be what never comes.
 *
 * Boundary takes an error of the drawing, at any time: React would leave an empty box, with the page's own context line covered.
 * It marks the tab, and the page's script then brings that line back, with "Refresh".
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Component, createRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {load, notifyError} from './amd';
import type {WayOut} from './types';

/** The frame's props. */
type FrameProps = {
    wayout: WayOut,
    // Whether the workspace is still to come.
    busy?: boolean,
    // Its element, for whoever asks whether it is in the page.
    place?: RefObject<HTMLDivElement | null>,
    children?: ReactNode,
};

/**
 * The empty frame.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The frame.
 */
export const Frame = ({wayout, busy = false, place, children}: FrameProps): ReactNode => (
    <div ref={place} className="local-dimensions-hubv2-layout local-dimensions-hubv2-frame">
        <div className="local-dimensions-hubv2-framebar">
            <a className="local-dimensions-hubv2-frameway" href={wayout.url}>{wayout.label}</a>
        </div>
        {busy ? <p className="local-dimensions-hubv2-frameline">{wayout.waiting}</p> : null}
        {children}
    </div>
);

/** The boundary's props. */
export type BoundaryProps = {
    // What is said in place of the workspace.
    words: string,
    wayout: WayOut,
    children: ReactNode,
};

/** The boundary around whatever the hub draws. */
export class Boundary extends Component<BoundaryProps, {broken: boolean}> {
    state = {broken: false};

    /** Where it is on the page, which React still has as it takes the error. */
    private readonly place = createRef<HTMLDivElement>();

    /**
     * Draw the words from now on.
     *
     * @returns {object} The state.
     */
    static getDerivedStateFromError(): {broken: boolean} {
        return {broken: true};
    }

    /**
     * Mark the tab, and have the page bring its context line back.
     *
     * @returns {void}
     */
    componentDidCatch(): void {
        const region = this.place.current?.closest<HTMLElement>('[data-region="structure"]');
        if (region) {
            region.dataset.stalled = '1';
            load('local_dimensions/central/context').then((page) => page.follow()).catch(notifyError);
        }
    }

    /**
     * Draw what it holds, or the words.
     *
     * @returns {ReactNode} It.
     */
    render(): ReactNode {
        return (
            <div ref={this.place} className="local-dimensions-hubv2-root">
                {this.state.broken
                    ? (
                        <Frame wayout={this.props.wayout}>
                            <p className="local-dimensions-hubv2-broken" role="alert">{this.props.words}</p>
                        </Frame>
                    )
                    : this.props.children}
            </div>
        );
    }
}
