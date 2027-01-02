var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The tools at the end of the bar: read all again, the list of the keys, and the workspace over the whole page. A narrow page has
 * them in a menu.
 *
 * @module     local_dimensions/plans/BarTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { BAR_TIP } from "../hubv2/barfit";
import { iconClass } from "../hubv2/commands";
import Menu from "../hubv2/Menu";
const BarTools = /* @__PURE__ */ __name(({ labels, stacked, expanded, buttonRef, open, onOpen, rtl, mac, run }) => {
  const tools = [
    { id: "refresh", label: labels["core:refresh"], tip: labels["core:refresh"], icon: "fa-rotate-right" },
    {
      id: "keys",
      label: labels.hubv2_keys,
      tip: `${labels.hubv2_keys} (?)`,
      icon: "fa-regular fa-circle-question",
      opens: true,
      key: "?"
    },
    {
      id: "expand",
      label: labels.hubv2_expandview,
      tip: expanded ? labels.hubv2_restoreview : labels.hubv2_expandview,
      icon: expanded ? "fa-compress" : "fa-expand",
      pressed: expanded
    }
  ];
  if (!stacked) {
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-bartools", children: tools.map(({ id, label, tip, icon, opens, pressed, key }) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        "data-action": id,
        className: `${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,
        "data-dim-tip": tip,
        "aria-label": label,
        "aria-haspopup": opens ? "dialog" : void 0,
        "aria-keyshortcuts": key,
        "aria-pressed": pressed,
        onClick: run[id],
        children: /* @__PURE__ */ jsxDEV("i", { className: iconClass({ icon }), "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
          lineNumber: 72,
          columnNumber: 25
        })
      },
      id,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
        lineNumber: 68,
        columnNumber: 21
      }
    )) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
      lineNumber: 66,
      columnNumber: 13
    });
  }
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: buttonRef,
        type: "button",
        "data-action": "view-options",
        "aria-label": labels.hubv2_viewmenu,
        "data-dim-tip": labels.hubv2_viewmenu,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        className: `${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-plans-baroptions`,
        onClick: () => onOpen(!open),
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis-vertical", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
          lineNumber: 84,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
        lineNumber: 80,
        columnNumber: 13
      }
    ),
    open && buttonRef.current ? /* @__PURE__ */ jsxDEV(
      Menu,
      {
        label: labels.hubv2_viewmenu,
        name: "plans-view",
        anchor: buttonRef.current,
        pane: null,
        rtl,
        mac,
        items: tools.map(({ id, tip, icon, label, pressed }) => ({ id, label: pressed === void 0 ? label : tip, icon })),
        onClose: (outside) => {
          onOpen(false);
          if (!outside) {
            buttonRef.current?.focus();
          }
        },
        onRun: (id) => {
          onOpen(false);
          buttonRef.current?.focus();
          run[id]();
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
        lineNumber: 87,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/BarTools.tsx",
    lineNumber: 79,
    columnNumber: 9
  });
}, "BarTools");
var BarTools_default = BarTools;
export {
  BarTools_default as default
};
//# sourceMappingURL=BarTools.dev.js.map
