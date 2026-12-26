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
 * "Set the rule": when the children of a competency complete it, and what happens then.
 *
 * The rule is read first, then what it does, then the points. Everything waits for "Save changes", and what was typed stays until
 * it is stored: over a refusal, over a server that does not answer, and over what somebody else changed meanwhile, which is shown
 * before it is written over. What is wrong is said on its field at the press, and the focus goes to the first; the words go as
 * the field is mended.
 *
 * The points are text fields: a number field answers nothing for a text it cannot read, which would be taken for 0, and the mouse's
 * wheel changes it.
 *
 * What the children give is drawn at each key, in sight in the footer however many they are, and said once a field is left. One
 * line says what the window does; it lives as long as the window, since words put in the page with the element that announces them
 * are often not read.
 *
 * Each child's row is drawn by itself: there may be hundreds, and a key changes one.
 *
 * @module     local_dimensions/hubv2/RuleWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {memo, useCallback, useEffect, useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {notifyError} from './amd';
import {useAskToLeave} from './askleave';
import {PATIENCE, closing} from './formphase';
import type {Phase} from './formphase';
import {
    OUTCOME, POINTS, carryDraft, changesRule, configOf, erases, faults, isEdited, openDraft, sumOf, unlisted,
} from './rulefacts';
import type {Draft, Faults, RuleConfig} from './rulefacts';
import {valuesOf, weakDefault} from './scalefacts';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import type {ScaleValue} from './types';
import type {RuleReading, SaveEnd} from './userule';
import Window from './Window';

/** The window's props. */
export type RuleWindowProps = {
    labels: Labels,
    // The competency's name.
    name: string,
    // Core's rules, by class and name.
    modules: {type: string, name: string}[],
    // The values of the structure's scale.
    scale: ScaleValue[],
    // Read the rule and the children there are; null when they cannot be read.
    onRead: () => Promise<RuleReading | null>,
    // Store the rule over what the window shows; null once it is stored, or once the window is no more.
    onSave: (config: RuleConfig, over: RuleReading) => Promise<SaveEnd | null>,
    onClose: () => void,
    onLostFocus: () => void,
};

/** What the window holds once it was read. */
type View = {
    reading: RuleReading,
    // What the fields held as they were read, and what they hold now.
    opened: Draft,
    draft: Draft,
    // The children the rule does not list.
    fresh: number[],
    // What somebody changed meanwhile: those that are children no more; null when nobody did.
    went: string[] | null,
};

/** The field a mistake is told on: the points needed, or a child's. */
type FieldKey = 'needed' | number;

/** The rows drawn while the children are on their way. */
const SKELETON = ['rule', 'needed', 'one', 'two', 'three', 'four'];

/** What a rule does, in the order it is offered: core's word for each. */
const EFFECTS = [
    {value: OUTCOME.evidence, label: 'tool_lp:competencyoutcome_evidence'},
    {value: OUTCOME.recommend, label: 'tool_lp:competencyoutcome_recommend'},
    {value: OUTCOME.complete, label: 'tool_lp:competencyoutcome_complete'},
];

/**
 * The fields with a mistake, in the order they stand.
 *
 * @param {object} wrong The mistakes.
 * @returns {Array} The fields.
 */
const fieldsOf = (wrong: Faults): FieldKey[] => [...(wrong.needed ? ['needed' as const] : []), ...wrong.points];

/**
 * A child's points and whether it is required. What is wrong with them has a line of its own, under the field, which keeps its
 * place.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The row.
 */
const ChildRow = memo(({labels, id, child, name, isfresh, points, required, wrong, locked, onPoints, onRequired, onLeave}: {
    labels: Labels, id: string, child: number, name: string, isfresh: boolean, points: string, required: boolean, wrong: boolean,
    locked: boolean, onPoints: (child: number, text: string) => void, onRequired: (child: number, on: boolean) => void,
    onLeave: () => void,
}): ReactNode => (
    <>
        <tr className={wrong ? 'local-dimensions-hubv2-rulerow-wrong' : undefined}>
            <th scope="row">
                <span>{name}</span>
                {isfresh ? (
                    <span className="local-dimensions-hubv2-status local-dimensions-hubv2-status--info">
                        {labels.hubv2_rule_new}
                    </span>
                ) : null}
            </th>
            <td>
                <span className="local-dimensions-hubv2-ruleword" aria-hidden="true">{labels['tool_lp:points']}</span>
                <input id={id} type="text" dir="ltr" inputMode="numeric" autoComplete="off" value={points} readOnly={locked}
                    className={wrong ? 'form-control is-invalid' : 'form-control'} aria-invalid={wrong ? true : undefined}
                    aria-label={fill(labels['tool_lp:pointsgivenfor'], name)} aria-describedby={wrong ? `${id}-wrong` : undefined}
                    onChange={(event) => onPoints(child, event.target.value)} onBlur={onLeave} />
            </td>
            <td>
                <label className="local-dimensions-hubv2-rulecheck">
                    <span className="local-dimensions-hubv2-ruleword" aria-hidden="true">{labels['core:required']}</span>
                    <input type="checkbox" className="form-check-input" checked={required}
                        aria-label={fill(labels['tool_lp:aisrequired'], name)}
                        onChange={(event) => onRequired(child, event.target.checked)} />
                </label>
            </td>
        </tr>
        {wrong ? (
            <tr>
                <td colSpan={2} id={`${id}-wrong`} className="local-dimensions-hubv2-rulewrong">
                    {labels.hubv2_rule_fault_points}
                </td>
                <td />
            </tr>
        ) : null}
    </>
));
ChildRow.displayName = 'ChildRow';

/**
 * What the children give beside what is needed.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words, nothing while a field holds no number.
 */
const Sum = ({labels, id, draft}: {labels: Labels, id: string, draft: Draft}): ReactNode => {
    const words = sumWords(labels, draft);
    const sum = sumOf(draft);
    if (words === '' || !sum) {
        return null;
    }
    const isshort = sum.gives < sum.needed;
    return (
        <span id={id} className={isshort ? 'local-dimensions-hubv2-rulesum local-dimensions-hubv2-rulesum--short'
            : 'local-dimensions-hubv2-rulesum'} data-region="rule-sum">
            {isshort ? <i className="fa fa-triangle-exclamation" aria-hidden="true" /> : null}
            {words}
        </span>
    );
};

/**
 * The same in words.
 *
 * @param {object} labels The labels.
 * @param {object} draft The draft.
 * @returns {string} The words, '' for a rule without points and while a field holds no number.
 */
const sumWords = (labels: Labels, draft: Draft): string => {
    const sum = draft.rule === POINTS ? sumOf(draft) : null;
    return sum ? fillObject(labels.hubv2_rule_sum, {gives: String(sum.gives), needed: String(sum.needed)}) : '';
};

/**
 * The window's buttons, after what the children give. What a button says that it does nothing is said and not done with `disabled`,
 * which would drop the focus.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The foot.
 */
const Foot = ({labels, sumid, phase, status, draft, ready, onCancel, onCommit}: {
    labels: Labels, sumid: string, phase: Phase, status: string,
    // What to tell the sum of, null for none.
    draft: Draft | null,
    ready: boolean, onCancel: () => void, onCommit: () => void,
}): ReactNode => (
    <>
        {draft && phase !== 'unanswered' ? <Sum labels={labels} id={sumid} draft={draft} /> : null}
        <span className={phase === 'unanswered' ? 'local-dimensions-hubv2-window-status' : 'visually-hidden'} role="status">
            {status}
        </span>
        <button type="button" className="btn btn-outline-secondary" aria-disabled={phase === 'saving' ? true : undefined}
            onClick={onCancel}>
            {labels['core:cancel']}
        </button>
        <button type="button" className="btn btn-primary" aria-disabled={ready ? undefined : true} onClick={onCommit}>
            {phase === 'saving' || phase === 'unanswered'
                ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
            {labels['core:savechanges']}
        </button>
    </>
);

/**
 * What somebody else changed meanwhile, which takes the focus as it comes.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The note, nothing when nobody did.
 */
const Changed = ({labels, id, went}: {labels: Labels, id: string, went: string[] | null}): ReactNode => (went === null ? null : (
    <div id={id} tabIndex={-1} className="local-dimensions-hubv2-dialog-note local-dimensions-hubv2-rulechanged"
        data-region="rule-changed">
        <i className="fa fa-triangle-exclamation" aria-hidden="true" />
        <div>
            <p className="mb-0">{labels.hubv2_rule_changed}</p>
            {went.length > 0 ? <p className="mb-0">{fill(labels.hubv2_rule_left, went.join(', '))}</p> : null}
        </div>
    </div>
));

/** The words of what saving takes away. */
const LOSSES = {rule: 'hubv2_rule_erases', points: 'hubv2_rule_erasespoints'};

/**
 * Whether "Save changes" has anything to do.
 *
 * @param {object|null} view What the window holds.
 * @returns {boolean} Whether it has. Without children there is no rule to have but none.
 */
const canSave = (view: View | null): boolean => {
    if (!view) {
        return false;
    }
    const {draft, reading: {children, rule}} = view;
    return (children.length > 0 || draft.rule === '') && changesRule(draft, children, rule);
};

/**
 * A note in the warning's tone.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The note.
 */
const Note = ({children}: {children: ReactNode}): ReactNode => (
    <div className="local-dimensions-hubv2-dialog-note">
        <i className="fa fa-triangle-exclamation" aria-hidden="true" />
        <div>{children}</div>
    </div>
);

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const RuleWindow = (props: RuleWindowProps): ReactNode => {
    const {labels, name, modules, scale, onRead, onSave, onClose, onLostFocus} = props;
    const id = useId();
    const [phase, setPhase] = useState<Phase>('loading');
    const [failed, setFailed] = useState(false);
    const [view, setView] = useState<View | null>(null);
    const [refusal, setRefusal] = useState('');
    // The fields whose mistake is told, from the press on "Save changes" until each is mended.
    const [told, setTold] = useState<FieldKey[]>([]);
    const [status, setStatus] = useState('');
    // Where the focus goes once what was found is drawn: another object for another press.
    const [aim, setAim] = useState<{id: string} | null>(null);
    const latest = useRef({view, phase, onRead});
    latest.current = {view, phase, onRead};
    const asking = useRef(false);
    const question = useAskToLeave(labels);
    const patience = useRef(0);
    const refused = useRef<HTMLDivElement>(null);
    useEffect(() => () => window.clearTimeout(patience.current), []);

    /**
     * Read the rule, for the first time or again after it could not be.
     *
     * @returns {void}
     */
    const read = useCallback((): void => {
        setFailed(false);
        setStatus(labels.hubv2_form_loading);
        latest.current.onRead().then((reading) => {
            if (!reading) {
                setFailed(true);
                setStatus(labels.hubv2_rule_unread);
                return null;
            }
            const draft = openDraft(reading.rule, reading.children);
            setView({reading, opened: draft, draft, fresh: unlisted(reading.rule, reading.children), went: null});
            setPhase('ready');
            setStatus(reading.children.length > 0 ? labels.hubv2_form_ready : labels.central_rule_nochildren);
            return null;
        }).catch(notifyError);
    }, [labels]);
    // Once, as the window opens: read again, it would take what was typed.
    useEffect(read, []);

    useEffect(() => {
        if (aim) {
            document.getElementById(aim.id)?.focus();
        }
    }, [aim]);

    // What went wrong stands over the fields, which may have been scrolled.
    useEffect(() => {
        refused.current?.scrollIntoView?.({block: 'nearest'});
    }, [refusal]);

    /**
     * Change the draft, unless it is being saved: what is typed then would be in no save.
     *
     * @param {Function} next From the draft to the next.
     * @returns {void}
     */
    const change = useCallback((next: (draft: Draft) => Draft): void => {
        const {view: now, phase: at} = latest.current;
        if (!now || at !== 'ready') {
            return;
        }
        const draft = next(now.draft);
        // Two of them may come before either is drawn.
        latest.current = {...latest.current, view: {...now, draft}};
        setView(latest.current.view);
        const wrong = fieldsOf(faults(draft));
        setTold((fields) => (fields.every((field) => wrong.includes(field)) ? fields
            : fields.filter((field) => wrong.includes(field))));
    }, []);
    const onPoints = useCallback((child: number, text: string): void =>
        change((draft) => ({...draft, points: {...draft.points, [child]: text}})), [change]);
    const onRequired = useCallback((child: number, on: boolean): void =>
        change((draft) => ({...draft, required: {...draft.required, [child]: on}})), [change]);
    /**
     * Say what the children give, once a field is left.
     *
     * @returns {void}
     */
    const onLeave = useCallback((): void => {
        const {view: now, phase: at} = latest.current;
        const words = now && at === 'ready' ? sumWords(labels, now.draft) : '';
        if (words !== '' && isEdited(now?.opened as Draft, now?.draft as Draft)) {
            setStatus(words);
        }
    }, [labels]);

    const ready = phase === 'ready' && canSave(view);

    /**
     * Take how a save ended, when it did not store the rule.
     *
     * @param {object} end How.
     * @returns {void}
     */
    const takeEnd = (end: SaveEnd): void => {
        setPhase('ready');
        setStatus('');
        if (end.kind === 'told') {
            setRefusal(end.words);
            return;
        }
        const {reading: now} = end;
        setView((before) => {
            const {draft: typed, reading: seen, fresh} = before as View;
            const {draft: next, came, went} = carryDraft(typed, seen.children, now.children);
            const here = new Set(now.children.map((child) => child.id));
            return {
                reading: now, opened: openDraft(now.rule, now.children), draft: next,
                fresh: [...fresh.filter((child) => here.has(child)), ...came], went: went.map((child) => child.shortname),
            };
        });
        setAim({id: `${id}-changed`});
    };

    /**
     * Save, once; or say what is wrong, on each field, and go to the first.
     *
     * @returns {void}
     */
    const commit = (): void => {
        if (!ready || !view) {
            return;
        }
        const {draft, reading} = view;
        const wrong = fieldsOf(faults(draft));
        setTold(wrong);
        if (wrong.length > 0) {
            setAim({id: `${id}-${wrong[0]}`});
            return;
        }
        setPhase('saving');
        setStatus(labels.hubv2_form_saving);
        setRefusal('');
        setView((now) => now && {...now, went: null});
        patience.current = window.setTimeout(() => {
            setPhase('unanswered');
            setStatus(labels.hubv2_form_unanswered);
        }, PATIENCE);
        onSave(configOf(draft, reading.children, reading.rule), reading).then((end) => {
            window.clearTimeout(patience.current);
            if (end) {
                takeEnd(end);
            }
            return null;
        }).catch(notifyError);
    };

    /**
     * Take a wish to close: Escape, the cross or Cancel. It asks first when something would be lost, or is not known.
     *
     * @returns {void}
     */
    const dismiss = (): void => {
        const answer = closing(phase, asking.current, view !== null && isEdited(view.opened, view.draft));
        if (answer === 'close') {
            onClose();
        } else if (answer !== 'stay') {
            asking.current = true;
            question.ask(answer === 'askunanswered').then((leave) => (leave ? onClose() : undefined)).finally(() => {
                asking.current = false;
            }).catch(notifyError);
        }
    };

    const loss = view ? erases(view.draft, view.reading.rule) : null;
    const frame = (
        <Window labels={labels} title={fill(labels.hubv2_rule_title, name)} busy={phase === 'saving'} fits onDismiss={dismiss}
            onLostFocus={onLostFocus} warning={loss ? labels[LOSSES[loss]] : null} foot={(
                <Foot labels={labels} sumid={`${id}-sum`} phase={phase} status={status} ready={ready} onCancel={dismiss}
                    onCommit={commit} draft={view && view.reading.children.length > 0 ? view.draft : null} />
            )}>
            {refusal ? <div ref={refused} className="alert alert-danger" role="alert">{refusal}</div> : null}
            <Changed labels={labels} id={`${id}-changed`} went={view?.went ?? null} />
            {failed ? (
                <div className="local-dimensions-hubv2-rulefailed">
                    <p className="mb-0">{labels.hubv2_rule_unread}</p>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={read}>
                        {labels.hubv2_insights_retry}
                    </button>
                </div>
            ) : null}
            {!failed && !view ? <Skeleton /> : null}
            {view ? (
                <Fields labels={labels} id={id} view={view} modules={modules} scale={scale} told={told}
                    locked={phase === 'unanswered'} onChange={change} onPoints={onPoints} onRequired={onRequired}
                    onLeave={onLeave} />
            ) : null}
        </Window>
    );
    return <>{frame}{question.layer}</>;
};

/**
 * What stands in the fields' place while the rule is on its way.
 *
 * @returns {ReactNode} The rows.
 */
const Skeleton = (): ReactNode => (
    <div className="local-dimensions-sk local-dimensions-hubv2-window-sk" aria-hidden="true">
        {SKELETON.map((row) => (
            <span key={row} className="local-dimensions-hubv2-window-skrow">
                <span className="local-dimensions-hubv2-window-sklabel">
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
                </span>
                <span className="local-dimensions-sk-block local-dimensions-hubv2-window-skfield" />
            </span>
        ))}
    </div>
);

/** The props of the fields. */
type FieldsProps = {
    labels: Labels, id: string, view: View, modules: {type: string, name: string}[], scale: ScaleValue[], told: FieldKey[],
    // Whether the fields look as they are while a save is out: a short one would have them all blink.
    locked: boolean, onChange: (next: (draft: Draft) => Draft) => void, onPoints: (child: number, text: string) => void,
    onRequired: (child: number, on: boolean) => void, onLeave: () => void,
};

/**
 * The points needed, over the table with what each child gives.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The fields.
 */
const Points = ({labels, id, view, told, locked, onChange, onPoints, onRequired, onLeave}: FieldsProps): ReactNode => {
    const {draft, reading: {children}, fresh} = view;
    const wrong = told.includes('needed') ? faults(draft).needed : null;
    const sum = sumOf(draft);
    const needed = `${id}-needed`;
    return (
        <>
            <div className="local-dimensions-hubv2-lookfield">
                <label htmlFor={needed}>{labels.hubv2_rule_needed}</label>
                <input id={needed} type="text" dir="ltr" inputMode="numeric" autoComplete="off" value={draft.needed}
                    readOnly={locked} aria-invalid={wrong ? true : undefined}
                    className={`form-control local-dimensions-hubv2-ruleneeded${wrong ? ' is-invalid' : ''}`}
                    aria-describedby={wrong ? `${needed}-wrong` : `${id}-sum`}
                    onChange={({target: {value}}) => onChange((now) => ({...now, needed: value}))} onBlur={onLeave} />
                {wrong ? (
                    <span id={`${needed}-wrong`} className="local-dimensions-hubv2-rulewrong">
                        {wrong === 'short' && sum ? fillObject(labels.hubv2_rule_fault_short,
                            {gives: String(sum.gives), needed: String(sum.needed)}) : labels.hubv2_rule_fault_needed}
                    </span>
                ) : null}
            </div>
            {/* Boost gives a table of its own a grid, but one of this class. */}
            <table className="table-reboot local-dimensions-hubv2-ruletable">
                <thead>
                    <tr>
                        <th scope="col">{labels.hubv2_rule_child}</th>
                        <th scope="col">{labels['tool_lp:points']}</th>
                        <th scope="col">{labels['core:required']}</th>
                    </tr>
                </thead>
                <tbody>
                    {children.map((child) => (
                        <ChildRow key={child.id} labels={labels} id={`${id}-${child.id}`} child={child.id}
                            name={child.shortname} isfresh={fresh.includes(child.id)} points={draft.points[child.id] ?? ''}
                            required={draft.required[child.id] ?? false} wrong={told.includes(child.id)} locked={locked}
                            onPoints={onPoints} onRequired={onRequired} onLeave={onLeave} />
                    ))}
                </tbody>
            </table>
        </>
    );
};

/**
 * The fields: the rule, what it does, and the points.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The fields.
 */
const Fields = (props: FieldsProps): ReactNode => {
    const {labels, id, view: {draft, reading: {node, rule: stored, children}}, modules, scale, onChange} = props;
    const barren = children.length === 0;
    // The rule there is may be another plugin's, which is offered by the name it has; without children no other can be set.
    const known = modules.some(({type}) => type === stored.ruletype);
    const offered = [
        ...modules.filter(({type}) => !barren || type === stored.ruletype),
        ...(stored.ruletype && !known ? [{type: stored.ruletype, name: node.rulelabel}] : []),
    ];
    const effects = stored.ruletype && stored.ruleoutcome === OUTCOME.none
        ? [{value: OUTCOME.none, label: 'tool_lp:competencyoutcome_none'}, ...EFFECTS] : EFFECTS;
    const ruled = draft.rule !== '' && !barren;
    const weak = draft.outcome === OUTCOME.complete ? weakDefault(valuesOf(node, scale)) : null;
    return (
        <>
            <div className="local-dimensions-hubv2-rulefields">
                <div className="local-dimensions-hubv2-lookfield">
                    <label htmlFor={`${id}-rule`}>{labels.hubv2_rule_which}</label>
                    <select id={`${id}-rule`} className="form-select" value={draft.rule}
                        onChange={({target: {value}}) => onChange((now) => ({...now, rule: value}))}>
                        <option value="">{labels.managecompetencies_norule}</option>
                        {offered.map(({type, name}) => <option key={type} value={type}>{name}</option>)}
                    </select>
                </div>
                {ruled ? (
                    <div className="local-dimensions-hubv2-lookfield">
                        <label htmlFor={`${id}-then`}>{labels.hubv2_rule_then}</label>
                        <select id={`${id}-then`} className="form-select" value={draft.outcome}
                            onChange={({target: {value}}) => onChange((now) => ({...now, outcome: Number(value)}))}>
                            {effects.map(({value, label}) => <option key={value} value={value}>{labels[label]}</option>)}
                        </select>
                    </div>
                ) : null}
            </div>
            {barren ? <p className="mb-0">{labels.central_rule_nochildren}</p> : null}
            {ruled && draft.outcome === OUTCOME.none ? <Note>{labels.hubv2_rule_none}</Note> : null}
            {ruled && weak !== null ? <Note>{fill(labels.hubv2_rule_notproficient, weak)}</Note> : null}
            {ruled && draft.rule === POINTS ? <Points {...props} /> : null}
            {ruled ? <p className="local-dimensions-hubv2-rulelater">{labels.hubv2_rule_later}</p> : null}
        </>
    );
};

export default RuleWindow;
