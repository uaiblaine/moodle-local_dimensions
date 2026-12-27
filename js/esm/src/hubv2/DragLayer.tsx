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
 * What follows the pointer while a row of the outline is dragged: the copy of the row, and the words for where it would land,
 * or the words alone where a drag was tried that cannot be. And the line drawn between two rows (DropLine).
 *
 * All of it is for the eye. The drag says nothing to a screen reader but its cancelling, as "Move to" is the way for whoever
 * uses one, and the move it ends in is told as any other.
 *
 * @module     local_dimensions/hubv2/DragLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect} from 'react';
import type {CSSProperties, ReactNode, RefObject} from 'react';
import type {Target} from './droptarget';
import {ROOT} from './tree';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';

/** The copy of the row dragged. */
export type DragCopy = {
    name: string,
    // The band's class and its own colour, as the row has them.
    band: {className: string, style: CSSProperties | undefined},
    // How many children go along; null when there are some and an older server told no number.
    children: number | null,
};

/** The layer's props. */
export type DragLayerProps = {
    labels: Labels,
    // The copy, null for the words alone.
    copy: DragCopy | null,
    words: string,
    // Whether the words refuse the place.
    refused: boolean,
    layerRef: RefObject<HTMLDivElement | null>,
    // Put the layer where the pointer is.
    place: () => void,
};

/**
 * What is said beside the pointer of where a row would land.
 *
 * @param {object} labels The labels.
 * @param {object} target Where.
 * @param {Function} nameOf A competency's name.
 * @returns {string} The words, empty where letting go changes nothing.
 */
export const dropWords = (labels: Labels, target: Target, nameOf: (id: number) => string): string => {
    if (target.kind === 'refused') {
        return labels.hubv2_drag_self;
    }
    if (target.kind !== 'place') {
        return '';
    }
    const {parent, position} = target.place;
    if (position === 'last') {
        return parent === ROOT ? labels.hubv2_drag_intotop : fill(labels.hubv2_drag_into, nameOf(parent));
    }
    if (target.total === null) {
        // Nothing is read of its children, so the start is the only place among them, and nobody told how many they are.
        return fill(labels.hubv2_drag_first, nameOf(parent));
    }
    return fillObject(parent === ROOT ? labels.hubv2_drag_intop : labels.hubv2_drag_in, {
        parent: nameOf(parent), position: String(position + 1), total: String(target.total),
    });
};

/**
 * What a copy says of the children that go along.
 *
 * @param {object} labels The labels.
 * @param {number|null} children How many, null when nobody told.
 * @returns {string} The words, empty for none.
 */
const withWords = (labels: Labels, children: number | null): string => {
    if (children === null) {
        return labels.hubv2_drag_withsome;
    }
    return children === 0 ? '' : fillCount(labels, 'hubv2_drag_with', children);
};

/**
 * What follows the pointer.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The layer.
 */
const DragLayer = ({labels, copy, words, refused, layerRef, place}: DragLayerProps): ReactNode => {
    const along = copy ? withWords(labels, copy.children) : '';

    // Before it is painted, and again when its words, and so its size, change.
    useLayoutEffect(() => place(), [place, words, along]);

    return (
        <div ref={layerRef} className="local-dimensions-hubv2-drag" data-region="drag-layer" aria-hidden="true">
            {copy ? (
                <div className="local-dimensions-hubv2-dragcopy">
                    <span className={copy.band.className} style={copy.band.style} />
                    <span className="local-dimensions-hubv2-dragcopy-name">{copy.name}</span>
                    {along ? <span className="local-dimensions-hubv2-dragcopy-with">{along}</span> : null}
                </div>
            ) : null}
            {words ? (
                <div className={refused
                    ? 'local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused'
                    : 'local-dimensions-hubv2-dragwords'}>
                    {words}
                </div>
            ) : null}
        </div>
    );
};

/**
 * The line between two rows where a drop would land, from the chevron's column of the level it would have. It takes no room
 * among the rows.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line, which is no item of the tree.
 */
export const DropLine = ({indent, boxed}: {indent: string, boxed: boolean}): ReactNode => (
    <li role="none" aria-hidden="true" className={boxed
        ? 'local-dimensions-hubv2-dropline local-dimensions-hubv2-dropline--boxed' : 'local-dimensions-hubv2-dropline'}
        style={{paddingInlineStart: indent}}>
        <span className="local-dimensions-hubv2-dropline-ring" />
        <span className="local-dimensions-hubv2-dropline-rule" />
    </li>
);

export default DragLayer;
