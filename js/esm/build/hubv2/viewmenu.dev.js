var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the view options of a narrow workspace hold: the tools of its bar and of the tree's head, which have no room of their own
 * there, in one menu of two storeys. And the lens's and the display options' own items, which a wide workspace has in menus of
 * their own.
 *
 * What is not offered is not listed, but for the context where the hub stays in one: its name is told and leads nowhere.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/viewmenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { PALETTE_SHORTCUT, lensAction, specOf } from "./commands";
import { MEASURES } from "./insights";
import { LENS_LABELS, MEASURE_LABELS } from "./lenses";
import { DISPLAY_MEMBERS } from "./outlinerows";
import { fill } from "./strings";
const DISPLAY_LABELS = {
  idnumber: "managecompetencies_showids",
  taxonomy: "managecompetencies_showtaxonomy",
  rule: "managecompetencies_showrule"
};
const actionItem = /* @__PURE__ */ __name(({ labels, stateOf }, id) => {
  const [spec, state] = [specOf(id), stateOf(id)];
  return state === "hidden" ? [] : [{ id, label: labels[spec.label], icon: spec.icon, turns: spec.turns, disabled: state === "disabled" }];
}, "actionItem");
const lensItems = /* @__PURE__ */ __name(({ labels, lens, measure }, lenses) => [
  ...lenses.map((value) => ({
    id: value,
    label: labels[LENS_LABELS[value]],
    icon: specOf(lensAction(value)).icon,
    radio: "lens",
    checked: value === lens
  })),
  ...(lenses.includes("usage") ? MEASURES : []).map((value, index) => ({
    id: value,
    label: labels[MEASURE_LABELS[value]],
    radio: "measure",
    checked: lens === "usage" && value === measure,
    separator: index === 0
  }))
], "lensItems");
const lensGroups = /* @__PURE__ */ __name((labels) => ({
  lens: { label: labels.hubv2_lens, heading: false },
  measure: { label: labels.hubv2_lens_measure, heading: true }
}), "lensGroups");
const displayItems = /* @__PURE__ */ __name((labels, display) => Object.keys(DISPLAY_MEMBERS).map((option) => ({ id: option, label: labels[DISPLAY_LABELS[option]], checkbox: true, checked: display[option] })), "displayItems");
const apart = /* @__PURE__ */ __name((items) => items.map((item, index) => index === 0 ? { ...item, separator: true } : item), "apart");
const viewItems = /* @__PURE__ */ __name((facts, page, lenses) => {
  const { labels, lens, findings, display, several, context } = facts;
  const back = { id: "back", label: labels.hubv2_viewmenu_back, icon: "fa-arrow-left", turns: true };
  if (page === "lens") {
    return [back, ...apart(lensItems(facts, lenses))];
  }
  const whole = [...actionItem(facts, "expandall"), ...actionItem(facts, "collapseall")];
  if (page === "display") {
    return [back, ...display ? apart(displayItems(labels, display)) : [], ...apart(whole)];
  }
  const out = [...actionItem(facts, "restoreview"), ...actionItem(facts, "moveroot")];
  const picks = several === null ? [] : [{ id: "several", label: labels.hubv2_several, checkbox: true, checked: several }];
  const looks = [
    {
      id: "lens",
      label: labels.hubv2_lens,
      icon: lens === "none" ? "fa-table-cells-large" : specOf(lensAction(lens)).icon,
      hint: labels[LENS_LABELS[lens]],
      opens: "menu"
    },
    { id: "check", label: labels.hubv2_checker, icon: "fa-list-check", hint: findings ? String(findings) : void 0 },
    ...display !== null || whole.length > 0 ? [{ id: "display", label: labels.managecompetencies_displayoptions, icon: "fa-sliders", opens: "menu" }] : []
  ];
  return [
    ...out,
    ...out.length > 0 ? apart(picks) : picks,
    ...out.length + picks.length > 0 ? apart(looks) : looks,
    {
      id: "context",
      label: fill(labels.hubv2_viewmenu_context, context.name),
      icon: context.icon,
      separator: true,
      disabled: context.locked,
      opens: context.locked ? void 0 : "dialog"
    },
    { id: "commands", label: labels.hubv2_commands, icon: "fa-terminal", shortcut: PALETTE_SHORTCUT, separator: true },
    { id: "shortcuts", label: labels.hubv2_keys, icon: specOf("shortcuts").icon, shortcut: specOf("shortcuts").shortcut }
  ];
}, "viewItems");
const SEE_DETAILS = "seedetails";
const withDetails = /* @__PURE__ */ __name((labels, items, stacked) => stacked ? [{ id: SEE_DETAILS, label: labels.hubv2_sheet_see, icon: "fa-circle-info" }, ...apart(items)] : items, "withDetails");
export {
  DISPLAY_LABELS,
  SEE_DETAILS,
  displayItems,
  lensGroups,
  lensItems,
  viewItems,
  withDetails
};
//# sourceMappingURL=viewmenu.dev.js.map
