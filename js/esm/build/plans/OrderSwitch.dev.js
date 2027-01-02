var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The switch between the plan's order and the structures, over the competencies of a template: the Design System's segmented
 * control as a view switch, one pressed cell of two. Its thumb slides under the one that is pressed.
 *
 * @module     local_dimensions/plans/OrderSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const CELLS = [
  { by: "plan", label: "hubplans_order_plan" },
  { by: "structure", label: "hubplans_order_structure" }
];
const OrderSwitch = /* @__PURE__ */ __name(({ labels, by, onBy }) => /* @__PURE__ */ jsxDEV(
  "div",
  {
    className: "local-dimensions-central-viewswitch local-dimensions-plans-order",
    role: "group",
    "aria-label": labels.hubplans_order,
    "data-by": by,
    children: CELLS.map((cell) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-central-viewswitch-cell",
        "data-by": cell.by,
        "data-word": labels[cell.label],
        "aria-pressed": cell.by === by,
        onClick: () => onBy(cell.by),
        children: labels[cell.label]
      },
      cell.by,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/OrderSwitch.tsx",
        lineNumber: 42,
        columnNumber: 13
      }
    ))
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/OrderSwitch.tsx",
    lineNumber: 39,
    columnNumber: 5
  }
), "OrderSwitch");
var OrderSwitch_default = OrderSwitch;
export {
  OrderSwitch_default as default
};
//# sourceMappingURL=OrderSwitch.dev.js.map
