var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What shows which two cards a line joins: the one under the pointer and the one whose toolbar is open are drawn once more, wider,
 * with an edge round each of their cards, over the other lines and under the cards. The stylesheet draws the rest faint.
 *
 * It is a layer of its own, and what it shows changes nothing else: with the edges or the cards drawn anew for it, a pointer that
 * crosses a large map would take the browser with it.
 *
 * @module     local_dimensions/hubv2/LineMarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect } from "react";
import { EdgeLabelRenderer } from "../../vendor/xyflow/xyflow.js";
import { CARD } from "./graph";
import { useLinePointer } from "./uselinepointer";
const OFF = 4;
const RADIUS = 12 + OFF;
const STATES = ["data-line", "data-line-over", "data-line-open"];
const Marked = /* @__PURE__ */ __name(({ line, on, positions }) => /* @__PURE__ */ jsxDEV("g", { className: `local-dimensions-hubv2-linemark${on ? " local-dimensions-hubv2-linemark--on" : ""}${line.away ? " local-dimensions-hubv2-linemark--away" : ""}`, children: [
  /* @__PURE__ */ jsxDEV("path", { d: line.curve.path }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineMarks.tsx",
    lineNumber: 61,
    columnNumber: 9
  }),
  [.../* @__PURE__ */ new Set([line.from, line.to])].filter((key) => positions[key]).map((key) => /* @__PURE__ */ jsxDEV(
    "rect",
    {
      x: positions[key].x - OFF,
      y: positions[key].y - OFF,
      width: CARD.width + 2 * OFF,
      height: CARD.height + 2 * OFF,
      rx: RADIUS
    },
    key,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LineMarks.tsx",
      lineNumber: 63,
      columnNumber: 13
    }
  ))
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LineMarks.tsx",
  lineNumber: 59,
  columnNumber: 5
}), "Marked");
const LineMarks = /* @__PURE__ */ __name(({ canvas, positions, open, ...pointer }) => {
  const over = useLinePointer(canvas, pointer);
  const marked = [open, over === open ? null : over].flatMap((key) => key === null ? [] : pointer.lines.filter((line) => line.key === key));
  const said = [marked.length > 0, marked.some(({ key }) => key === over), marked.some(({ key }) => key === open)].join();
  useEffect(() => {
    const box = canvas.current;
    said.split(",").forEach((on, index) => box?.toggleAttribute(STATES[index], on === "true"));
    return () => STATES.forEach((state) => box?.removeAttribute(state));
  }, [canvas, said]);
  return marked.length === 0 ? null : /* @__PURE__ */ jsxDEV(EdgeLabelRenderer, { children: /* @__PURE__ */ jsxDEV("svg", { className: "local-dimensions-hubv2-linemarks", "aria-hidden": "true", children: marked.map((line) => /* @__PURE__ */ jsxDEV(Marked, { line, on: line.key === open, positions }, line.key, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineMarks.tsx",
    lineNumber: 89,
    columnNumber: 39
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineMarks.tsx",
    lineNumber: 88,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineMarks.tsx",
    lineNumber: 87,
    columnNumber: 9
  });
}, "LineMarks");
var LineMarks_default = LineMarks;
export {
  LineMarks_default as default
};
//# sourceMappingURL=LineMarks.dev.js.map
