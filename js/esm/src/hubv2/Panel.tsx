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
 * The panel beside the outline and the map: it reads. What is selected, the numbers that open their lists, how it is
 * completed, its text, its relations, and the rest folded; or the framework, when nothing is selected. During a move it
 * holds the move's own controls, which no item does.
 *
 * It holds no action on the item: the item itself acts (Toolbar.tsx, its menu, its keys). What is empty is not drawn, and a
 * reader's panel differs from a manager's only in what there is to say: a viewer with no access to the uses reads so in the
 * numbers' place (PanelUsage.tsx), never a zero.
 *
 * Every related competency is listed in words, each a button that goes to it; the map draws, besides, a line to each
 * (relationlines.ts). A relation is never said by the drawing alone.
 *
 * With nothing selected, each number of the framework's summary leads to where it is told: the checker or a lens. They are
 * the insights the workspace reads anyway, and a zero is not drawn.
 *
 * The checker (Checker.tsx), a lens's list (LensList.tsx) or the picks (PicksList.tsx) are the panel's whole content while one
 * of them fills it (panelstate.ts). What is selected meanwhile is described with the way back over its name.
 *
 * Last come the sections other plugins add (sections.ts), folded, one each in the order received: a definition list of
 * plain rows (a tone drawn as a status label around its text, never colour alone), a muted note and one link to a page of
 * this site in the same tab. No section draws nothing at all; a failed read says so in one muted line.
 *
 * What is unfolded, and which list is open, stay from one competency to the next: comparing neighbours is what for.
 *
 * @module     local_dimensions/hubv2/Panel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useId, useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {appearanceOf} from './appearance';
import {iconClass} from './commands';
import type {ActionId, ActionView} from './commands';
import {completionOf} from './completion';
import {useHeldFocus} from './heldfocus';
import type {HeldFocus} from './heldfocus';
import type {InsightsState, Lens} from './insights';
import {InsightsStatus} from './LensPanel';
import PanelUsage from './PanelUsage';
import {valuesOf} from './scalefacts';
import {headingId, toneClass} from './sections';
import type {SectionsState} from './sections';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import type {Framework, InsightRule, PanelSection, PathItem, ScaleValue, StructureNode, UsageKind} from './types';
import {offeredKinds} from './usage';
import type {UsageState} from './usage';

/** The panel's id, which its divider names. */
export const PANEL_ID = 'local-dimensions-hubv2-panel';

/** The selection's related competencies, and where their reading stands. */
export type RelatedState = {status: 'loading' | 'ready' | 'failed', items: PathItem[]};

/** What the panel's buttons do; none acts on the item. */
export type PanelActions = {
    // An action of the move in progress.
    run: (id: ActionId) => void,
    reveal: (item: PathItem) => void,
    // Show the selected competency in the tree and on the map.
    locate: () => void,
    hide: () => void,
    fold: (key: string) => void,
    // Open a kind's list under the numbers, or close it with null; open the window on a kind.
    list: (kind: UsageKind | null) => void,
    window: (kind: UsageKind) => void,
    check: () => void,
    lens: (lens: Lens) => void,
    retryUsage: () => void,
    retryRelated: () => void,
    retryInsights: () => void,
    // Read the companion sections of the selection again.
    retrySections: () => void,
};

/** A way back over the name of what is described; the number is left out where the words have it. */
export type BackProps = {words: string, count?: number, onBack: () => void};

/** The panel's props. */
export type PanelProps = {
    labels: Labels,
    framework: Framework,
    node: StructureNode | null,
    // The names of its ancestors, root first.
    path: string[],
    usage: UsageState,
    // The kind whose list was opened last, and the sections unfolded.
    list: UsageKind | null,
    folds: string[],
    related: RelatedState,
    insights: InsightsState,
    // Whether a lens is on, whose legend tells when they cannot be read.
    lenson: boolean,
    moving: StructureNode | null,
    // The registry's actions on the move in progress.
    moveactions: ActionView[],
    actions: PanelActions,
    // Whether the panel can be hidden now: not as a sheet, nor during a move, whose buttons live here.
    canhide: boolean,
    // Puts down the sheet it is drawn in; left out at the workspace's side.
    onClose?: () => void,
    // How its width draws the numbers and the list under them (panelwidth.ts).
    asrows: boolean,
    astable: boolean,
    // What the workspace gives the focus to.
    nameRef: RefObject<HTMLHeadingElement | null>,
    hideRef: RefObject<HTMLButtonElement | null>,
    summaryRef: RefObject<HTMLHeadingElement | null>,
    // What fills the panel, the checker, a lens's list or the picks, and the panel's name meanwhile.
    filled?: {label: string, content: ReactNode} | null,
    // The way back to what filled the panel before what is selected: its words, a number after them, and what goes back.
    back?: BackProps | null,
    // Notes the focus in the panel, for when what has it goes.
    held?: HeldFocus,
    // The selected competency's companion sections (sections.ts); absent or idle draws nothing.
    sections?: SectionsState,
};

/**
 * A label and its value, in the panel's two-column list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The pair.
 */
const Pair = ({label, children}: {label: string, children: ReactNode}): ReactNode => (
    <>
        <dt className="local-dimensions-hubv2-kv-label">{label}</dt>
        <dd className="local-dimensions-hubv2-kv-value">{children}</dd>
    </>
);

/**
 * A colour's swatch: decorative, since its code or its verdict stands beside it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The swatch, nothing for no colour.
 */
const Swatch = ({colour}: {colour: string}): ReactNode => (colour === '' ? null : (
    <span className="local-dimensions-hubv2-swatch" aria-hidden="true" style={{backgroundColor: colour}} />
));

/** A folded row's props. */
type FoldProps = {
    title: string,
    // What it says while folded.
    value: ReactNode,
    open: boolean,
    onToggle: () => void,
    // The id of its heading, and what other code finds the section by.
    headingid?: string,
    region?: string,
    regionkey?: string,
    // What it holds; none makes it a plain row, which nothing opens.
    children: ReactNode,
};

/**
 * A section folded in one row: its title and its value, and the rest when it is opened.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Fold = ({title, value, open, onToggle, headingid, region, regionkey, children}: FoldProps): ReactNode => {
    const id = useId();
    const heading = headingid ?? `${id}-heading`;
    const words = (
        <>
            <span className="local-dimensions-hubv2-fold-title">{title}</span>{' '}
            <span className="local-dimensions-hubv2-fold-value">{value}</span>
        </>
    );
    return (
        <section className="local-dimensions-hubv2-fold" data-region={region} data-key={regionkey} aria-labelledby={heading}>
            <h4 id={heading} className="local-dimensions-hubv2-fold-head">
                {children === null ? <span className="local-dimensions-hubv2-fold-row">{words}</span> : (
                    <button type="button" className="local-dimensions-hubv2-fold-row" aria-expanded={open}
                        aria-controls={`${id}-body`} onClick={onToggle}>
                        <i className={`fa ${open ? 'fa-chevron-down' : 'fa-chevron-right'} local-dimensions-hubv2-chevron`}
                            aria-hidden="true" />
                        {words}
                    </button>
                )}
            </h4>
            {open && children !== null ? (
                <div id={`${id}-body`} className="local-dimensions-hubv2-fold-body">{children}</div>
            ) : null}
        </section>
    );
};

/**
 * The cross of the panel's sheet.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
export const SheetCross = ({labels, onClose}: {labels: Labels, onClose: () => void}): ReactNode => (
    <button type="button" data-action="close-sheet"
        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
        aria-label={labels['core:closebuttontitle']} data-dim-tip={labels['core:closebuttontitle']} onClick={onClose}>
        <i className="fa fa-xmark" aria-hidden="true" />
    </button>
);

/**
 * The panel's head: the kind and the ID number, the name, where it belongs, and the panel's own two buttons.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The head.
 */
const Head = ({
    labels, joined = false, eyebrow, idnumber, name, nameRef, hideRef, canhide, onHide, onClose, onLocate, children,
}: {
    labels: Labels,
    // The numbers stand right under it, with no line between.
    joined?: boolean,
    eyebrow: string,
    idnumber: string,
    name: string,
    nameRef: RefObject<HTMLHeadingElement | null>,
    hideRef: RefObject<HTMLButtonElement | null>,
    canhide: boolean,
    onHide: () => void,
    onClose?: () => void,
    onLocate?: () => void,
    children: ReactNode,
}): ReactNode => (
    <section className={joined
        ? 'local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined'
        : 'local-dimensions-hubv2-sec local-dimensions-hubv2-head'}>
        <div className="local-dimensions-hubv2-head-top">
            <p className="local-dimensions-hubv2-kicker">
                {eyebrow}
                {idnumber ? (
                    <> · <span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{idnumber}</bdi></>
                ) : null}
            </p>
            {onLocate ? (
                <button type="button" className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                    aria-label={labels.hubv2_panel_locate} data-dim-tip={labels.hubv2_panel_locate} onClick={onLocate}>
                    <i className="fa fa-crosshairs" aria-hidden="true" />
                </button>
            ) : null}
            {canhide ? (
                <button ref={hideRef} type="button" data-action="hide-panel"
                    className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                    aria-label={labels.hubv2_panel_hide} data-dim-tip={labels.hubv2_panel_hide} onClick={onHide}>
                    <i className="fa fa-angles-right local-dimensions-hubv2-chevron" aria-hidden="true" />
                </button>
            ) : null}
            {onClose ? <SheetCross labels={labels} onClose={onClose} /> : null}
        </div>
        <h3 ref={nameRef} tabIndex={-1} className="local-dimensions-hubv2-name">{name}</h3>
        <p className="local-dimensions-hubv2-place">{children}</p>
    </section>
);

/**
 * A text written with the site's editor.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section, nothing for no text.
 */
const Description = ({labels, html}: {labels: Labels, html: string}): ReactNode => (html === '' ? null : (
    <section className="local-dimensions-hubv2-sec">
        <h4 className="local-dimensions-hubv2-sectitle">{labels.hubv2_description}</h4>
        {/* The one HTML sink of the canvas, for a competency's text and the framework's: helper::structure_nodes() and
            hub_map::framework_facts() ran each through format_text() in the framework's context, so it is trusted server
            HTML. */}
        <div className="local-dimensions-hubv2-description" dangerouslySetInnerHTML={{__html: html}} />
    </section>
));

/**
 * A scale folded: its name and how many values it has, then each with its marks. Without known values, its name alone.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row, nothing without a scale.
 */
const ScaleFold = ({labels, name, values, open, onToggle}: {
    labels: Labels,
    name: string,
    values: ScaleValue[],
    open: boolean,
    onToggle: () => void,
}): ReactNode => {
    if (name === '') {
        return null;
    }
    const words = labels[values.length === 1 ? 'hubv2_scale_values_one' : 'hubv2_scale_values'];
    return (
        <Fold title={labels.hubv2_scale} open={open} onToggle={onToggle}
            value={values.length === 0 ? name : fillObject(words, {name, count: String(values.length)})}>
            {values.length === 0 ? null : (
                <ul className="local-dimensions-hubv2-scalevalues list-unstyled mb-0">
                    {values.map((value) => (
                        <li key={value.id}>
                            <span className="local-dimensions-hubv2-scalevalue">{value.name}</span>
                            {value.proficient ? (
                                <span className="local-dimensions-hubv2-status local-dimensions-hubv2-status--success">
                                    {labels.central_frameworks_scaleproficient}
                                </span>
                            ) : null}
                            {value.isdefault ? (
                                <span className="local-dimensions-hubv2-status">{labels.central_frameworks_scaledefault}</span>
                            ) : null}
                        </li>
                    ))}
                </ul>
            )}
        </Fold>
    );
};

/**
 * The framework's summary: the numbers that lead somewhere, each a button that goes there.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Summary = ({labels, insights, lenson, actions, summaryRef}: {
    labels: Labels,
    insights: InsightsState,
    lenson: boolean,
    actions: PanelActions,
    summaryRef: RefObject<HTMLHeadingElement | null>,
}): ReactNode => {
    const numbers = insights.index?.answer.summary;
    const rows = numbers ? [
        {key: 'hubv2_goto_findings', count: numbers.findings, lens: null},
        {key: 'hubv2_goto_rules', count: numbers.withrule, lens: 'rules' as const},
        {key: 'hubv2_goto_relations', count: numbers.relations, lens: 'relations' as const},
    ].filter((row) => row.count > 0) : null;
    return (
        <section className="local-dimensions-hubv2-sec">
            <h4 ref={summaryRef} tabIndex={-1} className="local-dimensions-hubv2-sectitle">{labels.hubv2_summary_title}</h4>
            {rows ? (
                <ul className="local-dimensions-hubv2-gotos list-unstyled mb-0">
                    {rows.map((row) => (
                        <li key={row.key}>
                            <button type="button" className="local-dimensions-hubv2-goto"
                                onClick={() => (row.lens ? actions.lens(row.lens) : actions.check())}>
                                <span className="local-dimensions-hubv2-goto-count">{row.count}</span>{' '}
                                <span className="local-dimensions-hubv2-goto-words">{fillCount(labels, row.key, row.count)}</span>
                                <i className="fa fa-chevron-right local-dimensions-hubv2-chevron" aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
            {rows && rows.length === 0 ? <p className="text-muted small mb-0">{labels.hubv2_goto_none}</p> : null}
            <InsightsStatus labels={labels} state={insights} onRetry={actions.retryInsights} headingRef={summaryRef} quiet
                told={lenson} />
        </section>
    );
};

/**
 * The move mode's controls: what to do next, and the move's own actions (top level, cancel).
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const MoveSection = ({labels, moving, views, run}: {
    labels: Labels,
    moving: StructureNode,
    views: ActionView[],
    run: (id: ActionId) => void,
}): ReactNode => (
    <section className="local-dimensions-hubv2-sec local-dimensions-hubv2-movesec">
        <p className="mb-2">{fill(labels.hubv2_movepick, moving.shortname)}</p>
        <div className="local-dimensions-hubv2-actions d-flex flex-wrap gap-2">
            {views.map((view, index) => (
                <button key={view.spec.id} type="button" onClick={() => run(view.spec.id)}
                    className={index === 0 ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline-secondary'}>
                    <i className={`${iconClass(view.spec)} me-1`} aria-hidden="true" />{labels[view.spec.label]}
                </button>
            ))}
        </div>
    </section>
);

/**
 * One section another plugin adds, folded: its first value in the row, then its rows, its note and its link, every text
 * plain.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const CompanionSection = ({section, open, onToggle}: {
    section: PanelSection,
    open: boolean,
    onToggle: () => void,
}): ReactNode => (
    <Fold title={section.title} value={section.rows[0]?.value ?? ''} open={open} onToggle={onToggle}
        headingid={headingId(section.key)} region="companion-section" regionkey={section.key}>
        {section.rows.length === 0 && !section.note && !section.linkurl ? null : (
            <>
                {section.rows.length > 0 ? (
                    <dl className="local-dimensions-hubv2-kv mb-0">
                        {section.rows.map((row, index) => (
                            <Pair key={index} label={row.label}>
                                {row.tone ? <span className={toneClass(row.tone)}>{row.value}</span> : row.value}
                            </Pair>
                        ))}
                    </dl>
                ) : null}
                {section.note ? <p className="text-muted small mb-0">{section.note}</p> : null}
                {section.linkurl ? (
                    <a className="btn btn-link btn-sm p-0 text-start" href={section.linkurl}>{section.linklabel}</a>
                ) : null}
            </>
        )}
    </Fold>
);

/**
 * The companion sections of the selection, in the order received; a failed read is one muted line, with the way to
 * read them again.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The sections, the line, or nothing.
 */
const CompanionSections = ({labels, state, folds, onToggle, onRetry, nameRef}: {
    labels: Labels,
    state?: SectionsState,
    folds: string[],
    onToggle: (key: string) => void,
    onRetry: () => void,
    nameRef: RefObject<HTMLHeadingElement | null>,
}): ReactNode => {
    const held = useHeldFocus(() => nameRef.current);
    if (!state) {
        return null;
    }
    if (state.status === 'failed') {
        return (
            <div className="local-dimensions-hubv2-sec local-dimensions-hubv2-failed" data-region="companion-sections-failed"
                role="status" {...held}>
                <p className="text-muted mb-0">{labels.hubv2_sections_failed}</p>
                <button type="button" className="btn btn-link btn-sm p-0" onClick={onRetry}>{labels.hubv2_insights_retry}</button>
            </div>
        );
    }
    return state.sections.map((section) => {
        const key = `companion:${section.key}`;
        return <CompanionSection key={section.key} section={section} open={folds.includes(key)} onToggle={() => onToggle(key)} />;
    });
};

/**
 * The related competencies: each a button that goes to it, then where it is.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section, nothing when there is none.
 */
const Related = ({labels, related, actions, nameRef}: {
    labels: Labels,
    related: RelatedState,
    actions: PanelActions,
    nameRef: RefObject<HTMLElement | null>,
}): ReactNode => {
    const title = useRef<HTMLHeadingElement>(null);
    // The button that tries again goes with what it brings, a link with a list that has changed: the title takes the focus,
    // or the panel's name when nothing is related.
    const held = useHeldFocus(() => title.current ?? nameRef.current);
    if (related.status !== 'failed' && related.items.length === 0) {
        return null;
    }
    const [before, after = ''] = (labels.hubv2_related_in || '').split('{$a}');
    return (
        <section className="local-dimensions-hubv2-sec" data-region="related" {...held}>
            <h4 ref={title} tabIndex={-1} className="local-dimensions-hubv2-sectitle">{labels.hubv2_lens_related}</h4>
            {related.status === 'failed' ? (
                <div className="local-dimensions-hubv2-failed" role="status">
                    <p className="mb-0">{labels.hubv2_related_failed}</p>
                    <button type="button" className="btn btn-link btn-sm p-0 text-start" onClick={actions.retryRelated}>
                        {labels.hubv2_insights_retry}
                    </button>
                </div>
            ) : (
                <ul className="local-dimensions-hubv2-related list-unstyled mb-0">
                    {related.items.map((item) => (
                        <li key={item.id}>
                            <button type="button" className="btn btn-link btn-sm p-0 text-start"
                                onClick={() => actions.reveal(item)}>
                                <bdi>{item.shortname}</bdi>
                            </button>
                            {item.path ? <span className="text-muted"> {before}<bdi>{item.path}</bdi>{after}</span> : null}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};

/**
 * How the competency is completed.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Completion = ({labels, node, known, values}: {
    labels: Labels, node: StructureNode, known: InsightRule | null, values: ScaleValue[],
}): ReactNode => {
    const {main, more, never} = completionOf(labels, node, known, values);
    return (
        <section className="local-dimensions-hubv2-sec" data-region="completion">
            <h4 className="local-dimensions-hubv2-sectitle">{labels.hubv2_done}</h4>
            <p className="local-dimensions-hubv2-mainfact">{main}</p>
            {more.length > 0 ? (
                <div>{more.map((line) => <p key={line} className="local-dimensions-hubv2-subfact">{line}</p>)}</div>
            ) : null}
            {never ? (
                <p className="local-dimensions-hubv2-status local-dimensions-hubv2-status--warning mb-0">
                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />{labels.hubv2_lens_rule_cannotfire}
                </p>
            ) : null}
        </section>
    );
};

/**
 * The appearance, folded: what its colours give, or its tags; a manager is told when nothing is set, a reader could do
 * nothing about it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row, or nothing.
 */
const AppearanceFold = ({labels, node, open, onToggle}: {
    labels: Labels,
    node: StructureNode,
    open: boolean,
    onToggle: () => void,
}): ReactNode => {
    const {value, code, colour, lines} = appearanceOf(labels, node);
    if (lines.length === 0) {
        return node.canmanage ? (
            <Fold title={labels.hubv2_appearance} value={labels.hubv2_nocolour} open={false} onToggle={onToggle}>{null}</Fold>
        ) : null;
    }
    return (
        <Fold title={labels.hubv2_appearance} open={open} onToggle={onToggle}
            value={<><Swatch colour={colour} />{code ? <bdi dir="ltr">{value}</bdi> : <bdi>{value}</bdi>}</>}>
            <dl className="local-dimensions-hubv2-kv mb-0">
                {lines.map((line) => (
                    <Pair key={line.key} label={line.label}>
                        <Swatch colour={line.colour} />
                        {line.colour ? <bdi dir="ltr">{line.value}</bdi> : line.value}
                    </Pair>
                ))}
            </dl>
        </Fold>
    );
};

/**
 * What the panel says of the framework, with nothing selected.
 *
 * @param {object} props The panel's.
 * @returns {ReactNode} The sections.
 */
const FrameworkBody = (props: PanelProps): ReactNode => {
    const {labels, framework, folds, insights, lenson, actions, canhide, onClose, nameRef, hideRef, summaryRef} = props;
    const terms = framework.taxonomies;
    return (
        <>
            <Head labels={labels} eyebrow={labels.central_browseframeworks_framework} idnumber={framework.idnumber}
                name={framework.shortname} nameRef={nameRef} hideRef={hideRef} canhide={canhide} onHide={actions.hide}
                onClose={onClose}>
                <i className={`fa ${framework.visible ? 'fa-eye' : 'fa-eye-slash'} me-1`} aria-hidden="true" />
                <span className="visually-hidden">{labels.hubv2_fw_visibility}: </span>
                <span data-region="framework-visibility" title={framework.visible ? undefined : labels.hubv2_fw_hiddentip}>
                    {framework.visible ? labels['tool_lp:visible'] : labels.hubv2_fw_hidden}
                </span>
                {' · '}
                <span className="visually-hidden">{labels.hubv2_fw_context}: </span>
                <bdi>{framework.contextname}</bdi>
            </Head>
            <Description labels={labels} html={framework.description ?? ''} />
            <Summary labels={labels} insights={insights} lenson={lenson} actions={actions} summaryRef={summaryRef} />
            {terms.length > 0 ? (
                <Fold title={labels.hubv2_summary_levels} value={terms.slice(0, 3).join(', ')} open={folds.includes('levels')}
                    onToggle={() => actions.fold('levels')}>
                    <dl className="local-dimensions-hubv2-kv mb-0">
                        {terms.map((term, index) => (
                            <Pair key={index} label={fill(labels.hubv2_fw_level, String(index + 1))}>{term}</Pair>
                        ))}
                    </dl>
                </Fold>
            ) : null}
            <ScaleFold labels={labels} name={framework.scale.name} values={framework.scale.values} open={folds.includes('scale')}
                onToggle={() => actions.fold('scale')} />
        </>
    );
};

/**
 * What the panel says of a competency.
 *
 * @param {object} props The panel's, with the competency.
 * @returns {ReactNode} The sections.
 */
const CompetencyBody = (props: PanelProps & {node: StructureNode}): ReactNode => {
    const {labels, framework, node, path, usage, list, folds, related, insights, actions, canhide, onClose, asrows, astable,
        nameRef, hideRef, sections} = props;
    // While the insights are read again they are of before the change, and the competency's own configuration is not.
    const known = insights.status === 'ready' ? insights.index?.rules.get(node.id) ?? null : null;
    const values = valuesOf(node, framework.scale.values);
    return (
        <>
            <Head labels={labels} joined={offeredKinds(usage.access).length > 0} eyebrow={node.taxonomy}
                idnumber={node.idnumber} name={node.shortname} nameRef={nameRef} hideRef={hideRef} canhide={canhide}
                onHide={actions.hide} onClose={onClose} onLocate={actions.locate}>
                <span className="visually-hidden">{labels.hubv2_path}: </span>
                {path.length === 0 ? labels.hubv2_rootlevel : path.map((name, index) => (
                    <Fragment key={index}>
                        {index > 0 ? <span className="local-dimensions-hubv2-pathsep"> › </span> : null}
                        <bdi>{name}</bdi>
                    </Fragment>
                ))}
            </Head>
            <PanelUsage labels={labels} state={usage} coursecount={node.coursecount} chosen={list} onChoose={actions.list}
                onWindow={actions.window} onRetry={actions.retryUsage} asrows={asrows} astable={astable} nameRef={nameRef} />
            <Completion labels={labels} node={node} known={known} values={values} />
            <Description labels={labels} html={node.description} />
            <Related labels={labels} related={related} actions={actions} nameRef={nameRef} />
            <ScaleFold labels={labels} name={node.scale} values={values} open={folds.includes('scale')}
                onToggle={() => actions.fold('scale')} />
            <AppearanceFold labels={labels} node={node} open={folds.includes('appearance')}
                onToggle={() => actions.fold('appearance')} />
            <CompanionSections labels={labels} state={sections} folds={folds} onToggle={actions.fold}
                onRetry={actions.retrySections} nameRef={nameRef} />
        </>
    );
};

/**
 * The way back to what filled the panel before the person went on to a competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
const Back = ({words, count, onBack}: BackProps): ReactNode => (
    <div className="local-dimensions-hubv2-back">
        <button type="button" className="btn btn-link btn-sm" data-action="back-to-list" onClick={onBack}>
            <i className="fa fa-arrow-left local-dimensions-hubv2-chevron" aria-hidden="true" />
            <span>{words}</span>
            {count === undefined ? null : <>{' '}<span className="local-dimensions-hubv2-count">{count}</span></>}
        </button>
    </div>
);

/**
 * The panel.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel.
 */
const Panel = (props: PanelProps): ReactNode => {
    const {labels, framework, node, moving, moveactions, actions, filled, back, held} = props;
    const label = filled ? filled.label : (node ?? framework).shortname;
    return (
        <aside id={PANEL_ID} className="local-dimensions-hubv2-panel" aria-label={label} {...held}>
            {moving ? <MoveSection labels={labels} moving={moving} views={moveactions} run={actions.run} /> : null}
            {filled ? filled.content : (
                <>
                    {back ? <Back {...back} /> : null}
                    {node ? <CompetencyBody {...props} node={node} /> : <FrameworkBody {...props} />}
                </>
            )}
        </aside>
    );
};

export default Panel;
