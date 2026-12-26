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
 * The rectangle of picking by area, over the map, with how many cards it touches beside it. It says nothing to assistive
 * technology: whoever draws it sees it, and the dock's count tells what was picked.
 *
 * @module     local_dimensions/hubv2/AreaLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect} from 'react';
import type {ReactNode, RefObject} from 'react';

/** The rectangle's props. */
export type AreaLayerProps = {
    // Its element, which is placed past React, and what places it as it appears.
    layerRef: RefObject<HTMLDivElement | null>,
    place: () => void,
    count: number,
};

/**
 * The rectangle.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The rectangle.
 */
const AreaLayer = ({layerRef, place, count}: AreaLayerProps): ReactNode => {
    useLayoutEffect(place, [place]);
    return (
        <div ref={layerRef} className="local-dimensions-hubv2-area" aria-hidden="true">
            <span className="local-dimensions-hubv2-areacount">{count}</span>
        </div>
    );
};

export default AreaLayer;
