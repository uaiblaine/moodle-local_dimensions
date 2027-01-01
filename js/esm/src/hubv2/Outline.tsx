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
 * The outline: the workspace's tree as an APG Tree View, beside the map, on the same store.
 *
 * A flat list of treeitems (outlinerows.ts says why) with one Tab stop; the workspace owns the keyboard
 * (keynav.ts, the same key map as the map's, plus type-ahead here), the selection and every action,
 * and this component only draws the rows and reports clicks. A row's click selects it, or picks the
 * one of two while a press links them; its chevron only opens or closes. Each row is named by the competency
 * alone and described by its meta in words (children, rule, related competencies), so the state a
 * screen reader already reads from aria-expanded and aria-level is not said twice. A lens adds its short meta
 * (a count, a mark) and its words to the description; while the checker is open a row with findings carries a
 * warning mark and their count, said in the description too.
 *
 * What a row shows is drawn whole or not at all (styles.css, `-oend`): as the room ends the level's name goes first, then the
 * ID number, the related competencies, the rule and the count, and only then does the name take an ellipsis. A lens's and the
 * checker's marks were just asked for, so they stay and the name gives way to them; only a rule's words beside the lens's icon
 * go, after the count.
 *
 * A row hovered or selected shows its toolbar (Toolbar.tsx) in the place of the marks and the count, which its description
 * still says; it comes after the name in the page's order, so a name-based locator finds the row first.
 *
 * A row of a manager's is dragged by any part of it that is no control (usetreedrag.ts). The outline draws what the drag, or a
 * move that is out, shows on the rows: those that go, dimmed; the row that would receive them, tinted; and the line of the
 * place.
 *
 * For a manager the tree is multi-select (aria-multiselectable), the APG way: each competency row starts with a real
 * check box named "Select <name>", out of the Tab order (the row is the stop; Space on it toggles the box), and the
 * row's aria-selected follows the box, true or false on every competency row. The competency the panel shows is then
 * the row's aria-current, and Enter keeps choosing it. For a reader the variant is absent: no box, and the tree stays
 * single-select, aria-selected on the panel's competency alone. The framework and "load more" rows are never picked;
 * they keep an empty place of the box's width so the names stay aligned.
 *
 * @module     local_dimensions/hubv2/Outline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {
    CSSProperties, FocusEvent, HTMLAttributes, KeyboardEvent, MouseEvent, PointerEvent, ReactNode, RefObject,
} from 'react';
import {headWords, levelTerm} from './columns';
import {DropLine} from './DragLayer';
import type {Cue} from './droptarget';
import {isHexColour} from './html';
import {marksRule, markWords, rowMark} from './lenses';
import type {ItemMark} from './lenses';
import type {LinkLook} from './linkmode';
import {isMany} from './mapsize';
import Menu from './Menu';
import {moreWords} from './morewords';
import type {MoreWords} from './morewords';
import type {Out} from './usemoves';
import type {Dragged} from './usetreedrag';
import {rowIndent, rowMeta} from './outlinerows';
import type {DisplayOption, OutlineDisplay, OutlineRow} from './outlinerows';
import {bringIntoSight, overKeyboard} from './scroller';
import SimSign from './SimSign';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {Toolbar} from './Toolbar';
import type {ToolPress} from './Toolbar';
import type {ItemTools} from './itemtools';
import type {Framework, StructureNode} from './types';
import {useBackOverKeyboard} from './visibleheight';
import {useFoot} from './usefoot';
import {useRoom} from './useroom';
import {displayItems} from './viewmenu';

/** The outline's id, which the splitter controls, and the prefix of its rows' ids; one workspace per page. */
const ID = 'local-dimensions-hubv2-outline';

/** The list's classes, while a row is dragged and else. */
const TREE_CLASSES = {
    still: 'local-dimensions-hubv2-tree',
    dragging: 'local-dimensions-hubv2-tree local-dimensions-hubv2-dragging',
};

/** The one it has besides with so many rows that what is in those out of sight is laid out only as they come into it. */
const TREE_MANY = 'local-dimensions-hubv2-tree--many';

/** How many grey rows stand for a branch being loaded. */
const SKELETON_ROWS = 3;

/** What the outline reports to the workspace. */
export type OutlineActions = {
    // A row clicked: select it, or choose it as one of two while a press links them.
    activate: (row: OutlineRow, event: MouseEvent<HTMLElement>) => void,
    // A row double-clicked, and right-clicked.
    doubleClick: (row: OutlineRow, event: MouseEvent<HTMLElement>) => void,
    rightClick: (row: OutlineRow, event: MouseEvent<HTMLElement>) => void,
    // The pointer pressed on a competency's row, which may be the start of a drag.
    grab: (id: number, event: PointerEvent<HTMLElement>) => void,
    // The pointer coming to a row or leaving it, and a press on its toolbar.
    hover: (id: number, on: boolean) => void,
    press: (id: number, ...pressed: Parameters<ToolPress>) => void,
    toggle: (id: number) => void,
    loadMore: (parent: number) => void,
    expandAll: () => void,
    collapseAll: () => void,
    onKeyDown: (event: KeyboardEvent<HTMLUListElement>) => void,
    onFocus: (event: FocusEvent<HTMLUListElement>) => void,
    onBlur: (event: FocusEvent<HTMLUListElement>) => void,
    // A display option of the header's menu, toggled.
    toggleDisplay: (option: DisplayOption) => void,
    // A competency's box pressed: pick it for the bulk dock, or release it.
    pick: (id: number) => void,
};

/** The inline editor and where it stands: after a row, or in place of one (a rename). */
export type OutlineEditor = {key: string, replace: boolean, node: ReactNode};

/** The outline's props. */
export type OutlineProps = {
    labels: Labels,
    framework: Framework,
    count: number,
    rows: OutlineRow[],
    selected: number | null,
    // The selected competency's related competencies, once read; the only relations the tree knows.
    relatedcount: number | null,
    // The row that carries tabindex 0.
    active: string,
    // The parents whose first page is loading, and those a "load more" row asked more of.
    loading: number[],
    paging: number[],
    expanding: boolean,
    notice: string,
    rtl: boolean,
    // The size of a page of children, which a "load more" row loads at most.
    pagesize: number,
    listRef: RefObject<HTMLUListElement | null>,
    actions: OutlineActions,
    display: OutlineDisplay,
    // Whether its head is left out: what it holds is in the view options of a narrow workspace (viewmenu.ts).
    bare?: boolean,
    // Whether the outline is a narrow one, whose levels are indented less (outlinewidth.WHOLE_TOOLBAR).
    narrow: boolean,
    // A row's toolbar, given whether the pointer is on it, and the row whose menu is open here.
    toolsFor: (row: OutlineRow, hovered: boolean) => ItemTools | null,
    menuOpen: number | null,
    editor: OutlineEditor | null,
    mac: boolean,
    // What the lens shown puts on each competency's row (lenses.ts); empty without a lens.
    marks: Map<number, ItemMark>,
    // Findings by competency (0 the framework) while the checker is open, and their count in words.
    findings: Map<number, number>,
    findingwords: (count: number) => string,
    // The competencies a change being confirmed touches, ROOT for the framework.
    impact: Set<number>,
    // Whether the viewer may pick competencies for the bulk dock (a manager), and those picked.
    multiselect: boolean,
    picked: Set<number>,
    // How many picks each closed branch holds, by the competency (multiselect.heldInside()).
    inside: Map<number, number>,
    // While a press links two: what each item is to that, ROOT for the framework, null for one that is as ever; null while none
    // does.
    link?: ((id: number) => LinkLook | null) | null,
    // The competency whose move is being written, whose row waits.
    out: Out | null,
    // The competency being dragged, whose rows are dimmed, and what a drag or a move that is out shows of its place.
    dragged: Dragged | null,
    cue: Cue | null,
    // The message about the last move, which lies over the foot of the tree, and how tall it is, in pixels.
    message: ReactNode,
    room: number,
    // How much of the tree's foot the bulk dock may lie over, in pixels, 0 while nothing is picked.
    dock: number,
    // The toolbar of the relation that is open, and the legend of the lens, while no map is drawn to have them.
    line?: ReactNode,
    legend?: ReactNode,
    // What stands under the rows of a structure with no competency (EmptyStructure.tsx).
    empty?: ReactNode,
    // Whether a move asks its question, over everything: the display options' menu closes.
    asked: boolean,
    // The row a move ended at, to be brought into view; another serial is another move.
    landed: {key: string, serial: number} | null,
};

/** The properties with the room under the tree's last row, and with how near the tree's foot a row is brought (styles.css). */
const FOOT_PROPERTY = '--local-dimensions-hubv2-treefoot';
const COVER_PROPERTY = '--local-dimensions-hubv2-treecover';

/** The one with how tall the legend at the tree's foot is, over which a row is brought where the page scrolls. */
const STAND_PROPERTY = '--local-dimensions-hubv2-standroom';

/** The inline editor among the rows (Editor.tsx). */
const EDITOR_SELECTOR = '.local-dimensions-hubv2-oeditor';

/** How far the message stands off the tree's foot, and a little air above it, in pixels. */
const MESSAGE_STANDS = 12;

/**
 * A competency's band: the colour somebody chose for it, or its room alone. A colour nobody chose would pass for one.
 *
 * @param {object|null} node The competency, null for the framework.
 * @returns {object} The class, and the style for a colour of its own.
 */
export const bandOf = (node: StructureNode | null): {className: string, style: CSSProperties | undefined} => (
    node && isHexColour(node.bgcolor)
        ? {className: 'local-dimensions-hubv2-mark local-dimensions-hubv2-band', style: {backgroundColor: node.bgcolor}}
        : {className: 'local-dimensions-hubv2-mark', style: undefined}
);

/**
 * The rows that go with a drag: the competency's own, and those drawn under it.
 *
 * @param {Array} rows The rows.
 * @param {object|null} dragged The drag.
 * @returns {object} The first row's index and the one after the last; both -1 for none.
 */
const rowsOf = (rows: OutlineRow[], dragged: Dragged | null): {from: number, to: number} => {
    const from = rows.findIndex((row) => row.kind === 'competency' && row.id === dragged?.id);
    if (from < 0) {
        return {from, to: from};
    }
    const next = rows.findIndex((row, index) => index > from && row.level <= rows[from].level);
    return {from, to: next < 0 ? rows.length : next};
};

/**
 * The chevron of a parent row: down when open, towards the children's side when closed.
 *
 * @param {boolean} expanded Whether the row is open.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {string} The Font Awesome class.
 */
const chevron = (expanded: boolean, rtl: boolean): string => {
    if (expanded) {
        return 'fa-chevron-down';
    }
    return rtl ? 'fa-chevron-left' : 'fa-chevron-right';
};

/**
 * The quiet meta at a row's end (outlinerows.rowMeta), shown short and said in words.
 *
 * On screen a count is the quiet counter, a rule is its icon alone and the related competencies an
 * icon and a number, all hidden from assistive technology; the row's description says each in full.
 *
 * @param {object} labels The labels.
 * @param {object} row The row.
 * @param {number} count The framework's competency count.
 * @param {number|null} related The row's related competencies, when known.
 * @param {boolean} rule Whether the display options show the rule.
 * @param {boolean} lensrule Whether a lens marks the rule on this row, which is then said whatever the options.
 * @returns {object} The parts to show, the last to give way first, and the description to say.
 */
const meta = (labels: Labels, row: OutlineRow, count: number, related: number | null, rule: boolean, lensrule: boolean):
    {shown: ReactNode[], said: string} => {
    const shown: ReactNode[] = [];
    const said: string[] = [];
    rowMeta(row, count, related, rule || lensrule).forEach((part) => {
        if (part.kind === 'count') {
            shown.push(
                <span key="count" className="local-dimensions-hubv2-ometa local-dimensions-hubv2-ometa-count">{part.value}</span>
            );
            said.push(fillCount(labels, row.kind === 'framework' ? 'hubv2_competencies' : 'hubv2_children', part.value));
        } else if (part.kind === 'rule') {
            // The lens draws the same icon at the end of the row.
            if (rule && !lensrule) {
                shown.push(
                    <span key="rule" className="local-dimensions-hubv2-ometa local-dimensions-hubv2-ometa-rule">
                        <i className="fa fa-diagram-project" />
                    </span>
                );
            }
            said.push(fill(labels.hubv2_a11y_rule, part.label));
        } else {
            shown.push(
                <span key="related" className="local-dimensions-hubv2-ometa local-dimensions-hubv2-ometa-related">
                    <i className="fa fa-share-nodes" />{part.value}
                </span>
            );
            said.push(fillCount(labels, 'hubv2_outline_related', part.value));
        }
    });
    return {shown, said: said.join(', ')};
};

/**
 * What a row shows after its name besides its meta: the display options, the ID number
 * and the taxonomy, each shown short and said in words. The taxonomy is the level's term as the map's column
 * heading says it (columns.levelTerm()), so both panes name a level alike.
 *
 * @param {object} labels The labels.
 * @param {object|null} node The row's competency, null for the framework.
 * @param {object} display The display options.
 * @param {string} term The taxonomy term of the row's level.
 * @returns {Array} The parts, each {shown, said}.
 */
const displayed = (
    labels: Labels,
    node: StructureNode | null,
    display: OutlineDisplay,
    term: string,
): {shown: string, said: string}[] => {
    const parts: {shown: string, said: string}[] = [];
    if (node && display.idnumber && node.idnumber) {
        parts.push({shown: node.idnumber, said: `${labels['core:idnumber']} ${node.idnumber}`});
    }
    if (node && display.taxonomy && term) {
        // The level is said with its term whether that is shown or not.
        parts.push({shown: term, said: ''});
    }
    return parts;
};

/**
 * A row's classes: selected, touched by a change being confirmed, picked, showing its toolbar, waiting for its
 * move, going with a drag, receiving one, chosen to be linked or refused for it.
 *
 * @param {boolean} selected Whether it is selected.
 * @param {boolean} impact Whether a change being confirmed touches it.
 * @param {boolean} picked Whether it is picked for the bulk dock.
 * @param {boolean} tooled Whether it shows its toolbar.
 * @param {boolean} out Whether its move is being written.
 * @param {object} drag Whether it goes with the row dragged, and whether it would receive it.
 * @param {string|null} link What it is to the press that links two.
 * @returns {Array} The classes.
 */
const rowClasses = (
    selected: boolean,
    impact: boolean,
    picked: boolean,
    tooled: boolean,
    out: boolean,
    drag: {goes: boolean, receives: boolean},
    link: LinkLook['look'] | null,
): string[] => {
    const classes = ['local-dimensions-hubv2-orow'];
    if (picked) {
        classes.push('local-dimensions-hubv2-orow-picked');
    }
    if (selected) {
        classes.push('local-dimensions-hubv2-orow-selected');
    }
    if (impact) {
        classes.push('local-dimensions-hubv2-impact');
    }
    if (tooled) {
        classes.push('local-dimensions-hubv2-orow-tooled');
    }
    if (out) {
        classes.push('local-dimensions-hubv2-orow-out');
    }
    if (drag.goes) {
        classes.push('local-dimensions-hubv2-orow-dragged');
    }
    if (drag.receives) {
        classes.push('local-dimensions-hubv2-orow-into');
    }
    if (link === 'first') {
        classes.push('local-dimensions-hubv2-orow-link-first');
    }
    if (link === 'refused') {
        classes.push('local-dimensions-hubv2-orow-link-refused');
    }
    return classes;
};

/**
 * What a lens and the checker show at a row's end, hidden from assistive technology (the row's description says
 * it): the lens's quiet counter, icon or dashed mark, without its words (rowMark()), then the findings' warning mark and count.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The marks, or nothing.
 */
const LensMeta = ({mark, findings}: {mark: ItemMark | null, findings: number}): ReactNode => {
    const meta = mark ? mark.meta : null;
    const {kept} = rowMark(meta);
    return (
        <>
            {meta ? (
                <span className="local-dimensions-hubv2-ometa local-dimensions-hubv2-olens" aria-hidden="true"
                    title={meta.sign ? mark?.full || undefined : undefined}>
                    {meta.dashed ? <span className="local-dimensions-hubv2-ometa-unused" /> : null}
                    {meta.icon ? <i className={`fa ${meta.icon}`} /> : null}
                    {meta.sign ? <SimSign sign={meta.sign} /> : null}
                    {kept ? <bdi>{kept}</bdi> : null}
                </span>
            ) : null}
            {findings > 0 ? (
                <span className="local-dimensions-hubv2-findmark" aria-hidden="true">
                    <i className="fa fa-triangle-exclamation" />{findings}
                </span>
            ) : null}
        </>
    );
};

/**
 * A row's end, hidden from assistive technology: what gives way before the name (styles.css, `-oend`), the last to go first,
 * and after it the marks that stay. The first of the two is always there: it takes the room the name leaves, so what follows
 * stands at the row's end. A toolbar takes the place of all of it but the ID number and the level's name. Words with a number
 * in them are written in their own direction: "9 of 6 points" was put in another order on a page written right to left.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The end.
 */
const RowEnd = ({shown, extras, mark, findings, tooled}: {
    shown: ReactNode[],
    extras: string[],
    mark: ItemMark | null,
    findings: number,
    // Whether the row's toolbar stands in the place of its marks.
    tooled: boolean,
}): ReactNode => {
    const words = rowMark(mark ? mark.meta : null).words;
    return (
        <>
            <span className="local-dimensions-hubv2-oend" aria-hidden="true">
                {words && !tooled ? <span className="local-dimensions-hubv2-ometa"><bdi>{words}</bdi></span> : null}
                {tooled ? null : shown}
                {extras.length > 0 ? (
                    <span className="local-dimensions-hubv2-oextra">
                        {extras.map((extra) => (
                            <span key={extra} className="local-dimensions-hubv2-ometa"><bdi>{extra}</bdi></span>
                        ))}
                    </span>
                ) : null}
            </span>
            {tooled ? null : <LensMeta mark={mark} findings={findings} />}
        </>
    );
};

/**
 * A row's selection states. With the multi-selection (a manager), aria-selected follows the bulk dock's box on every
 * competency row (APG multi-select tree; the framework is never picked) and the panel's competency is aria-current;
 * without it (a reader), aria-selected marks the panel's competency alone (APG single-select tree).
 *
 * @param {boolean} multiselect Whether the tree is multi-select.
 * @param {object} row The row.
 * @param {boolean} picked Whether its competency is picked.
 * @param {boolean} selected Whether the panel shows it.
 * @returns {object} The aria-selected and aria-current values, undefined where the attribute is absent.
 */
const selectionStates = (multiselect: boolean, row: OutlineRow, picked: boolean, selected: boolean):
    {'aria-selected'?: boolean, 'aria-current'?: 'true'} => {
    if (!multiselect) {
        return selected ? {'aria-selected': true} : {};
    }
    const states: {'aria-selected'?: boolean, 'aria-current'?: 'true'} = {};
    if (row.kind === 'competency') {
        states['aria-selected'] = picked;
    }
    if (selected) {
        states['aria-current'] = 'true';
    }
    return states;
};

/**
 * How many picks a row's closed branch holds, in words.
 *
 * @param {object} labels The labels.
 * @param {number} inside How many.
 * @returns {string} The words, empty for none.
 */
const insideWords = (labels: Labels, inside: number): string => (inside > 0 ? fillCount(labels, 'hubv2_bulk_inside', inside) : '');

/**
 * Half fill a check box, or not: the browser takes that from the element alone, and drops it as the box is pressed.
 *
 * @param {boolean} half Whether it is half filled.
 * @returns {Function} What takes the box, a ref.
 */
export const halfFilled = (half: boolean) => (box: HTMLInputElement | null): void => {
    if (box) {
        box.indeterminate = half;
    }
};

/**
 * The bulk dock's box at a row's start: a real check box named "Select <name>" on a competency row, out of the Tab
 * order (Space on the row toggles it); an empty place of its width on the framework's and a "load more" row; nothing
 * for a reader.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The box, its empty place, or nothing.
 */
const PickBox = (props: {
    multiselect: boolean,
    row: OutlineRow,
    picked: boolean,
    // Whether its closed branch holds picks: the box is half filled, and pressing it picks the branch itself.
    holds: boolean,
    // Whether anything can be picked now; the box's place is empty while it cannot.
    usable: boolean,
    labels: Labels,
    actions: OutlineActions,
}): ReactNode => {
    const {multiselect, row, picked, holds, usable, labels, actions} = props;
    if (!multiselect) {
        return null;
    }
    if (row.kind !== 'competency' || !usable) {
        return <span className="local-dimensions-hubv2-pickwrap" aria-hidden="true" />;
    }
    return (
        // The label stops its click from also choosing the row; the box's change picks it.
        <label className="local-dimensions-hubv2-pickwrap" onClick={(event: MouseEvent) => event.stopPropagation()}>
            <input type="checkbox" className="local-dimensions-hubv2-pickbox" tabIndex={-1} checked={picked}
                ref={halfFilled(holds && !picked)} onChange={() => actions.pick(row.id)} />
            <span className="visually-hidden">{fill(labels.hubv2_bulk_select, row.name)}</span>
        </label>
    );
};

/**
 * What a row is to the press that links two: how it looks, what its description says of it, and whether a press on it is refused.
 *
 * @param {object|null} link The look, null for one that is as ever.
 * @param {boolean} active Whether it is the tree's Tab stop, whose description says what Enter does where only that tells it.
 * @returns {object} The three.
 */
const linkedAs = (link: LinkLook | null, active: boolean):
    {look: LinkLook['look'] | null, said: string, refused: true | undefined} => ({
    look: link?.look ?? null, said: link?.said || (active && link?.enter) || '',
    refused: link?.look === 'refused' ? true : undefined,
});

/**
 * What tells it of each row, while a press links two.
 *
 * @param {Function|null} link What tells it of an item, null while no press does.
 * @returns {Function} The same for a row; null for "load more", and for every one while no press does.
 */
const lookIn = (link: OutlineProps['link']) => (row: OutlineRow): LinkLook | null =>
    (link && row.kind !== 'more' ? link(row.id) : null);

/**
 * The row in the place of children that are not read: it loads the next page, says that the page is on its way, or that it was
 * lost, and asks for it again. It is named on the row itself: a name read from its content would run its parts together.
 *
 * The press gives the focus to the row and not to its button, which goes while the page is on its way.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const UnreadRow = ({common, box, words, goes, onAsk}: {
    common: HTMLAttributes<HTMLLIElement>,
    box: ReactNode,
    words: MoreWords,
    // Whether it goes with the row dragged.
    goes: boolean,
    onAsk: () => void,
}): ReactNode => {
    const {state, line, action, name} = words;
    const classes = ['local-dimensions-hubv2-orow local-dimensions-hubv2-orow-more', `local-dimensions-hubv2-orow-more--${state}`,
        ...(goes ? ['local-dimensions-hubv2-orow-dragged'] : [])];
    return (
        <li {...common} className={classes.join(' ')} aria-label={name} aria-busy={state === 'busy' ? true : undefined}
            onClick={(event) => {
                event.currentTarget.focus({preventScroll: true});
                onAsk();
            }}>
            {box}
            <span className="local-dimensions-hubv2-otoggle" aria-hidden="true">
                {state === 'failed' ? <i className="fa fa-triangle-exclamation" /> : null}
            </span>
            {state === 'more' ? null : (
                <span className="local-dimensions-hubv2-oline" aria-hidden="true" title={line}>{line}</span>
            )}
            {action ? (
                <button type="button" className="local-dimensions-hubv2-omore" tabIndex={-1} aria-hidden="true">{action}</button>
            ) : null}
            {state === 'more' ? (
                <span className="local-dimensions-hubv2-oend" aria-hidden="true">
                    <span className="local-dimensions-hubv2-ometa"><bdi>{line}</bdi></span>
                </span>
            ) : null}
            {state === 'busy' ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
        </li>
    );
};

/**
 * One row.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The treeitem.
 */
const Row = (props: {
    row: OutlineRow,
    labels: Labels,
    count: number,
    selected: boolean,
    related: number | null,
    active: boolean,
    rtl: boolean,
    pagesize: number,
    // Whether what a "load more" row stands for is on its way.
    busy: boolean,
    actions: OutlineActions,
    display: OutlineDisplay,
    narrow: boolean,
    toolsFor: (row: OutlineRow, hovered: boolean) => ItemTools | null,
    menuopen: boolean,
    // The taxonomy term of the row's level.
    term: string,
    mark: ItemMark | null,
    findings: number,
    findingwords: (count: number) => string,
    impact: boolean,
    multiselect: boolean,
    picked: boolean,
    // How many picks its closed branch holds.
    inside: number,
    // Whether a press means something else than selecting: one of two to link. Nothing is picked meanwhile.
    placing: boolean,
    // What it is to the press that links two, null for one that is as ever.
    link: LinkLook | null,
    // What to say of the row's move while it is being written, empty at first; null when none is.
    out: string | null,
    // Whether any row is being dragged, and what this one is to it.
    dragging: boolean,
    drag: {goes: boolean, receives: boolean},
}): ReactNode => {
    const {row, labels, count, selected, related, active, rtl, pagesize, busy, actions, display, narrow, toolsFor,
        menuopen, term, mark, findings, findingwords, impact, multiselect, picked, inside, placing, link, out, dragging,
        drag} = props;
    const [hovered, setHovered] = useState(false);
    // The list holds the pointer during a drag, and the row it began on may not hear that it left.
    useEffect(() => {
        if (dragging) {
            setHovered(false);
        }
    }, [dragging]);
    const box = <PickBox multiselect={multiselect} row={row} picked={picked} holds={inside > 0} usable={!placing} labels={labels}
        actions={actions} />;
    // The level's indent, written on the start side, so a right-to-left page indents from the right.
    const indent = {paddingInlineStart: rowIndent(row.level, narrow)};
    const common = {
        'role': 'treeitem',
        'data-key': row.key,
        'aria-level': row.level,
        'aria-setsize': row.setsize,
        'aria-posinset': row.posinset,
        'tabIndex': active ? 0 : -1,
        'style': indent,
    };

    if (row.kind === 'more') {
        return <UnreadRow common={common} box={box} words={moreWords(labels, row, busy, pagesize)} goes={drag.goes}
            onAsk={() => actions.loadMore(row.id)} />;
    }

    const linked = linkedAs(link, active);
    const {shown, said: metasaid} = meta(labels, row, count, related, display.rule, marksRule(mark));
    const node = row.node;
    const extras = displayed(labels, node, display, term);
    // As the column of the map is headed. aria-level counts from the framework, the root of the tree, and is one more.
    const level = row.kind === 'competency' ? headWords(labels.hubv2_fw_level, {level: row.level - 1, term}) : '';
    const said = [level, ...extras.map((extra) => extra.said), metasaid, ...markWords(mark, findings, findingwords),
        insideWords(labels, inside), linked.said]
        .filter((part) => part !== '').join(', ');
    const band = bandOf(node);
    const tools = toolsFor(row, hovered);
    const classes = rowClasses(selected, impact, picked, tools !== null, out !== null, drag, linked.look);
    /**
     * Take the pointer's coming or going.
     *
     * @param {boolean} on Whether it came.
     * @returns {void}
     */
    const hover = (on: boolean): void => {
        setHovered(on);
        actions.hover(row.id, on);
    };
    /**
     * Open or close the row, without selecting it.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    const onChevron = (event: MouseEvent): void => {
        event.stopPropagation();
        actions.toggle(row.id);
    };
    return (
        <li
            {...common}
            className={classes.join(' ')}
            aria-expanded={row.expandable ? row.expanded : undefined}
            aria-busy={out !== null ? true : undefined}
            aria-disabled={linked.refused}
            {...selectionStates(multiselect, row, picked, selected)}
            aria-labelledby={`${ID}-${row.key}-name`}
            aria-describedby={said ? `${ID}-${row.key}-desc` : undefined}
            onClick={(event) => actions.activate(row, event)}
            onDoubleClick={(event) => actions.doubleClick(row, event)}
            onContextMenu={(event) => actions.rightClick(row, event)}
            onPointerDown={node ? (event) => actions.grab(row.id, event) : undefined}
            onMouseEnter={() => hover(true)}
            onMouseLeave={() => hover(false)}
        >
            {box}
            {row.expandable && row.kind === 'competency' ? (
                <span className="local-dimensions-hubv2-otoggle local-dimensions-hubv2-otoggle-on" aria-hidden="true"
                    onClick={onChevron}>
                    <i className={`fa ${chevron(row.expanded, rtl)}`} />
                </span>
            ) : (
                <span className="local-dimensions-hubv2-otoggle" aria-hidden="true">
                    {row.kind === 'framework' ? <i className="fa fa-layer-group" /> : null}
                </span>
            )}
            {node ? <span className={band.className} style={band.style} aria-hidden="true" /> : null}
            {/* The browser's title shows a name the row truncates: the Design System's tooltip is for controls
                and glyphs, and the row's overflow would clip its balloon. */}
            <span id={`${ID}-${row.key}-name`} className="local-dimensions-hubv2-oname" title={row.name}>{row.name}</span>
            {link?.part ? <span className="local-dimensions-hubv2-opart" aria-hidden="true">{link.part}</span> : null}
            {out === null ? (
                <RowEnd shown={shown} extras={extras.map((extra) => extra.shown)} mark={mark} findings={findings}
                    tooled={tools !== null && tools.replaces} />
            ) : (
                <span className="local-dimensions-hubv2-owait" aria-hidden="true">
                    <span className="spinner-border spinner-border-sm" />{out}
                </span>
            )}
            {tools ? (
                <Toolbar labels={labels} name={row.name} tools={tools} row tipbelow={row.kind === 'framework'}
                    menuopen={menuopen} rtl={rtl} onPress={(action, event) => actions.press(row.id, action, event)} />
            ) : null}
            {said ? <span id={`${ID}-${row.key}-desc`} className="visually-hidden">{said}</span> : null}
        </li>
    );
};

/**
 * Grey rows standing for a branch being loaded, at its children's indent.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The rows.
 */
const SkeletonRows = ({level, parent, narrow, multiselect}: {level: number, parent: string, narrow: boolean, multiselect: boolean}):
    ReactNode => (
    <>
        {Array.from({length: SKELETON_ROWS}, (_, index) => (
            <li key={`${parent}-sk${index}`} role="none" aria-hidden="true"
                className="local-dimensions-hubv2-orow local-dimensions-hubv2-orow-sk local-dimensions-sk"
                style={{paddingInlineStart: rowIndent(level, narrow)}}>
                {multiselect ? <span className="local-dimensions-hubv2-pickwrap" /> : null}
                <span className="local-dimensions-hubv2-otoggle" />
                <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-mark" />
                <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-line" />
            </li>
        ))}
    </>
);

/**
 * Have the inline editor in sight, all of it, as it opens and as something comes over it or makes it taller: a message about a
 * move, what the server says of what was typed. It holds the focus, and the browser brings into sight no more than the field, and
 * not from under what sticks to the window's foot. A phone's keyboard comes for it, and lies over a row at the window's foot.
 *
 * @param {object} listRef The list's ref.
 * @param {object|null} editor The editor.
 * @param {number} covered How much of the list's foot is covered, in pixels.
 * @returns {void}
 */
const useEditorInSight = (listRef: RefObject<HTMLUListElement | null>, editor: OutlineEditor | null, covered: number): void => {
    const at = editor?.key;
    useEffect(() => {
        const list = listRef.current;
        const fields = list?.querySelector<HTMLElement>(EDITOR_SELECTOR);
        if (!list || !fields) {
            return undefined;
        }
        /**
         * Bring it.
         *
         * @returns {void}
         */
        const bring = (): void => {
            bringIntoSight(list, fields, covered, 'always');
            overKeyboard(list, fields);
        };
        bring();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(bring);
        observer?.observe(fields);
        return () => observer?.disconnect();
    }, [at, covered, listRef]);
    useBackOverKeyboard(() => {
        const list = listRef.current;
        const fields = list?.querySelector<HTMLElement>(EDITOR_SELECTOR);
        if (list && fields?.contains(document.activeElement)) {
            overKeyboard(list, fields);
        }
    });
};

/**
 * The outline.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const Outline = (props: OutlineProps): ReactNode => {
    const {labels, framework, count, rows, selected, relatedcount, active, loading, paging, expanding, notice, rtl,
        pagesize, listRef, actions, display, bare = false, narrow, toolsFor, menuOpen, editor, mac, marks, findings, findingwords,
        impact, multiselect, picked, inside, link, out, dragged, cue, message, room, dock, line, legend, empty,
        asked, landed} = props;
    const scrolled = useRef<string | null>(null);
    const optionsButton = useRef<HTMLButtonElement>(null);
    const [options, setOptions] = useState(false);
    const stand = useRef<HTMLDivElement>(null);
    const [standroom, setStandroom] = useState(0);
    useRoom(stand, setStandroom);

    const covered = room === 0 ? 0 : room + MESSAGE_STANDS;
    // The dock lies over the list's end while the page goes on under it. The room is always there, for whoever scrolls to the end:
    // following the page's scroll would draw every row at each frame.
    const foot = useFoot(listRef, covered + dock);
    // Whether that room is there yet: until it is, a list whose rows fit has nowhere to scroll a row to.
    const roomy = foot >= covered + dock;
    // The row the pointer is pressed on, until the Tab stop has gone to it.
    const pressed = useRef<string | null>(null);

    // Keep the Tab stop's row in sight. The stop follows a selection made on the map or by a search as well, and only the
    // focus on the row scrolls the page. A row pressed is under the pointer: brought further into sight, it would leave the
    // press on the row after it.
    useEffect(() => {
        const list = listRef.current;
        if (!list || scrolled.current === active) {
            return;
        }
        scrolled.current = active;
        const row = list.querySelector<HTMLElement>(`[data-key="${active}"]`);
        if (row && pressed.current !== active) {
            bringIntoSight(list, row, covered, row === document.activeElement ? 'keys' : 'never');
        }
        pressed.current = null;
    }, [active, rows, listRef, covered]);

    // The row a move ended at comes into sight above the message, once each is drawn.
    useEffect(() => {
        const list = listRef.current;
        const row = landed ? list?.querySelector<HTMLElement>(`[data-key="${landed.key}"]`) : null;
        if (list && row && roomy) {
            bringIntoSight(list, row, covered, 'always');
        }
    }, [landed, covered, roomy, listRef]);

    // The row the keyboard is on stays in sight as a message comes over the tree's foot, after a question it did not move; and as
    // what says what a press means, or the dock, comes to the window's. Under a mouse all stays, or the next press would be on
    // another row.
    useEffect(() => {
        const list = listRef.current;
        const row = list?.querySelector<HTMLElement>('[role="treeitem"]:focus-visible');
        if (list && row && covered + dock > 0 && roomy) {
            bringIntoSight(list, row, covered, 'keys');
        }
    }, [covered, dock, roomy, listRef]);

    useEditorInSight(listRef, editor, covered);

    useEffect(() => {
        if (asked || bare) {
            setOptions(false);
        }
    }, [asked, bare]);

    // A press means something else than selecting.
    const placing = link !== null && link !== undefined;
    const lookOf = lookIn(link);
    const selectedkey = selected === null ? 'f' : `c${selected}`;
    const outkey = out === null ? null : `c${out.id}`;
    const waiting = out === null ? null : out.words;
    const dragging = dragged !== null;
    const going = rowsOf(rows, dragged);
    /**
     * What a row is to the drag.
     *
     * @param {number} index The row's index.
     * @returns {object} Whether it goes with the row dragged, and whether it would receive it.
     */
    const dragOf = (index: number): {goes: boolean, receives: boolean} =>
        ({goes: index >= going.from && index < going.to, receives: cue?.inside === index});
    /**
     * The line of the place under a row.
     *
     * @param {number} index The row's index.
     * @returns {Array} The line, or nothing.
     */
    const lineUnder = (index: number): ReactNode[] => (cue?.line?.row === index
        ? [<DropLine key="dropline" indent={rowIndent(cue.line.level, narrow)} boxed={multiselect} />] : []);
    /**
     * Whether what a row stands for is on its way.
     *
     * @param {object} row The row.
     * @returns {boolean} Whether it is.
     */
    const asks = (row: OutlineRow): boolean => row.kind === 'more' && paging.includes(row.id);
    /**
     * How many picks a row's closed branch holds.
     *
     * @param {object} row The row.
     * @returns {number} The number.
     */
    const insideOf = (row: OutlineRow): number => (row.kind === 'competency' ? inside.get(row.id) ?? 0 : 0);
    const items: ReactNode[] = [];
    rows.forEach((row, index) => {
        if (editor && editor.replace && editor.key === row.key) {
            items.push(editor.node);
            return;
        }
        items.push(
            <Row
                key={row.key}
                row={row}
                labels={labels}
                count={count}
                selected={row.key === selectedkey}
                related={row.key === selectedkey ? relatedcount : null}
                active={row.key === active}
                rtl={rtl}
                pagesize={pagesize}
                busy={asks(row)}
                actions={actions}
                display={display}
                narrow={narrow}
                toolsFor={toolsFor}
                menuopen={row.kind !== 'more' && menuOpen === row.id}
                term={row.kind === 'competency' ? levelTerm(framework.taxonomies, framework.taxonomyfallback, row.level - 1) : ''}
                mark={row.kind === 'competency' ? marks.get(row.id) ?? null : null}
                findings={row.kind === 'more' ? 0 : findings.get(row.id) ?? 0}
                findingwords={findingwords}
                impact={row.kind !== 'more' && impact.has(row.id)}
                multiselect={multiselect}
                picked={row.kind === 'competency' && picked.has(row.id)}
                inside={insideOf(row)}
                placing={placing}
                link={lookOf(row)}
                out={row.key === outkey ? waiting : null}
                dragging={dragging}
                drag={dragOf(index)}
            />
        );
        items.push(...lineUnder(index));
        if (row.kind === 'competency' && !row.expanded && loading.includes(row.id)) {
            items.push(<SkeletonRows key={`${row.key}-loading`} level={row.level + 1} parent={row.key} narrow={narrow}
                multiselect={multiselect} />);
        }
        if (editor && !editor.replace && editor.key === row.key) {
            items.push(editor.node);
        }
    });

    /**
     * Close the display options' menu and give the focus back to its button, unless a press elsewhere
     * closed it: that press decides where the focus goes.
     *
     * @param {boolean} outside Whether a press outside the menu closed it.
     * @returns {void}
     */
    const closeOptions = (outside: boolean): void => {
        setOptions(false);
        if (!outside) {
            optionsButton.current?.focus();
        }
    };

    return (
        <section id={ID} className="local-dimensions-hubv2-outline" aria-labelledby={`${ID}-title`}
            style={{[FOOT_PROPERTY]: `calc(0.5rem + ${foot}px)`, [COVER_PROPERTY]: `calc(0.5rem + ${covered}px)`,
                [STAND_PROPERTY]: `${standroom}px`} as CSSProperties}>
            {bare ? <h3 id={`${ID}-title`} className="visually-hidden">{labels.hubv2_outline}</h3> : (
                <div className="local-dimensions-hubv2-ohead">
                    <h3 id={`${ID}-title`} className="local-dimensions-hubv2-otitle">{labels.hubv2_outline}</h3>
                    <button
                        type="button"
                        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                        aria-label={labels.managecompetencies_expandall}
                        data-dim-tip={labels.managecompetencies_expandall}
                        disabled={expanding || count === 0}
                        onClick={actions.expandAll}
                    >
                        <i className="fa fa-angles-down" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                        aria-label={labels.managecompetencies_collapseall}
                        data-dim-tip={labels.managecompetencies_collapseall}
                        disabled={count === 0}
                        onClick={actions.collapseAll}
                    >
                        <i className="fa fa-angles-up" aria-hidden="true" />
                    </button>
                    <button
                        ref={optionsButton}
                        type="button"
                        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                        aria-label={labels.managecompetencies_displayoptions}
                        data-dim-tip={labels.managecompetencies_displayoptions}
                        aria-haspopup="menu"
                        aria-expanded={options}
                        onClick={() => setOptions((open) => !open)}
                    >
                        <i className="fa fa-sliders" aria-hidden="true" />
                        <i className="fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron" aria-hidden="true" />
                    </button>
                </div>
            )}
            {options && !bare && optionsButton.current ? (
                <Menu
                    name="display"
                    label={labels.managecompetencies_displayoptions}
                    items={displayItems(labels, display)}
                    anchor={optionsButton.current}
                    pane={null}
                    rtl={rtl}
                    mac={mac}
                    onRun={(option) => actions.toggleDisplay(option as DisplayOption)}
                    onClose={closeOptions}
                />
            ) : null}
            {notice ? <p className="local-dimensions-hubv2-onotice">{notice}</p> : null}
            <ul
                ref={listRef}
                className={`${TREE_CLASSES[dragging ? 'dragging' : 'still']}${isMany(rows.length) ? ` ${TREE_MANY}` : ''}`}
                role="tree"
                aria-label={framework.shortname}
                aria-multiselectable={multiselect ? true : undefined}
                aria-busy={loading.length > 0 || expanding ? true : undefined}
                onKeyDown={actions.onKeyDown}
                onPointerDownCapture={(event) => {
                    pressed.current = (event.target as Element).closest<HTMLElement>('[data-key]')?.dataset.key ?? null;
                }}
                onFocus={actions.onFocus}
                onBlur={actions.onBlur}
            >
                {items}
            </ul>
            {empty ? <div className="local-dimensions-hubv2-treeempty">{empty}</div> : null}
            <div ref={stand} className="local-dimensions-hubv2-treestand">
                <div className="local-dimensions-hubv2-messageslot">{message}</div>
                {line}
                {legend}
            </div>
        </section>
    );
};

export {ID as OUTLINE_ID};

export default Outline;
