var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The second click of a double click on something that its first one closed.
 *
 * Every action of a line's toolbar but going on closes it, as "Undo" does the message about the last thing done, and the second
 * click would be for whatever lay under it: a card's form would open over what is told, or a press on the map's ground would let go
 * of the competency just gone to. That click is nobody's, wherever it lands, and neither is the focus it would take. A press that
 * comes later, or elsewhere, is a press.
 *
 * @module     local_dimensions/hubv2/usesecondclick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef } from "react";
import { DOUBLE_TIME, withinReach } from "./gestures";
const PARTS = ["mousedown", "click", "dblclick"];
const useSecondClick = /* @__PURE__ */ __name(() => {
  const first = useRef(null);
  useEffect(() => {
    const onMouse = /* @__PURE__ */ __name((event) => {
      const press = first.current;
      if (press === null || press.inside.isConnected) {
        return;
      }
      const quick = event.detail > 1 || event.timeStamp - press.at <= DOUBLE_TIME;
      if (quick && withinReach(press, { x: event.clientX, y: event.clientY })) {
        event.preventDefault();
        event.stopPropagation();
      } else {
        first.current = null;
      }
    }, "onMouse");
    PARTS.forEach((part) => window.addEventListener(part, onMouse, true));
    return () => PARTS.forEach((part) => window.removeEventListener(part, onMouse, true));
  }, []);
  return useCallback((event) => {
    if (event.detail > 0) {
      first.current = { x: event.clientX, y: event.clientY, at: event.timeStamp, inside: event.currentTarget };
    }
  }, []);
}, "useSecondClick");
export {
  useSecondClick
};
//# sourceMappingURL=usesecondclick.dev.js.map
