var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A structure with no competency: what to start with, for whoever may, and how. It stands in the tree under the structure's row,
 * and on the map alone under its card, where the tree's root and the panel stay as they are.
 *
 * The import makes a structure or updates the one with the file's ID number, and never fills "this one": it is offered in its own
 * words, beside the way that does.
 *
 * @module     local_dimensions/hubv2/EmptyStructure
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { levelTerm } from "./columns";
import { fill } from "./strings";
const EmptyStructure = /* @__PURE__ */ __name(({ labels, term, onAdd, onImport }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "structure-empty", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-folder-tree" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
    lineNumber: 52,
    columnNumber: 81
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
    lineNumber: 52,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: labels.hubv2_empty_title }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
    lineNumber: 53,
    columnNumber: 9
  }),
  onAdd ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: fill(labels.hubv2_empty_start, term) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
      lineNumber: 56,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", onClick: onAdd, children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus me-1", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
        lineNumber: 58,
        columnNumber: 21
      }),
      labels.managecompetencies_addcompetency
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
      lineNumber: 57,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
    lineNumber: 55,
    columnNumber: 13
  }) : null,
  onAdd && onImport ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm local-dimensions-hubv2-emptyimport", onClick: onImport, children: labels.hubv2_structures_import }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
    lineNumber: 63,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
  lineNumber: 51,
  columnNumber: 5
}), "EmptyStructure");
const useEmptiness = /* @__PURE__ */ __name((host) => {
  const { labels, framework, count, placing, canimport, intree } = host;
  const latest = useRef(host);
  latest.current = host;
  const { taxonomies, taxonomyfallback, canmanage } = framework;
  return useMemo(() => {
    const words = count > 0 ? null : /* @__PURE__ */ jsxDEV(
      EmptyStructure,
      {
        labels,
        term: levelTerm(taxonomies, taxonomyfallback, 1),
        onAdd: canmanage && !placing ? () => latest.current.run("addtop") : null,
        onImport: canimport ? () => latest.current.run("fwimport") : null
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyStructure.tsx",
        lineNumber: 97,
        columnNumber: 13
      }
    );
    return intree ? { tree: words, map: null } : { tree: null, map: words };
  }, [labels, taxonomies, taxonomyfallback, canmanage, count, placing, canimport, intree]);
}, "useEmptiness");
var EmptyStructure_default = EmptyStructure;
export {
  EmptyStructure_default as default,
  useEmptiness
};
//# sourceMappingURL=EmptyStructure.dev.js.map
