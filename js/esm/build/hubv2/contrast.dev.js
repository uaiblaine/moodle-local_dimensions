var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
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
const MIN_CONTRAST = 4.5;
const ENHANCED_CONTRAST = 7;
const NEAR_CONTRAST = 3;
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const normalise = /* @__PURE__ */ __name((value) => {
  const text = value.trim();
  if (!HEX.test(text)) {
    return "";
  }
  return text.startsWith("#") ? text : `#${text}`;
}, "normalise");
const channels = /* @__PURE__ */ __name((colour) => {
  const match = HEX.exec(colour.trim());
  if (!match) {
    return null;
  }
  const digits = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit) : match[1].match(/../g);
  return [parseInt(digits[0], 16), parseInt(digits[1], 16), parseInt(digits[2], 16)];
}, "channels");
const linear = /* @__PURE__ */ __name((value) => {
  const ratio = value / 255;
  return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
}, "linear");
const luminance = /* @__PURE__ */ __name((colour) => {
  const rgb = channels(colour);
  if (!rgb) {
    return null;
  }
  return 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
}, "luminance");
const contrastRatio = /* @__PURE__ */ __name((first, second) => {
  const a = luminance(first);
  const b = luminance(second);
  if (a === null || b === null) {
    return null;
  }
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}, "contrastRatio");
const ratioText = /* @__PURE__ */ __name((ratio, decimals = 1, separator = ".") => {
  const scale = 10 ** decimals;
  return (Math.floor(ratio * scale + 1e-9) / scale).toFixed(decimals).replace(".", separator);
}, "ratioText");
const verdictOf = /* @__PURE__ */ __name((ratio) => {
  if (ratio >= ENHANCED_CONTRAST) {
    return "excellent";
  }
  if (ratio >= MIN_CONTRAST) {
    return "pass";
  }
  return ratio >= NEAR_CONTRAST ? "attention" : "fail";
}, "verdictOf");
const lowestRatio = /* @__PURE__ */ __name((pairs) => pairs.reduce((lowest, pair, index) => {
  const ratio = contrastRatio(pair.background, pair.text);
  if (ratio === null || index > 0 && lowest === null) {
    return null;
  }
  return lowest === null ? ratio : Math.min(lowest, ratio);
}, null), "lowestRatio");
const toHsl = /* @__PURE__ */ __name((rgb) => {
  const [red, green, blue] = rgb.map((channel) => channel / 255);
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  const lightness = max - delta / 2;
  if (delta === 0) {
    return [0, 0, lightness];
  }
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  if (max === red) {
    return [(60 * (green - blue) / delta + 360) % 360, saturation, lightness];
  }
  return [max === green ? 60 * ((blue - red) / delta + 2) : 60 * ((red - green) / delta + 4), saturation, lightness];
}, "toHsl");
const fromHsl = /* @__PURE__ */ __name((hue, saturation, lightness) => {
  const reach = saturation * Math.min(lightness, 1 - lightness);
  return `#${[0, 8, 4].map((offset) => {
    const place = (offset + hue / 30) % 12;
    const channel = lightness - reach * Math.max(-1, Math.min(place - 3, 9 - place, 1));
    return Math.round(channel * 255).toString(16).padStart(2, "0");
  }).join("")}`;
}, "fromHsl");
const nearestReadable = /* @__PURE__ */ __name((colour, others) => {
  const rgb = channels(colour);
  if (!rgb) {
    return null;
  }
  const [hue, saturation, lightness] = toHsl(rgb);
  let best = null;
  for (let step = 0; step <= 100; step++) {
    const candidate = fromHsl(hue, saturation, step / 100);
    const ratio = lowestRatio(others.map((other) => ({ background: other, text: candidate })));
    const distance = Math.abs(step / 100 - lightness);
    if (ratio !== null && ratio >= MIN_CONTRAST && (best === null || distance < best.distance)) {
      best = { colour: candidate, ratio, distance };
    }
  }
  return best && { colour: best.colour, ratio: best.ratio };
}, "nearestReadable");
const suggestionsFor = /* @__PURE__ */ __name((pairs, parts = ["text", "background"]) => {
  const lowest = lowestRatio(pairs);
  if (lowest === null || lowest >= MIN_CONTRAST) {
    return [];
  }
  return ["text", "background"].filter((part) => parts.includes(part)).flatMap((part) => {
    const shared = new Set(pairs.map((pair) => pair[part]));
    const other = part === "text" ? "background" : "text";
    const found = shared.size === 1 ? nearestReadable(pairs[0][part], pairs.map((pair) => pair[other])) : null;
    return found ? [{ part, ...found }] : [];
  });
}, "suggestionsFor");
export {
  ENHANCED_CONTRAST,
  MIN_CONTRAST,
  channels,
  contrastRatio,
  lowestRatio,
  luminance,
  nearestReadable,
  normalise,
  ratioText,
  suggestionsFor,
  verdictOf
};
//# sourceMappingURL=contrast.dev.js.map
