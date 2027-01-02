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
 * Takes the person to a template or into one, and says which one was opened.
 *
 * A template is opened wherever it was found; its row, when the list has it, gets the focus, and else its name in the middle does.
 * Going into one leads to its first competency, once it was read. Who chose something else meanwhile is taken nowhere.
 *
 * A row that is pressed says by itself that it is chosen. One that is opened from elsewhere, by the search or because another went,
 * is told to a screen reader with its number of competencies.
 *
 * @module     local_dimensions/plans/useopened
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {stayedPut} from '../hubv2/focusreturn';
import {fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {Plans} from './useplans';
import type {Stop} from './usestop';

/** What the hook works with. */
export type OpenedHost = {
    labels: Labels,
    plans: Plans,
    list: Stop,
    competencies: Stop,
    // The open template's name, in the middle.
    name: RefObject<HTMLElement | null>,
    say: (message: string) => void,
    // A template was chosen: a narrow page turns to it.
    onChosen: (id: number) => void,
};

/** What opens a template. */
export type Opened = {
    // Open one that was found elsewhere than in the list, and go to it.
    show: (id: number) => void,
    // Open one and go to its first competency.
    enter: (id: number) => void,
};

/** Where somebody is led as the template comes. */
type Led = {id: number, token: number, had: Element | null, into: boolean};

/**
 * What opens a template and says so.
 *
 * @param {object} host What the hook works with.
 * @returns {object} It, the same on every draw.
 */
export const useOpened = (host: OpenedHost): Opened => {
    const latest = useRef(host);
    latest.current = host;
    const led = useRef<Led | null>(null);
    const {plans: {state}, name} = host;
    const {id: open, status, detail} = state.detail;
    const told = useRef(open);

    useEffect(() => {
        if (status === 'reading' || detail?.template.id !== open) {
            if (status === 'failed') {
                led.current = null;
            }
            return;
        }
        const {labels, plans, competencies, say} = latest.current;
        const {shortname} = detail.template;
        const active = document.activeElement;
        if (told.current !== open) {
            told.current = open;
            if (active !== name.current && active?.getAttribute('data-key') !== String(open)) {
                say(`${shortname}, ${fillCount(labels, 'hubv2_competencies', detail.competencies.length)}`);
            }
        }
        const way = led.current;
        led.current = null;
        if (way?.id !== open || plans.now().serial !== way.token) {
            return;
        }
        const first = detail.competencies[0];
        if (way.into && first) {
            competencies.bring(first.id, way.had);
        } else if (stayedPut(way.had, active)) {
            name.current?.focus();
        }
    }, [open, status, detail, name]);

    /**
     * Open a template.
     *
     * @param {number} id The template.
     * @param {boolean} into Whether to go to its first competency.
     * @returns {void}
     */
    const go = useCallback((id: number, into: boolean): void => {
        const {plans, list, competencies, onChosen} = latest.current;
        const had = document.activeElement;
        plans.select(id);
        const {list: {rows}, detail: {detail: read, status: now}} = plans.now();
        const listed = rows.some((row) => row.id === id);
        onChosen(id);
        if (!into && listed) {
            list.bring(id, had);
            return;
        }
        if (read?.template.id !== id || now !== 'ready') {
            led.current = {id, token: plans.now().serial, had, into};
        } else if (into && read.competencies.length > 0) {
            competencies.bring(read.competencies[0].id, had);
        } else {
            latest.current.name.current?.focus();
        }
    }, []);
    return {
        show: useCallback((id) => go(id, false), [go]),
        enter: useCallback((id) => go(id, true), [go]),
    };
};
