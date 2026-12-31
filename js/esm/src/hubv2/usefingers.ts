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
 * Which cards have a finger on them, and what each showed as it came down. A browser tells every move of a finger to the element it
 * came down on, and to nobody once that has left the page: the map would stop under a finger that took its card past the edge of a
 * large one, or that pinched a card on the words, the box or the button a smaller zoom takes off it. And the map would never hear
 * that it was lifted. So the card stays, and as it was. A mouse is heard by the window.
 *
 * @module     local_dimensions/hubv2/usefingers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {CardStep} from './cardstep';

/** A card, as the library draws it; its data-id is its key. */
export const CARD_NODE = '.react-flow__node';

/** No finger on any. */
const NONE: ReadonlyMap<string, CardStep> = new Map();

/**
 * The cards under fingers.
 *
 * @param {object} canvas The map's box.
 * @param {string} step What the zoom leaves of a card now.
 * @returns {Map} What each showed as its first finger came down, by key; the same map while they are the same.
 */
export const useFingers = (canvas: RefObject<HTMLElement | null>, step: CardStep): ReadonlyMap<string, CardStep> => {
    const [cards, setCards] = useState(NONE);
    const now = useRef(step);
    now.current = step;
    useEffect(() => {
        const box = canvas.current;
        if (!box) {
            return undefined;
        }
        const down = new Map<number, [string, CardStep]>();
        /**
         * Take a finger that comes down on a card.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const press = ({pointerType, pointerId, target}: PointerEvent): void => {
            const key = pointerType === 'touch' ? (target as Element).closest<HTMLElement>(CARD_NODE)?.dataset.id : undefined;
            if (key !== undefined) {
                const other = [...down.values()].find(([card]) => card === key);
                down.set(pointerId, other ?? [key, now.current]);
                setCards(new Map(down.values()));
            }
        };
        /**
         * Let go of one that is lifted, wherever that is.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const lift = ({pointerId}: PointerEvent): void => {
            if (down.delete(pointerId)) {
                setCards(down.size === 0 ? NONE : new Map(down.values()));
            }
        };
        box.addEventListener('pointerdown', press, true);
        window.addEventListener('pointerup', lift, true);
        window.addEventListener('pointercancel', lift, true);
        return () => {
            box.removeEventListener('pointerdown', press, true);
            window.removeEventListener('pointerup', lift, true);
            window.removeEventListener('pointercancel', lift, true);
            setCards(NONE);
        };
    }, [canvas]);
    return cards;
};
