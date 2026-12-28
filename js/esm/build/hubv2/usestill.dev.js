var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the person has done anything since a press but press again.
 *
 * An item that lies under the pointer at the next press may have come there by itself: a branch that opened, a line of words more
 * over the panes. It has not once the pointer went away and came back, the wheel turned, a finger scrolled or a key was pressed:
 * what is there then is what the person brought there.
 *
 * @module     local_dimensions/hubv2/usestill
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef } from "react";
import { withinReach } from "./gestures";
const DOES = ["wheel", "touchmove", "keydown"];
const useStill = /* @__PURE__ */ __name(() => {
  const from = useRef(null);
  useEffect(() => {
    const onDone = /* @__PURE__ */ __name(() => {
      from.current = null;
    }, "onDone");
    const onMove = /* @__PURE__ */ __name((event) => {
      if (from.current && !withinReach(from.current, { x: event.clientX, y: event.clientY })) {
        onDone();
      }
    }, "onMove");
    const options = { capture: true, passive: true };
    window.addEventListener("pointermove", onMove, options);
    DOES.forEach((type) => window.addEventListener(type, onDone, options));
    return () => {
      window.removeEventListener("pointermove", onMove, options);
      DOES.forEach((type) => window.removeEventListener(type, onDone, options));
    };
  }, []);
  return useMemo(() => ({
    /**
     * Whether nothing was done.
     *
     * @returns {boolean} Whether nothing was; not before a press was noted.
     */
    still: /* @__PURE__ */ __name(() => from.current !== null, "still"),
    /**
     * Note a press.
     *
     * @param {object} at Where.
     * @returns {void}
     */
    pressed: /* @__PURE__ */ __name((at) => {
      from.current = { x: at.x, y: at.y };
    }, "pressed")
  }), []);
}, "useStill");
export {
  useStill
};
//# sourceMappingURL=usestill.dev.js.map
