var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The frame of a window of the workspace's that holds a form: a header with its title and its cross, a body that
 * scrolls, and a footer whose buttons stay in view (board 19 of docs/proposals/2026-12-23-competency-hub-ux-audit).
 *
 * It decides nothing: the cross, Escape and the caller's own Cancel all ask the caller (onDismiss), who closes it or
 * not. Its height does not follow its content, so the buttons stay where they are while a form is drawn and an editor
 * loads; one whose fields are all there as it opens takes theirs. The title takes the focus at the opening, and the focus goes
 * back to the element that had it (Dialog.tsx).
 *
 * @module     local_dimensions/hubv2/Window
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useRef } from "react";
import Dialog from "./Dialog";
const WIDTHS = { small: "local-dimensions-hubv2-window--small", medium: "local-dimensions-hubv2-window--medium" };
const Window = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    title,
    busy,
    fits = false,
    width,
    onDismiss,
    onLostFocus,
    fault,
    warning,
    warningid,
    foot,
    children
  } = props;
  const heading = useRef(null);
  const id = useId();
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: `${id}-title`,
      className: [
        "local-dimensions-hubv2-dialog local-dimensions-hubv2-window",
        ...fits ? ["local-dimensions-hubv2-window--fits"] : [],
        ...width ? [WIDTHS[width]] : []
      ].join(" "),
      initialFocus: heading,
      returnTo: "opener",
      holds: "form",
      onClose: onDismiss,
      onLostFocus,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-head", children: [
          /* @__PURE__ */ jsxDEV(
            "h2",
            {
              id: `${id}-title`,
              ref: heading,
              tabIndex: -1,
              className: "local-dimensions-hubv2-dialog-title",
              "data-region": "title",
              children: title
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
              lineNumber: 81,
              columnNumber: 17
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn",
              "aria-label": labels["core:closebuttontitle"],
              "aria-disabled": busy ? true : void 0,
              onClick: onDismiss,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
                lineNumber: 85,
                columnNumber: 21
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
              lineNumber: 83,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
          lineNumber: 80,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-window-body", children }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
          lineNumber: 88,
          columnNumber: 13
        }),
        fault ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-window-fault", children: fault }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
          lineNumber: 89,
          columnNumber: 22
        }) : null,
        warning ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss", children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
            lineNumber: 92,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("p", { id: warningid, className: "mb-0", children: warning }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
            lineNumber: 93,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
          lineNumber: 91,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-foot", children: foot }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
          lineNumber: 96,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "toast-wrapper mx-auto py-0 fixed-top", role: "status", "aria-live": "polite" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
          lineNumber: 99,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Window.tsx",
      lineNumber: 76,
      columnNumber: 9
    }
  );
}, "Window");
var Window_default = Window;
export {
  Window_default as default
};
//# sourceMappingURL=Window.dev.js.map
