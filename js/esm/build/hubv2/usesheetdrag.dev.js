var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A finger, or a pen, that drags the peek up or the panel's sheet down (sheetdrag.ts). A mouse has the buttons, and whatever a
 * drag does a button does too (WCAG 2.5.7).
 *
 * The sheet follows the finger downwards, by a transform that React is not asked for at each frame. The click that ends a drag is
 * nobody's: it would press what the finger stopped on.
 *
 * @module     local_dimensions/hubv2/usesheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { SLOP, endOf } from "./sheetdrag";
const useSheetDrag = /* @__PURE__ */ __name(({ from, follows, onEnd }) => {
  const press = useRef(null);
  const spent = useRef(false);
  const follow = /* @__PURE__ */ __name((dy) => {
    const element = follows();
    if (element) {
      element.style.transform = dy > 0 ? `translateY(${dy}px)` : "";
    }
  }, "follow");
  return {
    /**
     * Take a press of a finger.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    onPointerDown: /* @__PURE__ */ __name((event) => {
      spent.current = false;
      press.current = event.pointerType === "mouse" || !event.isPrimary ? null : { id: event.pointerId, y: event.clientY, at: event.timeStamp, drags: false };
    }, "onPointerDown"),
    /**
     * Follow it, once it goes further than a press does.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    onPointerMove: /* @__PURE__ */ __name((event) => {
      const down = press.current;
      if (!down || down.id !== event.pointerId) {
        return;
      }
      const dy = event.clientY - down.y;
      if (!down.drags && Math.abs(dy) >= SLOP) {
        down.drags = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }
      if (down.drags) {
        follow(dy);
      }
    }, "onPointerMove"),
    /**
     * End it.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    onPointerUp: /* @__PURE__ */ __name((event) => {
      const down = press.current;
      press.current = null;
      if (!down?.drags || down.id !== event.pointerId) {
        return;
      }
      spent.current = true;
      follow(0);
      if (endOf({ from, dy: event.clientY - down.y, dt: event.timeStamp - down.at }) !== "stays") {
        onEnd();
      }
    }, "onPointerUp"),
    /**
     * Give it up: the browser took the finger for something else.
     *
     * @returns {void}
     */
    onPointerCancel: /* @__PURE__ */ __name(() => {
      press.current = null;
      follow(0);
    }, "onPointerCancel"),
    /**
     * Let nobody have the click that ends a drag.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    onClickCapture: /* @__PURE__ */ __name((event) => {
      if (spent.current) {
        spent.current = false;
        event.preventDefault();
        event.stopPropagation();
      }
    }, "onClickCapture")
  };
}, "useSheetDrag");
export {
  useSheetDrag
};
//# sourceMappingURL=usesheetdrag.dev.js.map
