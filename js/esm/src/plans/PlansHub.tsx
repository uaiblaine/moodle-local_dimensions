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
 * The workspace of the hub's Learning plans tab: its words first, and meanwhile the frame the page drew (Skeleton.tsx).
 *
 * @module     local_dimensions/plans/PlansHub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {Boundary, WordsLost} from '../hubv2/Boundary';
import {track} from '../hubv2/pending';
import Skeleton from '../hubv2/Skeleton';
import type {Labels} from '../hubv2/strings';
import {stageOf, useFrameFocus} from '../hubv2/useframefocus';
import type {PlansProps} from './props';
import {loadPlansLabels} from './strings';
import Workspace from './Workspace';

/**
 * The tab: the words are read in one call from the page's own cache, and the workspace comes with them.
 *
 * Core draws the tab again as the page opens. When this script comes after that, core mounts the first drawing all the same, on a
 * node that is no longer in the page, and never unmounts it. Such a one stays the frame, which hears nothing: whatever listens to
 * the document belongs in Workspace, below this (Hub.tsx does the same).
 *
 * @param {object} props The page's props.
 * @returns {ReactNode} The workspace, or what stands in its place.
 */
const PlansHub = (props: PlansProps): ReactNode => {
    const [labels, setLabels] = useState<Labels | null>(null);
    const [lost, setLost] = useState(false);
    // The frame's width as the workspace takes its place, by which it is first drawn.
    const [room, setRoom] = useState(0);
    const place = useRef<HTMLDivElement>(null);
    const noteFocus = useFrameFocus(place, stageOf(labels !== null, lost));
    useEffect(() => {
        if (place.current?.isConnected) {
            track('strings', loadPlansLabels()).then((words) => {
                noteFocus();
                setRoom(place.current?.clientWidth ?? 0);
                setLabels(words);
                return null;
            }).catch(() => {
                noteFocus();
                setLost(true);
            });
        }
    }, [noteFocus]);
    const {wayout, frame} = props;
    if (!labels) {
        return lost ? <WordsLost wayout={wayout} frame={frame} /> : <Skeleton wayout={wayout} frame={frame} place={place} />;
    }
    return (
        <Boundary labels={labels} wayout={wayout} frame={frame}>
            <Workspace {...props} labels={labels} room={room} />
        </Boundary>
    );
};

export default PlansHub;
