var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What is said in the workspace's place when it did not come or can be drawn no more, with the one button that has it again.
 *
 * @module     local_dimensions/hubv2/Fallen
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const Fallen = /* @__PURE__ */ __name(({ title, text, button, busy = false, buttonRef, onPress }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "hub-fallen", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
    lineNumber: 46,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
    lineNumber: 45,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { role: "alert", className: "local-dimensions-hubv2-emptysaid", children: [
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
      lineNumber: 49,
      columnNumber: 13
    }),
    text ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: text }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
      lineNumber: 50,
      columnNumber: 21
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
    lineNumber: 48,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      ref: buttonRef,
      type: "button",
      className: "btn btn-outline-secondary",
      "aria-disabled": busy ? true : void 0,
      onClick: () => busy ? void 0 : onPress(),
      children: [
        busy ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
          lineNumber: 54,
          columnNumber: 21
        }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
          lineNumber: 55,
          columnNumber: 19
        }),
        button
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
      lineNumber: 52,
      columnNumber: 9
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Fallen.tsx",
  lineNumber: 44,
  columnNumber: 5
}), "Fallen");
var Fallen_default = Fallen;
export {
  Fallen_default as default
};
//# sourceMappingURL=Fallen.dev.js.map
