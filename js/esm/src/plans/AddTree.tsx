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
 * The rows of the window that adds competencies: a structure's tree, whose levels are read as they are opened, or what a text
 * found, by structure and with the way to each.
 *
 * It is a tree with one Tab stop that picks several, as the Competencies tab's is for a manager: a press on a row, Space and Enter
 * pick it, with Shift the rows from the last one, and the arrows open and close its branches. One the template has is there, off,
 * and says so. The box is a picture of what the row says by itself.
 *
 * What reads on at a list's end is a row, so that the keys reach it; the first level's goes on by itself as it comes into sight.
 *
 * @module     local_dimensions/plans/AddTree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {CSSProperties, KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {heldKey} from '../hubv2/gestures';
import {clickGesture, pickGesture} from '../hubv2/multiselect';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {AccessWord} from '../hubv2/types';
import {SLOW} from '../hubv2/useslowly';
import {courseWords, keyOf, pickable} from './addlists';
import type {AddRow, Asked, Choice} from './addlists';
import {bandOf} from './CompetencyRow';
import type {Pick as Picking} from './useadd';

/** What the ids of a row's parts begin with. */
const ID = 'local-dimensions-plans-add';

/** The property a row's indentation is made of, in the stylesheet. */
const LEVEL = '--local-dimensions-plans-add-level';

/** What a key asks for: another row, the picks up to the next one, a pick, or a branch. */
export type KeyAct = {kind: 'go', to: string | undefined} | {kind: 'extend', by: -1 | 1}
    | {kind: 'pick', how: 'one' | 'range' | 'level'} | {kind: 'branch'};

/**
 * What an arrow to a side does: with the reading it opens a branch and goes into it, against it closes one and goes out.
 *
 * @param {object} row The row.
 * @param {string|undefined} next The key of the one after it.
 * @param {boolean} inwards Whether it goes with the reading.
 * @returns {object} What it asks for.
 */
const sideways = (row: AddRow, next: string | undefined, inwards: boolean): KeyAct => {
    const open = row.kind === 'choice' ? row.open : null;
    if (row.kind === 'choice' && open === !inwards) {
        return {kind: 'branch'};
    }
    const out = row.kind === 'wait' ? null : row.parent;
    return {kind: 'go', to: inwards ? (open && next) || undefined : out ?? undefined};
};

/**
 * What a key asks for on a row (the APG tree of several that are picked).
 *
 * @param {object} key The key and its modifiers.
 * @param {Array} walk The rows a person can stand on.
 * @param {number} at Where the row stands among them.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {object|null} It, null for a key that is not the list's.
 */
export const keyAct = (key: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey'>, walk: AddRow[], at: number,
    rtl: boolean): KeyAct | null => {
    const gesture = pickGesture(key);
    if (gesture === 'up' || gesture === 'down') {
        return {kind: 'extend', by: gesture === 'up' ? -1 : 1};
    }
    if (gesture === 'level') {
        return {kind: 'pick', how: 'level'};
    }
    if (key.ctrlKey || key.metaKey || key.altKey) {
        return null;
    }
    if (key.key === ' ' || key.key === 'Enter') {
        return {kind: 'pick', how: key.shiftKey ? 'range' : 'one'};
    }
    const steps: Record<string, KeyAct> = {
        ArrowDown: {kind: 'go', to: walk[at + 1]?.key},
        ArrowUp: {kind: 'go', to: walk[at - 1]?.key},
        Home: {kind: 'go', to: walk[0].key},
        End: {kind: 'go', to: walk[walk.length - 1].key},
        ArrowRight: sideways(walk[at], walk[at + 1]?.key, !rtl),
        ArrowLeft: sideways(walk[at], walk[at + 1]?.key, rtl),
    };
    return key.shiftKey ? null : steps[key.key] ?? null;
};

/** The list's props. */
export type AddTreeProps = {
    labels: Labels,
    // The name of the list, and the rows of it.
    name: string,
    rows: AddRow[],
    // The list that is shown: another one has a Tab stop of its own.
    asked: Asked,
    picked: number[],
    inside: Set<number>,
    access: AccessWord,
    rtl: boolean,
    // Whether nothing can be picked now, and whether these are the rows of the text before.
    still: boolean,
    old: boolean,
    listRef: RefObject<HTMLDivElement | null>,
    onPick: (pick: Picking, order: ReturnType<typeof pickable>, choices: Choice[]) => void,
    onToggle: (choice: Choice) => void,
    onMore: (asked: Asked) => void,
};

/** What a press on a row does. */
type RowProps = Pick<AddTreeProps, 'labels' | 'inside' | 'picked' | 'access' | 'still'> & {
    active: boolean,
    // Whether the way to it is drawn: what a text found has none around it.
    found: boolean,
    onPress: (event: MouseEvent<HTMLElement>) => void,
    onChevron: () => void,
};

/**
 * How deep a row is, for the stylesheet.
 *
 * @param {number} level Its level.
 * @returns {object} The style.
 */
const deep = (level: number): CSSProperties => ({[LEVEL]: level - 1} as CSSProperties);

/**
 * The chevron of a row, or its room where nothing opens.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const Chevron = ({open, onPress}: {open: boolean | null, onPress: () => void}): ReactNode => (open === null
    ? <span className="local-dimensions-hubv2-otoggle" aria-hidden="true" /> : (
        <span className="local-dimensions-hubv2-otoggle local-dimensions-hubv2-otoggle-on" aria-hidden="true" data-control="branch"
            onClick={(event) => {
                event.stopPropagation();
                onPress();
            }}>
            <i className={`fa ${open ? 'fa-chevron-down' : 'fa-chevron-right local-dimensions-hubv2-chevron'}`} />
        </span>
    ));

/**
 * What is under a name: the ID number, and the way to it for what a text found.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line, nothing where there is neither.
 */
const Facts = ({labels, id, idnumber, way}: {labels: Labels, id: string, idnumber: string, way: string}): ReactNode => (
    idnumber === '' && way === '' ? null : (
        <span id={id} className="local-dimensions-plans-addfacts">
            {idnumber === '' ? null : (
                <><span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{idnumber}</bdi></>
            )}
            {idnumber !== '' && way !== '' ? ' · ' : null}
            {way === '' ? null : <bdi>{way}</bdi>}
        </span>
    ));

/**
 * A competency.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const ChoiceRow = (props: RowProps & {row: AddRow & {kind: 'choice'}}): ReactNode => {
    const {labels, row, inside, picked, access, still, active, found, onPress, onChevron} = props;
    const {choice: {id, shortname, idnumber, path, bgcolor, coursecount}, level, at, of, open} = row;
    const isin = inside.has(id);
    const ispicked = picked.includes(id);
    const band = bandOf(bgcolor);
    const way = found ? path : '';
    const end = isin ? labels.hubplans_add_already : courseWords(labels, coursecount, access);
    const described = [...(idnumber + way === '' ? [] : [`${ID}-${id}-facts`]), ...(end === '' ? [] : [`${ID}-${id}-end`])];
    return (
        <div role="treeitem" data-key={row.key} tabIndex={active ? 0 : -1} aria-level={level} aria-posinset={at} aria-setsize={of}
            aria-expanded={open ?? undefined} aria-selected={isin ? undefined : ispicked}
            aria-disabled={isin || still ? true : undefined} aria-labelledby={`${ID}-${id}-name`}
            aria-describedby={described.join(' ') || undefined} style={deep(level)} onClick={onPress}
            className={['local-dimensions-plans-addrow', ...(isin ? ['local-dimensions-plans-addrow--in'] : [])].join(' ')}>
            {found ? null : <Chevron open={open} onPress={onChevron} />}
            <input type="checkbox" className="form-check-input local-dimensions-plans-addbox" tabIndex={-1} aria-hidden="true"
                checked={isin || ispicked} disabled={isin} readOnly />
            <span className={`${band.className} local-dimensions-plans-cband`} style={band.style} aria-hidden="true" />
            <span className="local-dimensions-plans-addwords">
                <span className="local-dimensions-plans-addtext">
                    <span id={`${ID}-${id}-name`} className="local-dimensions-plans-addname">{shortname}</span>
                    <Facts labels={labels} id={`${ID}-${id}-facts`} idnumber={idnumber} way={way} />
                </span>
                {end === '' ? null : <span id={`${ID}-${id}-end`} className="local-dimensions-plans-addend">{end}</span>}
            </span>
        </div>
    );
};

/**
 * What reads on at a list's end, or tries again.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const MoreRow = ({labels, row, active, endRef, onPress}: {
    labels: Labels, row: AddRow & {kind: 'more'}, active: boolean, endRef?: RefObject<HTMLDivElement | null>, onPress: () => void,
}): ReactNode => {
    const {failed, whose, left, reading, level} = row;
    const lost = whose ? fill(labels.hubv2_branch_failed, whose) : labels.hubv2_more_failed;
    const words = failed === null ? fill(labels.hubv2_loadmore, String(left)) : labels.hubv2_insights_retry;
    return (
        <div ref={endRef} role="treeitem" data-key={row.key} tabIndex={active ? 0 : -1} aria-level={level} style={deep(level)}
            aria-disabled={reading ? true : undefined} className="local-dimensions-plans-addrow local-dimensions-plans-addmore"
            onClick={onPress}>
            {failed === null ? null : (
                <span className="local-dimensions-plans-addlost">
                    <i className="fa fa-triangle-exclamation" aria-hidden="true" /> {failed === '' ? lost : failed}{' '}
                </span>
            )}
            {reading ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
            <span className="local-dimensions-plans-addway">{words}</span>
        </div>
    );
};

/**
 * Grey lines where the rows of a branch will be, once the wait for them has lasted.
 *
 * @param {object} props The props.
 * @returns {ReactNode} They.
 */
export const GreyRows = ({level, lines}: {level: number, lines: number}): ReactNode => {
    const [late, setLate] = useState(false);
    useEffect(() => {
        const timer = window.setTimeout(() => setLate(true), SLOW);
        return () => window.clearTimeout(timer);
    }, []);
    return late ? (
        <div className="local-dimensions-sk local-dimensions-plans-addgrey" aria-hidden="true" aria-busy="true" style={deep(level)}>
            {Array.from({length: lines}, (unused, line) => <span key={line} className="local-dimensions-sk-block" />)}
        </div>
    ) : null;
};

/**
 * The rows that are of one structure each, in their order, for what a text found.
 *
 * @param {Array} rows The rows.
 * @returns {Array} The groups; what reads on is in the last.
 */
const groupsOf = (rows: AddRow[]): {structure: number, name: string, rows: AddRow[]}[] =>
    rows.reduce<{structure: number, name: string, rows: AddRow[]}[]>((groups, row) => {
        const last = groups[groups.length - 1];
        if (last && (row.kind !== 'choice' || row.choice.structure === last.structure)) {
            last.rows.push(row);
        } else if (row.kind === 'choice') {
            groups.push({structure: row.choice.structure, name: row.choice.structurename, rows: [row]});
        }
        return groups;
    }, []);

/**
 * The list.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The tree.
 */
const AddTree = (props: AddTreeProps): ReactNode => {
    const {labels, name, rows, asked, picked, inside, access, rtl, still, old, listRef, onPick, onToggle, onMore} = props;
    const found = asked.kind === 'search';
    const list = keyOf(asked);
    // The Tab stop of each list, and the row that is to have the focus once what was pressed for has come.
    const [stops, setStops] = useState<Record<string, string>>({});
    const wanted = useRef<{list: string, after: string} | null>(null);
    const end = useRef<HTMLDivElement>(null);
    const walk = rows.filter((row) => row.kind !== 'wait');
    const stop = walk.find(({key}) => key === stops[list])?.key ?? walk[0]?.key;
    const order = pickable(rows, inside);
    const choices = rows.flatMap((row) => (row.kind === 'choice' ? [row.choice] : []));
    /**
     * The element of a row.
     *
     * @param {string|undefined} key The row's.
     * @returns {HTMLElement|null} It, null for none.
     */
    const rowOf = (key: string | undefined): HTMLElement | null =>
        listRef.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key ?? '')}"]`) ?? null;

    /**
     * Give a row the focus, and make it the Tab stop.
     *
     * @param {string|undefined} key The row's; nothing is done for none.
     * @returns {void}
     */
    const go = (key: string | undefined): void => {
        if (key) {
            setStops((before) => ({...before, [list]: key}));
            rowOf(key)?.focus();
        }
    };

    /**
     * Read on from a row that says so. The first row it brings is to have the focus.
     *
     * @param {object} row The row.
     * @returns {void}
     */
    const more = (row: AddRow & {kind: 'more'}): void => {
        if (row.reading) {
            return;
        }
        if (row.whose !== null) {
            // Grey lines take its place until the branch is here.
            go(row.parent ?? undefined);
        } else {
            wanted.current = {list: row.key, after: walk[walk.indexOf(row) - 1].key};
        }
        onMore(row.asked);
    };

    useLayoutEffect(() => {
        const want = wanted.current;
        if (!want) {
            return;
        }
        const next = walk[walk.findIndex(({key}) => key === want.after) + 1];
        const active = document.activeElement;
        // Whoever went on meanwhile stays where they are.
        if (active !== rowOf(want.list) && active !== document.body && active !== null) {
            wanted.current = null;
        } else if (next && next.key !== want.list) {
            wanted.current = null;
            go(next.key);
        } else if (!next) {
            // It brought nothing.
            wanted.current = null;
            go(walk[walk.length - 1]?.key);
        }
    });

    // The first level, and what a text found, go on by themselves as their end comes into sight; not after a loss.
    const last = rows[rows.length - 1];
    const goes = last?.kind === 'more' && last.level === 1 && !last.reading && last.failed === null && !old;
    useEffect(() => {
        if (!goes || !end.current || typeof IntersectionObserver === 'undefined') {
            return undefined;
        }
        const observer = new IntersectionObserver((entries) => {
            if (entries.some(({isIntersecting}) => isIntersecting)) {
                onMore(asked);
            }
            // Of the page: in a low window the list is not what scrolls, and its end is always in it.
        }, {root: null});
        observer.observe(end.current);
        return () => observer.disconnect();
    }, [goes, rows.length, list]);

    /**
     * Do on a row what a key asks for.
     *
     * @param {object} act It.
     * @param {number} at Where the row stands.
     * @returns {void}
     */
    const run = (act: KeyAct, at: number): void => {
        const row = walk[at];
        const id = row.kind === 'choice' && !inside.has(row.choice.id) ? row.choice.id : null;
        if (act.kind === 'go') {
            go(act.to);
        } else if (act.kind === 'extend') {
            const to = walk[at + act.by];
            go(to?.key);
            if (to?.kind === 'choice') {
                onPick({kind: 'range', id: to.choice.id, from: id}, order, choices);
            }
        } else if (row.kind === 'more') {
            more(row);
        } else if (act.kind === 'branch' && row.kind === 'choice') {
            onToggle(row.choice);
        } else if (act.kind === 'pick' && id !== null) {
            onPick(act.how === 'range' ? {kind: 'range', id, from: null} : {kind: act.how, id}, order, choices);
        }
    };

    /**
     * Hear a key.
     *
     * @param {object} event The key.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
        const key = (event.target as Element).closest<HTMLElement>('[data-key]')?.dataset.key;
        const at = walk.findIndex((row) => row.key === key);
        const act = at < 0 || heldKey(event) ? null : keyAct(event, walk, at, rtl);
        if (act) {
            event.preventDefault();
            run(act, at);
        }
    };

    /**
     * Draw a row.
     *
     * @param {object} row The row.
     * @returns {ReactNode} It.
     */
    const draw = (row: AddRow): ReactNode => {
        if (row.kind === 'wait') {
            return <GreyRows key={row.key} level={row.level} lines={row.level === 1 ? 8 : 3} />;
        }
        if (row.kind === 'more') {
            return (
                <MoreRow key={row.key} labels={labels} row={row} active={row.key === stop} endRef={row === last ? end : undefined}
                    onPress={() => {
                        go(row.key);
                        more(row);
                    }} />
            );
        }
        const {id} = row.choice;
        return (
            <ChoiceRow key={row.key} labels={labels} row={row} picked={picked} inside={inside} access={access} still={still}
                active={row.key === stop} found={found}
                onPress={(event) => {
                    go(row.key);
                    onPick(clickGesture(event, true) === 'extend' ? {kind: 'range', id, from: null} : {kind: 'one', id},
                        order, choices);
                }}
                onChevron={() => {
                    go(row.key);
                    onToggle(row.choice);
                }} />
        );
    };
    return (
        <div role="tree" aria-label={name} aria-multiselectable="true" onKeyDown={onKeyDown}
            // A press with Shift would mark the words between the two.
            onMouseDown={(event) => (event.shiftKey ? event.preventDefault() : undefined)}
            className={['local-dimensions-plans-addtree', ...(old ? ['local-dimensions-plans-addtree--old'] : [])].join(' ')}>
            {found ? groupsOf(rows).map((group) => (
                <div key={group.structure} role="group" aria-labelledby={`${ID}-of-${group.structure}`}>
                    <div id={`${ID}-of-${group.structure}`} className="local-dimensions-plans-addgroup">{group.name}</div>
                    {group.rows.map(draw)}
                </div>
            )) : rows.map(draw)}
        </div>
    );
};

export default AddTree;
