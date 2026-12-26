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
 * The two colour fields of one of the plugin's forms: a swatch and a way to clear beside each, and the contrast panel.
 *
 * The form places it itself (local\colour_fields, templates/colour_fields.mustache) and core's react_autoinit mounts it
 * wherever the form is drawn: the workspace's window, core's own dialogue in the classic list and in the Learning plans
 * tab. It is a root of its own, not part of the workspace, so it is served by its own file and not by the bundle.
 *
 * The fields are core's and stay where core drew them. React draws in empty elements put beside them, reads what they
 * hold and writes in them as a person would: the focus, the value, then the events of a change. So the form's own watch
 * for changes, and the question before something is lost, see a colour chosen here as they see one typed.
 *
 * @module     local_dimensions/hubv2/ColourFields
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useReducer, useRef} from 'react';
import type {ReactNode} from 'react';
import {createPortal} from 'react-dom';
import ContrastPanel from './ContrastPanel';
import type {ContrastLabels} from './ContrastPanel';
import {channels, normalise} from './contrast';
import type {ColourPair, ColourPart} from './contrast';

/** The component's props, as the form writes them. */
export type ColourFieldsProps = {
    // The names of core's two fields.
    background: string,
    text: string,
    labels: ContrastLabels & Record<'pickbackground' | 'picktext' | 'clearbackground' | 'cleartext' | 'invalid'
        | 'invalidbackground' | 'invalidtext' | 'invalidboth', string>,
};

/** One of core's fields and the elements put beside it: the swatch before it, the way to clear and the error after it. */
type Field = {input: HTMLInputElement, before: HTMLElement, after: HTMLElement, below: HTMLElement};

/** The fields the form has. */
type Fields = Partial<Record<ColourPart, Field>>;

/** What is known of a field: its text, the last colour it held ('' once left empty), and whether to say it holds none. */
export type Reading = {value: string, colour: string, refused: boolean};

const PARTS: ColourPart[] = ['background', 'text'];

const NOTHING: Record<ColourPart, Reading> = {
    background: {value: '', colour: '', refused: false},
    text: {value: '', colour: '', refused: false},
};

/** The class of a field that holds no colour. Never aria-invalid, which stops core_form/dynamicform from saving. */
const REFUSED = 'local-dimensions-colour-refused';

/**
 * What a field holds now. Until it is left, a text that is no colour, or none at all, keeps the last one measured: every
 * colour is one of those on its way there. Left with such a text it is refused; one that never held a colour stays so
 * until it does.
 *
 * @param {object} before What was known of it.
 * @param {string} value Its text now.
 * @param {boolean} left Whether the person is done with it.
 * @returns {object} What is known of it now.
 */
export const readField = (before: Reading, value: string, left: boolean): Reading => {
    const colour = normalise(value);
    const empty = value.trim() === '';
    if (colour !== '' || (empty && left)) {
        return {value, colour, refused: false};
    }
    const still = before.refused && (before.value === value || before.colour === '');
    return {value, colour: before.colour, refused: !empty && (left || still)};
};

/**
 * A colour as the browser's own picker takes it, #rrggbb.
 *
 * @param {string} colour A colour, '' for none.
 * @returns {string} The six digits; black for none, which the picker cannot show.
 */
export const forPicker = (colour: string): string =>
    `#${(channels(colour) ?? [0, 0, 0]).map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;

/**
 * Write in one of core's fields and say so as a person's typing does: core watches the change, and this component the
 * input. A caller that takes the person to the field focuses it first, since core notes the value a field has then.
 *
 * @param {HTMLInputElement} input The field.
 * @param {string} value What to write.
 * @returns {void}
 */
const write = (input: HTMLInputElement, value: string): void => {
    input.value = value;
    input.dispatchEvent(new Event('input', {bubbles: true}));
    input.dispatchEvent(new Event('change', {bubbles: true}));
};

/**
 * Put an empty element beside a field.
 *
 * @param {HTMLInputElement} input The field.
 * @param {string} where Where, as insertAdjacentElement() takes it; 'end' for the end of what holds the field.
 * @param {string} name The element's class.
 * @returns {HTMLElement} The element.
 */
const beside = (input: HTMLInputElement, where: 'beforebegin' | 'afterend' | 'end', name: string): HTMLElement => {
    const element = document.createElement('span');
    element.className = name;
    if (where === 'end') {
        input.parentElement?.append(element);
    } else {
        input.insertAdjacentElement(where, element);
    }
    return element;
};

/**
 * Say in a field's description that an element describes it, or no longer. What others say there stays: core adds and
 * takes the id of its own error at any time.
 *
 * @param {HTMLInputElement} input The field.
 * @param {string} id The element's id.
 * @param {boolean} describes Whether it describes the field.
 * @returns {void}
 */
const describe = (input: HTMLInputElement, id: string, describes: boolean): void => {
    const others = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((other) => other !== '' && other !== id);
    const ids = describes ? [...others, id] : others;
    if (ids.length > 0) {
        input.setAttribute('aria-describedby', ids.join(' '));
    } else {
        input.removeAttribute('aria-describedby');
    }
};

/**
 * The swatches and the panel.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel, and what goes beside each field.
 */
const ColourFields = ({background, text, labels}: ColourFieldsProps): ReactNode => {
    const root = useRef<HTMLDivElement>(null);
    const id = useId();
    const fields = useRef<Fields>({});
    const readings = useRef(NOTHING);
    // The fields are core's: what they hold is read from them, and drawn again when they say it changed.
    const [, draw] = useReducer((count: number): number => count + 1, 0);

    useEffect(() => {
        const form = root.current?.closest('form');
        const letgo = new AbortController();
        const found: Fields = {};
        Object.entries({background, text}).forEach(([part, name]) => {
            const input = form?.elements.namedItem(name);
            if (!(input instanceof HTMLInputElement) || input.disabled || input.readOnly) {
                return;
            }
            const key = part as ColourPart;
            // A code reads left to right in every language.
            input.dir = 'ltr';
            found[key] = {
                input,
                before: beside(input, 'beforebegin', 'local-dimensions-colour-before'),
                after: beside(input, 'afterend', 'local-dimensions-colour-after'),
                below: beside(input, 'end', 'local-dimensions-colour-below'),
            };
            /**
             * Read the field.
             *
             * @param {boolean} left Whether the person is done with it.
             * @returns {void}
             */
            const read = (left: boolean): void => {
                readings.current = {...readings.current, [key]: readField(readings.current[key], input.value, left)};
                draw();
            };
            input.addEventListener('input', () => read(false), {signal: letgo.signal});
            input.addEventListener('change', () => read(true), {signal: letgo.signal});
            read(true);
        });
        fields.current = found;
        return () => {
            letgo.abort();
            Object.values(found).forEach(({input, before, after, below}) => {
                input.removeAttribute('dir');
                [before, after, below].forEach((element) => element.remove());
            });
        };
    }, [background, text]);

    // A field that holds no colour says so where a reader of it looks, and on its edge.
    const wrong = PARTS.filter((part) => readings.current[part].refused).join(' ');
    useEffect(() => {
        const refused = PARTS.filter((part) => wrong.split(' ').includes(part)).flatMap((part) => {
            const input = fields.current[part]?.input;
            return input ? [{input, words: `${id}-${part}`}] : [];
        });
        refused.forEach(({input, words}) => {
            describe(input, words, true);
            input.classList.add(REFUSED);
        });
        return () => refused.forEach(({input, words}) => {
            describe(input, words, false);
            input.classList.remove(REFUSED);
        });
    }, [wrong, id]);

    const both = fields.current.background && fields.current.text;
    const pair: ColourPair = {background: readings.current.background.colour, text: readings.current.text.colour};
    const reasons: Record<string, string> = {
        background: labels.invalidbackground,
        text: labels.invalidtext,
        'background text': labels.invalidboth,
    };
    return (
        <div ref={root}>
            {PARTS.map((part) => {
                const field = fields.current[part];
                if (!field) {
                    return null;
                }
                const {colour, value, refused} = readings.current[part];
                const shown = normalise(value);
                return [
                    createPortal(
                        <span className="local-dimensions-colour-pick">
                            {/* No name: the form sends core's field alone. */}
                            <input type="color" className="local-dimensions-colour-input" aria-label={labels[`pick${part}`]}
                                value={forPicker(colour)} onChange={(event) => write(field.input, event.target.value)} />
                            <span className="local-dimensions-colour-swatch">
                                <span className={shown === ''
                                    ? 'local-dimensions-colour-fill local-dimensions-colour-fill--none'
                                    : 'local-dimensions-colour-fill'}
                                style={shown === '' ? undefined : {backgroundColor: shown}} />
                            </span>
                        </span>,
                        field.before,
                        `${part}-pick`
                    ),
                    createPortal(
                        <button type="button" className={value === ''
                            ? 'local-dimensions-colour-clear local-dimensions-colour-clear--idle'
                            : 'local-dimensions-colour-clear'}
                        aria-label={labels[`clear${part}`]}
                        onClick={() => {
                            field.input.focus();
                            write(field.input, '');
                        }}>
                            <i className="fa fa-xmark" aria-hidden="true" />
                        </button>,
                        field.after,
                        `${part}-clear`
                    ),
                    createPortal(
                        <span id={`${id}-${part}`} role="status">{refused ? labels.invalid : ''}</span>,
                        field.below,
                        `${part}-refused`
                    ),
                ];
            })}
            {both ? (
                <ContrastPanel labels={labels} pairs={[pair]} refused={reasons[wrong]}
                    onApply={(part, colour) => {
                        const input = fields.current[part]?.input;
                        if (input) {
                            input.focus();
                            write(input, colour);
                        }
                    }} />
            ) : null}
        </div>
    );
};

export default ColourFields;
