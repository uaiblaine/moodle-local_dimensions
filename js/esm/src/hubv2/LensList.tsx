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
 * The list of what a lens is about, which fills the panel on request: the unused competencies, the rules, the related pairs.
 *
 * A lens paints only what is drawn. In a framework of thousands with closed branches, a dozen rules are found by reading. The
 * list only reads: a name goes to its competency, which the panel then describes, with the way back to the same place here.
 *
 * It names competencies the tree may not have loaded: such a name is a grey block until the workspace knows it. It is
 * asked for a page at a time.
 *
 * @module     local_dimensions/hubv2/LensList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {lensAction, specOf} from './commands';
import {useHeldFocus} from './heldfocus';
import type {InsightsIndex, InsightsState, Lens, Measure} from './insights';
import {InsightsStatus, LIST_PAGE, Name, ShowMore, useNames} from './LensPanel';
import type {NameOf} from './LensPanel';
import {pairWords, ruleLine, rulesInOrder, unusedIds} from './lenses';
import type {LegendView} from './legendview';
import type {Trail} from './panelstate';
import type {Labels} from './strings';

/** What the list needs from the workspace. */
export type LensListProps = {
    labels: Labels,
    lens: Exclude<Lens, 'none'>,
    state: InsightsState,
    measure: Measure,
    // Its title, and what the lens counts.
    view: LegendView,
    // The competencies the tree has loaded, in its order: the unused ones the answer cannot name.
    loaded: number[],
    // Where it was left, when the person comes back to it.
    trail: Trail | null,
    nameOf: NameOf,
    need: (ids: number[]) => void,
    // Go to a competency, noting where the list stands.
    onName: (id: number, trail: Trail) => void,
    onRetry: () => void,
    onClose: () => void,
    headingRef: RefObject<HTMLHeadingElement | null>,
};

/** One name of an entry. */
type Item = {id: number, key: string};

/** One entry: a competency with what is said of it, or the two of a pair. */
type Entry = {key: string, items: Item[], words: string, warning: string};

/**
 * What a lens's list holds.
 *
 * @param {object} props The list's.
 * @param {object} index The insights.
 * @returns {object} The entries, and whether they are all there is.
 */
const entriesOf = ({labels, lens, measure, loaded}: LensListProps, index: InsightsIndex): {
    entries: Entry[], complete: boolean,
} => {
    if (lens === 'usage') {
        const {ids, complete} = unusedIds(index, measure, loaded);
        return {complete, entries: ids.map((id) => ({key: String(id), items: [{id, key: String(id)}], words: '', warning: ''}))};
    }
    if (lens === 'rules') {
        return {complete: true, entries: rulesInOrder(index.answer.rules).map((rule) => ({
            key: String(rule.competencyid),
            items: [{id: rule.competencyid, key: String(rule.competencyid)}],
            words: ruleLine(labels, rule),
            warning: rule.canfire ? '' : labels.hubv2_lens_rule_cannotfire,
        }))};
    }
    // A competency stands in every pair it has, so its key is the pair's too.
    return {complete: true, entries: index.answer.pairs.map(({a, b}) => ({
        key: `${a}-${b}`, items: [{id: a, key: `${a}-${b}-a`}, {id: b, key: `${a}-${b}-b`}], words: '', warning: '',
    }))};
};

/**
 * One entry.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The entry.
 */
const Row = ({labels, entry, current, nameOf, onName}: {
    labels: Labels,
    entry: Entry,
    // The name pressed last.
    current: string | null,
    nameOf: NameOf,
    onName: (item: Item) => void,
}): ReactNode => {
    const names = entry.items.map((item) => nameOf(item.id));
    const pair = entry.items.length === 2;
    return (
        <li className={pair ? 'local-dimensions-hubv2-listpair' : undefined}
            aria-label={pair && names[0] !== null && names[1] !== null ? pairWords(labels, names[0], names[1]) : undefined}>
            {entry.items.map((item, at) => (<span key={item.key} className={pair ? 'local-dimensions-hubv2-listend' : undefined}>
                {at === 1 ? <i className="fa fa-arrows-left-right local-dimensions-hubv2-pairsep" aria-hidden="true" /> : null}
                <button type="button" className="local-dimensions-hubv2-listname" data-name={item.key}
                    aria-current={item.key === current ? 'true' : undefined} aria-busy={names[at] === null ? true : undefined}
                    onClick={() => onName(item)}>
                    <span className="local-dimensions-hubv2-listname-body">
                        <span className="local-dimensions-hubv2-listname-text">
                            <bdi><Name name={names[at]} /></bdi>
                            {entry.words ? (
                                <>{' '}<span className="local-dimensions-hubv2-listname-sub"><bdi>{entry.words}</bdi></span></>
                            ) : null}
                        </span>
                        {entry.warning ? (
                            <>
                                {' '}
                                <span className="local-dimensions-hubv2-status local-dimensions-hubv2-status--warning">
                                    <i className="fa fa-triangle-exclamation" aria-hidden="true" />{entry.warning}
                                </span>
                            </>
                        ) : null}
                    </span>
                    {pair ? null : (
                        <i className="fa fa-chevron-right local-dimensions-hubv2-chevron" aria-hidden="true" />
                    )}
                </button>
            </span>))}
        </li>
    );
};

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel's content.
 */
const LensList = (props: LensListProps): ReactNode => {
    const {labels, lens, state, view, trail, nameOf, need, onName, onRetry, onClose, headingRef} = props;
    const [shown, setShown] = useState(trail?.shown ?? LIST_PAGE);
    const list = useRef<HTMLUListElement>(null);
    // The first entry of the page asked for last: "Show more" goes with the last page, and hands the focus on to it.
    const fresh = useRef(0);
    const held = useHeldFocus((gone) => (gone.dataset.control === 'more'
        ? list.current?.children[fresh.current]?.querySelector<HTMLElement>('button') ?? headingRef.current : headingRef.current));
    const {entries, complete} = state.index ? entriesOf(props, state.index) : {entries: [], complete: true};
    const visible = entries.slice(0, shown);
    useNames(visible.flatMap((entry) => entry.items.map((item) => item.id)), need);
    return (
        <section className="local-dimensions-hubv2-sec" data-region="lens" {...held}>
            <div className="local-dimensions-hubv2-checker-head">
                <p className="local-dimensions-hubv2-kicker mb-0">{labels[specOf(lensAction(lens)).label]}</p>
                <button type="button" className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                    aria-label={labels.hubv2_lens_list_close} data-dim-tip={labels.hubv2_lens_list_close} onClick={onClose}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            <h4 ref={headingRef} tabIndex={-1} className="local-dimensions-hubv2-mainfact">{view.list?.title}</h4>
            {view.about ? <p className="local-dimensions-hubv2-subfact">{view.about}</p> : null}
            {complete ? null : <p className="local-dimensions-hubv2-subfact">{labels.hubv2_lens_unused_partial}</p>}
            {/* The legend is the alert of a failure; two would say it twice. */}
            <InsightsStatus labels={labels} state={state} onRetry={onRetry} headingRef={headingRef} quiet />
            <ul ref={list} className="local-dimensions-hubv2-lenslist list-unstyled mb-0">
                {visible.map((entry) => (
                    <Row key={entry.key} labels={labels} entry={entry} current={trail?.name ?? null} nameOf={nameOf}
                        onName={(item) => onName(item.id, {shown, name: item.key})} />
                ))}
            </ul>
            <ShowMore labels={labels} left={entries.length - visible.length} onMore={() => {
                fresh.current = visible.length;
                setShown(shown + LIST_PAGE);
            }} />
        </section>
    );
};

export default LensList;
