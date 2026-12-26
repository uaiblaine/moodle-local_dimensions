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
 * "Set appearance…": the five fields of a competency's appearance, for several at once from the bulk dock and for one from its
 * menu, beside the panel that measures how readable the colours are (the fleet Design System's contrast-panel.md, D212).
 *
 * Of several, a field is left as each has it until a value or "Clear" is chosen, and says what they have now and how many lose a
 * value to the choice. Of one, each field opens on what the competency has. Only what was changed is sent, all or nothing
 * (appearancechoice.ts); nothing of it can be undone, so the window is its own confirmation. The images are each competency's own
 * and are in the full form, which the window of one leads to.
 *
 * The panel measures each competency as it would be saved. Its list keeps its order while a colour is typed or dragged, and is put
 * in order once the colour is settled: the field is left, Enter is pressed, the browser's picker is closed, a suggestion applied.
 *
 * While it is written nothing closes it; once nobody has answered for long it can be left, knowing that it may still go through.
 *
 * @module     local_dimensions/hubv2/AppearanceWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {notifyError} from './amd';
import {KEEP_ALL, PART_FIELDS, changesOf, chosenValue, inOrder, measuredOf, nowOf, optionsOfOne, orderOf, valueOf,
    writesOver} from './appearancechoice';
import type {Choices, SelectName} from './appearancechoice';
import {askToLeave} from './askleave';
import {BULK_MAX, PREVIEW_NAMES} from './bulk';
import type {AppearanceName, Choice, FieldEntry} from './bulk';
import {forPicker, readField} from './ColourFields';
import type {Reading} from './ColourFields';
import {normalise} from './contrast';
import type {ColourPart} from './contrast';
import ContrastPanel from './ContrastPanel';
import type {ContrastLabels, SeveralLabels} from './ContrastPanel';
import {closing} from './formphase';
import type {Phase} from './formphase';
import PickedNames from './PickedNames';
import {PATIENCE} from './repository';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import type {AppearanceOptions, StructureNode} from './types';
import Window from './Window';

/** A competency the window acts on, and whether the tree or the map shows it. */
export type Subject = {node: StructureNode, shown: boolean};

/** The window's props. */
export type AppearanceWindowProps = {
    labels: Labels,
    // The competencies: the one of a menu, or those picked, in the tree's order.
    subjects: Subject[],
    // Whether it was opened for one competency, from its menu; one alone in the dock is still the dock's.
    one: boolean,
    options: AppearanceOptions,
    // Send the fields; resolves with what went wrong in words, or null once applied or once told elsewhere.
    onCommit: (fields: FieldEntry[]) => Promise<string | null>,
    onClose: () => void,
    // Open the whole form of the one competency, once this window is left.
    onFullForm?: () => void,
    onLostFocus: () => void,
};

/** The two colours, in the order they stand. */
const PARTS: ColourPart[] = ['background', 'text'];

/** The selects, in the order they stand. */
const SELECTS: SelectName[] = ['tag1', 'tag2', 'type'];

/** The label of each field: the competency form's own. */
const FIELD_LABELS: Record<AppearanceName, string> = {
    bgcolor: 'custombgcolor',
    textcolor: 'customtextcolor',
    tag1: 'tag1',
    tag2: 'tag2',
    type: 'type',
};

/** How many of the colours that several have are drawn. */
const SWATCHES = 5;

/**
 * The panel's words, from the workspace's.
 *
 * @param {object} labels The labels.
 * @returns {object} The words.
 */
const panelLabels = (labels: Labels): ContrastLabels => ({
    heading: labels.contrast_heading, standard: labels.contrast_wcagversion, ratio: labels.contrast_ratio,
    missing: labels.contrast_missing, excellent: labels.contrast_excellent, pass: labels.contrast_pass,
    attention: labels.contrast_attention, fail: labels.contrast_fail, meansexcellent: labels.contrast_means_excellent,
    meanspass: labels.contrast_means_pass, meansattention: labels.contrast_means_attention,
    meansfail: labels.hubv2_bulk_contrast_low, aa: labels.contrast_wcag_aa, aaa: labels.contrast_wcag_aaa,
    min: labels.contrast_min, suggest: labels.contrast_suggest_heading, suggesttext: labels.contrast_suggest_text,
    suggestbackground: labels.contrast_suggest_bg, apply: labels.contrast_apply, applytext: labels.contrast_apply_text,
    applybackground: labels.contrast_apply_bg, decsep: labels['core_langconfig:decsep'],
});

/**
 * The panel's words for several.
 *
 * @param {object} labels The labels.
 * @returns {object} The words.
 */
const severalLabels = (labels: Labels): SeveralLabels => ({
    lowest: labels.contrast_lowest, passing: labels.contrast_passing, suggestall: labels.contrast_suggest_heading_all,
    noneserves: labels.contrast_none_serves, setone: labels.contrast_set_one, nonemeasured: labels.contrast_none_measured,
});

/** The words of each part of the pair, by the part. */
const PART_WORDS: Record<ColourPart, {pick: string, clear: string}> = {
    background: {pick: 'contrast_pick_bg', clear: 'contrast_clear_bg'},
    text: {pick: 'contrast_pick_text', clear: 'contrast_clear_text'},
};

/**
 * A colour's swatch, which opens the browser's own picker, its field, and the way to clear it.
 *
 * The picker tells each colour the pointer goes over as typing does, and the last one once it is closed.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const ColourInput = ({labels, part, id, describedby, reading, clears, fieldRef, onType}: {
    labels: Labels, part: ColourPart, id: string, describedby: string, reading: Reading, clears: boolean,
    fieldRef: RefObject<HTMLInputElement | null>,
    // Take a text, and whether the person is done with it.
    onType: (value: string, settled: boolean) => void,
}): ReactNode => {
    const picker = useRef<HTMLInputElement>(null);
    const latest = useRef(onType);
    latest.current = onType;
    useEffect(() => {
        const element = picker.current;
        /**
         * Take the colour the picker was closed on.
         *
         * @returns {void}
         */
        const onChange = (): void => latest.current(element?.value ?? '', true);
        element?.addEventListener('change', onChange);
        return () => element?.removeEventListener('change', onChange);
    }, []);
    const {value, colour, refused} = reading;
    const shown = normalise(value);
    return (
        <>
            <div className="local-dimensions-hubv2-lookcolour">
                <span className="local-dimensions-colour-pick">
                    <input ref={picker} type="color" className="local-dimensions-colour-input"
                        aria-label={labels[PART_WORDS[part].pick]} value={forPicker(colour)}
                        onInput={(event) => onType(event.currentTarget.value, false)}
                        // React asks for it beside a value; what it would tell is told above.
                        onChange={() => undefined} />
                    <span className="local-dimensions-colour-swatch">
                        <span className={shown === ''
                            ? 'local-dimensions-colour-fill local-dimensions-colour-fill--none' : 'local-dimensions-colour-fill'}
                        style={shown === '' ? undefined : {backgroundColor: shown}} />
                    </span>
                </span>
                <input ref={fieldRef} id={id} type="text" dir="ltr" value={value} maxLength={7}
                    autoComplete="off" spellCheck={false}
                    className={refused ? 'form-control local-dimensions-colour-refused' : 'form-control'}
                    aria-label={clears ? undefined : labels[FIELD_LABELS[PART_FIELDS[part]]]}
                    aria-invalid={refused ? true : undefined} aria-describedby={describedby}
                    onChange={(event) => onType(event.target.value, false)}
                    onBlur={(event) => onType(event.target.value, true)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            onType(event.currentTarget.value, true);
                        }
                    }} />
                {clears ? (
                    <button type="button" className={value === ''
                        ? 'local-dimensions-colour-clear local-dimensions-colour-clear--idle' : 'local-dimensions-colour-clear'}
                    aria-label={labels[PART_WORDS[part].clear]}
                    onClick={() => {
                        fieldRef.current?.focus();
                        onType('', true);
                    }}>
                        <i className="fa fa-xmark" aria-hidden="true" />
                    </button>
                ) : null}
            </div>
            <span className="local-dimensions-hubv2-lookerror" role="status">{refused ? labels.contrast_invalid_help : ''}</span>
        </>
    );
};

/**
 * What several have in a field now, and how many lose it to the choice.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The lines.
 */
const NowLine = ({labels, id, nodes, name, value}: {labels: Labels, id: string, nodes: StructureNode[], name: AppearanceName,
    value: string | null}): ReactNode => {
    const {values, none} = nowOf(nodes, name);
    const colours = name === 'bgcolor' || name === 'textcolor';
    const drawn = values.slice(0, colours ? SWATCHES : PREVIEW_NAMES);
    const lost = writesOver(nodes, name, value);
    /**
     * A value and how many have it.
     *
     * @param {object} entry The value.
     * @returns {string} The words.
     */
    const words = (entry: {value: string, count: number}): string =>
        fillObject(labels.hubv2_bulk_now_on, {value: entry.value, count: String(entry.count)});
    const parts: ReactNode[] = colours && drawn.length > 0 ? [
        <span key="colours" className="local-dimensions-hubv2-looknow-colours">
            {drawn.map((entry) => (
                <span key={entry.value} title={words(entry)}>
                    <span className="local-dimensions-hubv2-swatch" style={{backgroundColor: entry.value}} aria-hidden="true" />
                    <span className="visually-hidden">{`${words(entry)}, `}</span>
                </span>
            ))}
        </span>,
    ] : drawn.map((entry) => <bdi key={entry.value}>{words(entry)}</bdi>);
    if (values.length > drawn.length) {
        parts.push(<span key="more">{fill(labels.hubv2_bulk_more, String(values.length - drawn.length))}</span>);
    }
    if (none > 0) {
        parts.push(<span key="none">{fill(labels.hubv2_bulk_now_none, String(none))}</span>);
    }
    const [before, after] = labels.hubv2_bulk_now.split('{$a}');
    return (
        <p id={id} className="local-dimensions-hubv2-looknow">
            {before}
            {parts.flatMap((part, index) => (index === 0 ? [part] : [', ', part]))}
            {after}
            {lost > 0 ? (
                <span className="local-dimensions-hubv2-looklost">
                    {fillCount(labels, value === '' ? 'hubv2_bulk_removes' : 'hubv2_bulk_replaces', lost)}
                </span>
            ) : null}
        </p>
    );
};

/** The two colours as they are typed. */
type Readings = Record<ColourPart, Reading>;

/**
 * What each colour is given: a field that holds none yet, or none for now, leaves the last one measured.
 *
 * @param {boolean} one Whether the window is of one, whose fields hold what it has.
 * @param {object} choices The choices.
 * @param {object} readings The colours as they are typed.
 * @returns {object} What each is given, '' for none, null to leave what each competency has.
 */
const givenOf = (one: boolean, choices: Choices, readings: Readings): Record<ColourPart, string | null> => {
    const [background, text] = PARTS.map((part) => {
        if (one) {
            return readings[part].colour;
        }
        const {mode} = choices[PART_FIELDS[part]];
        return mode === 'clear' ? '' : (mode === 'set' && readings[part].colour) || null;
    });
    return {background, text};
};

/**
 * The colours as the window opens: what the one competency has, or none.
 *
 * @param {object|null} node The one competency; null for several.
 * @returns {object} The colours.
 */
const openingReadings = (node: StructureNode | null): Readings => {
    const [background, text] = PARTS.map((part) => {
        const colour = node ? valueOf(node, PART_FIELDS[part]) : '';
        return {value: colour, colour, refused: false};
    });
    return {background, text};
};

/**
 * Why there is nothing to measure: a colour that is being set and is none.
 *
 * @param {object} labels The labels.
 * @param {Array} parts The colours being set.
 * @param {object} readings The colours as they are typed.
 * @returns {string|undefined} The words.
 */
const refusedWords = (labels: Labels, parts: ColourPart[], readings: Readings): string | undefined => {
    const wrong = parts.filter((part) => readings[part].refused);
    if (wrong.length === 2) {
        return labels.contrast_invalid_both;
    }
    return wrong.length === 0 ? undefined : labels[wrong[0] === 'text' ? 'contrast_invalid_text' : 'contrast_invalid_bg'];
};

/**
 * The ones that cannot be measured, by name, or nothing.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The lines.
 */
const Lacking = ({labels, subjects, all}: {labels: Labels, subjects: Subject[], all: boolean}): ReactNode => (subjects.length === 0
    ? null : (
        <div className="local-dimensions-hubv2-looklacking">
            {/* The panel says it itself when none of them can. */}
            {all ? null : <p className="mb-0">{fillCount(labels, 'contrast_unmeasured', subjects.length)}</p>}
            <PickedNames labels={labels} rows={subjects.map(({node, shown}) => ({id: node.id, name: node.shortname, shown}))} />
        </div>
    ));

/**
 * The window's buttons. What one says that it does nothing is said and not done with `disabled`, which would drop the focus.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The foot.
 */
const Foot = ({labels, phase, words, ready, onFullForm, onCancel, onCommit}: {
    labels: Labels, phase: Phase, words: string, ready: boolean, onFullForm: (() => void) | null, onCancel: () => void,
    onCommit: () => void,
}): ReactNode => {
    const saving = phase === 'saving' ? true : undefined;
    const status: Partial<Record<Phase, string>> = {saving: labels.hubv2_form_saving, unanswered: labels.hubv2_form_unanswered};
    return (
        <>
            {onFullForm ? (
                <button type="button" className="btn btn-link p-0 local-dimensions-hubv2-window-link" aria-disabled={saving}
                    onClick={onFullForm}>
                    {labels.hubv2_appearance_fullform}
                </button>
            ) : null}
            <span className={phase === 'unanswered' ? 'local-dimensions-hubv2-window-status' : 'visually-hidden'}
                role="status">{status[phase] ?? ''}</span>
            <button type="button" className="btn btn-outline-secondary" aria-disabled={saving} onClick={onCancel}>
                {labels['core:cancel']}
            </button>
            <button type="button" className="btn btn-primary" aria-disabled={ready ? undefined : true} onClick={onCommit}>
                {status[phase] ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
                {words}
            </button>
        </>
    );
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const AppearanceWindow = (props: AppearanceWindowProps): ReactNode => {
    const {labels, subjects, one, options, onCommit, onClose, onFullForm, onLostFocus} = props;
    const nodes = subjects.map(({node}) => node);
    const node = one ? nodes[0] ?? null : null;
    const id = useId();
    const [choices, setChoices] = useState<Choices>(KEEP_ALL);
    const [readings, setReadings] = useState<Readings>(() => openingReadings(node));
    const [phase, setPhase] = useState<Phase>('ready');
    const [refusal, setRefusal] = useState('');
    const asking = useRef(false);
    const patience = useRef(0);
    const backgroundfield = useRef<HTMLInputElement>(null);
    const textfield = useRef<HTMLInputElement>(null);
    const fields = {background: backgroundfield, text: textfield};
    const parts = PARTS.filter((part) => one || choices[PART_FIELDS[part]].mode === 'set');

    // Both are read again at every press, so that what is asked follows what is drawn.
    const entries = changesOf(choices, node, options);
    const changed = entries === null || entries.length > 0;
    const toomany = nodes.length > BULK_MAX;
    const ready = entries !== null && entries.length > 0 && !toomany && phase === 'ready' && nodes.length > 0;

    const {measured, unmeasured} = measuredOf(nodes, givenOf(one, choices, readings));
    const [order, setOrder] = useState(() => orderOf(measured));
    const listed = inOrder(measured, order);

    useEffect(() => () => window.clearTimeout(patience.current), []);

    // What went wrong stands over the fields, which may have been scrolled.
    const told = useRef<HTMLDivElement>(null);
    useEffect(() => {
        told.current?.scrollIntoView?.({block: 'nearest'});
    }, [refusal]);

    /**
     * Take a field's choice.
     *
     * @param {string} name The field.
     * @param {object} choice The choice.
     * @returns {object} The choices now.
     */
    const choose = (name: AppearanceName, choice: Choice): Choices => {
        const next = {...choices, [name]: choice};
        setChoices(next);
        return next;
    };

    /**
     * Take what is typed as a colour, and put the list in order once the person is done with it.
     *
     * @param {string} part The colour.
     * @param {string} value The text.
     * @param {boolean} settled Whether the person is done with it.
     * @returns {void}
     */
    const type = (part: ColourPart, value: string, settled: boolean): void => {
        const typed = {...readings, [part]: readField(readings[part], value, settled)};
        const next = choose(PART_FIELDS[part], one && value.trim() === '' ? {mode: 'clear'} : {mode: 'set', value});
        setReadings(typed);
        if (settled) {
            setOrder(orderOf(measuredOf(nodes, givenOf(one, next, typed)).measured));
        }
    };

    /**
     * Take what is done with a colour of several.
     *
     * @param {string} part The colour.
     * @param {string} mode Leave it, set it or clear it.
     * @returns {void}
     */
    const turn = (part: ColourPart, mode: string): void => {
        const next = choose(PART_FIELDS[part],
            mode === 'set' ? {mode: 'set', value: readings[part].value} : {mode: mode === 'clear' ? 'clear' : 'keep'});
        setOrder(orderOf(measuredOf(nodes, givenOf(one, next, readings)).measured));
    };

    /**
     * Send what was changed, once.
     *
     * @returns {void}
     */
    const commit = (): void => {
        if (!ready || entries === null) {
            return;
        }
        setPhase('saving');
        setRefusal('');
        patience.current = window.setTimeout(() => setPhase('unanswered'), PATIENCE);
        onCommit(entries).then((words) => {
            window.clearTimeout(patience.current);
            setRefusal(words ?? '');
            setPhase('ready');
            return null;
        }).catch(notifyError);
    };

    /**
     * Leave the window, unless it is being written; asking first when something would be lost.
     *
     * @param {Function} go What to do then.
     * @returns {void}
     */
    const leaveFor = (go: () => void): void => {
        const answer = closing(phase, asking.current, changed);
        if (answer === 'close') {
            go();
        } else if (answer !== 'stay') {
            asking.current = true;
            askToLeave(labels, answer === 'askunanswered').then((leave) => (leave ? go() : undefined)).finally(() => {
                asking.current = false;
            }).catch(notifyError);
        }
    };

    /**
     * One colour of the pair.
     *
     * @param {string} part The colour.
     * @returns {ReactNode} Its field.
     */
    const colourField = (part: ColourPart): ReactNode => {
        const name = PART_FIELDS[part];
        const {mode} = choices[name];
        const own = `${id}-${name}`;
        const input = (
            <ColourInput labels={labels} part={part} id={one ? own : `${own}-code`} describedby={`${own}-now`}
                reading={readings[part]} clears={one} fieldRef={fields[part]}
                onType={(value, settled) => type(part, value, settled)} />
        );
        return (
            <div key={part} className="local-dimensions-hubv2-lookfield">
                <label htmlFor={own}>{labels[FIELD_LABELS[name]]}</label>
                {one ? input : (
                    <>
                        <select id={own} className="form-select" value={mode} aria-describedby={`${own}-now`}
                            onChange={(event) => turn(part, event.target.value)}>
                            <option value="keep">{labels.hubv2_bulk_keep}</option>
                            <option value="set">{labels.hubv2_bulk_setcolour}</option>
                            <option value="clear">{labels.hubv2_bulk_clearvalue}</option>
                        </select>
                        {mode === 'set' ? input : null}
                        <NowLine labels={labels} id={`${own}-now`} nodes={nodes} name={name}
                            value={chosenValue(name, choices[name], options)} />
                    </>
                )}
            </div>
        );
    };

    /**
     * One of the selects.
     *
     * @param {string} name The field.
     * @returns {ReactNode} The field.
     */
    const selectField = (name: SelectName): ReactNode => {
        const choice = choices[name];
        const own = `${id}-${name}`;
        const listing = node ? optionsOfOne(options[name], node[name], labels.hubv2_appearance_notset) : [
            {key: 'keep', label: labels.hubv2_bulk_keep}, {key: 'clear', label: labels.hubv2_bulk_clearvalue},
            ...options[name].map((label, index) => ({key: `o${index + 1}`, label})),
        ];
        return (
            <div key={name} className="local-dimensions-hubv2-lookfield">
                <label htmlFor={own}>{labels[FIELD_LABELS[name]]}</label>
                <select id={own} className="form-select" value={choice.mode === 'set' ? `o${choice.value}` : choice.mode}
                    aria-describedby={one ? undefined : `${own}-now`}
                    onChange={({target: {value}}) => {
                        const mode = value === 'clear' ? 'clear' : 'keep';
                        choose(name, value.startsWith('o') ? {mode: 'set', value: value.slice(1)} : {mode});
                    }}>
                    {listing.map(({key, label}) => <option key={key} value={key}>{label}</option>)}
                </select>
                {one ? null : (
                    <NowLine labels={labels} id={`${own}-now`} nodes={nodes} name={name}
                        value={chosenValue(name, choice, options)} />
                )}
            </div>
        );
    };

    const lacking = new Set(unmeasured.map((other) => other.id));
    const title = node ? fill(labels.hubv2_appearance_title, node.shortname)
        : fillCount(labels, 'hubv2_bulk_appearance_title', nodes.length);
    return (
        <Window labels={labels} title={title} busy={phase === 'saving'} fits onDismiss={() => leaveFor(onClose)}
            onLostFocus={onLostFocus} foot={(
                <Foot labels={labels} phase={phase} ready={ready}
                    words={one ? labels['core:savechanges'] : fillCount(labels, 'hubv2_bulk_appearance_commit', nodes.length)}
                    onFullForm={one && onFullForm ? () => leaveFor(onFullForm) : null}
                    onCancel={() => leaveFor(onClose)} onCommit={commit} />
            )}>
            {refusal ? <div ref={told} className="alert alert-danger" role="alert">{refusal}</div> : null}
            {toomany ? <div className="alert alert-warning">{fill(labels.hubv2_bulk_toomany, String(BULK_MAX))}</div> : null}
            {one ? null : <p>{labels.hubv2_bulk_appearance_intro}</p>}
            <div className="local-dimensions-colour-layout">
                <div className="local-dimensions-colour-column">{PARTS.map(colourField)}</div>
                <div className="local-dimensions-colour-panel">
                    <ContrastPanel labels={panelLabels(labels)} pairs={listed.map(({pair}) => pair)}
                        refused={refusedWords(labels, parts, readings)}
                        several={one ? undefined : {
                            labels: severalLabels(labels),
                            names: listed.map((item) => item.node.shortname),
                            parts,
                            unmeasured: <Lacking labels={labels} all={measured.length === 0}
                                subjects={subjects.filter((subject) => lacking.has(subject.node.id))} />,
                        }}
                        onApply={(part, colour) => {
                            fields[part].current?.focus();
                            type(part, colour, true);
                        }} />
                </div>
                <div className="local-dimensions-colour-column">{SELECTS.map(selectField)}</div>
            </div>
            <p className="local-dimensions-hubv2-lookimages">{labels.hubv2_appearance_images}</p>
        </Window>
    );
};

export default AppearanceWindow;
