var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The one Tab stop of a pane of the Learning plans tab, its list or its competencies, and where the focus goes as its rows change.
 *
 * Every row is in the page, so nothing is waited for longer than the next draw. A row is `role="treeitem"` with its id in
/**
 * The open template's row as the list is first drawn: the list's pane may be taller than what the window shows, and the row under
 * the window's end, or cut by it. The pane alone scrolls for it, never the page, once, and not for whoever has done anything
 * meanwhile.
 *
 * @module     local_dimensions/plans/usefirstsight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { bringIntoSight } from "../hubv2/scroller";
const DOES = ["wheel", "touchstart", "pointerdown", "keydown", "focusin"];
const useFirstSight = /* @__PURE__ */ __name(({ list, open, rows }) => {
  const done = useRef(false);
  useEffect(() => {
    const leave = /* @__PURE__ */ __name(() => {
      done.current = true;
    }, "leave");
    const options = { capture: true, passive: true };
    DOES.forEach((type) => window.addEventListener(type, leave, options));
    return () => DOES.forEach((type) => window.removeEventListener(type, leave, options));
  }, []);
  useEffect(() => {
    if (done.current || rows === 0) {
      return;
    }
    done.current = true;
    const row = list.current?.querySelector(`[role="treeitem"][data-key="${open}"]`);
    const pane = list.current?.parentElement;
    if (row && pane) {
      bringIntoSight(pane, row, 0, "never");
    }
  });
}, "useFirstSight");
export {
  useFirstSight
};
//# sourceMappingURL=usefirstsight.dev.js.map
