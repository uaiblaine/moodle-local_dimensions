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
 * What the panel asks of the workspace, of the workspace's own parts.
 *
 * @module     local_dimensions/plans/panelactions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {toggleFold} from '../hubv2/panelstate';
import type {KeptView} from '../hubv2/panelstate';
import type {Panes} from '../hubv2/usepanes';
import type {TemplateAction} from './commands';
import type {PanelActions} from './Panel';
import type {Layers} from './uselayers';
import type {Plans} from './useplans';
import type {Uses} from './useuses';

/** The parts. */
export type PanelHost = {
    // Does something to the open template.
    template: (action: TemplateAction) => void,
    uses: Pick<Uses, 'retry'>,
    panes: Pick<Panes, 'hide'>,
    folds: string[],
    keep: (change: Partial<KeptView>) => void,
    layers: Pick<Layers, 'open'>,
    plans: Pick<Plans, 'describe'>,
};

/**
 * What the panel asks.
 *
 * @param {object} parts The parts.
 * @returns {object} It.
 */
export const panelActionsOf = ({template, uses, panes, folds, keep, layers, plans}: PanelHost): PanelActions => ({
    template, retryUsage: uses.retry,
    /**
     * Hide the panel.
     *
     * @returns {void}
     */
    hide: () => panes.hide('button'),
    /**
     * Open a section, or fold it.
     *
     * @param {string} key The section.
     * @returns {void}
     */
    fold: (key) => keep({folds: toggleFold(folds, key)}),
    /**
     * Open a list of uses, or close it.
     *
     * @param {string|null} next Of which kind, null to close it.
     * @returns {void}
     */
    list: (next) => keep({list: next}),
    /**
     * Open the window of the uses.
     *
     * @param {string} of On which kind.
     * @returns {void}
     */
    window: (of) => layers.open({kind: 'usage', of}),
    /**
     * Describe the template again.
     *
     * @returns {void}
     */
    about: () => plans.describe(null),
});
