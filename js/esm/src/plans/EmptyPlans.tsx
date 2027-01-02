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
 * What stands where templates would: that there is none, why, and what to begin with; or that they could not be read.
 *
 * Over the whole workspace where there is nothing else to show (standsAlone()), else in the list's place. It offers what makes a
 * template only to whoever may make one. What could not be read is never told as none.
 *
 * @module     local_dimensions/plans/EmptyPlans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {emptyOf} from './store';
import type {ListState, State} from './types';

/** Why nothing is listed: what the store says (store.emptyOf()), or that it could not be read. */
export type EmptyKind = NonNullable<ReturnType<typeof emptyOf>> | 'failed';

/** What can be done about it; each is offered where it is given and helps. */
export type EmptyWays = {
    // With the button, which the question about the place hangs from.
    onNew?: (button: HTMLElement) => void,
    onImport?: (button: HTMLElement) => void,
    onShowHidden?: () => void,
    // Look in every context, with the same filter.
    onWhole?: () => void,
    onAgain?: () => void,
};

/** The props. */
export type EmptyPlansProps = EmptyWays & {
    labels: Labels,
    kind: EmptyKind,
    // What the context is called, for a list of one.
    place: string,
    cancreate: boolean,
    // Whether what was pressed is on its way.
    busy?: boolean,
    // Core's own page of templates, offered where the whole workspace could not be read.
    corepage?: string,
    // The words, for who had the focus on what went.
    titleRef?: RefObject<HTMLParagraphElement | null>,
};

/** The icon of each. */
const ICONS: Record<EmptyKind, string> = {
    site: 'fa-clipboard-list', place: 'fa-clipboard-list', has: 'fa-filter', hidden: 'fa-eye-slash',
    failed: 'fa-triangle-exclamation',
};

/**
 * Whether what is told takes the whole workspace's place: with no template to show in the middle either.
 *
 * @param {object} state The store.
 * @param {boolean} lost Whether the list was not read (useLost()).
 * @returns {boolean} Whether it does.
 */
export const standsAlone = ({list, detail}: State, lost: boolean): boolean =>
    emptyOf(list) === 'site' || (lost && detail.detail === null);

/**
 * Whether the list is lost: until it was read, and not only until it is asked for again, or its button would go under the press.
 *
 * @param {string} status The list's.
 * @returns {object} Whether it is, and whether it is on its way again.
 */
export const useLost = (status: ListState['status']): {lost: boolean, again: boolean} => {
    const was = useRef(false);
    was.current = status === 'failed' || (was.current && status === 'reading');
    return {lost: was.current, again: was.current && status === 'reading'};
};

/**
 * What is said of it: a title, and a sentence under it, empty for none.
 *
 * @param {object} props The props.
 * @returns {object} The words.
 */
const wordsOf = ({labels, kind, place, cancreate}: EmptyPlansProps): {title: string, text: string} => {
    switch (kind) {
        case 'failed':
            return {title: labels.hubplans_failed, text: labels.hubplans_failed_text};
        case 'has':
            return {title: labels.hubplans_none_has, text: ''};
        case 'hidden':
            return {title: labels.hubplans_allhidden, text: ''};
        default:
            if (!cancreate) {
                return {title: labels.hubplans_empty_reader, text: ''};
            }
            return kind === 'place' ? {title: fill(labels.hubplans_none_here, place), text: ''}
                : {title: labels.hubplans_empty_title, text: labels.hubplans_empty_text};
    }
};

/**
 * What can be done about it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The buttons, or nothing.
 */
const Ways = (props: EmptyPlansProps): ReactNode => {
    const {labels, kind, cancreate, busy = false, onNew, onImport, onShowHidden, onWhole, onAgain} = props;
    if (kind === 'failed') {
        return onAgain ? (
            <button type="button" className="btn btn-outline-secondary" aria-disabled={busy ? true : undefined}
                onClick={() => (busy ? undefined : onAgain())}>
                {busy ? <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
                    : <i className="fa fa-rotate me-1" aria-hidden="true" />}
                {labels.hubv2_insights_retry}
            </button>
        ) : null;
    }
    if (kind === 'site') {
        return cancreate ? (
            <>
                {onNew ? (
                    <button type="button" className="btn btn-primary" onClick={(event) => onNew(event.currentTarget)}>
                        <i className="fa fa-plus me-1" aria-hidden="true" />{labels.hubplans_new}
                    </button>
                ) : null}
                {onImport ? (
                    <button type="button" className="btn btn-outline-secondary" onClick={(event) => onImport(event.currentTarget)}>
                        <i className="fa fa-upload me-1" aria-hidden="true" />{labels.hubplans_import}
                    </button>
                ) : null}
            </>
        ) : null;
    }
    const [word, run] = kind === 'hidden' ? [labels.central_plans_showdisabled, onShowHidden]
        : [labels.hubplans_allcontexts, onWhole];
    return run ? <button type="button" className="btn btn-outline-secondary" onClick={run}>{word}</button> : null;
};

/**
 * What stands there.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const EmptyPlans = (props: EmptyPlansProps): ReactNode => {
    const {labels, kind, corepage, titleRef} = props;
    const {title, text} = wordsOf(props);
    const failed = kind === 'failed';
    return (
        <div className="local-dimensions-hubv2-oempty local-dimensions-plans-empty" data-region="plans-empty" data-kind={kind}>
            <span className={`local-dimensions-hubv2-oempty-icon${failed ? ' local-dimensions-hubv2-oempty-icon--warning' : ''}`}
                aria-hidden="true">
                <i className={`fa ${ICONS[kind]}`} />
            </span>
            {/* The alert holds the words alone: with the button in it, its name would be read among them. */}
            <div role={failed ? 'alert' : undefined} className="local-dimensions-hubv2-emptysaid">
                <p ref={titleRef} tabIndex={-1} className="local-dimensions-hubv2-oempty-title">{title}</p>
                {text ? <p className="local-dimensions-hubv2-oempty-text">{text}</p> : null}
            </div>
            <div className="local-dimensions-hubv2-emptyways"><Ways {...props} /></div>
            {failed && corepage ? <a href={corepage}>{labels.hubplans_corepage}</a> : null}
        </div>
    );
};

export default EmptyPlans;
