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
 * The panel of the Learning plans tab, at the workspace's side or in a narrow page's sheet: the template that is drawn in the
 * middle, or the competency chosen there. And the rail that is left of it once it is hidden.
 *
 * It describes and holds no action on what it describes: the row, the title and their menus act.
 *
 * What is unfolded, and which list of uses is open, are the workspace's and stay from one template to the next: comparing them is
 * what for.
 *
 * @module     local_dimensions/plans/Panel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode, RefObject} from 'react';
import type {Labels} from '../hubv2/strings';
import type {UsageKind} from '../hubv2/types';
import type {UsageState} from '../hubv2/usage';
import type {TemplateAction} from './commands';
import CompetencyPanel from './CompetencyPanel';
import {drawnDetail} from './store';
import TemplatePanel, {HeadButtons} from './TemplatePanel';
import type {State} from './types';
import {useLost} from './Work';

/** The panel's id, which its divider names. */
export const PANEL_ID = 'local-dimensions-plans-panel';

/** What the panel's buttons do. */
export type PanelActions = {
    hide: () => void,
    fold: (key: string) => void,
    // Open a kind's list of uses under the numbers, or close it with null; open the window on a kind.
    list: (kind: UsageKind | null) => void,
    window: (kind: UsageKind) => void,
    retryUsage: () => void,
    template: (action: TemplateAction, id: number) => void,
    // Describe the template again; offered in the sheet, over which the template's name cannot be pressed.
    about: () => void,
};

/** The panel's props. */
export type PanelProps = {
    labels: Labels,
    state: State,
    // Where the competency that is described is used (useusage.ts).
    usage: UsageState,
    list: UsageKind | null,
    folds: string[],
    // Whether it can be hidden: not as a sheet.
    canhide: boolean,
    // Puts down the sheet it is drawn in; left out at the workspace's side.
    onClose?: () => void,
    // How its width draws the numbers, and the list under them (panelwidth.ts).
    asrows: boolean,
    astable: boolean,
    // What the workspace gives the focus to.
    nameRef: RefObject<HTMLHeadingElement | null>,
    hideRef: RefObject<HTMLButtonElement | null>,
    actions: PanelActions,
};

/**
 * What is left of a hidden panel.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button that shows it again.
 */
export const Rail = ({labels, buttonRef, onShow}: {
    labels: Labels,
    buttonRef: RefObject<HTMLButtonElement | null>,
    onShow: () => void,
}): ReactNode => (
    <div className="local-dimensions-hubv2-rail">
        <button ref={buttonRef} type="button" data-action="show-panel"
            className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
            aria-label={labels.hubv2_panel_show} data-dim-tip={labels.hubv2_panel_show} onClick={onShow}>
            <i className="fa fa-angles-left local-dimensions-hubv2-chevron" aria-hidden="true" />
        </button>
    </div>
);

/**
 * What stands for the panel while no template is there to describe.
 *
 * @param {object} props The panel's.
 * @returns {ReactNode} Its title and its button, and grey blocks while one is on its way.
 */
const Nobody = (props: PanelProps): ReactNode => {
    const {labels, state, nameRef} = props;
    return (
        <>
            <div className="local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined">
                <div className="local-dimensions-hubv2-head-top">
                    <h3 ref={nameRef} tabIndex={-1} className="local-dimensions-hubv2-kicker local-dimensions-plans-kicker">
                        {labels.hubplans_about}
                    </h3>
                    <HeadButtons {...props} />
                </div>
            </div>
            {state.detail.status === 'reading' || state.list.status === 'reading' ? (
                <div className="local-dimensions-plans-panelsk local-dimensions-sk" aria-hidden="true" aria-busy="true">
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                    <span className="local-dimensions-sk-block" />
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                </div>
            ) : null}
        </>
    );
};

/**
 * The panel.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel, named after what it describes.
 */
const Panel = (props: PanelProps): ReactNode => {
    const {labels, state} = props;
    const drawn = drawnDetail(state);
    // The one on its way was lost, and the middle says so in the place of the last one.
    const lost = useLost(state);
    const detail = drawn && !(drawn.waiting && lost) ? drawn.detail : null;
    const at = detail?.competencies.findIndex(({id}) => id === state.competency) ?? -1;
    return (
        <aside id={PANEL_ID} className="local-dimensions-hubv2-panel" data-region="panel"
            aria-label={detail?.competencies[at]?.shortname ?? detail?.template.shortname ?? labels.hubplans_about}>
            {detail && at >= 0 ? <CompetencyPanel {...props} detail={detail} at={at} /> : null}
            {detail && at < 0 ? <TemplatePanel {...props} detail={detail} usable={!drawn?.waiting} /> : null}
            {detail ? null : <Nobody {...props} />}
        </aside>
    );
};

export default Panel;
