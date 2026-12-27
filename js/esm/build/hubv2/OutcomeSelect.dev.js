var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What completing a course or an activity does for the competency, and what is said of its link: that it is being saved, that it
 * is, or why it is not.
 *
 * The outcomes and their numbers are the page's, a list for the courses and one for the activities: they are not those of a
 * competency's own rule, where the same number means another outcome.
 *
 * @module     local_dimensions/hubv2/OutcomeSelect
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
const OutcomeSelect = /* @__PURE__ */ __name(({ outcomes, value, label, heading, fixed, ending, warning, onChoose }) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkoutcome", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkword", "aria-hidden": fixed ? void 0 : true, children: heading }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
    lineNumber: 63,
    columnNumber: 9
  }),
  fixed ? /* @__PURE__ */ jsxDEV("span", { children: outcomes.find((outcome) => outcome.value === value)?.label }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
    lineNumber: 64,
    columnNumber: 18
  }) : /* @__PURE__ */ jsxDEV(
    "select",
    {
      className: "form-select form-select-sm",
      "aria-label": label,
      value,
      disabled: ending,
      "aria-describedby": warning,
      onChange: (event) => onChoose(Number(event.target.value)),
      children: outcomes.map((outcome) => /* @__PURE__ */ jsxDEV("option", { value: outcome.value, children: outcome.label }, outcome.value, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
        lineNumber: 67,
        columnNumber: 44
      }))
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
      lineNumber: 65,
      columnNumber: 13
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
  lineNumber: 62,
  columnNumber: 5
}), "OutcomeSelect");
const LinkWord = /* @__PURE__ */ __name(({ labels, writes }) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkword-state", children: [
  writes?.out ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
      lineNumber: 83,
      columnNumber: 15
    }),
    labels.hubv2_links_saving
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
    lineNumber: 83,
    columnNumber: 13
  }) : null,
  writes?.told?.kind === "saved" ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linksaved", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-check", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
      lineNumber: 87,
      columnNumber: 17
    }),
    labels.hubv2_links_saved
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
    lineNumber: 86,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
  lineNumber: 81,
  columnNumber: 5
}), "LinkWord");
const LinkTrouble = /* @__PURE__ */ __name(({ labels, writes, onAgain }) => {
  const told = writes?.told;
  if (!told || told.kind === "saved") {
    return null;
  }
  const isrefused = told.kind === "refused";
  return /* @__PURE__ */ jsxDEV("p", { className: isrefused ? "local-dimensions-hubv2-linktrouble local-dimensions-hubv2-linktrouble--refused" : "local-dimensions-hubv2-linktrouble", children: [
    /* @__PURE__ */ jsxDEV("i", { className: `fa ${isrefused ? "fa-circle-exclamation" : "fa-triangle-exclamation"}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
      lineNumber: 110,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("span", { children: isrefused ? fill(labels.hubv2_links_notsaved, told.words) : labels[told.kind === "gone" ? "hubv2_links_gone" : "hubv2_links_unknown"] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
      lineNumber: 111,
      columnNumber: 13
    }),
    told.kind === "unknown" ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", "data-control": "resend", onClick: onAgain, children: labels.hubv2_insights_retry }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
      lineNumber: 116,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/OutcomeSelect.tsx",
    lineNumber: 108,
    columnNumber: 9
  });
}, "LinkTrouble");
var OutcomeSelect_default = OutcomeSelect;
export {
  LinkTrouble,
  LinkWord,
  OutcomeSelect_default as default
};
//# sourceMappingURL=OutcomeSelect.dev.js.map
