var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The names of the competencies a window for several acts on: the first five, and a button that opens the rest in a box that
 * scrolls.
 *
 * Every name can be read before the press. One that no pane shows, since its branch is closed, says so, and those come first in the
 * box: they are the ones a person may have forgotten.
 *
 * @module     local_dimensions/hubv2/PickedNames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useState } from "react";
import { preview } from "./bulk";
import { fill } from "./strings";
const Rows = /* @__PURE__ */ __name(({ labels, rows }) => /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-bulknames", children: rows.map((row) => /* @__PURE__ */ jsxDEV("li", { children: [
  /* @__PURE__ */ jsxDEV("bdi", { children: row.name }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
    lineNumber: 46,
    columnNumber: 17
  }),
  row.shown ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bulknames-out", children: ` \xB7 ${labels.hubv2_bulk_outofsight}` }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
    lineNumber: 48,
    columnNumber: 21
  })
] }, row.id, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
  lineNumber: 45,
  columnNumber: 13
})) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
  lineNumber: 43,
  columnNumber: 5
}), "Rows");
const PickedNames = /* @__PURE__ */ __name(({ labels, rows }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { shown, more } = preview(rows);
  const rest = rows.slice(shown.length);
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-bulknamed", children: [
    /* @__PURE__ */ jsxDEV(Rows, { labels, rows: shown }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
      lineNumber: 68,
      columnNumber: 13
    }),
    more > 0 ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        id: `${id}-more`,
        className: "btn btn-link btn-sm local-dimensions-hubv2-bulkmore",
        "aria-expanded": open,
        "aria-controls": open ? `${id}-rest` : void 0,
        onClick: () => setOpen(!open),
        children: [
          fill(labels.hubv2_bulk_more, String(more)),
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${open ? "fa-chevron-up" : "fa-chevron-down"} ms-1`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
            lineNumber: 73,
            columnNumber: 21
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
        lineNumber: 70,
        columnNumber: 17
      }
    ) : null,
    open ? /* @__PURE__ */ jsxDEV(
      "div",
      {
        id: `${id}-rest`,
        className: "local-dimensions-hubv2-bulkrest",
        role: "group",
        "aria-labelledby": `${id}-more`,
        tabIndex: 0,
        children: /* @__PURE__ */ jsxDEV(Rows, { labels, rows: [...rest.filter((row) => !row.shown), ...rest.filter((row) => row.shown)] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
          lineNumber: 80,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
        lineNumber: 77,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PickedNames.tsx",
    lineNumber: 67,
    columnNumber: 9
  });
}, "PickedNames");
var PickedNames_default = PickedNames;
export {
  PickedNames_default as default
};
//# sourceMappingURL=PickedNames.dev.js.map
