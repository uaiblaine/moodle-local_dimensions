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
 * The hex colours the plugin's forms and dialogues take, the WCAG 2 contrast ratio between two of them, what that ratio
 * is worth, and the nearest colour that would reach the minimum.
 *
 * A colour is what the server's helper::normalise_hex_color() accepts: #rgb or #rrggbb, the # optional, any case;
 * normalise() spells it as the server stores it. The ratio is WCAG 2's: (L1 + 0.05) / (L2 + 0.05) over the relative
 * luminances, each channel linearised with the sRGB curve (threshold 0.04045, the IEC 61966-2-1 value).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/contrast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The ratio under which text is hard to read (WCAG 2.2 success criterion 1.4.3, normal text): level AA. */
export const MIN_CONTRAST = 4.5;

/** The ratio of level AAA (success criterion 1.4.6, normal text). */
export const ENHANCED_CONTRAST = 7;

/** The ratio from which a pair that fails is close: large text may still be drawn with it. */
const NEAR_CONTRAST = 3;

/** The two colours of an item: what its text is drawn on, and with. */
export type ColourPair = {background: string, text: string};

/** One of the two. */
export type ColourPart = keyof ColourPair;

/** What a ratio is worth, in the words of the panel (Design System, contrast-panel.md). */
export type Verdict = 'excellent' | 'pass' | 'attention' | 'fail';

/** A colour that would do: which of the two it replaces, and the lowest ratio the pairs then have. */
export type Suggestion = {part: ColourPart, colour: string, ratio: number};

/** A colour as the server accepts it. */
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * A colour as the server stores it (helper::normalise_hex_color()), or '' when it is not one.
 *
 * @param {string} value What was typed.
 * @returns {string} The colour with its leading #, or ''.
 */
export const normalise = (value: string): string => {
    const text = value.trim();
    if (!HEX.test(text)) {
        return '';
    }
    return text.startsWith('#') ? text : `#${text}`;
};

/**
 * A colour's three channels, 0 to 255.
 *
 * @param {string} colour A colour normalise() accepts.
 * @returns {Array|null} The red, green and blue channels, or null for no colour.
 */
export const channels = (colour: string): [number, number, number] | null => {
    const match = HEX.exec(colour.trim());
    if (!match) {
        return null;
    }
    const digits = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit) : match[1].match(/../g) as string[];
    return [parseInt(digits[0], 16), parseInt(digits[1], 16), parseInt(digits[2], 16)];
};

/**
 * One channel, linearised.
 *
 * @param {number} value The channel, 0 to 255.
 * @returns {number} Its linear value, 0 to 1.
 */
const linear = (value: number): number => {
    const ratio = value / 255;
    return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
};

/**
 * A colour's relative luminance (WCAG 2).
 *
 * @param {string} colour A colour normalise() accepts.
 * @returns {number|null} The luminance, 0 to 1, or null for no colour.
 */
export const luminance = (colour: string): number | null => {
    const rgb = channels(colour);
    if (!rgb) {
        return null;
    }
    return 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
};

/**
 * The contrast ratio between two colours, 1 to 21, whichever is lighter.
 *
 * @param {string} first One colour.
 * @param {string} second The other.
 * @returns {number|null} The ratio, or null when either is not a colour.
 */
export const contrastRatio = (first: string, second: string): number | null => {
    const a = luminance(first);
    const b = luminance(second);
    if (a === null || b === null) {
        return null;
    }
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

/**
 * A ratio as it is written: rounded down, so 4.49 never reads as 4.5. The nudge keeps a ratio that is a whole number of
 * tenths from being cut below itself by its binary spelling, as local\contrast_ratio::format() does.
 *
 * @param {number} ratio The ratio.
 * @param {number} decimals How many decimals.
 * @param {string} separator The language's decimal separator.
 * @returns {string} The number, without the ":1".
 */
export const ratioText = (ratio: number, decimals: number = 1, separator: string = '.'): string => {
    const scale = 10 ** decimals;
    return (Math.floor(ratio * scale + 1e-9) / scale).toFixed(decimals).replace('.', separator);
};

/**
 * What a ratio is worth.
 *
 * @param {number} ratio The ratio.
 * @returns {string} The verdict.
 */
export const verdictOf = (ratio: number): Verdict => {
    if (ratio >= ENHANCED_CONTRAST) {
        return 'excellent';
    }
    if (ratio >= MIN_CONTRAST) {
        return 'pass';
    }
    return ratio >= NEAR_CONTRAST ? 'attention' : 'fail';
};

/**
 * The lowest ratio among pairs: what the panel shows, since the least readable item is the one to mend.
 *
 * @param {Array} pairs The pairs.
 * @returns {number|null} The ratio, null when there is no pair or one lacks a colour.
 */
export const lowestRatio = (pairs: ColourPair[]): number | null => pairs.reduce<number | null>((lowest, pair, index) => {
    const ratio = contrastRatio(pair.background, pair.text);
    if (ratio === null || (index > 0 && lowest === null)) {
        return null;
    }
    return lowest === null ? ratio : Math.min(lowest, ratio);
}, null);

/**
 * A colour's hue (0 to 360) and saturation and lightness (0 to 1).
 *
 * @param {Array} rgb Its channels, 0 to 255.
 * @returns {Array} The three.
 */
const toHsl = (rgb: [number, number, number]): [number, number, number] => {
    const [red, green, blue] = rgb.map((channel) => channel / 255);
    const max = Math.max(red, green, blue);
    const delta = max - Math.min(red, green, blue);
    const lightness = max - delta / 2;
    if (delta === 0) {
        return [0, 0, lightness];
    }
    const saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) {
        return [((60 * (green - blue)) / delta + 360) % 360, saturation, lightness];
    }
    return [max === green ? 60 * ((blue - red) / delta + 2) : 60 * ((red - green) / delta + 4), saturation, lightness];
};

/**
 * The colour of a hue, a saturation and a lightness, as #rrggbb (the CSS Color 4 conversion).
 *
 * @param {number} hue The hue, 0 to 360.
 * @param {number} saturation The saturation, 0 to 1.
 * @param {number} lightness The lightness, 0 to 1.
 * @returns {string} The colour.
 */
const fromHsl = (hue: number, saturation: number, lightness: number): string => {
    const reach = saturation * Math.min(lightness, 1 - lightness);
    return `#${[0, 8, 4].map((offset) => {
        const place = (offset + hue / 30) % 12;
        const channel = lightness - reach * Math.max(-1, Math.min(place - 3, 9 - place, 1));
        return Math.round(channel * 255).toString(16).padStart(2, '0');
    }).join('')}`;
};

/**
 * The nearest colour that is readable with every other colour it meets: the same hue and saturation, at the lightness
 * (in whole hundredths) closest to the one it has.
 *
 * @param {string} colour The colour to replace.
 * @param {Array} others The colours it meets.
 * @returns {object|null} The colour and its lowest ratio; null when none serves them all, or one is not a colour.
 */
export const nearestReadable = (colour: string, others: string[]): {colour: string, ratio: number} | null => {
    const rgb = channels(colour);
    if (!rgb) {
        return null;
    }
    const [hue, saturation, lightness] = toHsl(rgb);
    let best: {colour: string, ratio: number, distance: number} | null = null;
    for (let step = 0; step <= 100; step++) {
        const candidate = fromHsl(hue, saturation, step / 100);
        const ratio = lowestRatio(others.map((other) => ({background: other, text: candidate})));
        const distance = Math.abs(step / 100 - lightness);
        if (ratio !== null && ratio >= MIN_CONTRAST && (best === null || distance < best.distance)) {
            best = {colour: candidate, ratio, distance};
        }
    }
    return best && {colour: best.colour, ratio: best.ratio};
};

/**
 * What would make every pair readable by changing one colour, the text's first. Only a colour all the pairs have can be
 * changed for all of them.
 *
 * @param {Array} pairs The pairs.
 * @param {Array} parts The colours that may be changed; both when left out.
 * @returns {Array} The suggestions, none while the pairs are readable or lack a colour.
 */
export const suggestionsFor = (pairs: ColourPair[], parts: ColourPart[] = ['text', 'background']): Suggestion[] => {
    const lowest = lowestRatio(pairs);
    if (lowest === null || lowest >= MIN_CONTRAST) {
        return [];
    }
    return (['text', 'background'] as const).filter((part) => parts.includes(part)).flatMap((part) => {
        const shared = new Set(pairs.map((pair) => pair[part]));
        const other = part === 'text' ? 'background' : 'text';
        const found = shared.size === 1 ? nearestReadable(pairs[0][part], pairs.map((pair) => pair[other])) : null;
        return found ? [{part, ...found}] : [];
    });
};
