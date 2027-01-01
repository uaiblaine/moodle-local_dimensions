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
 * How somebody goes about the network of relations: along a relation by the side keys, and to a competency the tree has not read.
 *
 * Whatever is done to a competency goes by the tree: its menu, its form, its panel. So a press on a card the tree lacks reads the
 * way to it first, and what was asked of it is done then, once: a second press of a double click joins the first. Who goes on to
 * another competency meanwhile is not brought back, and a command opens nothing over who has walked on from its card.
 *
 * @module     local_dimensions/hubv2/usenetworkways
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {notifyError} from './amd';
import {goTo} from './goto';
import type {GoHost} from './goto';
import {competencyKey, competencyOf} from './graph';
import {isModified} from './keynav';
import type {KeyPress, Rect} from './keynav';
import type {NetworkDrawing, Step} from './networkview';
import {sideOf} from './networkview';
import type {NetworkStage} from './networkwords';
import {track} from './pending';
import type {Pair} from './relationlines';
import type {NetworkMap} from './usenetworkmap';
import {CARD_NODE} from './usefingers';
import {useWentOn} from './usewenton';

/** The sides of the keyboard. */
const SIDES: Partial<Record<string, boolean>> = {ArrowRight: true, ArrowLeft: false};

/**
 * Where a key along a relation goes, with what leads back.
 *
 * @returns {Function} Given the network, the card that has the focus and the key: the card to go to, '' where there is none on that
 *     side, null for a key that is no such one.
 */
export const useSides = (): ((drawing: NetworkDrawing, key: string, pressed: KeyPress) => string | null) => {
    const last = useRef<Step | null>(null);
    return useCallback((drawing, key, pressed) => {
        const [right, id] = [isModified(pressed) ? undefined : SIDES[pressed.key], competencyOf(key)];
        if (right === undefined || id === null) {
            // Another key takes the focus elsewhere, and the way back with it.
            last.current = null;
            return null;
        }
        const to = sideOf(drawing, id, right, last.current);
        if (to !== null) {
            last.current = {at: to, from: id, right};
        }
        return to === null ? '' : competencyKey(to);
    }, []);
};

/** What is done once it is there. */
type Act = () => void;

/** How something is asked of a competency: `here` for what opens over the card, which is for who is still on it. */
type Asked = (id: number, act: Act, here?: 'here') => void;

/**
 * What is done for who is still where they were, or on nothing.
 *
 * @param {Function} act What.
 * @returns {Function} The same, which does nothing once they walked on.
 */
const ifStill = (act: Act): Act => {
    const had = document.activeElement;
    return () => {
        const active = document.activeElement;
        if (active === had || active === null || active === document.body) {
            act();
        }
    };
};

/** What reading a competency needs of the workspace. */
export type ThereHost = Pick<GoHost, 'open' | 'find' | 'has' | 'gone'> & {
    // Those above a competency as far as the page knows, null where it does not.
    above: (id: number) => number[] | null,
    // How many times something was selected until now.
    choices: () => number,
};

/**
 * Do something with a competency once the tree has it.
 *
 * @param {object} host What it needs of the workspace.
 * @returns {Function} Given the competency, what to do, and `here` where that opens something over its card.
 */
export const useOnceThere = (host: RefObject<ThereHost | null>): Asked => {
    const asked = useRef<{id: number, acts: Act[]} | null>(null);
    return useCallback((id, what, here) => {
        const at = host.current as ThereHost;
        if (at.has(id)) {
            what();
            return;
        }
        const act = here ? ifStill(what) : what;
        if (asked.current?.id === id) {
            asked.current.acts.push(act);
            return;
        }
        const [mine, since] = [{id, acts: [act]}, at.choices()];
        asked.current = mine;
        const known = at.above(id);
        track('reveal', (known === null ? at.find(id) : Promise.resolve(known)).then((path) => goTo(id, path, {
            open: at.open, find: at.find, has: at.has, gone: at.gone,
            /**
             * Do all that was asked of it meanwhile, in that order.
             *
             * @returns {void}
             */
            select: () => mine.acts.forEach((one) => one()),
            /**
             * Whether nobody went on to another.
             *
             * @returns {boolean} Whether it is so.
             */
            still: () => asked.current === mine && at.choices() === since,
        })).finally(() => {
            if (asked.current === mine) {
                asked.current = null;
            }
        })).catch(notifyError);
    }, [host]);
};

/**
 * Have in sight what a relation made in this visit changed on the network, or its undoing: whoever made it looks for it. That is
 * the card that came by it; where both had theirs, two groups became one, all stand elsewhere, and it is who is current. What
 * comes as the relations are read again is nobody's here, and moves nobody.
 *
 * @param {object|null} drawing The network, null while it is not drawn.
 * @param {Array} made The pairs related in this visit.
 * @param {Function} join Brings one into sight, given its key, null for who is current, and where the cards were before.
 * @returns {void}
 */
export const useNewcomer = (drawing: NetworkDrawing | null, made: Pair[],
    join: (key: string | null, before: Rect[]) => void): void => {
    const before = useRef<{boxes: Record<string, Rect> | null, made: Pair[]}>({boxes: null, made: []});
    const latest = useRef({made, join});
    latest.current = {made, join};
    const boxes = drawing?.boxes ?? null;
    useEffect(() => {
        const {boxes: was, made: had} = before.current;
        const {made: has} = latest.current;
        before.current = {boxes, made: has};
        if (!was || !boxes) {
            return;
        }
        const came = Object.keys(boxes).find((key) => !was[key] && has.some((pair) => pair.map(competencyKey).includes(key)));
        const turned = [[has, had], [had, has]].some(([some, others]) => some.some((pair) =>
            !others.some(([a, b]) => a === pair[0] && b === pair[1])
                && pair.map(competencyKey).every((key) => was[key] && boxes[key])));
        if (came !== undefined || turned) {
            latest.current.join(came ?? null, Object.values(was));
        }
    }, [boxes]);
};

/**
 * Give the focus to what stands in the place of the network once the card that had it, or the button that led there, is gone with
 * the last of them. Nobody is given it as the page opens on such a network.
 *
 * @param {string} stage How the network is, `off` on another map.
 * @param {object} place What stands there.
 * @param {Function} owed Whether the focus is owed to somebody of the map; asked once.
 * @returns {void}
 */
export const useStateFocus = (stage: NetworkStage | 'off', place: RefObject<HTMLElement | null>, owed: () => boolean): void => {
    const before = useRef(stage);
    const latest = useRef(owed);
    latest.current = owed;
    useEffect(() => {
        const was = before.current;
        before.current = stage;
        if (stage !== 'none' && stage !== 'lost') {
            return;
        }
        const active = document.activeElement;
        const isowed = latest.current() || was === 'drawn';
        // The library takes the last card out a moment after this.
        const onnothing = active === null || active === document.body || active.closest(CARD_NODE) !== null;
        if (isowed && onnothing) {
            place.current?.focus();
        }
    }, [stage, place]);
};

/**
 * Have whoever was led to a competency while the network was read go on once it is: to its card, or to where it has one. Nobody
 * waits for a card that is not to come, and is told so. The map goes there for who went on to something else meanwhile as well, and
 * leaves them the focus.
 *
 * @param {object} waiting The key of the card that is waited for, null for none.
 * @param {object} quietly Whether the focus stays where it is as that comes.
 * @param {object} network The network.
 * @param {Set} drawn Who has a card.
 * @param {Function} lead Has the map show a competency, and answers whether its card is to be waited for.
 * @param {Function} untold Tells that what would show it could not be read.
 * @returns {void}
 */
export const useLedOnceRead = (waiting: RefObject<string | null>, quietly: RefObject<boolean>,
    network: Pick<NetworkMap, 'on' | 'waits' | 'lacks'>, drawn: ReadonlySet<number>, lead: (id: number) => boolean,
    untold: () => void): void => {
    useEffect(() => {
        const id = waiting.current === null ? null : competencyOf(waiting.current);
        if (id === null || !network.on || network.waits || drawn.has(id)) {
            return;
        }
        if (network.lacks(id)) {
            [waiting.current, quietly.current] = [null, false];
            untold();
        } else if (!lead(id)) {
            [waiting.current, quietly.current] = [null, false];
        }
    });
    useWentOn(() => waiting.current !== null && network.on && network.waits, () => {
        quietly.current = true;
    });
};
