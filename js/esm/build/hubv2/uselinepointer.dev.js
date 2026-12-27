var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which relation's line is under the pointer.
 *
 * No line hears the pointer (graph.ts EDGE): the map asks where it is, once a frame, and tells only a change. A finger points at
 * nothing before it presses.
 *
 * @module     local_dimensions/hubv2/uselinepointer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { ownsPress } from "./gestures";
import { REACH, linesAt } from "./relationlines";
const PANE = ".react-flow__renderer";
const CARD_NODE = ".react-flow__node";
const isGround = /* @__PURE__ */ __name((target) => target.closest(PANE) !== null && target.closest(CARD_NODE) === null && !ownsPress(target), "isGround");
const linesUnder = /* @__PURE__ */ __name((canvas, at, view, lines) => {
  const box = (canvas.querySelector(".react-flow") ?? canvas).getBoundingClientRect();
  return linesAt({ x: (at.x - box.left - view.x) / view.zoom, y: (at.y - box.top - view.y) / view.zoom }, lines, REACH / view.zoom);
}, "linesUnder");
const useLinePointer = /* @__PURE__ */ __name((canvas, facts) => {
  const [over, setOver] = useState(null);
  const latest = useRef(facts);
  latest.current = facts;
  const heard = facts.lines.length > 0;
  useEffect(() => {
    const box = canvas.current;
    if (!heard || !box) {
      return void 0;
    }
    let frame = 0;
    let last = null;
    const look = /* @__PURE__ */ __name(() => {
      frame = 0;
      const { lines, read, may } = latest.current;
      const at = last;
      const free = at !== null && at.buttons === 0 && isGround(at.target) && may();
      setOver(free ? linesUnder(box, { x: at.clientX, y: at.clientY }, read(), lines)[0] ?? null : null);
    }, "look");
    const onMove = /* @__PURE__ */ __name((event) => {
      last = event.pointerType === "touch" || event.type === "pointerleave" ? null : event;
      frame = frame || window.requestAnimationFrame(look);
    }, "onMove");
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerdown", onMove);
    box.addEventListener("pointerleave", onMove);
    return () => {
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerdown", onMove);
      box.removeEventListener("pointerleave", onMove);
      window.cancelAnimationFrame(frame);
      setOver(null);
    };
  }, [canvas, heard]);
  return over;
}, "useLinePointer");
export {
  isGround,
  linesUnder,
  useLinePointer
};
//# sourceMappingURL=uselinepointer.dev.js.map
