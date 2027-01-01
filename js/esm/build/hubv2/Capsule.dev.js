var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The box of what says that a press means something else than selecting, and the way out of it: to link two (LinkCapsule.tsx), or
 * to mark competencies in a simulation (SimCapsule.tsx). One of them is drawn at a time.
 *
 * It stands where the panes that are drawn leave it a place (linkview.ts), and tells how tall it is to whoever leaves it room. A
 * key that is held presses each of its buttons once; and the focus of a button that goes stays in it.
 *
 * @module     local_dimensions/hubv2/Capsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { heldKey } from "./gestures";
import { useHeldFocus } from "./heldfocus";
import { useRoom } from "./useroom";
const PLACES = {
  map: "local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--map",
  strip: "local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--strip",
  foot: "local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--foot"
};
const LOW_CAPSULE = "local-dimensions-hubv2-capsule--low";
const Capsule = /* @__PURE__ */ __name(({ label, region, place, classes = "", next, onRoom, children }) => {
  const box = useRef(null);
  const held = useHeldFocus(() => next.map((other) => box.current?.querySelector(other)).find((other) => other) ?? null);
  useRoom(box, onRoom);
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      role: "group",
      "aria-label": label,
      "data-region": region,
      className: classes === "" ? PLACES[place] : `${PLACES[place]} ${classes}`,
      onKeyDown: heldKey,
      ...held,
      children
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Capsule.tsx",
      lineNumber: 72,
      columnNumber: 9
    }
  );
}, "Capsule");
var Capsule_default = Capsule;
export {
  LOW_CAPSULE,
  Capsule_default as default
};
//# sourceMappingURL=Capsule.dev.js.map
