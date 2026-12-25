var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Keeps the focus in a part of the workspace whose controls go as it is drawn again: a button that leaves with its own
 * press, a row that a new list replaces. The browser gives their focus to the page's body, where no key of the part is
 * heard, a dialogue's Escape among them.
 *
 * One rule, asked after every draw: a focus that was in the part and is on the body now goes back in, to the control that
 * had it when it is still there, and else where the caller says.
 *
 * React says nothing of a focus that its own draw takes away, so what `onFocus` noted last is what had it. A part of the
 * page also hands `onBlur` over, which forgets a focus the person took elsewhere.
 *
 * A dialogue does not, since nothing outside it is theirs to go to, but there the person can still leave a control for the
 * body: a phone's "Done" closes the keyboard, and WebKit gives a pressed button no focus and takes it from the field that
 * had it. So a dialogue gives a pressed control the focus itself, as the other browsers do, and a text field that was let
 * go of never has it back by a draw, which would open the keyboard over what was pressed.
 *
 * @module     local_dimensions/hubv2/heldfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef } from "react";
const PRESSED = "button, a[href]";
const TEXT = "input, textarea";
const isLoose = /* @__PURE__ */ __name(() => document.activeElement === null || document.activeElement === document.body, "isLoose");
const useReturn = /* @__PURE__ */ __name((place) => {
  const held = useRef(null);
  useLayoutEffect(() => {
    const had = held.current;
    if (!had || !isLoose()) {
      return;
    }
    if (had.isConnected && !had.matches(TEXT)) {
      had.focus({ preventScroll: true });
      return;
    }
    held.current = null;
    place(had)?.focus({ preventScroll: had.isConnected });
  });
  return held;
}, "useReturn");
const useHeldFocus = /* @__PURE__ */ __name((place) => {
  const held = useReturn(place);
  return {
    /**
     * Note what has the focus.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    onFocus: /* @__PURE__ */ __name((event) => {
      held.current = event.target;
    }, "onFocus"),
    /**
     * Forget it once the focus left by itself. The page losing the browser's own focus is not that: the element is the
     * page's active one still.
     *
     * @param {object} event The blur event.
     * @returns {void}
     */
    onBlur: /* @__PURE__ */ __name((event) => {
      if (document.activeElement !== event.target) {
        held.current = null;
      }
    }, "onBlur")
  };
}, "useHeldFocus");
const useHeldDialogue = /* @__PURE__ */ __name((place) => {
  const held = useReturn(place);
  return {
    /**
     * Note what has the focus.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    onFocus: /* @__PURE__ */ __name((event) => {
      held.current = event.target;
    }, "onFocus"),
    /**
     * Give a pressed control the focus that the press left on the body, before what the press does.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    onClickCapture: /* @__PURE__ */ __name((event) => {
      if (isLoose()) {
        event.target.closest(PRESSED)?.focus({ preventScroll: true });
      }
    }, "onClickCapture")
  };
}, "useHeldDialogue");
export {
  useHeldDialogue,
  useHeldFocus
};
//# sourceMappingURL=heldfocus.dev.js.map
