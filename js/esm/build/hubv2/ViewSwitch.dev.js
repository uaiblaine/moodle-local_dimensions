var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The switch between the workspace's views, in its bar: the tree, the map or both.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few. A narrow workspace shows one pane at a time,
 * so it has the two cells alone, with their words and no icon.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { BAR_TIP } from "./barfit";
const CELLS = [
  { view: "outline", label: "managecompetencies_view_outline", icon: "fa-folder-tree" },
  { view: "map", label: "managecompetencies_view_map", icon: "fa-sitemap" },
  { view: "both", label: "managecompetencies_view_both", icon: "fa-table-columns" }
];
const ViewSwitch = /* @__PURE__ */ __name(({ labels, layout, stacked = false, onView, onAgain }) => /* @__PURE__ */ jsxDEV(
  "div",
  {
    className: "local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views",
    role: "group",
    "aria-label": labels.managecompetencies_view,
    children: CELLS.filter(({ view }) => !stacked || view !== "both").map(({ view, label, icon }) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `${stacked ? "" : `${BAR_TIP} `}local-dimensions-central-viewswitch-cell`,
        "data-view": view,
        "data-dim-tip": stacked ? void 0 : labels[label],
        "aria-label": labels[label],
        "aria-pressed": view === layout,
        onClick: () => view === layout ? onAgain?.(view) : onView(view),
        children: stacked ? labels[label] : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
            lineNumber: 72,
            columnNumber: 25
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-viewword", children: labels[label] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
            lineNumber: 73,
            columnNumber: 25
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
          lineNumber: 71,
          columnNumber: 21
        })
      },
      view,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
        lineNumber: 60,
        columnNumber: 13
      }
    ))
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
    lineNumber: 57,
    columnNumber: 5
  }
), "ViewSwitch");
var ViewSwitch_default = ViewSwitch;
export {
  ViewSwitch_default as default
};
//# sourceMappingURL=ViewSwitch.dev.js.map
