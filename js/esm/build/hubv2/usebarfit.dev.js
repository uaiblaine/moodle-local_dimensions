var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Keeps the workspace's bar on one line: finds the step its words give way to (barfit.ts) and writes it on the bar.
 *
 * It is found by drawing the bar at each step, before anything is painted, and only when the bar's width, its words or its font
 * changed. The step is an attribute and not a state: React draws the bar alike at every step.
 *
 * @module     local_dimensions/hubv2/usebarfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef } from "react";
import { STEPS, firstFit } from "./barfit";
const useBarFit = /* @__PURE__ */ __name((bar, options) => {
  const drawn = useRef({ key: "", width: -1, step: -1 });
  const latest = useRef(options);
  latest.current = options;
  const fit = useRef((anyway) => {
    const element = bar.current;
    if (!element) {
      return;
    }
    const { stacked, weight, onStep } = latest.current;
    const key = [stacked, weight, element.textContent].join("\n");
    const width = element.clientWidth;
    const before = drawn.current;
    if (!anyway && before.key === key && before.width === width) {
      return;
    }
    const step = stacked ? STEPS.length - 1 : firstFit((index) => {
      element.dataset.step = String(index);
      return element.scrollWidth <= element.clientWidth;
    });
    element.dataset.step = String(step);
    drawn.current = { key, width, step };
    if (before.step !== step) {
      onStep(step);
    }
  });
  useLayoutEffect(() => fit.current(false));
  useLayoutEffect(() => {
    const element = bar.current;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => fit.current(false));
    if (element) {
      observer?.observe(element);
    }
    let gone = false;
    document.fonts?.ready.then(() => gone ? null : fit.current(true)).catch(() => null);
    return () => {
      gone = true;
      observer?.disconnect();
    };
  }, [bar]);
}, "useBarFit");
export {
  useBarFit
};
//# sourceMappingURL=usebarfit.dev.js.map
