var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The panel as a sheet, on a workspace too narrow for it at its side (usesheet.ts): a dialogue of the workspace's at the window's
 * foot, as tall whatever it holds, so that a list opened in it moves nothing under the finger.
 *
 * It holds the panel and nothing else, and reads as the panel does: no action, no foot. The grip and the panel's head are what it
 * is dragged down by; what a drag does its cross does, and so do Escape and a press on what is behind it.
 *
 * @module     local_dimensions/hubv2/PanelSheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useRef } from "react";
import Dialog from "./Dialog";
import { useSheetDrag } from "./usesheetdrag";
const HEAD = ".local-dimensions-hubv2-sheet-band, .local-dimensions-hubv2-head, .local-dimensions-hubv2-head-top, .local-dimensions-hubv2-checker-head";
const PanelSheet = /* @__PURE__ */ __name(({ label, sheet, onClose, children }) => {
  const id = useId();
  const inner = useRef(null);
  const drag = useSheetDrag({
    from: "sheet",
    /**
     * The dialogue's box goes down with the finger.
     *
     * @returns {HTMLElement|null} The box.
     */
    follows: /* @__PURE__ */ __name(() => inner.current?.parentElement ?? null, "follows"),
    onEnd: onClose
  });
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      sheet: true,
      labelledby: `${id}-title`,
      className: "local-dimensions-hubv2-sheet",
      initialFocus: sheet.first,
      returnTo: "item",
      onClose,
      onLostFocus: sheet.back,
      children: /* @__PURE__ */ jsxDEV(
        "div",
        {
          ref: (element) => {
            inner.current = element;
            sheet.box.current = element;
          },
          className: "local-dimensions-hubv2-sheet-inner",
          "data-region": "panel-sheet",
          ...drag,
          onPointerDown: (event) => {
            if (event.target.closest(HEAD)) {
              drag.onPointerDown(event);
            }
          },
          children: [
            /* @__PURE__ */ jsxDEV("h2", { id: `${id}-title`, "data-region": "title", className: "visually-hidden", children: label }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/PanelSheet.tsx",
              lineNumber: 84,
              columnNumber: 17
            }),
            /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-sheet-band", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-grip" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/PanelSheet.tsx",
              lineNumber: 86,
              columnNumber: 21
            }) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/PanelSheet.tsx",
              lineNumber: 85,
              columnNumber: 17
            }),
            children
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PanelSheet.tsx",
          lineNumber: 70,
          columnNumber: 13
        }
      )
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelSheet.tsx",
      lineNumber: 68,
      columnNumber: 9
    }
  );
}, "PanelSheet");
var PanelSheet_default = PanelSheet;
export {
  PanelSheet_default as default
};
//# sourceMappingURL=PanelSheet.dev.js.map
