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
 * What stands in the middle of the map where the network of relations has no card: that nobody is related, with the way to relate
 * two; that the relations are being read; or that they could not be, with what asks again. In the last two nobody says "none".
 *
 * What is waited for is drawn once the wait is long enough to be told of (useslowly.ts), and said by the workspace.
 *
 * @module     local_dimensions/hubv2/NetworkState
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode, RefObject} from 'react';
import type {NetworkStage} from './networkwords';
import type {Labels} from './strings';

/** The state's props. */
export type NetworkStateProps = {
    labels: Labels,
    stage: Exclude<NetworkStage, 'drawn'>,
    words: string,
    // Begins relating two, null for whoever may not; and reads again what was lost.
    onRelate: (() => void) | null,
    onRetry: (() => void) | null,
    // What has the focus where the card that had it went: the way on, else the words.
    place: RefObject<HTMLElement | null>,
};

/** The icon of each, with the classes of its ground. */
const ICONS: Record<'lost' | 'none', [string, string]> = {
    lost: ['local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning', 'fa fa-triangle-exclamation'],
    none: ['local-dimensions-hubv2-oempty-icon', 'fa fa-circle-nodes'],
};

/**
 * The state.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const NetworkState = ({labels, stage, words, onRelate, onRetry, place}: NetworkStateProps): ReactNode => {
    if (stage === 'reading') {
        return words === '' ? null : (
            <div className="local-dimensions-hubv2-networkstate" data-region="network-state" data-stage={stage} aria-hidden="true">
                <div className="local-dimensions-hubv2-oempty">
                    <span className="spinner-border" />
                    <p className="local-dimensions-hubv2-oempty-text">{words}</p>
                </div>
            </div>
        );
    }
    const [ground, icon] = ICONS[stage];
    const act = stage === 'none' ? onRelate : onRetry;
    return (
        <div className="local-dimensions-hubv2-networkstate" data-region="network-state" data-stage={stage}>
            <div className="local-dimensions-hubv2-oempty">
                <span className={ground} aria-hidden="true"><i className={icon} /></span>
                <p className="local-dimensions-hubv2-oempty-title" tabIndex={-1} ref={act ? undefined : place as
                    RefObject<HTMLParagraphElement | null>}>
                    {words}
                </p>
                {act ? (
                    <button type="button" className={stage === 'none' ? 'btn btn-primary' : 'btn btn-outline-secondary'}
                        ref={place as RefObject<HTMLButtonElement | null>} onClick={act}>
                        {stage === 'none' ? labels.hubv2_network_relate : labels.hubv2_insights_retry}
                    </button>
                ) : null}
            </div>
        </div>
    );
};

export default NetworkState;
