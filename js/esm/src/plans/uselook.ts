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
 * What the stylesheet is told of the workspace: what it is, by its classes, and the sizes that only the script knows.
 *
 * @module     local_dimensions/plans/uselook
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {CSSProperties, RefObject} from 'react';
import {FLOATS_PROPERTY, useFloats} from '../hubv2/usefloats';
import type {Panes} from '../hubv2/usepanes';
import {useSiteBar} from '../hubv2/useview';

/** What the hook works with. */
export type LookHost = {
    root: RefObject<HTMLElement | null>,
    width: number,
    rtl: boolean,
    stacked: boolean,
    expanded: boolean,
    // Whether a narrow page shows one template, and whether the list is of the whole site.
    turned: boolean,
    whole: boolean,
    panes: Panes,
    // How tall a narrow page's foot is, in pixels.
    footroom: number,
};

/** The sizes' properties. */
const PROPERTIES = {
    list: '--local-dimensions-hubv2-outline-width', panel: '--local-dimensions-hubv2-panel-width',
    message: '--local-dimensions-hubv2-messagefoot', foot: '--local-dimensions-hubv2-coverroom',
    sitebar: '--local-dimensions-hubv2-sitebar',
};

/**
 * The classes of the workspace's root.
 *
 * @param {object} states What it is.
 * @returns {string} They.
 */
const classesOf = ({stacked, expanded, turned, whole}: Pick<LookHost, 'stacked' | 'expanded' | 'turned' | 'whole'>): string => [
    'local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans',
    stacked ? 'local-dimensions-hubv2-stacked' : '', expanded ? 'local-dimensions-hubv2-expanded' : '',
    turned ? 'local-dimensions-plans-turned' : '', whole ? 'local-dimensions-plans-whole' : '',
].filter((name) => name !== '').join(' ');

/**
 * The look of the workspace's root.
 *
 * @param {object} host What the hook works with.
 * @returns {object} Its classes and its style.
 */
export const useLook = (host: LookHost): {className: string, style: CSSProperties} => {
    const {root, width, rtl, stacked, expanded, panes, footroom} = host;
    const sitebar = useSiteBar(stacked, expanded, width);
    const floats = useFloats(root, stacked, width, rtl);
    return {
        className: classesOf(host),
        style: {
            [PROPERTIES.list]: `${panes.outline.width}px`, [PROPERTIES.panel]: `${panes.panel.width}px`,
            [PROPERTIES.message]: `calc(0.5rem + ${footroom}px)`, [PROPERTIES.foot]: `${footroom}px`,
            [PROPERTIES.sitebar]: `${sitebar}px`, [FLOATS_PROPERTY]: `${floats}px`,
        } as CSSProperties,
    };
};
