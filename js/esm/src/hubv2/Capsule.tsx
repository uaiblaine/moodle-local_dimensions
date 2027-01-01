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
 * The box of what says that a press means something else than selecting, and the way out of it: to link two (LinkCapsule.tsx), or
 * to mark competencies in a simulation (SimCapsule.tsx). One of them is drawn at a time.
 *
 * It stands where the panes that are drawn leave it a place (linkview.ts), and tells how tall it is to whoever leaves it room. A
 * key that is held presses each of its buttons once; and the focus of a button that goes stays in it.
 *
 * @module     local_dimensions/hubv2/Capsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import type {ReactNode} from 'react';
import {heldKey} from './gestures';
import {useHeldFocus} from './heldfocus';
import type {CapsulePlace} from './linkview';
import {useRoom} from './useroom';

/** The box's props. */
export type CapsuleProps = {
    // What the group is called, and the region it is known by.
    label: string,
    region: string,
    place: CapsulePlace,
    // Classes besides those of its place.
    classes?: string,
    // What the focus of a button that went is given to: the first of these, as CSS selectors, that is there.
    next: string[],
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
    children: ReactNode,
};

/** The classes of each place, written whole for the stylesheet's test. */
const PLACES: Record<CapsulePlace, string> = {
    map: 'local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--map',
    strip: 'local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--strip',
    foot: 'local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--foot',
};

/** The class of either on a low map, where what it says has one line. */
export const LOW_CAPSULE = 'local-dimensions-hubv2-capsule--low';

/**
 * The box.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The box.
 */
const Capsule = ({label, region, place, classes = '', next, onRoom, children}: CapsuleProps): ReactNode => {
    const box = useRef<HTMLDivElement>(null);
    const held = useHeldFocus(() => next.map((other) => box.current?.querySelector<HTMLElement>(other))
        .find((other) => other) ?? null);
    useRoom(box, onRoom);
    return (
        <div ref={box} role="group" aria-label={label} data-region={region}
            className={classes === '' ? PLACES[place] : `${PLACES[place]} ${classes}`} onKeyDown={heldKey} {...held}>
            {children}
        </div>
    );
};

export default Capsule;
