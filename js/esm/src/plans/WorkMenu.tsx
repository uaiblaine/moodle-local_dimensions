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
 * The menu of the open template, from its title, or of one of its competencies, from its row or from a narrow page's foot.
 *
 * It closes once what it is of is no longer there, or another template is open, and gives the focus back to the row, or to what it
 * hangs from where that is no row.
 *
 * @module     local_dimensions/plans/WorkMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect} from 'react';
import type {ReactNode} from 'react';
import Menu from '../hubv2/Menu';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {competencyItem, menuItems, templateItem} from './commands';
import type {CompetencyAction, TemplateAction} from './commands';
import {drawnDetail} from './store';
import type {RowsBy, State} from './types';
import type {Stop} from './usestop';
import type {MenuAsk, WorkActions} from './Work';

/** The menu's props. */
export type WorkMenuProps = {
    labels: Labels,
    state: State,
    menu: MenuAsk | null,
    // The competencies' Tab stop.
    stop: Stop,
    by: RowsBy,
    rtl: boolean,
    mac: boolean,
    actions: Pick<WorkActions, 'template' | 'competency'>,
    onClose: () => void,
};

/**
 * The menu.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It, nothing while none is open.
 */
const WorkMenu = ({labels, state, menu, stop, by, rtl, mac, actions, onClose}: WorkMenuProps): ReactNode => {
    const drawn = drawnDetail(state);
    const detail = drawn && !drawn.waiting ? drawn.detail : null;
    const competency = menu?.kind === 'competency' ? detail?.competencies.find(({id}) => id === menu.id) : undefined;
    const of = menu?.kind === 'template' && detail?.template.id === menu.id ? detail.template : competency;
    const stranded = menu !== null && of === undefined;
    useEffect(() => {
        if (stranded) {
            onClose();
        }
    }, [stranded, onClose]);
    if (!menu || !detail || !of) {
        return null;
    }
    const {kind, id, anchor, at} = menu;
    /**
     * Give the focus back.
     *
     * @returns {void}
     */
    const back = (): void => {
        if (kind === 'template' || !anchor.closest('[role="treeitem"]') || !stop.focus(id)) {
            anchor.focus();
        }
    };
    return (
        <Menu label={fill(labels.hubv2_actionsof, of.shortname)} name="plans-work" anchor={anchor} at={at} pane={null} rtl={rtl}
            mac={mac} items={menuItems(labels, kind === 'template' ? templateItem(detail.template, detail)
                : competencyItem(detail, id, by))}
            onClose={(outside) => {
                onClose();
                if (!outside) {
                    back();
                }
            }}
            onRun={(action) => {
                onClose();
                back();
                if (kind === 'template') {
                    actions.template(action as TemplateAction, id);
                } else {
                    actions.competency(action as CompetencyAction, id);
                }
            }} />
    );
};

export default WorkMenu;
