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
 * Keeps the workspace's bar on one line: finds the step its words give way to (barfit.ts) and writes it on the bar.
 *
 * It is found by drawing the bar at each step, before anything is painted, and only when the bar's width, its words or its font
 * changed. The step is an attribute and not a state: React draws the bar alike at every step.
 *
 * Its width is asked only then too. To ask it makes the browser work out the styles of the whole page there and then, and the
 * workspace is drawn several times for one press; whoever watches the bar's size tells of another.
 *
 * @module     local_dimensions/hubv2/usebarfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {STEPS, firstFit} from './barfit';

/** What the bar tells of itself. */
export type BarFitOptions = {
    // Whether the workspace is too narrow for its panes side by side. The bar is two lines then, all its words given way.
    stacked: boolean,
    // What changes the width of its words besides the words: the view pressed, which is drawn in a heavier weight.
    weight: string,
    // Told each time the step changes, once it is drawn.
    onStep: (step: number) => void,
};

/**
 * Fit the bar.
 *
 * @param {object} bar The bar's ref.
 * @param {object} options What it tells of itself.
 * @returns {void}
 */
export const useBarFit = (bar: RefObject<HTMLElement | null>, options: BarFitOptions): void => {
    const drawn = useRef({key: '', width: -1, step: -1});
    const latest = useRef(options);
    latest.current = options;

    /**
     * Find the step again, if anything it depends on changed.
     *
     * @param {string} why What asks it: the bar was `drawn`, which changes its words alone; its size may be another; or a font
     *     arrived, for which it is found all the same.
     * @returns {void}
     */
    const fit = useRef((why: 'drawn' | 'size' | 'font'): void => {
        const element = bar.current;
        if (!element) {
            return;
        }
        const {stacked, weight, onStep} = latest.current;
        const key = [stacked, weight, element.textContent].join('\n');
        const before = drawn.current;
        const isSame = why !== 'font' && before.key === key;
        if (isSame && why === 'drawn' && typeof ResizeObserver !== 'undefined') {
            return;
        }
        const width = element.clientWidth;
        if (isSame && before.width === width) {
            return;
        }
        const step = stacked ? STEPS.length - 1 : firstFit((index) => {
            element.dataset.step = String(index);
            return element.scrollWidth <= element.clientWidth;
        });
        element.dataset.step = String(step);
        drawn.current = {key, width, step};
        if (before.step !== step) {
            onStep(step);
        }
    });

    useLayoutEffect(() => fit.current('drawn'));

    useLayoutEffect(() => {
        const element = bar.current;
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fit.current('size'));
        if (element) {
            observer?.observe(element);
        }
        let gone = false;
        document.fonts?.ready.then(() => (gone ? null : fit.current('font'))).catch(() => null);
        return () => {
            gone = true;
            observer?.disconnect();
        };
    }, [bar]);
};
