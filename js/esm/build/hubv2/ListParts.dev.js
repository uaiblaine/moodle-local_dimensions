var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What the two lists of the window of the links have alike: the search over the rows, what stands in their place when there are
 * none, and the button at their end.
 *
 * @module     local_dimensions/hubv2/ListParts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
const ListSearch = /* @__PURE__ */ __name(({ id, label, text, onType }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usebar", children: [
  /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: id, children: label }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 41,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usefield", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
      lineNumber: 43,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        id,
        type: "search",
        className: "form-control",
        autoComplete: "off",
        maxLength: 100,
        placeholder: label,
        value: text,
        onChange: (event) => onType(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Escape" && text !== "") {
            event.preventDefault();
            onType("");
          }
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
        lineNumber: 44,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 42,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 40,
  columnNumber: 5
}), "ListSearch");
const Nothing = /* @__PURE__ */ __name(({ icon, words, children }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}`, "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 64,
    columnNumber: 62
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 64,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: words }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 65,
    columnNumber: 9
  }),
  children
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 63,
  columnNumber: 5
}), "Nothing");
const ListHeads = /* @__PURE__ */ __name(({ labels }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkheads local-dimensions-hubv2-linkheads--stays", "aria-hidden": "true", children: [
  /* @__PURE__ */ jsxDEV("span", { children: labels.central_usage_col_course }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 78,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_oncourse }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 78,
    columnNumber: 55
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 77,
  columnNumber: 5
}), "ListHeads");
const ListEnd = /* @__PURE__ */ __name(({ labels, reading, failed, next, onMore }) => failed || next > 0 ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-useend", children: [
  failed ? /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_unread }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
    lineNumber: 103,
    columnNumber: 19
  }) : null,
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-sm btn-outline-secondary",
      "data-control": "more",
      "aria-disabled": reading ? true : void 0,
      onClick: onMore,
      children: [
        reading === "more" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
          lineNumber: 106,
          columnNumber: 35
        }) : null,
        failed ? labels.hubv2_insights_retry : fill(labels.hubv2_loadmore, String(next))
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
      lineNumber: 104,
      columnNumber: 9
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 102,
  columnNumber: 5
}) : null, "ListEnd");
const NoRows = /* @__PURE__ */ __name(({ labels, query, words, onClear, children }) => query === "" ? /* @__PURE__ */ jsxDEV(Nothing, { icon: "fa-link-slash", words, children }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 121,
  columnNumber: 34
}) : /* @__PURE__ */ jsxDEV(Nothing, { icon: "fa-magnifying-glass", words: fill(labels.hubv2_usage_nomatch, query), children: /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onClear, children: labels.hubv2_usage_clear }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 123,
  columnNumber: 9
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ListParts.tsx",
  lineNumber: 122,
  columnNumber: 5
}), "NoRows");
export {
  ListEnd,
  ListHeads,
  ListSearch,
  NoRows,
  Nothing
};
//# sourceMappingURL=ListParts.dev.js.map
