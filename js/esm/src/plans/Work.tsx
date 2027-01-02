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
 * The middle of the Learning plans tab: the open template's title with what can be done to it, and its competencies in the plan's
 * order.
 *
 * The rows are Competencies.tsx's. It decides nothing: what is offered is asked of commands.ts, for the title's buttons as for the
 * rows' toolbars and the keys, and what was asked for is told to the workspace, which has the menus and the windows. Only what the
 * panel describes is changed here.
 *
 * While another template is on its way the last one read stays drawn, and nothing is done to it: the store knows the other one as
 * the open one already. On a narrow page, which was turned for the other one, grey blocks stand for it. One that did not come says
 * so in its place, with the way to ask again. A template that was read and cannot be read anew stays too, under a line that says
 * so.
 *
 * A press on the template's name has the panel describe the template again, as Escape in the list does.
 *
 * @module     local_dimensions/plans/Work
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useState} from 'react';
import type {MouseEvent, ReactNode, RefObject} from 'react';
import {useHeldFocus} from '../hubv2/heldfocus';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useSlowly} from '../hubv2/useslowly';
import {actionState, menuItems, templateItem} from './commands';
import type {CompetencyAction, PlanItem, TemplateAction} from './commands';
import Competencies from './Competencies';
import {bandOf} from './CompetencyRow';
import OrderSwitch from './OrderSwitch';
import type {RowOrder} from './RowDrag';
import {NONE, drawnDetail} from './store';
import type {DrawnDetail} from './store';
import type {RowsBy, State} from './types';
import type {Courses} from './usecourses';
import type {Plans} from './useplans';
import type {Stop} from './usestop';

/** A menu asked for: of what, where it hangs from and, for a right click, where on that. */
export type MenuAsk = {kind: 'template' | 'competency', id: number, anchor: HTMLElement, at?: {x: number, y: number}};

/** What the middle asks of the workspace. */
export type WorkActions = {
    template: (action: TemplateAction, id: number) => void,
    competency: (action: CompetencyAction, id: number) => void,
    // The focus is on what the menu is of, and comes back there.
    menu: (ask: MenuAsk) => void,
    // Back to the template's row in the list.
    out: () => void,
    // Open the window of a competency's uses, on its courses.
    uses: (competency: number) => void,
    // The keys that order were pressed where the list is not in the plan's order.
    notinplan: () => void,
};

/** The middle's props. */
export type WorkProps = {
    labels: Labels,
    state: State,
    plans: Pick<Plans, 'describe' | 'retry'>,
    // The competencies' Tab stop, with the courses under them (useworkstop.ts), and the element around the rows.
    stop: Stop<string>,
    pane: RefObject<HTMLDivElement | null>,
    // The template's name, for whoever gives it the focus.
    name: RefObject<HTMLHeadingElement | null>,
    // The menu that is open, whose button or row says so.
    menu: Pick<MenuAsk, 'kind' | 'id'> | null,
    // Whether one pane is drawn at a time: the way back to the list is here then, and "Edit" in the menu alone.
    stacked: boolean,
    coarse: boolean,
    rtl: boolean,
    actions: WorkActions,
    // What the drag of a competency asks for.
    order: RowOrder,
    // How the competencies are drawn, and the courses that are shown under them.
    by: RowsBy,
    onBy: (by: RowsBy) => void,
    courses: Courses,
    // Told of a press on what goes with it, so that its second click is not for what comes under the pointer (usesecondclick.ts).
    onGoing: (event: MouseEvent) => void,
};

/**
 * Whether the template that is waited for was lost, until it came: while it is asked for again what says so stays, with the button
 * that was pressed.
 *
 * @param {object} state The store.
 * @returns {boolean} Whether it was.
 */
export const useLost = ({detail: {id, status}}: State): boolean => {
    const [lost, setLost] = useState(NONE);
    const now = status === 'failed' || (status === 'reading' && lost === id) ? id : NONE;
    if (now !== lost) {
        setLost(now);
    }
    return now !== NONE;
};

/**
 * The way back to the list, on a narrow page.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
const Back = ({labels, onBack}: {labels: Labels, onBack: () => void}): ReactNode => (
    <button type="button" data-action="back-to-list" className="local-dimensions-hubv2-iconbtn" aria-label={labels.hubplans_back}
        onClick={onBack}>
        <i className="fa fa-arrow-left local-dimensions-hubv2-chevron" aria-hidden="true" />
    </button>
);

/**
 * What stands for the template while it is read for the first time.
 *
 * @returns {ReactNode} The grey blocks.
 */
const Waiting = (): ReactNode => (
    <div className="local-dimensions-plans-worksk local-dimensions-sk" aria-hidden="true" aria-busy="true">
        <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
        <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
        {Array.from({length: 5}, (_, index) => (
            <span key={index} className="local-dimensions-plans-workskrow">
                <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-mark" />
                <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
            </span>
        ))}
    </div>
);

/**
 * A template that could not be read, in its place.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words and the way to ask again.
 */
const Lost = ({labels, asking, onRetry}: {labels: Labels, asking: boolean, onRetry: () => void}): ReactNode => (
    <div className="local-dimensions-hubv2-oempty" data-region="template-failed">
        <span className="local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning" aria-hidden="true">
            <i className="fa fa-triangle-exclamation" />
        </span>
        <div className="local-dimensions-hubv2-emptysaid" role="alert">
            <p className="local-dimensions-hubv2-oempty-title">{labels.hubplans_templatefailed}</p>
            <p className="local-dimensions-hubv2-oempty-text">{labels.hubplans_failed_text}</p>
        </div>
        <button type="button" className="btn btn-outline-secondary" aria-disabled={asking ? true : undefined}
            onClick={asking ? undefined : onRetry}>
            {asking ? <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
                : <i className="fa fa-rotate-right me-1" aria-hidden="true" />}
            {labels.hubv2_insights_retry}
        </button>
    </div>
);

/**
 * What the template is, beside its name: hidden, ended, or past its date with plans that are active still.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The labels, nothing for a template as any other.
 */
const Statuses = ({labels, drawn: {detail, busy}}: {labels: Labels, drawn: DrawnDetail}): ReactNode => {
    const {template: {visible, past}, counts} = detail;
    const late = past && counts.active > 0;
    return visible && !past && !busy ? null : (
        <span className="local-dimensions-plans-statuses">
            {visible ? null : (
                <span className="local-dimensions-hubv2-status">
                    <i className="fa fa-eye-slash" aria-hidden="true" />{labels.hubplans_hidden}
                </span>
            )}
            {past && !late ? <span className="local-dimensions-hubv2-status">{labels.hubplans_ended_label}</span> : null}
            {late ? (
                <span className="local-dimensions-hubv2-status local-dimensions-hubv2-status--warning">
                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />{labels.hubplans_late_label}
                </span>
            ) : null}
            {busy ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
        </span>
    );
};

/** What the parts under the title are given. */
export type PartProps = WorkProps & {
    drawn: DrawnDetail,
    // What can be done to the template, and what does it: nothing while another is on its way.
    item: PlanItem,
    run: (action: TemplateAction) => void,
};

/**
 * The template's name and what can be done to it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The title.
 */
const Title = (props: PartProps & {titleid: string}): ReactNode => {
    const {labels, plans, name, menu, stacked, actions, drawn, item, run, titleid} = props;
    const {detail: {template}, waiting} = drawn;
    const band = bandOf(template.bgcolor);
    const named = fill(labels.hubv2_actionsof, template.shortname);
    return (
        <div className="local-dimensions-plans-title">
            <div className="local-dimensions-plans-titlehead">
                {stacked ? <Back labels={labels} onBack={actions.out} /> : null}
                {band.style ? (
                    <span className={`${band.className} local-dimensions-plans-tband`} style={band.style} aria-hidden="true" />
                ) : null}
                <div className="local-dimensions-plans-titlewords">
                    <h3 ref={name} id={titleid} tabIndex={-1} className="local-dimensions-plans-tname" onClick={() => {
                        if (!waiting) {
                            plans.describe(null);
                        }
                    }}>{template.shortname}</h3>
                    <Statuses labels={labels} drawn={drawn} />
                </div>
            </div>
            <div className="local-dimensions-plans-titletools">
                {!stacked && actionState('edit', item) === 'enabled' ? (
                    <button type="button" className="btn btn-outline-secondary btn-sm" data-action="edit-template"
                        aria-disabled={waiting ? true : undefined} onClick={() => run('edit')}>
                        <i className="fa fa-pen me-1" aria-hidden="true" />{labels.hubplans_edit}
                    </button>
                ) : null}
                {menuItems(labels, item).length > 0 ? (
                    <button type="button" data-action="template-menu"
                        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                        aria-label={named} data-dim-tip={labels.hubv2_moreactions} aria-haspopup="menu"
                        aria-expanded={menu?.kind === 'template' && menu.id === template.id}
                        aria-disabled={waiting ? true : undefined}
                        onClick={(event) => {
                            if (!waiting) {
                                actions.menu({kind: 'template', id: template.id, anchor: event.currentTarget});
                            }
                        }}>
                        <i className="fa fa-ellipsis-vertical" aria-hidden="true" />
                    </button>
                ) : null}
            </div>
        </div>
    );
};

/**
 * The heading of the competencies, with the way to the template's people and cohorts, and under it how they are drawn, for whoever
 * sees two of them, and the way to add some.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The two rows, the second only over some competencies: none has the same button in its own words.
 */
const Heading = ({labels, drawn: {detail: {competencies: {length}}, waiting}, item, run, by, onBy}: PartProps): ReactNode => (
    <>
        <div className="local-dimensions-plans-heading">
            <h4 className="local-dimensions-plans-headingwords">
                {labels['core_competency:competencies']}{' '}
                <span className="local-dimensions-hubv2-count">{length}</span>
            </h4>
            {actionState('people', item) === 'enabled' ? (
                <button type="button" className="local-dimensions-hubv2-quiet" data-action="people" aria-haspopup="dialog"
                    aria-disabled={waiting ? true : undefined} onClick={() => run('people')}>
                    {labels.hubplans_people}<i className="fa-regular fa-window-maximize" aria-hidden="true" />
                </button>
            ) : null}
        </div>
        {length > 1 || (length > 0 && actionState('addcompetencies', item) === 'enabled') ? (
            <div className="local-dimensions-plans-adds">
                {length > 1 ? <OrderSwitch labels={labels} by={by} onBy={onBy} /> : null}
                {actionState('addcompetencies', item) === 'enabled' ? (
                    <button type="button" className="btn btn-outline-secondary btn-sm" data-action="add-competencies"
                        aria-haspopup="dialog" aria-disabled={waiting ? true : undefined} onClick={() => run('addcompetencies')}>
                        <i className="fa fa-plus me-1" aria-hidden="true" />{labels.hubplans_add}
                    </button>
                ) : null}
            </div>
        ) : null}
    </>
);

/**
 * A template with no competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words and, for who manages it, the way to add some.
 */
const Empty = ({labels, drawn: {waiting}, item, run}: PartProps): ReactNode => (
    <div className="local-dimensions-hubv2-oempty" data-region="template-empty">
        <span className="local-dimensions-hubv2-oempty-icon" aria-hidden="true"><i className="fa fa-list-check" /></span>
        <p className="local-dimensions-hubv2-oempty-title">{labels.central_plans_nocompetencies}</p>
        {actionState('addcompetencies', item) === 'enabled' ? (
            <button type="button" className="btn btn-primary" data-action="add-competencies" aria-haspopup="dialog"
                aria-disabled={waiting ? true : undefined} onClick={() => run('addcompetencies')}>
                <i className="fa fa-plus me-1" aria-hidden="true" />{labels.hubplans_addcompetencies}
            </button>
        ) : null}
    </div>
);

/**
 * The middle.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Work = (props: WorkProps): ReactNode => {
    const {labels, state, plans, name, stacked, actions} = props;
    const titleid = useId();
    const drawn = drawnDetail(state);
    const lost = useLost(state);
    const reading = state.detail.status === 'reading' || (!drawn && !lost && state.list.status === 'reading');
    const slow = useSlowly(reading ? labels.hubplans_loading : '');
    // The button that asks again goes with what it brings. A row that goes leaves the focus to the nearest one (usestop.ts).
    const held = useHeldFocus((gone) => (gone.closest('[role="treeitem"]') ? null : name.current));
    const shown = drawn && !(drawn.waiting && (lost || stacked)) ? drawn : null;
    /**
     * Do something to the template that is drawn, unless another is on its way.
     *
     * @param {string} action The action.
     * @returns {void}
     */
    const run = (action: TemplateAction): void => {
        if (shown && !shown.waiting) {
            actions.template(action, shown.detail.template.id);
        }
    };
    const part = shown && {...props, drawn: shown, item: templateItem(shown.detail.template, shown.detail), run};
    return (
        <section className="local-dimensions-plans-work" data-region="template" aria-busy={slow !== '' && shown ? true : undefined}
            {...(part ? {'aria-labelledby': titleid} : {'aria-label': labels.hubplans_about})} {...held}>
            <p className="visually-hidden" role="status">{slow}</p>
            {part ? (
                <>
                    <Title {...part} titleid={titleid} />
                    {lost ? (
                        <div className="local-dimensions-hubv2-failed local-dimensions-plans-stale" role="status">
                            <p className="mb-0">{labels.hubplans_templatefailed}</p>
                            <button type="button" className="local-dimensions-hubv2-quiet" onClick={plans.retry}>
                                {labels.hubv2_insights_retry}
                            </button>
                        </div>
                    ) : null}
                    <Heading {...part} />
                    {shown.detail.competencies.length > 0 ? <Competencies {...part} /> : <Empty {...part} />}
                </>
            ) : (
                <>
                    {stacked ? (
                        <div className="local-dimensions-plans-titlehead local-dimensions-plans-titlealone">
                            <Back labels={labels} onBack={actions.out} />
                        </div>
                    ) : null}
                    {lost ? <Lost labels={labels} asking={reading} onRetry={plans.retry} /> : null}
                    {reading && !lost ? <Waiting /> : null}
                </>
            )}
        </section>
    );
};

export default Work;
