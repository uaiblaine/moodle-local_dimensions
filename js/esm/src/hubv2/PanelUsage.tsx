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
 * Where the selected competency is used, at the head of the panel: a number for each kind the viewer is told of, and what
 * opens from it.
 *
 * Up to five uses are listed under the numbers, one kind at a time; more, or a number that is only a floor, open in the
 * window. A kind the viewer has no access to has no number, never a zero: a line names it, and one sentence stands for
 * them all when that is every kind (Design System, docked-panel.md).
 *
 * @module     local_dimensions/hubv2/PanelUsage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId, useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {useHeldFocus} from './heldfocus';
import type {Labels} from './strings';
import type {UsageKind} from './types';
import {FEW, isScoped, openBox, usageBoxes, withheldLines} from './usage';
import type {UsageBox, UsageState} from './usage';
import {UsageLines, UsageSkeleton, UsageTable} from './UsageRows';
import {Floor} from './UsageWindow';

/** The section's props. */
export type PanelUsageProps = {
    labels: Labels,
    state: UsageState,
    // The courses' number in the tree, painted until the service confirms it, null where nothing counted them.
    coursecount: number | null,
    // The kind whose list was opened last, on this competency or on one before.
    chosen: UsageKind | null,
    onChoose: (kind: UsageKind | null) => void,
    onWindow: (kind: UsageKind) => void,
    onRetry: () => void,
    // The numbers stand one under the other, and the list is the window's table: the panel's width decides.
    asrows: boolean,
    astable: boolean,
    // Where the focus goes when what had it is gone.
    nameRef: RefObject<HTMLElement | null>,
};

/**
 * One number.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The number.
 */
const Box = ({labels, box, open, listid, onPress}: {
    labels: Labels,
    box: UsageBox,
    open: boolean,
    listid: string,
    onPress: () => void,
}): ReactNode => {
    if (box.form === 'loading') {
        return (
            <div className="local-dimensions-hubv2-number" aria-busy="true">
                <span className="local-dimensions-sk" aria-hidden="true">
                    <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-number" />
                </span>
                <span className="local-dimensions-hubv2-number-noun">{labels[`hubv2_usage_${box.kind}`]}</span>
            </div>
        );
    }
    const one = box.total === 1 && !box.partial;
    const words = (
        <>
            <span className="local-dimensions-hubv2-number-count">
                <Floor labels={labels} total={box.total} partial={box.partial} />
            </span>{' '}
            <span className="local-dimensions-hubv2-number-noun">{labels[`hubv2_usage_${box.kind}${one ? '_one' : ''}`]}</span>
        </>
    );
    if (box.form === 'zero') {
        return <div className="local-dimensions-hubv2-number">{words}</div>;
    }
    if (box.form === 'window') {
        return (
            <button type="button" className="local-dimensions-hubv2-number local-dimensions-hubv2-number--opens"
                data-kind={box.kind} aria-haspopup="dialog" onClick={onPress}>
                {words}
                <span className="visually-hidden">, {labels.hubv2_usage_opens}</span>
                <i className="fa-regular fa-window-maximize local-dimensions-hubv2-number-icon" aria-hidden="true" />
            </button>
        );
    }
    return (
        <button type="button" className="local-dimensions-hubv2-number local-dimensions-hubv2-number--opens"
            data-kind={box.kind} aria-expanded={open} aria-controls={listid} onClick={onPress}>
            {words}
            <i className={`fa ${open ? 'fa-chevron-up' : 'fa-chevron-down'} local-dimensions-hubv2-number-icon`}
                aria-hidden="true" />
        </button>
    );
};

/**
 * The section.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const PanelUsage = (props: PanelUsageProps): ReactNode => {
    const {labels, state, coursecount, chosen, onChoose, onWindow, onRetry, asrows, astable, nameRef} = props;
    const id = useId();
    const section = useRef<HTMLElement>(null);
    const boxes = usageBoxes(state, coursecount);
    const open = openBox(boxes, chosen);
    const withheld = withheldLines(state.access);
    const openkind = open?.kind ?? null;

    // A list or a number that goes hands the focus to the number of its kind; that, and the button that tries again, to the
    // panel's name when there is no number to press.
    const held = useHeldFocus((gone) => {
        const kind = gone.closest<HTMLElement>('[data-kind]')?.dataset.kind;
        return (kind ? section.current?.querySelector<HTMLElement>(`button[data-kind="${kind}"]`) : null) ?? nameRef.current;
    });

    if (boxes.length === 0 && withheld.length === 1 && withheld[0] === 'hubv2_usage_noaccess') {
        return (
            <section className="local-dimensions-hubv2-sec" data-region="usage">
                <h4 className="local-dimensions-hubv2-sectitle">{labels.hubv2_usage}</h4>
                <p className="local-dimensions-hubv2-subfact">{labels.hubv2_usage_noaccess}</p>
            </section>
        );
    }
    const failed = Object.values(state.cells).some((cell) => cell.status === 'failed');
    return (
        <section ref={section} className="local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec" data-region="usage"
            aria-label={labels.hubv2_usage} {...held}>
            {boxes.length > 0 ? (
                <div className={asrows ? 'local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows'
                    : 'local-dimensions-hubv2-numbers'}>
                    {boxes.map((box) => (
                        <Box key={box.kind} labels={labels} box={box} open={box.kind === openkind} listid={`${id}-list`}
                            onPress={() => {
                                if (box.form === 'window') {
                                    onWindow(box.kind);
                                } else {
                                    onChoose(box.kind === openkind ? null : box.kind);
                                }
                            }} />
                    ))}
                </div>
            ) : null}
            {open ? (
                <div id={`${id}-list`} className="local-dimensions-hubv2-few" data-region="usage-list" data-kind={open.kind}>
                    {open.rows === null ? <UsageSkeleton labels={labels} lines={Math.min(open.total, FEW)} /> : null}
                    {open.rows !== null && astable ? (
                        <UsageTable labels={labels} kind={open.kind} rows={open.rows} label={labels[`hubv2_usage_${open.kind}`]} />
                    ) : null}
                    {open.rows !== null && !astable ? <UsageLines labels={labels} kind={open.kind} rows={open.rows} /> : null}
                    <button type="button" className="btn btn-link btn-sm p-0 text-start" onClick={() => onWindow(open.kind)}>
                        {labels.hubv2_usage_seewindow}
                    </button>
                </div>
            ) : null}
            {failed ? (
                <div className="local-dimensions-hubv2-failed" role="status">
                    <p className="mb-0">{labels.hubv2_usage_failed}</p>
                    <button type="button" className="btn btn-link btn-sm p-0 text-start" onClick={onRetry}>
                        {labels.hubv2_insights_retry}
                    </button>
                </div>
            ) : null}
            {withheld.map((key) => <p key={key} className="text-muted small mb-0">{labels[key]}</p>)}
            {boxes.length > 0 && isScoped(state.access) ? (
                <p className="text-muted small mb-0">{labels.hubv2_usage_scoped}</p>
            ) : null}
        </section>
    );
};

export default PanelUsage;
