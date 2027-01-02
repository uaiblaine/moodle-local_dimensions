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
 * The search of the bar: templates, which a press opens, and competencies, which a press filters the list by.
 *
 * Its keys are the other tab's (hubv2/Search.tsx): down enters the results, Escape closes them, and Enter in the field takes the
 * first one, waiting for the answer to what was typed. Each group says how many more there are, and who manages hidden templates is
 * told of those that match, with a press that lists them.
 *
 * It is drawn in the bar and in the popover of a bar with no room for it (hubv2/Bar.tsx `searchslot`).
 *
 * @module     local_dimensions/plans/PlanSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {FocusEvent, KeyboardEvent, ReactNode, RefObject} from 'react';
import {heldKey} from '../hubv2/gestures';
import {fill, fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useSlowly} from '../hubv2/useslowly';
import {Band} from './Row';
import {usePlanSearch} from './useplansearch';
import type {PlansFound} from './useplansearch';
import type {Asked} from './types';

/** The search's props. */
export type PlanSearchProps = {
    labels: Labels,
    // What the list is asked for: the search is of the same place, with the hidden ones or without.
    asked: Asked,
    fieldRef?: RefObject<HTMLInputElement | null>,
    onTemplate: (id: number) => void,
    onCompetency: (competency: {id: number, name: string}) => void,
    onShowHidden: () => void,
    // Something was chosen, before any of these but the last is told: what the search is in may close.
    done?: () => void,
};

/** A result, whichever it is of. */
type Hit = {key: string, name: string, note: string, colour: string, hidden: boolean, kind: 'template' | 'competency',
    of: {id: number, shortname: string}};

/**
 * Some of the results, under their heading.
 *
 * @param {object} props The props.
 * @returns {ReactNode} They, or nothing.
 */
const Hits = ({title, hits, word, onChoose}: {title: string, hits: Hit[], word: string,
    onChoose: (hit: Hit, bykey: boolean) => void}): ReactNode => {
    const id = useId();
    return hits.length === 0 ? null : (
        <>
            <p id={id} className="local-dimensions-plans-hitshead">{title}</p>
            <ul aria-labelledby={id} className="list-unstyled mb-0">
                {hits.map((hit) => (
                    <li key={hit.key}>
                        <button type="button" className="local-dimensions-hubv2-search-hit local-dimensions-plans-hit"
                            onClick={(event) => onChoose(hit, event.detail === 0)}>
                            <Band colour={hit.colour} />
                            <bdi className="local-dimensions-plans-hitname">{hit.name}</bdi>
                            {hit.hidden ? (
                                <span className="local-dimensions-hubv2-status">
                                    <i className="fa fa-eye-slash" aria-hidden="true" />{word}
                                </span>
                            ) : null}
                            {hit.note ? <bdi className="local-dimensions-plans-hitnote">{hit.note}</bdi> : null}
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
};

/**
 * How many were found, with those that are not shown.
 *
 * @param {object} found The answer.
 * @returns {number} How many.
 */
const totalOf = ({templates, moretemplates, competencies, morecompetencies}: PlansFound): number =>
    templates.length + moretemplates + competencies.length + morecompetencies;

/**
 * The search.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The field and its results.
 */
const PlanSearch = (props: PlanSearchProps): ReactNode => {
    const {labels, asked, fieldRef, onTemplate, onCompetency, onShowHidden, done} = props;
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const fieldid = useId();
    const listid = useId();
    const box = useRef<HTMLDivElement>(null);
    const results = useRef<HTMLDivElement>(null);
    const search = usePlanSearch(asked, query);
    const {status, found} = search;
    const waiting = status === 'waiting';
    const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : '');
    const shown = open && status !== 'idle';

    /**
     * Close the results, and give up an Enter that waits for them.
     *
     * @returns {void}
     */
    const close = (): void => {
        setOpen(false);
        search.leave();
    };
    const latest = useRef(close);
    latest.current = close;

    // A press outside closes the results.
    useEffect(() => {
        if (!shown) {
            return undefined;
        }
        /**
         * Close on a press outside.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onPointer = (event: PointerEvent): void => {
            if (!box.current?.contains(event.target as Node | null)) {
                latest.current();
            }
        };
        document.addEventListener('pointerdown', onPointer, true);
        return () => document.removeEventListener('pointerdown', onPointer, true);
    }, [shown]);

    /**
     * Give the focus to the field: what was pressed goes with what it stood in.
     *
     * @returns {void}
     */
    const toField = (): void => document.getElementById(fieldid)?.focus();

    /**
     * Take a result. A key leaves the focus on the field, until what it leads to has it: a press would bring a phone's keyboard.
     *
     * @param {object} hit The result.
     * @param {boolean} bykey Whether a key took it.
     * @returns {void}
     */
    const choose = (hit: Hit, bykey: boolean): void => {
        if (bykey) {
            toField();
        }
        close();
        done?.();
        if (hit.kind === 'template') {
            onTemplate(hit.of.id);
        } else {
            onCompetency({id: hit.of.id, name: hit.of.shortname});
        }
    };

    /**
     * The templates of an answer.
     *
     * @param {object|null} answer The answer.
     * @returns {Array} They.
     */
    const templatesOf = (answer: PlansFound | null): Hit[] => (answer?.templates ?? []).map((one) => ({
        key: `t${one.id}`, name: one.shortname, note: one.idnumber, colour: one.bgcolor, hidden: !one.visible,
        of: one, kind: 'template',
    }));
    /**
     * The competencies of an answer.
     *
     * @param {object|null} answer The answer.
     * @returns {Array} They.
     */
    const competenciesOf = (answer: PlansFound | null): Hit[] => (answer?.competencies ?? []).map((one) => ({
        key: `c${one.id}`, name: one.shortname, note: fillCount(labels, 'hubplans_count', one.templatecount), colour: one.bgcolor,
        hidden: false, of: one, kind: 'competency',
    }));

    /**
     * The field's keys: down enters the results, Escape closes them, Enter takes the first.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onFieldKey = (event: KeyboardEvent): void => {
        if (event.key === 'Escape' && shown) {
            // A search field clears itself on it, and what is around the search has another use for one.
            event.preventDefault();
            event.stopPropagation();
            close();
        } else if (event.key === 'ArrowDown' && shown) {
            event.preventDefault();
            results.current?.querySelector('button')?.focus();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            if (!heldKey(event)) {
                search.enter((answer) => {
                    const first = [...templatesOf(answer), ...competenciesOf(answer)][0];
                    if (first) {
                        choose(first, false);
                    }
                });
            }
        }
    };

    /**
     * The keys of the results: the arrows walk them, up from the first is the field, and Escape closes them.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onListKey = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (heldKey(event)) {
            return;
        }
        const buttons = [...(results.current?.querySelectorAll('button') ?? [])];
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next = event.key === 'ArrowDown' ? Math.min(index + 1, buttons.length - 1) : index - 1;
            (next < 0 ? document.getElementById(fieldid) : buttons[next])?.focus();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            // The field opens the results as it takes the focus, so they are closed after it.
            toField();
            close();
        }
    };

    /**
     * Close the results when the focus goes to a control outside the search. Not when it goes to nothing: Safari gives a pressed
     * button no focus, and the list would close before the press on a result lands.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    const onBlur = (event: FocusEvent): void => {
        if (event.relatedTarget && !box.current?.contains(event.relatedTarget)) {
            close();
        }
    };

    const more = found ? [
        ...(found.moretemplates > 0 ? [fillCount(labels, 'hubplans_count', found.moretemplates)] : []),
        ...(found.morecompetencies > 0 ? [fillCount(labels, 'hubv2_competencies', found.morecompetencies)] : []),
    ].join(', ') : '';
    const concealed = found && !asked.withhidden ? found.hiddenmatching : 0;
    const nothing = status === 'found' && found !== null && totalOf(found) === 0;

    /**
     * What is said to a screen reader: a wait that lasts, what was found, or that there is no answer.
     *
     * @returns {string} The words, empty for none.
     */
    const said = (): string => {
        if (waiting) {
            return slowly;
        }
        if (status === 'failed') {
            return labels.hubv2_search_failed;
        }
        return status === 'found' && found ? [fillCount(labels, 'hubv2_searchresults', totalOf(found)),
            ...(concealed > 0 ? [fillCount(labels, 'hubplans_search_hidden', concealed)] : [])].join(', ') : '';
    };

    /**
     * What stands in the results' place: that there is no answer, or nothing in it.
     *
     * @param {string} icon The icon.
     * @param {string} title The words.
     * @param {string} button The button's.
     * @param {Function} run What it does; the field has the focus by then.
     * @returns {ReactNode} It.
     */
    const instead = (icon: string, title: string, button: string, run: () => void): ReactNode => (
        <div className="local-dimensions-hubv2-oempty" data-region="search-empty">
            <span className="local-dimensions-hubv2-oempty-icon" aria-hidden="true"><i className={`fa ${icon}`} /></span>
            <p className="local-dimensions-hubv2-oempty-title">{title}</p>
            {nothing ? <p className="local-dimensions-hubv2-oempty-text">{labels.hubv2_search_nonehelp}</p> : null}
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => {
                toField();
                run();
            }}>{button}</button>
        </div>
    );

    return (
        <div ref={box} className="local-dimensions-hubv2-search" onBlur={onBlur}>
            <label className="visually-hidden" htmlFor={fieldid}>{labels.hubplans_search}</label>
            {waiting ? (
                <span className="local-dimensions-hubv2-search-spin" aria-hidden="true">
                    <span className="spinner-border spinner-border-sm" />
                </span>
            ) : <i className="fa fa-magnifying-glass local-dimensions-hubv2-search-icon" aria-hidden="true" />}
            <input ref={fieldRef} id={fieldid} type="search" className="local-dimensions-hubv2-search-field" autoComplete="off"
                placeholder={labels.hubplans_search} value={query} aria-expanded={shown} aria-controls={listid}
                onChange={(event) => {
                    setOpen(true);
                    setQuery(event.target.value);
                }}
                onFocus={() => setOpen(true)} onKeyDown={onFieldKey} />
            <div className="visually-hidden" aria-live="polite">{said()}</div>
            {shown ? (
                <div ref={results} id={listid} onKeyDown={onListKey}
                    className="local-dimensions-hubv2-search-results local-dimensions-plans-results">
                    {status === 'failed'
                        ? instead('fa-triangle-exclamation', labels.hubv2_search_failed, labels.hubv2_insights_retry, search.again)
                        : null}
                    {waiting && found === null ? (
                        <p className="local-dimensions-hubv2-search-wait">{labels.hubv2_search_waiting}</p>
                    ) : null}
                    {nothing ? instead('fa-magnifying-glass', fill(labels.hubplans_search_none, found.query),
                        labels.hubv2_search_clear, () => setQuery('')) : null}
                    <Hits title={labels.hubplans_search_templates} hits={templatesOf(found)} word={labels.hubplans_hidden}
                        onChoose={choose} />
                    <Hits title={labels.hubplans_search_competencies} hits={competenciesOf(found)} word="" onChoose={choose} />
                    {more ? (
                        <p className="local-dimensions-plans-hitshead">{fill(labels.hubplans_search_morefound, more)}</p>
                    ) : null}
                    {concealed > 0 ? (
                        <button type="button" className="local-dimensions-hubv2-search-hit local-dimensions-plans-hit"
                            onClick={() => {
                                // It goes with the answer, which has them among the others.
                                toField();
                                onShowHidden();
                            }}>
                            <i className="fa fa-eye-slash local-dimensions-plans-hiticon" aria-hidden="true" />
                            <span className="local-dimensions-plans-hitname">
                                {fillCount(labels, 'hubplans_search_hidden', concealed)}
                            </span>
                            <span className="local-dimensions-plans-hitnote">{labels.hubplans_show}</span>
                        </button>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
};

export default PlanSearch;
