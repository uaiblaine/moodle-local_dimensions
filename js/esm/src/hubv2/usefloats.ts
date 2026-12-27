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
 * How much of a narrow workspace's end the page's own buttons take, where they float over the window's foot: Moodle's "?", the one
 * that opens the blocks, a theme's way back to the top. What stands at the workspace's foot ends short of them, or its own button
 * would be under one that looks the same and does another thing.
 *
 * It is measured, whoever drew them: a small box that is fixed to the window and holds a control. Some come only once the page is
 * scrolled, so it is asked again whenever that rests. What was seen keeps its room until the workspace has another width: a button
 * that comes and goes with the page's scroll would otherwise take ours to and fro under the finger.
 *
 * @module     local_dimensions/hubv2/usefloats
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {RefObject} from 'react';

/** The property the stylesheet reads it by. */
export const FLOATS_PROPERTY = '--local-dimensions-hubv2-floats';

/** How long the page rests before it is asked again, in milliseconds. */
export const REST = 150;

/** How far up from the window's foot and in from the workspace's end it looks, and how far apart: less than a button, in pixels. */
const [UP, IN, STEP] = [176, 112, 16];

/** The widest box that is a button floating there, and not a bar, a panel or a window, in pixels. */
const WIDEST = 128;

/** The space left beside it, in pixels. */
const GAP = 8;

const CONTROL = 'a[href], button, [role="button"], summary';

/**
 * Whether a control floats in a small box of its own.
 *
 * @param {HTMLElement} control The control.
 * @returns {boolean} Whether it does.
 */
const floats = (control: HTMLElement): boolean => {
    let box: HTMLElement | null = control;
    while (box && window.getComputedStyle(box).position !== 'fixed') {
        box = box.parentElement;
    }
    return box !== null && box.offsetWidth <= WIDEST;
};

/**
 * How much of the workspace's end is taken now.
 *
 * @param {HTMLElement} workspace The workspace.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {number} The width, in pixels, 0 for nothing.
 */
export const floatsRoom = (workspace: HTMLElement, rtl: boolean): number => {
    const {left, right} = workspace.getBoundingClientRect();
    const taken = new Set<HTMLElement>();
    for (let x = STEP / 2; x < IN; x += STEP) {
        for (let y = STEP / 2; y < UP; y += STEP) {
            const over = document.elementFromPoint?.(rtl ? left + x : right - x, window.innerHeight - y);
            const control = over?.closest<HTMLElement>(CONTROL);
            if (control) {
                taken.add(control);
            }
        }
    }
    const widths = [...taken].filter(floats).map((control) => {
        const box = control.getBoundingClientRect();
        return Math.ceil(rtl ? box.right - left : right - box.left) + GAP;
    });
    return Math.max(0, ...widths);
};

/**
 * The room to leave them.
 *
 * @param {object} root The workspace's ref.
 * @param {boolean} stacked Whether the workspace is narrow: a wide one has nothing at the window's foot to keep clear.
 * @param {number} width The workspace's width.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {number} The width, in pixels.
 */
export const useFloats = (root: RefObject<HTMLElement | null>, stacked: boolean, width: number, rtl: boolean): number => {
    const [room, setRoom] = useState(0);
    useEffect(() => {
        const workspace = root.current;
        if (!stacked || !workspace) {
            return undefined;
        }
        let timer = 0;
        /**
         * Ask again once the page rests.
         *
         * @returns {void}
         */
        const later = (): void => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                const now = floatsRoom(workspace, rtl);
                setRoom((most) => Math.max(most, now));
            }, REST);
        };
        setRoom(floatsRoom(workspace, rtl));
        later();
        window.addEventListener('scroll', later, {passive: true});
        window.addEventListener('resize', later);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('scroll', later);
            window.removeEventListener('resize', later);
        };
    }, [root, stacked, width, rtl]);
    return stacked ? room : 0;
};
