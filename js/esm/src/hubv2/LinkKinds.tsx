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
 * What linking two does, as a choice of one: they are related, or the first is given another parent (linkmode.ts). The Design
 * System's segmented control, with one Tab stop and the arrows, which choose as they go, as those of a radio group do.
 *
 * A kind that is no choice of the person's here has no segment; one that is new gets its row in KINDS.
 *
 * @module     local_dimensions/hubv2/LinkKinds
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {KeyboardEvent, ReactNode} from 'react';
import type {LinkKind} from './linkmode';
import type {Labels} from './strings';

/** The segments, in their order. */
const KINDS: {kind: LinkKind, label: string, icon: string}[] = [
    {kind: 'relate', label: 'hubv2_relate_short', icon: 'fa-share-nodes'},
    {kind: 'parent', label: 'hubv2_reparent', icon: 'fa-sitemap'},
];

/** The way of each arrow through them. */
const STEPS: Record<string, 1 | -1> = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1};

/** The choice's props. */
export type LinkKindsProps = {labels: Labels, rtl: boolean, kind: LinkKind, onKind: (kind: LinkKind) => void};

/**
 * The choice.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The choice.
 */
const LinkKinds = ({labels, rtl, kind, onKind}: LinkKindsProps): ReactNode => {
    /**
     * Go on to the next segment, or back, with the focus.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
        const step = STEPS[event.key];
        if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        const across = rtl && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') ? 0 - step : step;
        const at = (KINDS.findIndex((other) => other.kind === kind) + across + KINDS.length) % KINDS.length;
        event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[at].focus();
        onKind(KINDS[at].kind);
    };
    return (
        <div role="radiogroup" aria-label={labels.hubv2_link_kinds} data-region="link-kinds"
            className="local-dimensions-central-viewswitch local-dimensions-hubv2-linkkinds" onKeyDown={onKeyDown}>
            {KINDS.map((segment) => (
                <button key={segment.kind} type="button" role="radio" aria-checked={segment.kind === kind}
                    tabIndex={segment.kind === kind ? 0 : -1} data-kind={segment.kind}
                    className="local-dimensions-central-viewswitch-cell" onClick={() => onKind(segment.kind)}>
                    <i className={`fa ${segment.icon}`} aria-hidden="true" />
                    {labels[segment.label]}
                </button>
            ))}
        </div>
    );
};

export default LinkKinds;
