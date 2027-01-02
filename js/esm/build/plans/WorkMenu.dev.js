var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The menu of the open template, from its title, or of one of its competencies, from its row or from a narrow page's foot.
 *
 * It closes once what it is of is no longer there, or another template is open, and gives the focus back to the row, or to what it
 * hangs from where that is no row.
 *
 * @module     local_dimensions/plans/WorkMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect } from "react";
import Menu from "../hubv2/Menu";
import { fill } from "../hubv2/strings";
import { competencyItem, menuItems, templateItem } from "./commands";
import { drawnDetail } from "./store";
const WorkMenu = /* @__PURE__ */ __name(({ labels, state, menu, stop, by, rtl, mac, actions, onClose }) => {
  const drawn = drawnDetail(state);
  const detail = drawn && !drawn.waiting ? drawn.detail : null;
  const competency = menu?.kind === "competency" ? detail?.competencies.find(({ id: id2 }) => id2 === menu.id) : void 0;
  const of = menu?.kind === "template" && detail?.template.id === menu.id ? detail.template : competency;
  const stranded = menu !== null && of === void 0;
  useEffect(() => {
    if (stranded) {
      onClose();
    }
  }, [stranded, onClose]);
  if (!menu || !detail || !of) {
    return null;
  }
  const { kind, id, anchor, at } = menu;
  const back = /* @__PURE__ */ __name(() => {
    if (kind === "template" || !anchor.closest('[role="treeitem"]') || !stop.focus(id)) {
      anchor.focus();
    }
  }, "back");
  return /* @__PURE__ */ jsxDEV(
    Menu,
    {
      label: fill(labels.hubv2_actionsof, of.shortname),
      name: "plans-work",
      anchor,
      at,
      pane: null,
      rtl,
      mac,
      items: menuItems(labels, kind === "template" ? templateItem(detail.template, detail) : competencyItem(detail, id, by)),
      onClose: (outside) => {
        onClose();
        if (!outside) {
          back();
        }
      },
      onRun: (action) => {
        onClose();
        back();
        if (kind === "template") {
          actions.template(action, id);
        } else {
          actions.competency(action, id);
        }
      }
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/WorkMenu.tsx",
      lineNumber: 84,
      columnNumber: 9
    }
  );
}, "WorkMenu");
var WorkMenu_default = WorkMenu;
export {
  WorkMenu_default as default
};
//# sourceMappingURL=WorkMenu.dev.js.map
