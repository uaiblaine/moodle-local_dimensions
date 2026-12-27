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
 * What the two lists of the window of the links have alike: the search over the rows, what stands in their place when there are
 * none, and the button at their end.
 *
 * @module     local_dimensions/hubv2/ListParts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {KeyboardEvent, ReactNode} from 'react';
import type {Step} from './courselinks';
import {fill} from './strings';
import type {Labels} from './strings';

/**
 * A list's search. Escape empties it first; the window closes on the next one.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The field.
 */
export const ListSearch = ({id, label, text, onType}: {
    id: string, label: string, text: string, onType: (text: string) => void,
}): ReactNode => (
    <div className="local-dimensions-hubv2-usebar">
        <label className="visually-hidden" htmlFor={id}>{label}</label>
        <span className="local-dimensions-hubv2-usefield">
            <i className="fa fa-magnifying-glass" aria-hidden="true" />
            <input id={id} type="search" className="form-control" autoComplete="off" maxLength={100}
                placeholder={label} value={text} onChange={(event) => onType(event.target.value)}
                onKeyDown={(event: KeyboardEvent) => {
                    if (event.key === 'Escape' && text !== '') {
                        event.preventDefault();
                        onType('');
                    }
                }} />
        </span>
    </div>
);

/**
 * What stands in place of the rows when there are none.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words and what can be done.
 */
export const Nothing = ({icon, words, children}: {icon: string, words: string, children?: ReactNode}): ReactNode => (
    <div className="local-dimensions-hubv2-oempty">
        <span className="local-dimensions-hubv2-oempty-icon"><i className={`fa ${icon}`} aria-hidden="true" /></span>
        <p className="local-dimensions-hubv2-oempty-title">{words}</p>
        {children}
    </div>
);

/**
 * What the columns of the rows are. Each select says it by itself to a screen reader.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The headings, which stay as the rows scroll.
 */
export const ListHeads = ({labels}: {labels: Labels}): ReactNode => (
    <div className="local-dimensions-hubv2-linkheads local-dimensions-hubv2-linkheads--stays" aria-hidden="true">
        <span>{labels.central_usage_col_course}</span><span>{labels.hubv2_links_oncourse}</span>
    </div>
);

/** What a list's end needs. */
type EndProps = {
    labels: Labels,
    // What is on its way and what could not be read.
    reading: Step | null,
    failed: Step | null,
    // How many the next page brings, 0 when all is here.
    next: number,
    // Read the next page, or what could not be read.
    onMore: () => void,
};

/**
 * The end of a list: the button that reads the next page, which becomes the one that tries again. It is one element in the page, so
 * it keeps the focus while it changes.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The end, nothing when all is here.
 */
export const ListEnd = ({labels, reading, failed, next, onMore}: EndProps): ReactNode => (failed || next > 0 ? (
    <div className="local-dimensions-hubv2-useend">
        {failed ? <span>{labels.hubv2_links_unread}</span> : null}
        <button type="button" className="btn btn-sm btn-outline-secondary" data-control="more"
            aria-disabled={reading ? true : undefined} onClick={onMore}>
            {reading === 'more' ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
            {failed ? labels.hubv2_insights_retry : fill(labels.hubv2_loadmore, String(next))}
        </button>
    </div>
) : null);

/**
 * What stands in place of the rows of a list that has none: that a text finds nothing, with what takes it away, or that there is
 * nothing at all.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words and what can be done.
 */
export const NoRows = ({labels, query, words, onClear, children}: {
    labels: Labels, query: string, words: string, onClear: () => void, children?: ReactNode,
}): ReactNode => (query === '' ? <Nothing icon="fa-link-slash" words={words}>{children}</Nothing> : (
    <Nothing icon="fa-magnifying-glass" words={fill(labels.hubv2_usage_nomatch, query)}>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClear}>{labels.hubv2_usage_clear}</button>
    </Nothing>
));
