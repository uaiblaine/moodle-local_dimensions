// The contrast of two colours and the nearest colour that is readable, as the plugin's own panel works them out
// (amd/src/central/contrast.js): WCAG 2, normal text, AA 4.5:1 and AAA 7:1.
export const AA = 4.5;
export const AAA = 7;
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
export const hex = (v) => {
    const m = HEX.exec((v || '').trim());
    if (!m) {
        return '';
    }
    return `#${(m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]).toLowerCase()}`;
};
const rgb = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
const lin = (c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const lum = (v) => { const [r, g, b] = rgb(v); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
/** The ratio, 1 to 21, or null when either colour is missing. */
export const ratio = (a, b) => {
    if (!hex(a) || !hex(b)) {
        return null;
    }
    const [x, y] = [lum(hex(a)), lum(hex(b))];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Rounded down, so that 4.49 never reads as 4.5. */
export const say = (r) => `${(Math.floor(r * 100) / 100).toFixed(2).replace('.', ',')}:1`;
export const verdict = (r) => (r >= AAA ? ['ok', 'Excelente', 'tick'] : r >= AA ? ['ok', 'Aprovado', 'tick'] : r >= 3 ? ['wa', 'Atenção', 'warn'] : ['da', 'Reprovado', 'x']);

const toHsl = (v) => {
    const [r, g, b] = rgb(v).map((c) => c / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const l = (max + min) / 2;
    const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
};
const fromHsl = ([h, s, l]) => {
    const f = (n) => {
        const k = (n + h / 30) % 12;
        return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
};
/** The same hue, lighter or darker, that reaches AA against every one of the fixed colours; null when none does. */
export const suggest = (colour, fixed) => {
    const start = toHsl(hex(colour));
    let best = null;
    for (let l = 0; l <= 100; l++) {
        const c = fromHsl([start[0], start[1], l / 100]);
        const worst = Math.min(...fixed.map((f) => ratio(c, f)));
        const far = Math.abs(l / 100 - start[2]);
        if (worst >= AA && (!best || far < best.far)) {
            best = {far, colour: c, worst};
        }
    }
    return best;
};
