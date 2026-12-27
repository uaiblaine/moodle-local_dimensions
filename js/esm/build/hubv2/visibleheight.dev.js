var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef } from "react";
const WINDOW = "--local-dimensions-hubv2-window";
const inSight = /* @__PURE__ */ __name(() => {
  const view = window.visualViewport;
  if (!view) {
    return { height: window.innerHeight, top: 0 };
  }
  const pinched = Math.abs(view.scale - 1) > 0.01;
  return {
    height: Math.round(Math.min(window.innerHeight, view.height * view.scale)),
    top: pinched ? 0 : Math.round(view.offsetTop)
  };
}, "inSight");
const useInSight = /* @__PURE__ */ __name((told) => {
  const latest = useRef(told);
  latest.current = told;
  useLayoutEffect(() => {
    const view = window.visualViewport;
    if (!view) {
      return void 0;
    }
    let frame = 0;
    const onChange = /* @__PURE__ */ __name(() => {
      if (frame === 0) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          latest.current(inSight());
        });
      }
    }, "onChange");
    latest.current(inSight());
    view.addEventListener("resize", onChange);
    view.addEventListener("scroll", onChange);
    return () => {
      window.cancelAnimationFrame(frame);
      view.removeEventListener("resize", onChange);
      view.removeEventListener("scroll", onChange);
    };
  }, []);
}, "useInSight");
export {
  WINDOW,
  inSight,
  useInSight
};
//# sourceMappingURL=visibleheight.dev.js.map
