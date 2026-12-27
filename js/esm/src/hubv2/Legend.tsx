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
 * The legend of the lens in force: what is counted, each look with its words and its total, and the button that lists it
 * (legendview.ts says what it holds).
 *
 * On the map it is a capsule at the foot, with the swatches of the cards. A narrow map folds it to its title, a button that
 * opens it, and the list's button, without its word. With the tree alone it is the last part of the tree's column, with the
 * signs the rows use, and covers no row.
 *
 * It is no live region: the workspace says a lens once it is on (uselenssaid.ts).
 *
 * @module     local_dimensions/hubv2/Legend
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId} from 'react';
import type {ReactNode, RefObject} from 'react';
import {useHeldFocus} from './heldfocus';
import type {LegendEntry, LegendView} from './legendview';
import type {Labels} from './strings';

/** A line's sign, by how it is drawn; each class written whole. */
const SIGNLINES = {
    solid: 'local-dimensions-hubv2-signline',
    dashed: 'local-dimensions-hubv2-signline local-dimensions-hubv2-signline-dashed',
    dotted: 'local-dimensions-hubv2-signline local-dimensions-hubv2-signline-dotted',
};

/** What the workspace hands over, wherever the legend stands. */
export type LegendProps = {
    labels: Labels,
    view: LegendView,
    // Whether the list is open; absent while nothing tells.
    listed?: boolean,
    listRef?: RefObject<HTMLButtonElement | null>,
    onList: () => void,
    onRetry: () => void,
    // Takes the focus of a control that goes with its own press: the lens's button, which opened this.
    lensRef: RefObject<HTMLElement | null>,
};

/** Where it stands: on the map, whose fold a narrow one has, or in the tree. */
export type LegendPlace = {place: 'tree'} | {place: 'map', fold: {folded: boolean, toggle: () => void} | null};

/**
 * What stands before an entry's words: the look of the map's cards and lines, or the sign of the tree's rows.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The sign, nothing for an entry whose rows show a number.
 */
const Sign = ({entry, tree}: {entry: LegendEntry, tree: boolean}): ReactNode => {
    if (tree) {
        if (entry.row?.dashed) {
            return <span className="local-dimensions-hubv2-ometa-unused" aria-hidden="true" />;
        }
        return entry.row?.icon ? <i className={`fa ${entry.row.icon}`} aria-hidden="true" /> : null;
    }
    return (
        <span className="local-dimensions-hubv2-sign" aria-hidden="true">
            {entry.line ? (
                <span className={SIGNLINES[entry.line]} />
            ) : null}
            {entry.swatch ? <span className={`local-dimensions-hubv2-swatchbox ${entry.swatch}`} /> : null}
        </span>
    );
};

/**
 * The entries, those the tree has no sign of left out there.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list, or nothing.
 */
const Entries = ({entries, tree}: {entries: LegendEntry[], tree: boolean}): ReactNode => {
    const shown = entries.filter((entry) => !tree || entry.row !== null);
    return shown.length === 0 ? null : (
        <ul className="local-dimensions-hubv2-legend-entries list-unstyled mb-0">
            {shown.map((entry) => (
                <li key={entry.key} data-entry={entry.key}>
                    <Sign entry={entry} tree={tree} />
                    <span>{entry.label}</span>
                    {entry.count === null ? null : <span className="local-dimensions-hubv2-legend-count">{entry.count}</span>}
                </li>
            ))}
        </ul>
    );
};

/**
 * The legend's classes, written whole for the stylesheet's test.
 *
 * @param {boolean} tree Whether it stands in the tree.
 * @param {boolean} folds Whether it is one that folds.
 * @returns {string} The classes.
 */
const classOf = (tree: boolean, folds: boolean): string => {
    if (tree) {
        return 'local-dimensions-hubv2-legend local-dimensions-hubv2-legend-tree';
    }
    return folds ? 'local-dimensions-hubv2-legend local-dimensions-hubv2-legend-folds' : 'local-dimensions-hubv2-legend';
};

/**
 * The legend.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The legend.
 */
const Legend = (props: LegendProps & LegendPlace): ReactNode => {
    const {labels, view, listed, listRef, onList, onRetry, lensRef} = props;
    const about = useId();
    const held = useHeldFocus(() => lensRef.current);
    const tree = props.place === 'tree';
    const fold = props.place === 'map' ? props.fold : null;
    const folded = fold !== null && fold.folded;
    // What went wrong is never folded away, and there is nothing to say before the answer.
    const open = view.status === 'failed' || (!folded && view.status === 'ready');
    return (
        <div
            className={classOf(tree, fold !== null)}
            role="group"
            aria-label={labels.hubv2_lens_legend}
            aria-describedby={view.about ? about : undefined}
            {...held}
        >
            {fold ? (
                <button type="button" className="local-dimensions-hubv2-legend-fold" aria-expanded={!folded} onClick={fold.toggle}>
                    {view.title}
                    <i className={`fa ${folded ? 'fa-chevron-up' : 'fa-chevron-down'}`} aria-hidden="true" />
                </button>
            ) : <span className="local-dimensions-hubv2-legend-title">{view.title}</span>}
            {view.about ? <span id={about} className="visually-hidden">{view.about}</span> : null}
            {view.status === 'reading' ? (
                <span role="status">
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                    <span className="visually-hidden">{labels.hubv2_insights_loading}</span>
                </span>
            ) : null}
            {open ? (
                <div className="local-dimensions-hubv2-legend-body">
                    {view.status === 'failed' ? (
                        <span className="local-dimensions-hubv2-legend-failed" role="alert">
                            <span>{labels.hubv2_insights_failed}</span>
                            <button type="button" className="btn btn-link btn-sm p-0" onClick={onRetry}>
                                {labels.hubv2_insights_retry}
                            </button>
                        </span>
                    ) : null}
                    <Entries entries={view.entries} tree={tree} />
                    {view.notice ? <span className="local-dimensions-hubv2-legend-notice">{view.notice}</span> : null}
                </div>
            ) : null}
            {view.list ? (
                <button
                    ref={listRef}
                    type="button"
                    className={folded ? 'local-dimensions-hubv2-iconbtn local-dimensions-hubv2-legend-list local-dimensions-tip'
                        : 'local-dimensions-hubv2-iconbtn local-dimensions-hubv2-legend-list'}
                    aria-label={view.list.label}
                    aria-pressed={listed}
                    data-dim-tip={folded ? view.list.label : undefined}
                    onClick={onList}
                >
                    <i className="fa fa-list" aria-hidden="true" />
                    {folded ? null : <span>{labels.hubv2_lens_list}</span>}
                </button>
            ) : null}
        </div>
    );
};

export default Legend;
