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
 * The structure in the workspace's bar: a button with its name, which opens the list of them, and beside it the menu of what
 * can be done to it, for whoever manages it.
 *
 * The name is cut where it has no room, and a pointer cannot tell: the tooltip always says it whole, with its ID number.
 *
 * @module     local_dimensions/hubv2/StructureButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {KeyboardEvent, ReactNode} from 'react';
import type {BarLayer} from './Bar';
import {BAR_TIP} from './barfit';
import type {BarButtons} from './barfocus';
import {shortcutAction} from './commands';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';

/** What the bar says of the structure shown. */
export type ShownStructure = {shortname: string, idnumber: string, visible: boolean, count: number};

/** The button's props. */
export type StructureButtonProps = {
    labels: Labels,
    structure: ShownStructure,
    // Whether the person manages it: a reader has no menu.
    canmanage: boolean,
    // Whether a new parent is being picked: nothing can be done to the structure meanwhile.
    moving: boolean,
    // What of the bar is open, and the id of the list.
    layer: BarLayer | null,
    pickerid: string,
    buttons: BarButtons,
    onPicker: () => void,
    onMenu: () => void,
    // Alt+Enter on either button, as on the structure's row in the tree.
    onEdit: () => void,
};

/**
 * What the name's button is called.
 *
 * @param {object} labels The labels.
 * @param {object} structure The structure.
 * @returns {string} The name.
 */
const calledOf = (labels: Labels, {shortname, visible, count}: ShownStructure): string => fill(labels.hubv2_fw_button, [
    shortname, ...(visible ? [] : [labels.hubv2_fw_hidden.toLowerCase()]), fillCount(labels, 'hubv2_competencies', count),
].join(', '));

/**
 * The two buttons.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The buttons.
 */
const StructureButton = (props: StructureButtonProps): ReactNode => {
    const {labels, structure, canmanage, moving, layer, pickerid, buttons, onPicker, onMenu, onEdit} = props;
    const {shortname, idnumber, visible, count} = structure;

    /**
     * Edit the structure, or open its menu, by the keys that do so on a row.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        const command = shortcutAction(event, 'map');
        if (!canmanage || moving || (command !== 'edit' && command !== 'menu')) {
            return;
        }
        // Enter would press the button too.
        event.preventDefault();
        event.stopPropagation();
        (command === 'edit' ? onEdit : onMenu)();
    };

    return (
        <div className="local-dimensions-hubv2-bar-structure" onKeyDown={onKeyDown}>
            <button
                ref={buttons.structure}
                type="button"
                className={`${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-name`}
                data-dim-tip={[
                    [shortname, idnumber].filter(Boolean).join(' · '), ...(visible ? [] : [labels.hubv2_fw_hiddentip]),
                ].join('\n')}
                aria-label={calledOf(labels, structure)}
                aria-haspopup="dialog"
                aria-expanded={layer === 'structure'}
                aria-controls={layer === 'structure' ? pickerid : undefined}
                onClick={onPicker}
            >
                <span className="local-dimensions-hubv2-bar-title">{shortname}</span>
                {visible ? null : (
                    <span className="local-dimensions-hubv2-status">
                        <i className="fa fa-eye-slash" aria-hidden="true" />
                        <span className="local-dimensions-hubv2-bar-hiddenword">{labels.hubv2_fw_hidden}</span>
                    </span>
                )}
                <span className="local-dimensions-hubv2-bar-count">{count}</span>
                <i className="fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron" aria-hidden="true" />
            </button>
            {canmanage ? (
                <button
                    ref={buttons.menu}
                    type="button"
                    className={`${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-more`}
                    data-dim-tip={labels.hubv2_moreactions}
                    aria-label={fill(labels.hubv2_actionsof, shortname)}
                    aria-haspopup="menu"
                    aria-expanded={layer === 'menu'}
                    aria-disabled={moving ? true : undefined}
                    onClick={() => (moving ? undefined : onMenu())}
                >
                    <i className="fa fa-ellipsis-vertical" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
};

export default StructureButton;
