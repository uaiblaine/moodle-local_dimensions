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
 * What the panel says of a competency of the open template: its place in the plan, where its structure has it, and where it is
 * used. And, for who may remove it, what that would do: it is done without a question.
 *
 * The numbers are the usage service's with their lists (PanelUsage.tsx), as on the Competencies tab: nothing here counts.
 *
 * @module     local_dimensions/plans/CompetencyPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import PanelUsage from '../hubv2/PanelUsage';
import {fillCount, fillObject} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {offeredKinds} from '../hubv2/usage';
import {actionState, competencyItem} from './commands';
import type {PanelProps} from './Panel';
import {HeadButtons} from './TemplatePanel';
import type {TemplateDetail} from './types';

/** The panel's props, with the template and the competency's place in it, from 0. */
export type CompetencyPanelProps = PanelProps & {detail: TemplateDetail, at: number};

/**
 * What becomes of the plans and of the ratings when it leaves the template. With no plan there is nothing it would leave.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section, nothing where nothing would change.
 */
const IfLeaves = ({labels, active, complete, putback}: {labels: Labels, active: number, complete: number, putback: boolean}):
ReactNode => {
    const plans = [active > 0 ? fillCount(labels, 'hubplans_ifleaves_active', active) : '',
        complete > 0 ? fillCount(labels, 'hubplans_ifleaves_done', complete) : ''].filter((line) => line !== '');
    return plans.length === 0 ? null : (
        <section className="local-dimensions-hubv2-sec" data-region="if-leaves">
            <h4 className="local-dimensions-hubv2-sectitle">{labels.hubplans_ifleaves}</h4>
            <p className="local-dimensions-plans-effect">{plans.join(' ')}</p>
            <p className="local-dimensions-hubv2-subfact">{labels.hubplans_ifleaves_ratings}</p>
            {putback ? null : <p className="local-dimensions-hubv2-subfact">{labels.hubplans_remove_forgood}</p>}
        </section>
    );
};

/**
 * What the panel says of a competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The sections.
 */
const CompetencyPanel = (props: CompetencyPanelProps): ReactNode => {
    const {labels, detail, at, usage, list, asrows, astable, nameRef, onClose, actions} = props;
    const {competencies, counts} = detail;
    const {id, shortname, idnumber, frameworkname, path, canputback} = competencies[at];
    const place = [frameworkname, path].filter((part) => part !== '');
    return (
        <>
            {onClose ? (
                <div className="local-dimensions-hubv2-back">
                    <button type="button" className="btn btn-link btn-sm" data-action="about-template" onClick={actions.about}>
                        <i className="fa fa-arrow-left local-dimensions-hubv2-chevron" aria-hidden="true" />
                        <span>{labels.hubplans_about}</span>
                    </button>
                </div>
            ) : null}
            <section className={offeredKinds(usage.access).length > 0
                ? 'local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined'
                : 'local-dimensions-hubv2-sec local-dimensions-hubv2-head'}>
                <div className="local-dimensions-hubv2-head-top">
                    <p className="local-dimensions-hubv2-kicker">
                        {fillObject(labels.hubplans_position, {at: String(at + 1), of: String(competencies.length)})}
                        {idnumber === '' ? null : (
                            <> · <span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{idnumber}</bdi></>
                        )}
                    </p>
                    <HeadButtons {...props} />
                </div>
                <h3 ref={nameRef} tabIndex={-1} className="local-dimensions-hubv2-name">{shortname}</h3>
                {place.length === 0 ? null : (
                    <p className="local-dimensions-hubv2-place local-dimensions-plans-lives">
                        <span className="visually-hidden">{labels.hubv2_path}: </span>
                        <bdi>{place[0]}</bdi>
                        {place.length > 1 ? <> › <bdi>{place[1]}</bdi></> : null}
                    </p>
                )}
            </section>
            <PanelUsage labels={labels} state={usage} coursecount={null} chosen={list} onChoose={actions.list}
                onWindow={actions.window} onRetry={actions.retryUsage} asrows={asrows} astable={astable} nameRef={nameRef} />
            {actionState('remove', competencyItem(detail, id)) === 'enabled' ? (
                <IfLeaves labels={labels} active={counts.active} complete={counts.complete} putback={canputback} />
            ) : null}
        </>
    );
};

export default CompetencyPanel;
