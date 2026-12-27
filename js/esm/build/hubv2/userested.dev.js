var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Runs a search once the text in its field has rested.
 *
 * @module     local_dimensions/hubv2/userested
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { track } from "./pending";
const DEBOUNCE_MS = 300;
const useRested = /* @__PURE__ */ __name((text, find) => {
  const latest = useRef(find);
  latest.current = find;
  useEffect(() => {
    let done = /* @__PURE__ */ __name(() => void 0, "done");
    track("linkswindow", new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        latest.current();
        resolve();
      }, text === "" ? 0 : DEBOUNCE_MS);
      done = /* @__PURE__ */ __name(() => {
        window.clearTimeout(timer);
        resolve();
      }, "done");
    })).catch(() => null);
    return () => done();
  }, [text]);
}, "useRested");
export {
  DEBOUNCE_MS,
  useRested
};
//# sourceMappingURL=userested.dev.js.map
