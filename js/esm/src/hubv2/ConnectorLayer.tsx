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
 * The line somebody draws from one card to another while a press links two, over the map: the line, what its end is on, and in
 * words what letting go does. Dash, end and words tell one from another beside the colour. One that would give a card its parent
 * is drawn with corners, as the hierarchy is.
 *
 * It says nothing to assistive technology: whoever draws it sees it, and the two presses and the search are the ways of who does
 * not. useconnector.ts places it.
 *
 * @module     local_dimensions/hubv2/ConnectorLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import type {Point} from './layout';
import {aimWords} from './linkmode';
import type {LinkKind} from './linkmode';
import type {Labels} from './strings';
import type {Aim} from './useconnector';
import type {ViewportFeed} from './viewportfeed';

/** The layer's props. */
export type ConnectorLayerProps = {
    labels: Labels,
    kind: LinkKind,
    aim: Aim,
    nameOf: (id: number) => string,
    // Whether it is let go of already, and stays for the search it opened.
    rests: boolean,
    // Its element, which is placed past React, and what places it: as it appears, as the map moves and as the cards do.
    layerRef: RefObject<HTMLDivElement | null>,
    place: () => void,
    subscribe: ViewportFeed['subscribe'],
    positions: Record<string, Point>,
    // The search a line opened, hung from its end; none where "Move to" has its place.
    children?: (end: HTMLElement) => ReactNode,
};

/** How the line looks. */
type Look = 'none' | 'ok' | 'related' | 'refused';

/** The classes of each look, written whole for the stylesheet's test. */
const LOOKS: Record<Look, string> = {
    none: 'local-dimensions-hubv2-connector',
    ok: 'local-dimensions-hubv2-connector local-dimensions-hubv2-connector--ok',
    related: 'local-dimensions-hubv2-connector local-dimensions-hubv2-connector--related',
    refused: 'local-dimensions-hubv2-connector local-dimensions-hubv2-connector--refused',
};

/**
 * How the line looks.
 *
 * @param {object} aim What its end is on.
 * @returns {string} The look.
 */
const lookOf = (aim: Aim): Look => {
    if (aim.kind !== 'card') {
        return 'none';
    }
    const {kind} = aim.verdict;
    return kind === 'refused' || kind === 'related' ? kind : 'ok';
};

/**
 * What is said by its end.
 *
 * @param {object} props The layer's props.
 * @returns {string} The words, '' for none.
 */
const wordsOf = ({labels, kind, aim, nameOf}: Pick<ConnectorLayerProps, 'labels' | 'kind' | 'aim' | 'nameOf'>): string => {
    if (aim.kind === 'card') {
        return aimWords(labels, kind, aim.verdict, {id: aim.id, name: nameOf(aim.id)}, true);
    }
    return aim.kind === 'ground' ? labels[kind === 'parent' ? 'hubv2_aim_places' : 'hubv2_aim_search'] : '';
};

/**
 * The line.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The layer.
 */
const ConnectorLayer = (props: ConnectorLayerProps): ReactNode => {
    const {aim, rests, layerRef, place, subscribe, positions, children} = props;
    const [end, setEnd] = useState<HTMLElement | null>(null);
    const [look, words] = [lookOf(aim), wordsOf(props)];
    // Before it is painted, and as what it is drawn between moves.
    useLayoutEffect(place, [place, positions, words, rests]);
    useLayoutEffect(() => subscribe(place), [subscribe, place]);
    return (
        <>
            <div ref={layerRef} className={LOOKS[look]} data-region="link-line" aria-hidden="true">
                <svg><line /><path /></svg>
                <span ref={setEnd} className="local-dimensions-hubv2-connector-end">
                    {look === 'refused' ? <i className="fa fa-xmark" /> : null}
                </span>
                {words && !rests ? (
                    <div className={look === 'refused'
                        ? 'local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused'
                        : 'local-dimensions-hubv2-dragwords'}>{words}</div>
                ) : null}
            </div>
            {rests && end ? children?.(end) : null}
        </>
    );
};

export default ConnectorLayer;
