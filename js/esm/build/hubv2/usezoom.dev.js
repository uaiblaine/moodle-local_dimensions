var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The map's canvas carries its zoom for the stylesheet, written past React: a move of the view draws no card again. As a number to
 * divide by, and as an attribute for what is another shape at one step than at the next (cardstep.ts).
 *
 * @module     local_dimensions/hubv2/usezoom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect } from "react";
import { zoomValue } from "./viewportfeed";
const ZOOM_PROPERTY = "--local-dimensions-hubv2-zoom";
const ZOOM_ATTRIBUTE = "data-zoomstep";
const useZoom = /* @__PURE__ */ __name((canvas, drawn, read, subscribe) => {
  useEffect(() => {
    const element = canvas.current;
    if (!drawn || !element) {
      return void 0;
    }
    let written = "";
    const take = /* @__PURE__ */ __name((viewport) => {
      const value = zoomValue(viewport.zoom);
      if (value !== written) {
        written = value;
        element.style.setProperty(ZOOM_PROPERTY, value);
        element.setAttribute(ZOOM_ATTRIBUTE, value);
      }
    }, "take");
    take(read());
    const stop = subscribe(take);
    const frame = window.requestAnimationFrame(() => take(read()));
    return () => {
      stop();
      window.cancelAnimationFrame(frame);
    };
  }, [canvas, drawn, read, subscribe]);
}, "useZoom");
export {
  useZoom
};
//# sourceMappingURL=usezoom.dev.js.map
