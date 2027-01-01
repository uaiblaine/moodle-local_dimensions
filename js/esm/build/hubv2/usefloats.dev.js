var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How much of a narrow workspace's end the page's own buttons take, where they float over the window's foot: Moodle's "?", the one
 * that opens the blocks, a theme's way back to the top. What stands at the workspace's foot ends short of them, or its own button
 * would be under one that looks the same and does another thing.
 *
 * It is measured, whoever drew them: a small box that is fixed to the window and holds a control. Some come only once the page is
 * scrolled, so it is asked again whenever that rests. What was seen keeps its room until the workspace has another width: a button
 * that comes and goes with the page's scroll would otherwise take ours to and fro under the finger.
 *
 * @module     local_dimensions/hubv2/usefloats
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
const FLOATS_PROPERTY = "--local-dimensions-hubv2-floats";
const REST = 150;
const [UP, IN, STEP] = [176, 112, 16];
const WIDEST = 128;
const GAP = 8;
const CONTROL = 'a[href], button, [role="button"], summary';
const floats = /* @__PURE__ */ __name((control) => {
  let box = control;
  while (box && window.getComputedStyle(box).position !== "fixed") {
    box = box.parentElement;
  }
  return box !== null && box.offsetWidth <= WIDEST;
}, "floats");
const floatsRoom = /* @__PURE__ */ __name((workspace, rtl) => {
  const { left, right } = workspace.getBoundingClientRect();
  const taken = /* @__PURE__ */ new Set();
  for (let x = STEP / 2; x < IN; x += STEP) {
    for (let y = STEP / 2; y < UP; y += STEP) {
      const over = document.elementFromPoint?.(rtl ? left + x : right - x, window.innerHeight - y);
      const control = over?.closest(CONTROL);
      if (control) {
        taken.add(control);
      }
    }
  }
  const widths = [...taken].filter(floats).map((control) => {
    const box = control.getBoundingClientRect();
    return Math.ceil(rtl ? box.right - left : right - box.left) + GAP;
  });
  return Math.max(0, ...widths);
}, "floatsRoom");
const useFloats = /* @__PURE__ */ __name((root, stacked, width, rtl) => {
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const workspace = root.current;
    if (!stacked || !workspace) {
      return void 0;
    }
    let timer = 0;
    const later = /* @__PURE__ */ __name(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const now = floatsRoom(workspace, rtl);
        setRoom((most) => Math.max(most, now));
      }, REST);
    }, "later");
    setRoom(floatsRoom(workspace, rtl));
    later();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [root, stacked, width, rtl]);
  return stacked ? room : 0;
}, "useFloats");
export {
  FLOATS_PROPERTY,
  REST,
  floatsRoom,
  useFloats
};
//# sourceMappingURL=usefloats.dev.js.map
