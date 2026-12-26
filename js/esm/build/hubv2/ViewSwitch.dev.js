var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The switch between the workspace's views, in its bar: the tree, the map or both, and in classic mode the classic list too.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few. It has the classes and the attributes of
 * the switch the page draws over the classic list (templates/central/structure.mustache), but none of its
 * `data-action="switch-view"`: the page's script binds every button that carries it, and a press here would act twice.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { BAR_TIP } from "./barfit";
const CELLS = [
  { view: "list", label: "managecompetencies_view_list", icon: "fa-list" },
  { view: "outline", label: "managecompetencies_view_outline", icon: "fa-folder-tree" },
  { view: "map", label: "managecompetencies_view_map", icon: "fa-sitemap" },
  { view: "both", label: "managecompetencies_view_both", icon: "fa-table-columns" }
];
const ViewSwitch = /* @__PURE__ */ __name(({ labels, layout, classic, onView }) => /* @__PURE__ */ jsxDEV(
  "div",
  {
    className: "local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views",
    role: "group",
    "aria-label": labels.managecompetencies_view,
    children: CELLS.filter(({ view }) => classic || view !== "list").map(({ view, label, icon }) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `${BAR_TIP} local-dimensions-central-viewswitch-cell`,
        "data-view": view,
        "data-dim-tip": labels[label],
        "aria-label": labels[label],
        "aria-pressed": view === layout,
        onClick: () => view === layout ? void 0 : onView(view),
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
            lineNumber: 73,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-viewword", children: labels[label] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
            lineNumber: 74,
            columnNumber: 17
          })
        ]
      },
      view,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
        lineNumber: 63,
        columnNumber: 13
      }
    ))
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ViewSwitch.tsx",
    lineNumber: 60,
    columnNumber: 5
  }
), "ViewSwitch");
var ViewSwitch_default = ViewSwitch;
export {
  ViewSwitch_default as default
};
//# sourceMappingURL=ViewSwitch.dev.js.map
