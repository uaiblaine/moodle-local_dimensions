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
 * What the panel says of a template: where it lives, its plans, what its date does to them, its text, how the person sees it, and
 * the rest folded.
 *
 * It reads. A number is text, but for the cohorts' where there are some: for who manages the template it opens the window that
 * lists them. What is empty is not drawn; who manages the template is told of no colour and no tag, which they could set.
 *
 * @module     local_dimensions/plans/TemplatePanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId} from 'react';
import type {ReactNode} from 'react';
import {appearanceOf} from '../hubv2/appearance';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {StructureNode} from '../hubv2/types';
import {actionState, templateItem} from './commands';
import {dateNote} from './dates';
import type {PanelProps} from './Panel';
import type {TemplateDetail} from './types';

/** The panel's props, with the template. */
export type TemplatePanelProps = PanelProps & {detail: TemplateDetail, usable: boolean};

/**
 * The panel's own button: the one that hides it, or the cross of its sheet.
 *
 * @param {object} props The panel's.
 * @returns {ReactNode} The button.
 */
export const HeadButtons = ({labels, canhide, onClose, hideRef, actions}: PanelProps): ReactNode => (
    <>
        {canhide ? (
            <button ref={hideRef} type="button" data-action="hide-panel"
                className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                aria-label={labels.hubv2_panel_hide} data-dim-tip={labels.hubv2_panel_hide} onClick={actions.hide}>
                <i className="fa fa-angles-right local-dimensions-hubv2-chevron" aria-hidden="true" />
            </button>
        ) : null}
        {onClose ? (
            <button type="button" data-action="close-sheet"
                className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                aria-label={labels['core:closebuttontitle']} data-dim-tip={labels['core:closebuttontitle']} onClick={onClose}>
                <i className="fa fa-xmark" aria-hidden="true" />
            </button>
        ) : null}
    </>
);

/**
 * A colour's swatch: decorative, since its code or its verdict stands beside it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The swatch, nothing for no colour.
 */
const Swatch = ({colour}: {colour: string}): ReactNode => (colour === '' ? null
    : <span className="local-dimensions-hubv2-swatch" aria-hidden="true" style={{backgroundColor: colour}} />);

/** A folded row's props. */
type FoldProps = {
    title: string,
    // What it says while folded.
    value: ReactNode,
    // What it holds; nothing makes it a plain row, which nothing opens.
    lines: {key: string, label: string, value: ReactNode}[],
    open: boolean,
    // What the workspace knows it by, among those that are open.
    name: string,
    onFold: (name: string) => void,
};

/**
 * A section folded in one row: its title and its value, and each line of it when it is opened.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Fold = ({title, value, lines, open, name, onFold}: FoldProps): ReactNode => {
    const id = useId();
    const words = (
        <>
            <span className="local-dimensions-hubv2-fold-title">{title}</span>{' '}
            <span className="local-dimensions-hubv2-fold-value">{value}</span>
        </>
    );
    return (
        <section className="local-dimensions-hubv2-fold" aria-labelledby={`${id}-head`}>
            <h4 id={`${id}-head`} className="local-dimensions-hubv2-fold-head">
                {lines.length === 0 ? <span className="local-dimensions-hubv2-fold-row">{words}</span> : (
                    <button type="button" className="local-dimensions-hubv2-fold-row" aria-expanded={open}
                        aria-controls={`${id}-body`} onClick={() => onFold(name)}>
                        <i className={`fa ${open ? 'fa-chevron-down' : 'fa-chevron-right'} local-dimensions-hubv2-chevron`}
                            aria-hidden="true" />
                        {words}
                    </button>
                )}
            </h4>
            {open && lines.length > 0 ? (
                <dl id={`${id}-body`} className="local-dimensions-plans-lines">
                    {lines.map((line) => (
                        <div key={line.key}>
                            <dt>{line.label}</dt>
                            <dd>{line.value}</dd>
                        </div>
                    ))}
                </dl>
            ) : null}
        </section>
    );
};

/**
 * A number of the template's: how many, and of what.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The box, a button where it opens something.
 */
const Count = ({labels, count, noun, off = false, onOpen}: {
    labels: Labels,
    count: number,
    // The string of what is counted; with `_one` after it, of one.
    noun: string,
    // Whether what it opens waits, as another template is on its way.
    off?: boolean,
    onOpen: (() => void) | null,
}): ReactNode => {
    const words = (
        <>
            <span className="local-dimensions-hubv2-number-count">{count}</span>{' '}
            <span className="local-dimensions-hubv2-number-noun">{labels[count === 1 ? `${noun}_one` : noun]}</span>
        </>
    );
    return onOpen && count > 0 ? (
        <button type="button" className="local-dimensions-hubv2-number local-dimensions-hubv2-number--opens"
            aria-haspopup="dialog" aria-disabled={off ? true : undefined} onClick={off ? undefined : onOpen}>
            {words}
            <span className="visually-hidden">, {labels.hubv2_usage_opens}</span>
            <i className="fa-regular fa-window-maximize local-dimensions-hubv2-number-icon" aria-hidden="true" />
        </button>
    ) : <div className="local-dimensions-hubv2-number">{words}</div>;
};

/**
 * The template's date, and what it does to the plans.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Due = ({labels, detail}: {labels: Labels, detail: TemplateDetail}): ReactNode => {
    const {template: {duedate, duedatelong, past}, counts} = detail;
    const late = past && counts.active > 0;
    const date = past ? fill(late ? labels.hubplans_late_on : labels.hubplans_ended_on, duedatelong) : duedatelong;
    return (
        <section className="local-dimensions-hubv2-sec" data-region="template-due">
            <h4 className="local-dimensions-hubv2-sectitle">{labels.managetemplates_duedate}</h4>
            <p className={`local-dimensions-hubv2-mainfact${late ? ' local-dimensions-plans-latefact' : ''}`}>
                {late ? <i className="fa fa-triangle-exclamation me-1" aria-hidden="true" /> : null}
                {duedate === 0 ? labels.managetemplates_duedate_none : date}
            </p>
            <p className="local-dimensions-hubv2-subfact">{dateNote(labels, detail)}</p>
        </section>
    );
};

/**
 * The folded rows: the colours, the tags and how the plans behave.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The rows.
 */
const Folds = ({labels, detail, folds, actions}: TemplatePanelProps): ReactNode => {
    const {template} = detail;
    // The tags and the type are said elsewhere.
    const {value, code, colour, lines} = appearanceOf(labels, {...template, tag1: '', tag2: '', type: ''} as unknown as
        StructureNode);
    const tags = [template.tag1, template.tag2].filter((tag) => tag !== '').join(', ');
    const own = template.behaviours.filter(({isdefault}) => !isdefault).map((behaviour) => behaviour.value).join(', ');
    /**
     * A row's place among those that are open.
     *
     * @param {string} key Its key.
     * @returns {object} Whether it is open, and its key.
     */
    const fold = (key: string): Pick<FoldProps, 'open' | 'name' | 'onFold'> =>
        ({open: folds.includes(key), name: key, onFold: actions.fold});
    return (
        <>
            {lines.length > 0 || template.canmanage ? (
                <Fold title={labels.hubv2_appearance} {...fold('appearance')}
                    value={lines.length === 0 ? labels.hubv2_nocolour
                        : <><Swatch colour={colour} /><bdi dir={code ? 'ltr' : undefined}>{value}</bdi></>}
                    lines={lines.map((line) => ({key: line.key, label: line.label, value: line.colour === '' ? line.value
                        : <><Swatch colour={line.colour} /><bdi dir="ltr">{line.value}</bdi></>}))} />
            ) : null}
            {tags !== '' || template.canmanage ? (
                <Fold title={labels.hubplans_tags} {...fold('tags')} lines={[]}
                    value={tags === '' ? labels.hubv2_appearance_notset : <bdi>{tags}</bdi>} />
            ) : null}
            {template.behaviours.length > 0 ? (
                <Fold title={labels.hubplans_behaviour} {...fold('behaviour')} value={own === '' ? labels['core:default'] : own}
                    lines={template.behaviours.map((one) => ({key: one.label, label: one.label, value: one.value}))} />
            ) : null}
        </>
    );
};

/**
 * What the panel says of a template.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The sections.
 */
const TemplatePanel = (props: TemplatePanelProps): ReactNode => {
    const {labels, detail, usable, asrows, nameRef, actions} = props;
    const {template, counts} = detail;
    const {kind, contextname, contextpath} = template;
    const manages = actionState('people', templateItem(template, detail)) === 'enabled';
    return (
        <>
            <section className="local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined">
                <div className="local-dimensions-hubv2-head-top">
                    <h3 ref={nameRef} tabIndex={-1} className="local-dimensions-hubv2-kicker local-dimensions-plans-kicker">
                        {labels.hubplans_about}
                    </h3>
                    <HeadButtons {...props} />
                </div>
                <p className="local-dimensions-hubv2-place local-dimensions-plans-lives">
                    <i className={`${kind === 'system' ? 'fa fa-globe' : 'fa-regular fa-folder'} me-1`} aria-hidden="true" />
                    <span className="visually-hidden">{labels.hubv2_fw_context}: </span>
                    <bdi>{kind === 'system' ? labels['core:coresystem'] : contextpath || contextname}</bdi>
                    {template.idnumber === '' ? null : (
                        <> · <span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{template.idnumber}</bdi></>
                    )}
                </p>
            </section>
            <section className="local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec" data-region="template-numbers"
                aria-label={labels.hubplans_numbers}>
                <div className={asrows ? 'local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows'
                    : 'local-dimensions-hubv2-numbers'}>
                    <Count labels={labels} count={counts.active} noun="hubplans_activeplans" onOpen={null} />
                    <Count labels={labels} count={counts.complete} noun="hubplans_completed" onOpen={null} />
                    <Count labels={labels} count={counts.cohorts} noun="central_plans_countcohorts" off={!usable}
                        onOpen={manages ? () => actions.template('people', template.id) : null} />
                </div>
            </section>
            {template.visible ? null : (
                <section className="local-dimensions-hubv2-sec" data-region="template-hidden">
                    <h4 className="local-dimensions-hubv2-sectitle">{labels.hubv2_fw_visibility}</h4>
                    <p className="local-dimensions-hubv2-mainfact">
                        <i className="fa fa-eye-slash me-1" aria-hidden="true" />{labels.hubplans_hidden}
                    </p>
                    <p className="local-dimensions-hubv2-subfact">{labels.hubplans_hidden_note}</p>
                </section>
            )}
            <Due labels={labels} detail={detail} />
            {template.description === '' ? null : (
                <section className="local-dimensions-hubv2-sec" data-region="template-description">
                    <h4 className="local-dimensions-hubv2-sectitle">{labels.hubv2_description}</h4>
                    {/* The tab's one HTML sink: template_detail::template() ran it through format_text() in the template's own
                        context, so it is trusted server HTML. */}
                    <div className="local-dimensions-hubv2-description" dangerouslySetInnerHTML={{__html: template.description}} />
                </section>
            )}
            <section className="local-dimensions-hubv2-sec" data-region="template-seen">
                <h4 className="local-dimensions-hubv2-sectitle">{labels.hubplans_howseen}</h4>
                <p className="local-dimensions-hubv2-mainfact">{template.displaymode}</p>
                {template.type === '' ? null : (
                    <p className="local-dimensions-hubv2-subfact">{fill(labels.hubplans_called, template.type)}</p>
                )}
            </section>
            <Folds {...props} />
        </>
    );
};

export default TemplatePanel;
