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
 * "Configure scale": which value a competency gets when it is completed, the default, and which values count as proficient.
 *
 * It saves nothing: "Apply" hands the marks to the form that asked, which saves them. Core stores no scale without both, so a
 * column without a mark is told under the table, and its first control has the focus. A default that is not proficient, and marks
 * changed on a scale that ratings were given on, are told and left to the person: core allows both.
 *
 * The values are core's, read as the window opens; the marks are those the form holds, and none for another scale.
 *
 * @module     local_dimensions/hubv2/ScaleWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {notifyError} from './amd';
import {useAskToLeave} from './askleave';
import {track} from './pending';
import {scaleValues} from './repository';
import {configOf, isSameMarks, marksOf, missingMarks, weakDefault} from './scalefacts';
import type {Column, Marks} from './scalefacts';
import {fill} from './strings';
import type {Labels} from './strings';
import Window from './Window';

/** The window's props. */
export type ScaleWindowProps = {
    labels: Labels,
    scaleid: number,
    // The scale's name.
    name: string,
    // The configuration the form holds.
    config: string,
    // Whether ratings were given on it.
    inuse: boolean,
    // The configuration to put in the form.
    onApply: (config: string) => void,
    onClose: () => void,
    onLostFocus: () => void,
};

/** One value of the scale. */
type Value = {id: number, name: string};

/** The rows drawn while the values are on their way. */
const SKELETON = ['one', 'two', 'three', 'four'];

/** The name the default's radio buttons share: one such window is open at a time. */
const GROUP = 'local-dimensions-hubv2-scaledefault';

/** What is said of a column without a mark. */
const FAULTS: Record<Column, string> = {'default': 'hubv2_scale_nodefault', proficient: 'hubv2_scale_noproficient'};

/**
 * Whether completing with the default value completes nothing. Not told while no value is proficient, which is a mistake of its
 * own.
 *
 * @param {Array|null} values The values.
 * @param {object} marks The marks.
 * @returns {boolean} Whether it does not.
 */
const isWeak = (values: Value[] | null, {chosen, proficient}: Marks): boolean => proficient.length > 0
    && weakDefault((values ?? []).map((value) => ({...value, isdefault: value.id === chosen,
        proficient: proficient.includes(value.id)}))) !== null;

/** The table's props. */
type TableProps = {
    labels: Labels,
    id: string,
    values: Value[],
    marks: Marks,
    // The columns that are told to have no mark.
    told: Column[],
    onChange: (marks: Marks) => void,
};

/**
 * The values, each with its two marks. The whole cell takes the press.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The table, and what is wrong with it.
 */
const Table = ({labels, id, values, marks, told, onChange}: TableProps): ReactNode => {
    /**
     * What a control of a column says of its mistake.
     *
     * @param {string} column The column.
     * @returns {object} The attributes.
     */
    const wrong = (column: Column): Record<string, string | boolean | undefined> => ({
        className: told.includes(column) ? 'form-check-input is-invalid' : 'form-check-input',
        'aria-invalid': told.includes(column) ? true : undefined,
        'aria-describedby': told.includes(column) ? `${id}-wrong-${column}` : undefined,
    });
    return (
        <>
            {/* Boost gives a table of its own a grid, but one of this class. */}
            <table className="table-reboot local-dimensions-hubv2-scaletable">
                <thead>
                    <tr>
                        <th scope="col">{labels.central_frameworks_scalevalue}</th>
                        <th scope="col">{labels.central_frameworks_scaledefault}</th>
                        <th scope="col">{labels.central_frameworks_scaleproficient}</th>
                    </tr>
                </thead>
                <tbody>
                    {values.map((value, index) => (
                        <tr key={value.id}>
                            <th scope="row"><bdi>{value.name}</bdi></th>
                            <td>
                                <label className="local-dimensions-hubv2-rulecheck">
                                    <input type="radio" name={GROUP} id={index === 0 ? `${id}-default` : undefined}
                                        checked={marks.chosen === value.id}
                                        aria-label={fill(labels.hubv2_scale_default_of, value.name)}
                                        {...wrong('default')} onChange={() => onChange({...marks, chosen: value.id})} />
                                </label>
                            </td>
                            <td>
                                <label className="local-dimensions-hubv2-rulecheck">
                                    <input type="checkbox" id={index === 0 ? `${id}-proficient` : undefined}
                                        checked={marks.proficient.includes(value.id)}
                                        aria-label={fill(labels.hubv2_scale_proficient_of, value.name)} {...wrong('proficient')}
                                        onChange={({target: {checked}}) => onChange({...marks, proficient: checked
                                            ? [...marks.proficient, value.id]
                                            : marks.proficient.filter((one) => one !== value.id)})} />
                                </label>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {told.length > 0 ? (
                <div className="local-dimensions-hubv2-scalewrong">
                    {told.map((column) => (
                        <p key={column} id={`${id}-wrong-${column}`} className="local-dimensions-hubv2-rulewrong mb-0">
                            {labels[FAULTS[column]]}
                        </p>
                    ))}
                </div>
            ) : null}
        </>
    );
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const ScaleWindow = (props: ScaleWindowProps): ReactNode => {
    const {labels, scaleid, name, config, inuse, onApply, onClose, onLostFocus} = props;
    const id = useId();
    const [opened] = useState(() => marksOf(config, scaleid));
    const [marks, setMarks] = useState(opened);
    const [values, setValues] = useState<Value[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [status, setStatus] = useState('');
    const [told, setTold] = useState<Column[]>([]);
    // Where the focus goes once a mistake is drawn: another object for another press.
    const [aim, setAim] = useState<{column: Column} | null>(null);
    const body = useRef<HTMLDivElement>(null);
    const asking = useRef(false);
    const question = useAskToLeave(labels);

    /**
     * Read the values, for the first time or again after they could not be.
     *
     * @returns {void}
     */
    const read = useCallback((): void => {
        setFailed(false);
        setStatus(labels['core:loading']);
        track('scale', scaleValues(scaleid)).then((answer) => {
            setValues(answer);
            setStatus('');
            return undefined;
        }, () => {
            setFailed(true);
            setStatus(labels.hubv2_scale_unread);
        }).catch(notifyError);
    }, [labels, scaleid]);
    // Once, as the window opens.
    useEffect(read, []);

    useEffect(() => {
        if (aim) {
            document.getElementById(`${id}-${aim.column}`)?.focus();
        }
    }, [aim, id]);

    /**
     * Read them again. The press takes its button away, and the focus with it.
     *
     * @returns {void}
     */
    const retry = (): void => {
        body.current?.focus();
        read();
    };

    const changed = !isSameMarks(marks, opened);

    /**
     * Take a mark. What it mends is told no more; what is still wrong stays until it is mended.
     *
     * @param {object} next The marks.
     * @returns {void}
     */
    const change = (next: Marks): void => {
        const missing = missingMarks(next);
        setMarks(next);
        // What it says no more goes too, or the same words would not be said when they come again.
        setStatus(isWeak(values, next) ? labels.hubv2_scale_notproficient : '');
        setTold((columns) => columns.filter((column) => missing.includes(column)));
    };

    const lines = values ? [
        ...(isWeak(values, marks) ? [labels.hubv2_scale_notproficient] : []),
        ...(inuse ? [labels.hubv2_scale_inuse] : []),
    ] : [];

    /**
     * Hand the marks to the form, or say which column has none.
     *
     * @returns {void}
     */
    const apply = (): void => {
        if (!values) {
            return;
        }
        const missing = missingMarks(marks);
        setTold(missing);
        if (missing.length > 0) {
            setAim({column: missing[0]});
        } else if (changed) {
            onApply(configOf(scaleid, values, marks));
        } else {
            onClose();
        }
    };

    /**
     * Take a wish to close: Escape, the cross or Cancel. It asks first when a mark was changed.
     *
     * @returns {void}
     */
    const dismiss = (): void => {
        if (asking.current) {
            return;
        }
        if (!changed) {
            onClose();
            return;
        }
        asking.current = true;
        question.ask(false).then((leave) => (leave ? onClose() : undefined)).finally(() => {
            asking.current = false;
        }).catch(notifyError);
    };

    const frame = (
        <Window labels={labels} title={fill(labels.hubv2_scale_title, name)} busy={false} fits width="small" onDismiss={dismiss}
            onLostFocus={onLostFocus} warningid={`${id}-loss`}
            warning={lines.length > 0 ? lines.map((line) => (
                <span key={line} className="local-dimensions-hubv2-noteline">{line}</span>
            )) : null}
            foot={(
                <>
                    <span className="visually-hidden" role="status">{status}</span>
                    <button type="button" className="btn btn-outline-secondary" onClick={dismiss}>{labels['core:cancel']}</button>
                    <button type="button" className="btn btn-primary" aria-disabled={values ? undefined : true}
                        aria-describedby={lines.length > 0 ? `${id}-loss` : undefined} onClick={apply}>
                        {labels['core:apply']}
                    </button>
                </>
            )}>
            <div ref={body} tabIndex={-1}>
                {failed ? (
                    <div className="local-dimensions-hubv2-rulefailed">
                        <p className="mb-0">{labels.hubv2_scale_unread}</p>
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={retry}>
                            {labels.hubv2_insights_retry}
                        </button>
                    </div>
                ) : null}
                {!failed && !values ? <Skeleton /> : null}
                {values ? <Table labels={labels} id={id} values={values} marks={marks} told={told} onChange={change} /> : null}
            </div>
        </Window>
    );
    return <>{frame}{question.layer}</>;
};

/**
 * What stands in the values' place while they are on their way.
 *
 * @returns {ReactNode} The rows.
 */
const Skeleton = (): ReactNode => (
    <div className="local-dimensions-sk local-dimensions-hubv2-window-sk" aria-hidden="true">
        {SKELETON.map((row) => (
            <span key={row} className="local-dimensions-hubv2-window-skrow">
                <span className="local-dimensions-sk-block local-dimensions-hubv2-window-skfield" />
            </span>
        ))}
    </div>
);

export default ScaleWindow;
