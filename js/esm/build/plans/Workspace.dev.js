var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace of the Learning plans tab, which has only its bar yet, with nothing in it.
 *
 * The bar is what the page waits for: once it is there the page's own context line stays covered (amd/src/central/context.js).
 *
 * @module     local_dimensions/plans/Workspace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import Bar from "../hubv2/Bar";
const Workspace = /* @__PURE__ */ __name(({ labels, context, rtl }) => {
  const none = useRef(null);
  const buttons = { context: none, structure: none, menu: none, commands: none, view: none };
  const [layer, setLayer] = useState(null);
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans", children: /* @__PURE__ */ jsxDEV(
    Bar,
    {
      labels,
      context,
      rtl,
      stacked: false,
      buttons,
      layer,
      onLayer: setLayer,
      onContext: () => void 0,
      options: /* @__PURE__ */ jsxDEV(Fragment, {}, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 51,
        columnNumber: 54
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 50,
      columnNumber: 13
    }
  ) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 48,
    columnNumber: 9
  });
}, "Workspace");
var Workspace_default = Workspace;
export {
  Workspace_default as default
};
//# sourceMappingURL=Workspace.dev.js.map
