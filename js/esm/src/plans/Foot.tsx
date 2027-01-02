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
 * The foot of a narrow page's template, and the sheet it opens: the panel has no side to stand at there.
 *
 * With nothing chosen it says what there is to read about the template; with a competency chosen it names it, and has its menu and,
 * for who may, the button that removes it: the next one is named then, so a second click of the same press removes nothing. It
 * is in the page's flow and sticks to the window's foot, as the other tab's peek does, in the same classes. The whole of it is the
 * button's that opens the sheet, but for the menu's. It is not live: the focus is on the row, which says itself.
 *
 * @module     local_dimensions/plans/Foot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {heldKey} from '../hubv2/gestures';
import PanelSheet from '../hubv2/PanelSheet';
import {fill, fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useRoom} from '../hubv2/useroom';
import {useSheetDrag} from '../hubv2/usesheetdrag';
import {actionState, competencyItem, menuItems} from './commands';
import {drawnDetail} from './store';
import type {State, TemplateDetail} from './types';
import type {MenuAsk} from './Work';

/** The foot's props. */
export type FootProps = {
    labels: Labels,
    state: State,
    // Whether the menu of the competency it names is open from it.
    menuopen: boolean,
    // Its button, which the sheet gives the focus back to.
    openRef: RefObject<HTMLButtonElement | null>,
    onOpen: () => void,
    onMenu: (ask: MenuAsk) => void,
    onRemove: (competency: number) => void,
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
};

/**
 * What the foot says of a template: how many plans are active, and its date.
 *
 * @param {object} labels The labels.
 * @param {object} detail The template.
 * @returns {string} The words.
 */
export const footLine = (labels: Labels, {template: {duedate, duedatelong, past}, counts: {active}}: TemplateDetail): string => {
    const late = active > 0 ? labels.hubplans_late : labels.hubplans_ended;
    return [fillCount(labels, 'hubplans_active', active),
        duedate === 0 ? '' : fill(past ? late : labels.hubplans_until, duedatelong)].filter((part) => part !== '').join(' · ');
};

/**
 * The foot of a template. It is measured as it comes, and again as its words change.
 *
 * @param {object} props The props, with the template.
 * @returns {ReactNode} The foot.
 */
const Drawn = ({labels, state, detail, menuopen, openRef, onOpen, onMenu, onRemove, onRoom}:
FootProps & {detail: TemplateDetail}): ReactNode => {
    const box = useRef<HTMLElement>(null);
    useRoom(box, onRoom);
    const drag = useSheetDrag({
        from: 'peek',
        /**
         * Nothing goes up with the finger.
         *
         * @returns {null} Nothing.
         */
        follows: () => null,
        onEnd: onOpen,
    });
    const competency = detail.competencies.find(({id}) => id === state.competency);
    const name = (competency ?? detail.template).shortname;
    const item = competency ? competencyItem(detail, competency.id) : null;
    // In the menu's own words, which say whether it asks.
    const removal = item && actionState('remove', item) === 'enabled'
        ? menuItems(labels, item).find(({id}) => id === 'remove') : null;
    return (
        <aside ref={box} data-region="peek" aria-label={name} className="local-dimensions-hubv2-peek local-dimensions-plans-foot"
            {...drag}>
            <span className="local-dimensions-hubv2-grip" aria-hidden="true" />
            <div className="local-dimensions-hubv2-peek-words">
                <p className="local-dimensions-hubv2-peek-name">{competency ? name : labels.hubplans_about}</p>
                {competency?.idnumber === '' ? null : (
                    <p className="local-dimensions-hubv2-peek-line">
                        {competency ? (
                            <><span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{competency.idnumber}</bdi></>
                        ) : footLine(labels, detail)}
                    </p>
                )}
            </div>
            <button ref={openRef} type="button" data-action="see-details" aria-haspopup="dialog"
                className="local-dimensions-hubv2-iconbtn local-dimensions-hubv2-peek-open"
                aria-label={fill(labels.hubv2_sheet_open, name)} onClick={onOpen}>
                <i className="fa fa-chevron-up" aria-hidden="true" />
            </button>
            {competency && removal ? (
                <button type="button" data-action="remove-competency"
                    className="local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu" aria-label={removal.label}
                    onKeyDown={heldKey} onClick={(event) => {
                        if (event.detail < 2) {
                            onRemove(competency.id);
                        }
                    }}>
                    <i className={`fa ${removal.icon}`} aria-hidden="true" />
                </button>
            ) : null}
            {competency ? (
                <button type="button" data-action="competency-menu" aria-haspopup="menu" aria-expanded={menuopen}
                    className="local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu"
                    aria-label={fill(labels.hubv2_actionsof, name)}
                    onClick={(event) => onMenu({kind: 'competency', id: competency.id, anchor: event.currentTarget})}>
                    <i className="fa fa-ellipsis-vertical" aria-hidden="true" />
                </button>
            ) : null}
        </aside>
    );
};

/**
 * The foot.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It, nothing while there is no template.
 */
const Foot = (props: FootProps): ReactNode => {
    const drawn = drawnDetail(props.state);
    return drawn && !drawn.waiting ? <Drawn {...props} detail={drawn.detail} /> : null;
};

/** The sheet's props. */
export type PlanSheetProps = {
    labels: Labels,
    state: State,
    // What takes the focus as it rises: the panel's heading.
    nameRef: RefObject<HTMLHeadingElement | null>,
    onClose: () => void,
    // Gives the focus back once it is gone.
    onReturn: () => void,
    // The panel, with the cross that puts the sheet down.
    children: ReactNode,
};

/**
 * The sheet.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The sheet.
 */
export const PlanSheet = ({labels, state, nameRef, onClose, onReturn, children}: PlanSheetProps): ReactNode => {
    const box = useRef<HTMLElement>(null);
    const detail = drawnDetail(state)?.detail;
    const described = detail?.competencies.find(({id}) => id === state.competency) ?? detail?.template;
    return (
        <PanelSheet label={described?.shortname ?? labels.hubplans_about} sheet={{first: nameRef, back: onReturn, box}}
            onClose={onClose}>
            {children}
        </PanelSheet>
    );
};

export default Foot;
