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
 * What says over the map that one branch stands alone there, with the way out of it; and, once it does not, what became of it, with
 * the way back. Both stand in one place, at the map's start under its headings: where the first was pressed the second is read.
 *
 * It gives way to what says that a press links two (LinkCapsule.tsx), which has the middle: beside it where both have room, else
 * under it. That is measured, since the words of both are in the viewer's language.
 *
 * What became of it stays until something else is chosen or it is closed, as what leads somewhere else than back does in the
 * message of the moves. With no way back it goes by itself. It is no message of theirs: that has one "Undo" at a time, and a
 * competency moved out of the branch would lose it to this.
 *
 * It says nothing to a screen reader by itself: the workspace's own region says it, once (usebranchalone.ts).
 *
 * @module     local_dimensions/hubv2/BranchCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode, RefObject} from 'react';
import type {LeftWords} from './branchwords';
import type {Rect} from './keynav';
import {TOLD} from './MoveToast';
import {fill} from './strings';
import type {Labels} from './strings';
import {OVER_MAP} from './useframing';

/** What is between it and the other capsule, in pixels, beside it or under it. */
const GAP = 8;

/** The property with where it stands, which the stylesheet has for a map with nothing else at its head. */
const TOP = '--local-dimensions-hubv2-branchtop';

/** The capsule's props. */
export type BranchCapsuleProps = {
    labels: Labels,
    // The branch that stands alone, null once none does, with what is written under its name, and what reads it again where it was
    // lost.
    alone: {name: string, note: string, onRetry: (() => void) | null, onLeave: () => void} | null,
    // What became of one, or of a network, null for nothing. While a branch stands alone it is of the network it stood on, and what
    // is told of that is the note under its name.
    left: (LeftWords & {onBack: () => void, onClose: () => void, onTold: () => void}) | null,
    // Whether the map has headings, under which it stands, and how tall the other capsule is over the map, 0 for none.
    heads: boolean,
    beside: number,
    // Where the current card will be, and the branch's own, in the map's pixels, as what became of a branch is told: that stands
    // clear of them. None where the map is first seen so and is framed under it, and where not said.
    shuns?: () => Rect[],
    // Told how much of the map's head both take, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
};

/**
 * Where it stands under what has the middle of the map's head: nowhere else than it does where it has room beside that.
 *
 * @param {HTMLElement} box Its box.
 * @returns {number} How far from the map's edge, in pixels, 0 for its own place.
 */
export const underOf = (box: HTMLElement): number => {
    const other = box.parentElement?.querySelector<HTMLElement>(OVER_MAP);
    if (!other) {
        return 0;
    }
    const [own, its] = [box.getBoundingClientRect(), other.getBoundingClientRect()];
    const clear = own.right + GAP <= its.left || its.right + GAP <= own.left;
    return clear ? 0 : other.offsetTop + other.offsetHeight + GAP;
};

/** How narrow what became of a branch may be made for the current card's sake, in pixels. */
const LEAST = 320;

/** Where it stands beside some cards: at which side of the map, and how wide it may be there. */
export type Beside = {side: 'start' | 'end', width: number};

/**
 * Where it stands so that it lies over no part of some cards: at the map's start, narrower where that is enough, else at its end.
 *
 * @param {HTMLElement} box Its box, at the map's start.
 * @param {Array} cards The cards' boxes, in the map's pixels.
 * @returns {object|null} The place; null where it is clear as it is, or neither side has room.
 */
export const besideOf = (box: HTMLElement, cards: Rect[]): Beside | null => {
    const [width, left, right] = [box.parentElement?.clientWidth ?? 0, box.offsetLeft, box.offsetLeft + box.offsetWidth];
    // Those that are as high up as it is.
    const level = cards.filter((card) => box.offsetTop < card.y + card.height + GAP
        && box.offsetTop + box.offsetHeight + GAP > card.y);
    if (level.every((card) => left >= card.x + card.width + GAP || right + GAP <= card.x)) {
        return null;
    }
    const [first, last] = [Math.min(...level.map(({x}) => x)), Math.max(...level.map((card) => card.x + card.width))];
    const rtl = window.getComputedStyle(box).direction === 'rtl';
    const edge = rtl ? width - right : left;
    const rooms = [first - GAP - edge, width - edge - last - GAP];
    const [start, end] = rtl ? rooms.reverse() : rooms;
    if (start >= LEAST) {
        return {side: 'start', width: start};
    }
    return end >= LEAST ? {side: 'end', width: end} : null;
};

/** What stands at the map's foot, over which it may not reach. */
const TOOLS = '.local-dimensions-hubv2-maptools';

/**
 * Where it stands at the map's foot, beside the tools: where under what has the middle of the head it would be over them. What says
 * what a press does, and the cards, have what height there is, and it has its icon and its cross.
 *
 * @param {HTMLElement} box Its box.
 * @param {number} under How far from the map's edge it would be under the other.
 * @returns {number} How far from there it is then, in pixels, 0 for no such place.
 */
export const cornerOf = (box: HTMLElement, under: number): number => {
    const tools = under > 0 ? box.parentElement?.querySelector(TOOLS) : null;
    if (!tools || !box.parentElement) {
        return 0;
    }
    const top = tools.getBoundingClientRect().top - box.parentElement.getBoundingClientRect().top;
    // Nor over what is at the head, where that reaches as far as the tools.
    return under + box.offsetHeight + GAP > top ? Math.round(Math.max(top, under)) : 0;
};

/**
 * Place it, and tell what of the map's head is taken.
 *
 * @param {object} box Its box.
 * @param {object} props The capsule's props.
 * @returns {void}
 */
const usePlace = (box: RefObject<HTMLDivElement | null>, {onRoom, beside, left, alone, shuns}: BranchCapsuleProps): void => {
    // Which message stands at which side: decided once for each, or it would jump as somebody moves the map.
    const sided = useRef<string | null>(null);
    const message = alone ? null : left?.text ?? null;
    const latest = useRef({onRoom, beside});
    latest.current = {onRoom, beside};
    const place = useRef<() => void>(() => undefined);
    /**
     * Place it.
     *
     * @returns {void}
     */
    place.current = (): void => {
        const element = box.current;
        if (!element) {
            return;
        }
        if (sided.current !== message) {
            sided.current = message;
            delete element.dataset.side;
            element.style.removeProperty('max-width');
            const place = message === null ? null : besideOf(element, shuns?.() ?? []);
            if (place) {
                element.dataset.side = place.side;
                element.style.setProperty('max-width', `${Math.floor(place.width)}px`);
            }
        }
        delete element.dataset.place;
        element.removeAttribute('title');
        const under = underOf(element);
        const corner = alone ? cornerOf(element, under) : 0;
        if (under > 0) {
            element.style.setProperty(TOP, `${corner || under}px`);
        } else {
            element.style.removeProperty(TOP);
        }
        const {beside: other, onRoom: tell} = latest.current;
        if (corner > 0) {
            element.dataset.place = 'corner';
            element.title = element.getAttribute('aria-label') ?? '';
            tell(other);
            return;
        }
        tell(under > 0 ? other + GAP + element.offsetHeight : Math.max(other, element.offsetHeight));
    };
    // Its words, and those of the other, change with a drawing and not with a size.
    useLayoutEffect(() => place.current());
    useLayoutEffect(() => {
        const map = box.current?.parentElement;
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => place.current());
        if (map) {
            observer?.observe(map);
        }
        return () => {
            observer?.disconnect();
            latest.current.onRoom(0);
        };
    }, [box]);
};

/**
 * Let what has no way back go once it was told, and not while the pointer or the focus is on it.
 *
 * @param {string|null} text What is told, null for what stays.
 * @param {boolean} held Whether it is held.
 * @param {Function|undefined} onTold Told that its time is up.
 * @returns {void}
 */
const useTold = (text: string | null, held: boolean, onTold: (() => void) | undefined): void => {
    const latest = useRef(onTold);
    latest.current = onTold;
    useEffect(() => {
        if (text === null || held) {
            return undefined;
        }
        const timer = window.setTimeout(() => latest.current?.(), TOLD);
        return () => window.clearTimeout(timer);
    }, [text, held]);
};

/**
 * The capsule.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The capsule.
 */
const BranchCapsule = (props: BranchCapsuleProps): ReactNode => {
    const {labels, alone, left, heads} = props;
    const box = useRef<HTMLDivElement>(null);
    const [held, setHeld] = useState(false);
    usePlace(box, props);
    useTold(!alone && left?.back === null ? left.text : null, held, left?.onTold);
    const words = alone ? fill(labels.hubv2_branch_only, alone.name) : left?.text ?? '';
    const close = alone ? alone.onLeave : left?.onClose;
    const [before = '', after = ''] = labels.hubv2_branch_again.split('{$a}');
    const closes = alone ? labels.hubv2_cmd_wholetree : labels['core:closebuttontitle'];

    /**
     * Close what became of a branch on Escape, and nothing with it. While one stands alone the key ends that wherever the focus is.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (!alone && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            left?.onClose();
        }
    };
    const classes = ['local-dimensions-hubv2-branchcapsule', ...alone ? [] : ['local-dimensions-hubv2-branchcapsule--left'],
        ...heads ? ['local-dimensions-hubv2-branchcapsule--heads'] : [],
        // On a narrow page what can be done is on the last line, with the way out, and the words have theirs for themselves.
        ...[left, alone?.onRetry].some((act) => act) ? ['local-dimensions-hubv2-branchcapsule--acts'] : []];
    return (
        <div ref={box} role="group" aria-label={words} data-region={alone ? 'branch-capsule' : 'branch-left'}
            className={classes.join(' ')} onKeyDown={onKeyDown} onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            {alone ? <i className="fa fa-code-branch" aria-hidden="true" /> : null}
            <div className="local-dimensions-hubv2-branchcapsule-words">
                <p className="local-dimensions-hubv2-branchcapsule-name" title={words}>{words}</p>
                {alone && alone.note !== '' ? (
                    <p className="local-dimensions-hubv2-branchcapsule-note" data-region="branch-note" title={alone.note}>
                        {alone.note}
                    </p>
                ) : null}
            </div>
            {alone?.onRetry ? (
                <button type="button" className="local-dimensions-hubv2-branchcapsule-back" data-action="branch-retry"
                    onClick={alone.onRetry}>
                    {labels.hubv2_insights_retry}
                </button>
            ) : null}
            {left && left.back !== null ? (
                <button type="button" className="local-dimensions-hubv2-branchcapsule-back" data-action="branch-again"
                    title={left.back} aria-label={left.back} dir="auto" onClick={left.onBack}>
                    {/* The name alone is cut: what the button does is said on both sides of it. */}
                    {left.of === undefined ? <span>{left.back}</span> : (
                        <>
                            <span>{before}</span>
                            <span className="local-dimensions-hubv2-branchcapsule-of">{left.of}</span>
                            <span>{after}</span>
                        </>
                    )}
                </button>
            ) : null}
            <button type="button" data-action={alone ? 'whole-structure' : 'branch-close'}
                className="local-dimensions-hubv2-iconbtn local-dimensions-hubv2-branchcapsule-close"
                aria-label={closes} title={closes} onClick={close}>
                <i className="fa fa-xmark" aria-hidden="true" />
            </button>
        </div>
    );
};

export default BranchCapsule;
