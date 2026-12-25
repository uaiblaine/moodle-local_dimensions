var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How tall something is that lies over the panes, told to whoever leaves it its room: the message about a move, the bulk dock.
 *
 * @module     local_dimensions/hubv2/useroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef } from "react";
const useRoom = /* @__PURE__ */ __name((box, onRoom) => {
  const latest = useRef(onRoom);
  latest.current = onRoom;
  useLayoutEffect(() => {
    const element = box.current;
    const tell = /* @__PURE__ */ __name(() => latest.current?.(element?.offsetHeight ?? 0), "tell");
    tell();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(tell);
    if (element) {
      observer?.observe(element);
    }
    return () => {
      observer?.disconnect();
      latest.current?.(0);
    };
  }, [box]);
}, "useRoom");
export {
  useRoom
};
//# sourceMappingURL=useroom.dev.js.map
