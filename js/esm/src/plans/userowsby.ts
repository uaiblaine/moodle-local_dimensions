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
 * How the competencies of a template are drawn: in the plan's order, or under their structures. It is kept for the visit and
 * written in no preference: somebody who finds the drag gone the next day would not know why.
 *
 * @module     local_dimensions/plans/userowsby
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useState} from 'react';
import type {RowsBy} from './types';

/** What the page has it at, over every drawing of the tab. */
let kept: RowsBy = 'plan';

/**
 * Keep it for the next workspace of this page.
 *
 * @param {string} by How.
 * @returns {void}
 */
export const keepRowsBy = (by: RowsBy): void => {
    kept = by;
};

/**
 * How they are drawn.
 *
 * @returns {Array} It, and what changes it.
 */
export const useRowsBy = (): [RowsBy, (by: RowsBy) => void] => {
    const [by, setBy] = useState<RowsBy>(() => kept);
    const change = useCallback((next: RowsBy): void => {
        keepRowsBy(next);
        setBy(next);
    }, []);
    return [by, change];
};
