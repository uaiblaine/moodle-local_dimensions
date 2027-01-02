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
 * What takes the workspace's place when it cannot be drawn: the page's frame (Skeleton.tsx), whose bar has the way out, with what
 * happened and the button that has the workspace again.
 *
 * WordsLost stands for words that did not come: core keeps a string that failed for as long as the page lives, so the button loads
 * the page. Boundary takes an error of the drawing, at any time, where React would leave an empty box with the page's own context
 * line covered: its button draws the tab again. Both mark the tab, and the page's script then brings that line back at once, with
 * "Refresh"; without the mark it would come twenty seconds later, as a second message.
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Component, createRef, useEffect, useRef} from 'react';
import type {ReactNode} from 'react';
import {load, notifyError} from './amd';
import {loadPageAgain} from './deeplink';
import Fallen from './Fallen';
import {track} from './pending';
import Skeleton from './Skeleton';
import type {Labels} from './strings';
import {TAB_REGION} from './tabregion';
import type {FrameFacts, WayOut} from './types';

/** What both know of the page. */
type PageProps = {wayout: WayOut, frame: FrameFacts};

/**
 * Mark the tab as one whose workspace did not come, and have the page bring its context line back.
 *
 * @param {Element|null} within Something in the tab.
 * @param {Function} onLine Told once the line is there, over what is drawn.
 * @returns {void}
 */
const endWait = (within: Element | null, onLine: () => void = () => undefined): void => {
    const region = within?.closest<HTMLElement>(TAB_REGION);
    if (region) {
        region.dataset.stalled = '1';
        load('local_dimensions/central/context').then((page) => {
            page.follow();
            onLine();
            return null;
        }).catch(notifyError);
    }
};

/**
 * Keep the button in sight for whoever is on it: the page's own line pushes all of this down as it comes, out of a low window.
 *
 * @param {HTMLElement|null} button The button.
 * @returns {void}
 */
const keepInSight = (button: HTMLElement | null): void => {
    if (button && document.activeElement === button) {
        button.scrollIntoView({block: 'nearest'});
    }
};

/**
 * The frame of a workspace whose words never came. What had the focus in the frame before this one gives it to the button
 * (useframefocus.ts).
 *
 * @param {object} props The props.
 * @returns {ReactNode} The frame.
 */
export const WordsLost = ({wayout, frame}: PageProps): ReactNode => {
    const place = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    useEffect(() => endWait(place.current, () => keepInSight(button.current)), []);
    return (
        <Skeleton wayout={wayout} frame={frame} place={place}>
            <Fallen title={wayout.lost} button={wayout.reload} buttonRef={button} onPress={loadPageAgain} />
        </Skeleton>
    );
};

/** The boundary's props. */
export type BoundaryProps = PageProps & {labels: Labels, children: ReactNode};

/** The boundary around whatever the hub draws. */
export class Boundary extends Component<BoundaryProps, {broken: boolean, busy: boolean}, Element | null> {
    state = {broken: false, busy: false};

    /** Where it is on the page, which React still has as it takes the error, and the button that draws the tab again. */
    private readonly place = createRef<HTMLDivElement>();
    private readonly button = createRef<HTMLButtonElement>();

    /**
     * Draw the words from now on.
     *
     * @returns {object} The state.
     */
    static getDerivedStateFromError(): {broken: boolean} {
        return {broken: true};
    }

    /**
     * What has the focus before the drawing that breaks takes the workspace away.
     *
     * @returns {Element|null} It.
     */
    getSnapshotBeforeUpdate(): Element | null {
        return document.activeElement;
    }

    /**
     * Give the focus on when what had it went with the workspace, in one of its windows too; somebody elsewhere on the page keeps
     * it.
     *
     * @param {object} props The props before.
     * @param {object} state The state before.
     * @param {Element|null} had What had the focus.
     * @returns {void}
     */
    componentDidUpdate(props: BoundaryProps, state: {broken: boolean}, had: Element | null): void {
        if (this.state.broken && !state.broken && had && !had.isConnected) {
            this.button.current?.focus({preventScroll: true});
        }
    }

    /**
     * Mark the tab, and have the page bring its context line back.
     *
     * @returns {void}
     */
    componentDidCatch(): void {
        endWait(this.place.current, () => keepInSight(this.button.current));
    }

    /**
     * Draw the tab again, once at a time. The button turns meanwhile, so the page puts no cover with a ring of its own over it.
     *
     * @returns {void}
     */
    private readonly refresh = (): void => {
        const pane = this.place.current?.closest<HTMLElement>('[data-tab-content]');
        if (!pane) {
            return;
        }
        this.setState({busy: true});
        track('refresh', load('local_dimensions/central/tabs').then((tabs) => tabs.reloadPane(pane, null, {uncovered: true})))
            .catch(notifyError).finally(() => this.setState({busy: false}));
    };

    /**
     * Draw what it holds, or the words.
     *
     * @returns {ReactNode} It.
     */
    render(): ReactNode {
        const {labels, wayout, frame, children} = this.props;
        return (
            <div ref={this.place} className="local-dimensions-hubv2-root">
                {this.state.broken ? (
                    <Skeleton wayout={wayout} frame={frame}>
                        <Fallen title={labels.hubv2_broken} text={labels.hubv2_broken_safe} button={wayout.refresh}
                            busy={this.state.busy} buttonRef={this.button} onPress={this.refresh} />
                    </Skeleton>
                ) : children}
            </div>
        );
    }
}
