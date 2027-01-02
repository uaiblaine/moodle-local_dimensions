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
 * Where the chosen competency is used, read for the panel: as one is chosen, and again once the template was read again, since what
 * was written may have changed that. A panel that is not drawn asks for nothing (hubv2/useusage.ts).
 *
 * @module     local_dimensions/plans/useuses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef} from 'react';
import type {UsageAccess, UsageKind} from '../hubv2/types';
import type {TabCount} from '../hubv2/UsageWindow';
import {useUsage} from '../hubv2/useusage';
import type {UsageReader} from '../hubv2/useusage';
import type {State} from './types';

/** The uses, and what takes a number that their window read. */
export type Uses = UsageReader & {confirm: (kind: UsageKind, count: TabCount) => void};

/**
 * The uses of the chosen competency.
 *
 * @param {object} access What the viewer is told of, from the page.
 * @param {object} state The store.
 * @param {boolean} shown Whether the panel is drawn.
 * @returns {object} They.
 */
export const useUses = (access: UsageAccess, {competency, detail: {serial, status}}: State, shown: boolean): Uses => {
    const usage = useUsage(access, shown);
    const {read, clear} = usage;
    const last = useRef<{competency: number | null, serial: number}>({competency: null, serial});
    useEffect(() => {
        const before = last.current;
        if (competency === null) {
            last.current = {competency, serial};
            if (before.competency !== null) {
                clear();
            }
        } else if (competency !== before.competency || (status === 'ready' && serial !== before.serial)) {
            last.current = {competency, serial: status === 'ready' ? serial : before.serial};
            read(competency);
        }
    }, [competency, serial, status, read, clear]);
    const now = useRef(usage.state);
    now.current = usage.state;
    const confirm = useCallback((kind: UsageKind, {total, partial}: TabCount): void => {
        const {competencyid, cells} = now.current;
        const cell = cells[kind];
        // Something was linked since: the panel reads its own again.
        if (competencyid !== null && cell?.status === 'ready' && cell.list
            && (cell.list.total !== total || cell.list.partial !== partial)) {
            read(competencyid);
        }
    }, [read]);
    return {...usage, confirm};
};
