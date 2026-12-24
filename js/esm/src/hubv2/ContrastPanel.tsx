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
 * What two colours do to the text drawn with them (the fleet Design System's contrast-panel.md, D212): the ratio, a
 * verdict in a word, levels AA and AAA, and, while AA fails, the colour that would pass.
 *
 * It takes the pairs it measures and says which colour was chosen; where the colours come from and are written is the
 * caller's (ColourFields.tsx for a form of core's). With several pairs it shows the lowest ratio and suggests what
 * serves them all; what names each of them is drawn by stage S6, which is the first to have several.
 *
 * AAA failing while AA passes is drawn neutral: AA is what the panel asks for, and an alarm on a pair that passes
 * teaches a person to ignore it.
 *
 * @module     local_dimensions/hubv2/ContrastPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useId} from 'react';
import type {ReactNode} from 'react';
import {ENHANCED_CONTRAST, MIN_CONTRAST, lowestRatio, ratioText, suggestionsFor, verdictOf} from './contrast';
import type {ColourPair, ColourPart, Verdict} from './contrast';
import {fill} from './strings';

/** The panel's words, in the person's language; {$a} stands for a ratio or a colour. */
export type ContrastLabels = Record<'heading' | 'standard' | 'ratio' | 'missing' | Verdict | 'aa' | 'aaa' | 'min' | 'suggest'
    | 'suggesttext' | 'suggestbackground' | 'apply' | 'applytext' | 'applybackground' | 'decsep', string>;

/** The panel's props. */
export type ContrastPanelProps = {
    labels: ContrastLabels,
    // What is measured, each colour as contrast.normalise() spells it, '' for none.
    pairs: ColourPair[],
    onApply: (part: ColourPart, colour: string) => void,
};

/** A family tone of the Design System. */
type Tone = 'success' | 'warning' | 'danger' | 'neutral';

/** How each verdict is drawn. */
const VERDICTS: Record<Verdict, {tone: Tone, icon: string}> = {
    excellent: {tone: 'success', icon: 'fa-check'},
    pass: {tone: 'success', icon: 'fa-check'},
    attention: {tone: 'warning', icon: 'fa-triangle-exclamation'},
    fail: {tone: 'danger', icon: 'fa-xmark'},
};

/**
 * The panel.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The panel.
 */
const ContrastPanel = ({labels, pairs, onApply}: ContrastPanelProps): ReactNode => {
    const id = useId();
    const ratio = lowestRatio(pairs);
    const suggestions = suggestionsFor(pairs);

    /**
     * A ratio in the language's own spelling.
     *
     * @param {number} value The ratio.
     * @returns {string} The ratio, as 4.50:1.
     */
    const spell = (value: number): string => `${ratioText(value, 2, labels.decsep)}:1`;

    /**
     * One level's box.
     *
     * @param {string} name The level's name.
     * @param {number} minimum Its minimum.
     * @param {number} measured The ratio measured.
     * @returns {ReactNode} The box.
     */
    const level = (name: string, minimum: number, measured: number): ReactNode => {
        const passes = measured >= minimum;
        const failing = measured < MIN_CONTRAST ? 'danger' : 'neutral';
        return (
            <li className={`local-dimensions-contrast-level local-dimensions-contrast--${passes ? 'success' : failing}`}>
                <i className={`fa ${passes ? 'fa-check' : 'fa-xmark'}`} aria-hidden="true" />
                <span>
                    <span className="local-dimensions-contrast-level-name">{name}</span>
                    <span className="visually-hidden">{passes ? labels.pass : labels.fail}</span>
                    <span className="local-dimensions-contrast-level-min">{fill(labels.min, spell(minimum))}</span>
                </span>
            </li>
        );
    };

    const verdict = ratio === null ? null : verdictOf(ratio);
    return (
        <section className="local-dimensions-contrast" aria-labelledby={`${id}-heading`}>
            <div className="local-dimensions-contrast-head">
                <span id={`${id}-heading`} className="local-dimensions-contrast-heading">{labels.heading}</span>
                <span className="local-dimensions-contrast-status local-dimensions-contrast--neutral">{labels.standard}</span>
            </div>
            {/* Read when it changes: the ratio, what it measures and its verdict, and that there is nothing to measure. */}
            <div className="local-dimensions-contrast-result" aria-live="polite" aria-atomic="true">
                {ratio === null || verdict === null ? <span>{labels.missing}</span> : (
                    <>
                        <span className="local-dimensions-contrast-score">
                            <span className="local-dimensions-contrast-ratio">{spell(ratio)}</span>
                            <span className="local-dimensions-contrast-measure">{labels.ratio}</span>
                        </span>
                        <span className={`local-dimensions-contrast-status local-dimensions-contrast--${VERDICTS[verdict].tone}`}>
                            <i className={`fa ${VERDICTS[verdict].icon}`} aria-hidden="true" />
                            {labels[verdict]}
                        </span>
                    </>
                )}
            </div>
            {ratio === null ? null : (
                <ul className="local-dimensions-contrast-levels">
                    {level(labels.aa, MIN_CONTRAST, ratio)}
                    {level(labels.aaa, ENHANCED_CONTRAST, ratio)}
                </ul>
            )}
            {suggestions.length === 0 ? null : (
                <div className="local-dimensions-contrast-suggestions">
                    <span className="local-dimensions-contrast-suggest">{fill(labels.suggest, spell(MIN_CONTRAST))}</span>
                    {suggestions.map(({part, colour, ratio: reached}) => (
                        <div key={part} className="local-dimensions-contrast-suggestion">
                            <span className="local-dimensions-contrast-swatch" style={{backgroundColor: colour}} />
                            <span className="local-dimensions-contrast-change">
                                {labels[`suggest${part}`]}
                                <span className="local-dimensions-contrast-value">{`${colour} · ${spell(reached)}`}</span>
                            </span>
                            <button type="button" className="btn btn-sm btn-primary"
                                aria-label={fill(labels[`apply${part}`], colour)} onClick={() => onApply(part, colour)}>
                                {labels.apply}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default ContrastPanel;
