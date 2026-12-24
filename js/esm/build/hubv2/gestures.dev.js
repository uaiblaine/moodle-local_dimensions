var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The pointer's gestures on an item: which presses are the item's, and which two make a double click.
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
const DOUBLE_REACH = 5;
const OWN_PRESS = 'button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor';
const TEXT = 'textarea, [contenteditable="true"], input:not([type="checkbox"])';
const isSecondPress = /* @__PURE__ */ __name((first, next) => first !== null && first.id === next.id && next.at - first.at <= DOUBLE_TIME && Math.abs(next.x - first.x) <= DOUBLE_REACH && Math.abs(next.y - first.y) <= DOUBLE_REACH, "isSecondPress");
const pressAfter = /* @__PURE__ */ __name((first, next) => first && first.moving && isSecondPress(first, next) ? { ...next, moving: true } : next, "pressAfter");
const ownsPress = /* @__PURE__ */ __name((target) => target.closest(OWN_PRESS) !== null, "ownsPress");
const isTextField = /* @__PURE__ */ __name((target) => target.closest(TEXT) !== null, "isTextField");
export {
  isSecondPress,
  isTextField,
  ownsPress,
  pressAfter
};
//# sourceMappingURL=gestures.dev.js.map
