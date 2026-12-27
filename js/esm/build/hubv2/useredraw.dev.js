var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whoever is on the page answers when the tab is about to draw itself again: at once, or when what is open is closed.
 *
 * The tab asks by an event (selection.REDRAW_EVENT), since the one that asked for the drawing may be gone. The workspace over
 * a structure and the one with none (EmptyHub.tsx) both listen, each with what it may have open: with nobody listening the tab
 * draws at once, over a form being filled in or a list being read.
 *
 * @module     local_dimensions/hubv2/useredraw
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { REDRAW_EVENT } from "./selection";
import { whenFree } from "./whenfree";
const useRedraw = /* @__PURE__ */ __name((host, open) => {
  const latest = useRef(host);
  latest.current = host;
  const [waits, setWaits] = useState(false);
  const redraw = useMemo(() => whenFree(() => latest.current.busy()), []);
  useEffect(() => redraw.settle(), [redraw, ...open]);
  useEffect(() => {
    const onRedraw = /* @__PURE__ */ __name((event) => {
      event.preventDefault();
      const { task } = event.detail;
      let [done, waited] = [false, false];
      redraw.run(() => {
        done = true;
        if (waited) {
          setWaits(false);
        }
        latest.current.before?.();
        task();
      });
      if (!done) {
        waited = true;
        setWaits(true);
      }
    }, "onRedraw");
    document.addEventListener(REDRAW_EVENT, onRedraw);
    return () => document.removeEventListener(REDRAW_EVENT, onRedraw);
  }, [redraw]);
  return waits;
}, "useRedraw");
export {
  useRedraw
};
//# sourceMappingURL=useredraw.dev.js.map
