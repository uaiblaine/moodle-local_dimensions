var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the view options of a narrow workspace hold: the tools of its bar and of the tree's head, which have no room of their own
 * there, in one menu of two storeys. And the items of the lens, of the display options and of how the map is arranged, which a wide
 * workspace has in menus of their own.
 *
 * What is not offered is not listed, but for the context where the hub stays in one: its name is told and leads nowhere.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/viewmenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ARRANGE_ACTIONS, PALETTE_SHORTCUT, arrangeAction, lensAction, specOf } from "./commands";
import { MEASURES } from "./insights";
import { LENS_LABELS, MEASURE_LABELS } from "./lenses";
import { DISPLAY_MEMBERS } from "./outlinerows";
import { fill } from "./strings";
import { ARRANGE_LABELS } from "./toolgroups";
const DISPLAY_LABELS = {
  idnumber: "managecompetencies_showids",
  taxonomy: "managecompetencies_showtaxonomy",
  rule: "managecompetencies_showrule"
};
const actionItem = /* @__PURE__ */ __name(({ labels, stateOf }, id) => {
  const [spec, state] = [specOf(id), stateOf(id)];
  return state === "hidden" ? [] : [{ id, label: labels[spec.label], icon: spec.icon, turns: spec.turns, disabled: state === "disabled" }];
}, "actionItem");
const lensItems = /* @__PURE__ */ __name(({ labels, lens, measure, simulate }, lenses) => [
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
  })),
  ...simulate ? [{
    id: "simulate",
    label: labels.hubv2_sim,
    checkbox: true,
    checked: simulate.on,
    disabled: !simulate.on && !simulate.usable,
    separator: true
  }] : []
], "lensItems");
const lensGroups = /* @__PURE__ */ __name((labels) => ({
  lens: { label: labels.hubv2_lens, heading: false },
  measure: { label: labels.hubv2_lens_measure, heading: true }
}), "lensGroups");
const displayItems = /* @__PURE__ */ __name((labels, display) => Object.keys(DISPLAY_MEMBERS).map((option) => ({ id: option, label: labels[DISPLAY_LABELS[option]], checkbox: true, checked: display[option] })), "displayItems");
const arrangeItems = /* @__PURE__ */ __name((labels, now) => Object.keys(ARRANGE_ACTIONS).map((id) => {
  const { icon, turns } = specOf(id);
  return {
    id,
    label: labels[ARRANGE_LABELS[ARRANGE_ACTIONS[id]]],
    icon,
    turns,
    radio: "arrange",
    checked: ARRANGE_ACTIONS[id] === now
  };
}), "arrangeItems");
const arrangeGroups = /* @__PURE__ */ __name((labels) => ({ arrange: { label: labels.hubv2_arrange, heading: false } }), "arrangeGroups");
const arrangeItem = /* @__PURE__ */ __name((labels, now) => {
  const { icon, turns } = specOf(arrangeAction(now));
  return { id: "arrange", label: labels.hubv2_arrange_short, icon, turns, hint: labels[ARRANGE_LABELS[now]], opens: "menu" };
}, "arrangeItem");
const apart = /* @__PURE__ */ __name((items) => items.map((item, index) => index === 0 ? { ...item, separator: true } : item), "apart");
const wholeItems = /* @__PURE__ */ __name((facts) => [...actionItem(facts, "expandall"), ...actionItem(facts, "collapseall")], "wholeItems");
const arrangeMenu = /* @__PURE__ */ __name((facts) => [...arrangeItems(facts.labels, facts.arrangement), ...apart(wholeItems(facts))], "arrangeMenu");
const viewItems = /* @__PURE__ */ __name((facts, page, lenses) => {
  const { labels, lens, arrangement, findings, display, several, context } = facts;
  const back = { id: "back", label: labels.hubv2_viewmenu_back, icon: "fa-arrow-left", turns: true };
  if (page === "lens") {
    return [back, ...apart(lensItems(facts, lenses))];
  }
  if (page === "arrange") {
    return [back, ...arrangement === null ? [] : apart(arrangeItems(labels, arrangement))];
  }
  const whole = wholeItems(facts);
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
    ...arrangement === null ? [] : [arrangeItem(labels, arrangement)],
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
  arrangeGroups,
  arrangeItems,
  arrangeMenu,
  displayItems,
  lensGroups,
  lensItems,
  viewItems,
  withDetails
};
//# sourceMappingURL=viewmenu.dev.js.map
