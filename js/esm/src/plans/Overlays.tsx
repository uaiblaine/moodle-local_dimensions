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
 * What lies over the Learning plans tab: the menu of the open template or of a competency, the windows, a narrow page's sheet and
 * the questions. What is open is the workspace's to say (uselayers.ts); each thing here is drawn of what it is about, and a window
 * whose competency went closes and says so.
 *
 * @module     local_dimensions/plans/Overlays
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import ShortcutsWindow from '../hubv2/ShortcutsWindow';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {UsageKind} from '../hubv2/types';
import {isScoped, offeredKinds, withheldLines} from '../hubv2/usage';
import UsageWindow from '../hubv2/UsageWindow';
import {PlanSheet} from './Foot';
import {WHERE, keyGroups} from './keys';
import type {PlanViewer} from './keys';
import PositionWindow from './PositionWindow';
import {drawnDetail} from './store';
import type {State} from './types';
import type {Layers} from './uselayers';
import type {Notices} from './usenotice';
import type {Order} from './useorder';
import type {Stop} from './usestop';
import type {Uses} from './useuses';
import type {WorkActions} from './Work';
import WorkMenu from './WorkMenu';

/** The props. */
export type OverlaysProps = {
    labels: Labels,
    state: State,
    layers: Layers,
    viewer: PlanViewer,
    notice: Notices,
    // The competencies' Tab stop, and what is done to them.
    stop: Stop,
    order: Order,
    uses: Uses,
    actions: Pick<WorkActions, 'template' | 'competency'>,
    // A narrow page's sheet, with the panel in it; null while it is down.
    sheet: ReactNode,
    onSheetClose: () => void,
    onSheetReturn: () => void,
    // The panel's heading.
    panelname: RefObject<HTMLHeadingElement | null>,
    // Gives the focus to what one goes on from.
    toHome: () => void,
    // The question about the place, and the one before a loss, which each ask for themselves.
    questions: ReactNode,
};

/**
 * "Change position…", while it is open. By its key it is another window for another competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window, nothing while it is not open.
 */
const Position = ({labels, state, layers, notice, order, toHome}: OverlaysProps): ReactNode => {
    const {layer, close} = layers;
    const asked = layer?.kind === 'position' ? layer : null;
    const drawn = drawnDetail(state);
    const own = asked !== null && drawn?.detail.template.id === asked.templateid && !drawn.waiting;
    const competencies = drawn?.detail.competencies ?? [];
    const there = competencies.some(({id}) => id === asked?.id);
    const ends = asked !== null && !(own && there);
    const told = useRef({asked, own, notice});
    told.current = {asked, own, notice};
    useEffect(() => {
        if (ends) {
            const {asked: gone, own: here, notice: to} = told.current;
            close('position');
            if (here && gone) {
                to.tell({text: fill(labels.hubplans_notin, gone.name)});
            }
        }
    }, [ends, close, labels]);
    return asked && !ends ? (
        <PositionWindow key={asked.id} labels={labels} competencies={competencies} id={asked.id}
            onMove={(spot) => order.place(asked.id, spot)} onClose={() => close('position')} onLostFocus={toHome} />
    ) : null;
};

/**
 * What lies over the page.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const Overlays = (props: OverlaysProps): ReactNode => {
    const {labels, state, layers, viewer, stop, uses, actions, sheet, onSheetClose, onSheetReturn, panelname, toHome,
        questions} = props;
    const {layer, close} = layers;
    const {mac, rtl} = viewer;
    const competency = drawnDetail(state)?.detail.competencies.find(({id}) => id === state.competency);
    const {access, cells} = uses.state;
    return (
        <>
            <WorkMenu labels={labels} state={state} menu={layer?.kind === 'work' ? layer.menu : null} stop={stop} rtl={rtl}
                mac={mac} actions={actions} onClose={() => close('work')} />
            {sheet ? (
                <PlanSheet labels={labels} state={state} nameRef={panelname} onClose={onSheetClose} onReturn={onSheetReturn}>
                    {sheet}
                </PlanSheet>
            ) : null}
            {layer?.kind === 'keys' ? (
                <ShortcutsWindow labels={labels} viewer={viewer} groups={keyGroups(viewer)} where={WHERE}
                    onClose={() => close('keys')} onLostFocus={toHome} />
            ) : null}
            {layer?.kind === 'usage' && competency ? (
                <UsageWindow key={competency.id} labels={labels} rtl={rtl} competency={competency} kind={layer.of}
                    kinds={offeredKinds(access)} withheld={withheldLines(access)} scoped={isScoped(access)}
                    counts={Object.fromEntries(offeredKinds(access).map((one: UsageKind) => [one, cells[one]?.list ?? null]))}
                    onCount={uses.confirm} onAccess={uses.tell} onClose={() => close('usage')}
                    onLostFocus={() => panelname.current?.focus()} />
            ) : null}
            <Position {...props} />
            {questions}
        </>
    );
};

export default Overlays;
