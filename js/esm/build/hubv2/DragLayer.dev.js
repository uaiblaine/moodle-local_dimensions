var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What follows the pointer while a row of the outline is dragged: the copy of the row, and the words for where it would land,
 * or the words alone where a drag was tried that cannot be. And the line drawn between two rows (DropLine).
 *
 * All of it is for the eye. The drag says nothing to a screen reader but its cancelling, as "Move to" is the way for whoever
 * uses one, and the move it ends in is told as any other.
 *
 * @module     local_dimensions/hubv2/DragLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect } from "react";
import { ROOT } from "./tree";
import { fill, fillCount, fillObject } from "./strings";
const dropWords = /* @__PURE__ */ __name((labels, target, nameOf) => {
  if (target.kind === "refused") {
    return labels.hubv2_drag_self;
  }
  if (target.kind !== "place") {
    return "";
  }
  const { parent, position } = target.place;
  if (position === "last") {
    return parent === ROOT ? labels.hubv2_drag_intotop : fill(labels.hubv2_drag_into, nameOf(parent));
  }
  if (target.total === null) {
    return fill(labels.hubv2_drag_first, nameOf(parent));
  }
  return fillObject(parent === ROOT ? labels.hubv2_drag_intop : labels.hubv2_drag_in, {
    parent: nameOf(parent),
    position: String(position + 1),
    total: String(target.total)
  });
}, "dropWords");
const withWords = /* @__PURE__ */ __name((labels, children) => {
  if (children === null) {
    return labels.hubv2_drag_withsome;
  }
  return children === 0 ? "" : fillCount(labels, "hubv2_drag_with", children);
}, "withWords");
const DragLayer = /* @__PURE__ */ __name(({ labels, copy, words, refused, layerRef, place }) => {
  const along = copy ? withWords(labels, copy.children) : "";
  useLayoutEffect(() => place(), [place, words, along]);
  return /* @__PURE__ */ jsxDEV("div", { ref: layerRef, className: "local-dimensions-hubv2-drag", "data-region": "drag-layer", "aria-hidden": "true", children: [
    copy ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dragcopy", children: [
      /* @__PURE__ */ jsxDEV("span", { className: copy.band.className, style: copy.band.style }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
        lineNumber: 114,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-dragcopy-name", children: copy.name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
        lineNumber: 115,
        columnNumber: 21
      }),
      along ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-dragcopy-with", children: along }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
        lineNumber: 116,
        columnNumber: 30
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
      lineNumber: 113,
      columnNumber: 17
    }) : null,
    words ? /* @__PURE__ */ jsxDEV("div", { className: refused ? "local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused" : "local-dimensions-hubv2-dragwords", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
      lineNumber: 120,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
    lineNumber: 111,
    columnNumber: 9
  });
}, "DragLayer");
const DropLine = /* @__PURE__ */ __name(({ indent, boxed }) => /* @__PURE__ */ jsxDEV(
  "li",
  {
    role: "none",
    "aria-hidden": "true",
    className: boxed ? "local-dimensions-hubv2-dropline local-dimensions-hubv2-dropline--boxed" : "local-dimensions-hubv2-dropline",
    style: { paddingInlineStart: indent },
    children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-dropline-ring" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
        lineNumber: 141,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-dropline-rule" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
        lineNumber: 142,
        columnNumber: 9
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/DragLayer.tsx",
    lineNumber: 138,
    columnNumber: 5
  }
), "DropLine");
var DragLayer_default = DragLayer;
export {
  DropLine,
  DragLayer_default as default,
  dropWords
};
//# sourceMappingURL=DragLayer.dev.js.map
