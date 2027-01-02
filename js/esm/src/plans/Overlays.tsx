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
import LinksWindow from '../hubv2/LinksWindow';
import ShortcutsWindow from '../hubv2/ShortcutsWindow';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {UsageKind} from '../hubv2/types';
import {isScoped, offeredKinds, withheldLines} from '../hubv2/usage';
import UsageWindow from '../hubv2/UsageWindow';
import {PlanSheet} from './Foot';
import {WHERE, keyGroups} from './keys';
import type {PlanViewer} from './keys';
import AddWindow from './AddWindow';
import PositionWindow from './PositionWindow';
import {drawnDetail} from './store';
import type {PlansProps} from './props';
import type {RowsBy, State} from './types';
import type {Adding} from './useadding';
import type {Courses} from './usecourses';
import type {Layers} from './uselayers';
import type {LinksOf} from './uselinkswindow';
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
    by: RowsBy,
    uses: Uses,
    courses: Pick<Courses, 'take'>,
    // The links of one competency while their window is open, with what completing each may do.
    links: LinksOf,
    // The window that adds competencies, while it is open.
    adding: Adding,
    outcomes: Pick<PlansProps, 'courseoutcomes' | 'moduleoutcomes'>,
    // Gives a competency's row the focus.
    back: (competency: number) => void,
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
 * Closes a window of a competency that is no longer in the open template, and says so.
 *
 * @param {object} props The props.
 * @param {object|null} asked The competency the window is of, by the template it was opened in; null while it is closed.
 * @param {Function} onClose Closes it.
 * @returns {boolean} Whether it is to be drawn.
 */
const useStillThere = ({labels, state, notice}: Pick<OverlaysProps, 'labels' | 'state' | 'notice'>,
    asked: {templateid?: number, id: number, name: string} | null, onClose: () => void): boolean => {
    const drawn = drawnDetail(state);
    const own = asked !== null && (drawn?.detail.template.id ?? 0) === (asked.templateid ?? state.detail.id) && !drawn?.waiting;
    const there = drawn?.detail.competencies.some(({id}) => id === asked?.id) ?? false;
    const ends = asked !== null && !(own && there);
    const told = useRef({asked, own, notice, onClose});
    told.current = {asked, own, notice, onClose};
    useEffect(() => {
        if (ends) {
            const {asked: gone, own: here, notice: to, onClose: close} = told.current;
            close();
            if (here && gone) {
                to.tell({text: fill(labels.hubplans_notin, gone.name)});
            }
        }
    }, [ends, labels]);
    return asked !== null && !ends;
};

/**
 * "Link courses and activities", while it is open.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window, nothing while it is not open.
 */
const LinksOver = (props: OverlaysProps): ReactNode => {
    const {labels, viewer: {rtl}, uses, links: {layer, close}, outcomes: {courseoutcomes, moduleoutcomes}, back} = props;
    return useStillThere(props, layer, close) && layer ? (
        <LinksWindow key={layer.serial} labels={labels} rtl={rtl} name={layer.name} session={layer.session}
            access={uses.state.access} courseoutcomes={courseoutcomes} moduleoutcomes={moduleoutcomes} first={layer.first}
            note={labels.hubplans_links_everywhere} onClose={close} onLostFocus={() => back(layer.id)} />
    ) : null;
};

/**
 * "Add competencies to …", while it is open. By its key another opening is another window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window, nothing while it is not open.
 */
const AddOver = ({labels, viewer: {rtl}, uses, adding: {layer}, toHome}: OverlaysProps): ReactNode => (layer ? (
    <AddWindow key={layer.serial} labels={labels} rtl={rtl} access={uses.state.access.courses} {...layer.given}
        onLostFocus={toHome} />
) : null);

/**
 * "Change position…", while it is open. By its key it is another window for another competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window, nothing while it is not open.
 */
const Position = (props: OverlaysProps): ReactNode => {
    const {labels, state, layers: {layer, close}, order, toHome} = props;
    const asked = layer?.kind === 'position' ? layer : null;
    /**
     * Close it.
     *
     * @returns {void}
     */
    const end = (): void => close('position');
    return useStillThere(props, asked, end) && asked ? (
        <PositionWindow key={asked.id} labels={labels} competencies={drawnDetail(state)?.detail.competencies ?? []} id={asked.id}
            onMove={(spot) => order.place(asked.id, spot)} onClose={end} onLostFocus={toHome} />
    ) : null;
};

/**
 * What lies over the page.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const Overlays = (props: OverlaysProps): ReactNode => {
    const {labels, state, layers, viewer, stop, by, uses, courses, actions, sheet, onSheetClose, onSheetReturn, panelname, toHome,
        questions} = props;
    const {layer, close} = layers;
    const {mac, rtl} = viewer;
    const competency = drawnDetail(state)?.detail.competencies.find(({id}) => id === state.competency);
    const {access, cells} = uses.state;
    return (
        <>
            <WorkMenu labels={labels} state={state} menu={layer?.kind === 'work' ? layer.menu : null} stop={stop} by={by} rtl={rtl}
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
                    onCount={(kind, count) => {
                        uses.confirm(kind, count);
                        if (kind === 'courses') {
                            courses.take(competency.id, count.total);
                        }
                    }} onAccess={uses.tell} onClose={() => close('usage')}
                    onLostFocus={() => panelname.current?.focus()} />
            ) : null}
            <Position {...props} />
            <LinksOver {...props} />
            <AddOver {...props} />
            {questions}
        </>
    );
};

export default Overlays;
