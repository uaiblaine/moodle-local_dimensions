var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The pointer's gestures on an item: which presses are the item's, which two make a double click, and how far one goes before
 * it is no click any more; and what a key held down is to a button.
 *
 * The first click of a double click selects the item, and the toolbar it pins can come up under the pointer: the
 * second click then lands on a button the person never aimed at. It is read here as the second press on the item.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/hubv2/gestures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const DOUBLE_TIME = 500;
const REACH = 5;
const OWN_PRESS = 'button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor';
const TEXT = 'textarea, [contenteditable="true"], input:not([type="checkbox"])';
const withinReach = /* @__PURE__ */ __name((from, to) => Math.abs(to.x - from.x) <= REACH && Math.abs(to.y - from.y) <= REACH, "withinReach");
const isSecondPress = /* @__PURE__ */ __name((first, next) => first !== null && (first.linking || first.id === next.id) && next.at - first.at <= DOUBLE_TIME && withinReach(first, next), "isSecondPress");
const cameUnder = /* @__PURE__ */ __name((first, next, still) => still && first !== null && first.linking && first.id !== next.id && withinReach(first, next), "cameUnder");
const pressAfter = /* @__PURE__ */ __name((first, next) => first && first.linking && isSecondPress(first, next) ? { ...next, linking: true } : next, "pressAfter");
const readLinkPress = /* @__PURE__ */ __name((first, next, { on, chosen, still }) => {
  const second = isSecondPress(first, next);
  if (!on) {
    return second && first?.linking ? "echo" : null;
  }
  if (second) {
    return "echo";
  }
  return chosen && cameUnder(first, next, still) ? "strayed" : "press";
}, "readLinkPress");
const ownsPress = /* @__PURE__ */ __name((target) => target.closest(OWN_PRESS) !== null, "ownsPress");
const heldKey = /* @__PURE__ */ __name((event) => {
  const held = event.repeat && (event.key === "Enter" || event.key === " ");
  if (held) {
    event.preventDefault();
  }
  return held;
}, "heldKey");
const isTextField = /* @__PURE__ */ __name((target) => target.closest(TEXT) !== null, "isTextField");
export {
  DOUBLE_TIME,
  REACH,
  cameUnder,
  heldKey,
  isSecondPress,
  isTextField,
  ownsPress,
  pressAfter,
  readLinkPress,
  withinReach
};
//# sourceMappingURL=gestures.dev.js.map
