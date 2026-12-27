var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Putting a layer that is measured on the page where it goes.
 *
 * Safari on a phone was seen to leave a menu where it had been measured, at the window's corner, for the eye and for the finger,
 * until the next press. So a layer that is new is taken out of the page before it gets its place, and is laid out there as if it
 * had never been elsewhere. All of it before the first paint, and past React, which would write the place in a step of its own.
 *
 * @module     local_dimensions/hubv2/layerplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
const putLayer = /* @__PURE__ */ __name((layer, place, fresh) => {
  const anew = fresh && !layer.contains(document.activeElement);
  if (anew) {
    layer.style.display = "none";
    layer.getBoundingClientRect();
  }
  Object.entries(place).forEach(([name, value]) => {
    layer.style[name] = value === null ? "" : `${value}px`;
  });
  if (anew) {
    layer.style.display = "";
  }
}, "putLayer");
const useFresh = /* @__PURE__ */ __name(() => {
  const fresh = useRef(true);
  useEffect(() => {
    fresh.current = false;
  }, []);
  return fresh;
}, "useFresh");
export {
  putLayer,
  useFresh
};
//# sourceMappingURL=layerplace.dev.js.map
