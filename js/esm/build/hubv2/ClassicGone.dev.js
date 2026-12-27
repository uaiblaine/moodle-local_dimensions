var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * One line for whoever had the classic view on when it went: that it is gone, and where its things are. The actions of a
 * competency are named only to whoever manages the structure shown: for a reader the menu it speaks of does not open.
 *
 * The upgrade leaves a mark in the person's own preference (local\legacy_repair::forget_classic_hub()), and closing the line
 * takes it away, through the page's store. The page may be drawn again before that write is answered, with the mark still in
 * what it was drawn from, so that it was closed is kept for the visit too.
 *
 * @module     local_dimensions/hubv2/ClassicGone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useState } from "react";
import { load, notifyError } from "./amd";
let closed = false;
const forgetClosed = /* @__PURE__ */ __name(() => {
  closed = false;
}, "forgetClosed");
const ClassicGone = /* @__PURE__ */ __name(({ labels, told, canmanage, touch, onClosed }) => {
  const [shown, setShown] = useState(() => told && !closed);
  if (!shown) {
    return null;
  }
  const close = /* @__PURE__ */ __name(() => {
    closed = true;
    setShown(false);
    onClosed();
    load("local_dimensions/central/preferences").then((preferences) => preferences.saveDisplay({ classicgone: false })).catch(notifyError);
  }, "close");
  const managed = touch ? labels.hubv2_classicgone_touch : labels.hubv2_classicgone;
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-gone", "data-region": "classic-gone", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ClassicGone.tsx",
      lineNumber: 86,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { role: "status", children: canmanage ? managed : labels.hubv2_classicgone_reader }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ClassicGone.tsx",
      lineNumber: 87,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-iconbtn",
        "aria-label": labels["core:closebuttontitle"],
        title: labels["core:closebuttontitle"],
        onClick: close,
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ClassicGone.tsx",
          lineNumber: 90,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ClassicGone.tsx",
        lineNumber: 88,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ClassicGone.tsx",
    lineNumber: 85,
    columnNumber: 9
  });
}, "ClassicGone");
var ClassicGone_default = ClassicGone;
export {
  ClassicGone_default as default,
  forgetClosed
};
//# sourceMappingURL=ClassicGone.dev.js.map
