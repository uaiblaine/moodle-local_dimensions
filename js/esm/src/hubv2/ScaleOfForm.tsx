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
 * The scale of a structure's form: what its button "Configure scale" opens, and what the form holds of it.
 *
 * The form is core's, and core draws it anew after a refusal, so nothing in it is kept: its element is listened to, and the fields
 * are looked up as they are needed. By name and never by id, to which core adds a random end. Only in the structure's form, which
 * alone says beside the button whether the scale is configured: the competency's has fields of the same names, which core keeps in
 * step itself.
 *
 * While the form is being saved the button does nothing: the marks would go with the form's window, under words that say that it
 * was saved.
 *
 * Another scale clears the marks, which mean nothing on it. A select that ratings freeze changes nothing: the server pins its
 * scale.
 *
 * @module     local_dimensions/hubv2/ScaleOfForm
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import ScaleWindow from './ScaleWindow';
import type {Labels} from './strings';

/** The button of the form that configures the scale. */
const BUTTON = '[data-action="configure-scale"]';

/** The scale fields of the form: the select, the hidden configuration, and what the form says of it. */
type ScaleFields = {scale: HTMLSelectElement, config: HTMLInputElement, summary: HTMLElement};

/** The scale being configured. */
type Configured = {scaleid: number, name: string, config: string, inuse: boolean};

/**
 * The scale fields of the form that is in an element now.
 *
 * @param {HTMLElement} host The element.
 * @returns {object|null} The fields, null for another form.
 */
const fieldsIn = (host: HTMLElement): ScaleFields | null => {
    const scale = host.querySelector<HTMLSelectElement>('select[name="scaleid"]');
    const config = host.querySelector<HTMLInputElement>('input[name="scaleconfiguration"]');
    const summary = host.querySelector<HTMLElement>('[data-region="scaleconfig-summary"]');
    return scale && config && summary ? {scale, config, summary} : null;
};

/**
 * Say something of the select where core says what is wrong with it, or take it back. Never by aria-invalid, which would keep core
 * from sending the form.
 *
 * @param {HTMLElement} scale The select.
 * @param {string} words The words, '' for none.
 * @returns {void}
 */
const sayOfScale = (scale: HTMLElement, words: string): void => {
    const place = scale.closest('.fitem')?.querySelector<HTMLElement>('.form-control-feedback');
    if (place) {
        place.textContent = words;
        place.style.display = words === '' ? '' : 'block';
        const others = (scale.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id !== '' && id !== place.id);
        const ids = [...others, ...(words === '' ? [] : [place.id])];
        if (ids.length > 0) {
            scale.setAttribute('aria-describedby', ids.join(' '));
        } else {
            scale.removeAttribute('aria-describedby');
        }
    }
    scale.classList.toggle('is-invalid', words !== '');
};

/**
 * What stands beside the form's window.
 *
 * @param {object} props The labels, the element core draws the form in, and whether the form takes changes.
 * @returns {ReactNode} The scale's window while it is open.
 */
const ScaleOfForm = ({labels, host, ready}: {labels: Labels, host: HTMLElement, ready: boolean}): ReactNode => {
    const [open, setOpen] = useState<Configured | null>(null);
    const latest = useRef({labels, ready});
    latest.current = {labels, ready};

    useEffect(() => {
        /**
         * Open the window on the press, or say what is missing for it.
         *
         * @param {MouseEvent} event The press.
         * @returns {void}
         */
        const onClick = (event: MouseEvent): void => {
            const fields = fieldsIn(host);
            if (!fields || !(event.target as Element).closest(BUTTON)) {
                return;
            }
            event.preventDefault();
            if (!latest.current.ready) {
                return;
            }
            const {scale, config} = fields;
            const scaleid = Number(scale.value);
            if (!scaleid) {
                sayOfScale(scale, latest.current.labels.hubv2_scale_choose);
                scale.focus();
                return;
            }
            setOpen({
                scaleid, name: scale.selectedOptions[0]?.text ?? '', config: config.value,
                inuse: scale.hasAttribute('readonly'),
            });
        };
        /**
         * Take another scale.
         *
         * @param {Event} event The change.
         * @returns {void}
         */
        const onChange = (event: Event): void => {
            const fields = fieldsIn(host);
            if (fields && event.target === fields.scale && !fields.scale.hasAttribute('readonly')) {
                fields.config.value = '';
                fields.summary.textContent = '';
                sayOfScale(fields.scale, '');
            }
        };
        // On the way down: before anything inside the form can stop it.
        host.addEventListener('click', onClick, true);
        host.addEventListener('change', onChange, true);
        return () => {
            host.removeEventListener('click', onClick, true);
            host.removeEventListener('change', onChange, true);
        };
    }, [host]);

    return open ? (
        <ScaleWindow labels={labels} {...open} onClose={() => setOpen(null)}
            onApply={(config) => {
                const fields = fieldsIn(host);
                // A form that core drew anew meanwhile holds what was sent, which is this scale.
                if (fields && Number(fields.scale.value) === open.scaleid) {
                    fields.config.value = config;
                    fields.summary.textContent = labels.central_frameworks_scaleconfigured;
                    sayOfScale(fields.scale, '');
                }
                setOpen(null);
            }}
            onLostFocus={() => host.querySelector<HTMLElement>(BUTTON)?.focus()} />
    ) : null;
};

export default ScaleOfForm;
