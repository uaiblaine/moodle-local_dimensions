var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What can be done to a template and to a competency of it: who is offered it, when it is off, and its key. The row's toolbar, the
 * menus, the title's buttons and the keys all ask here, so the toolbar and the keys offer nothing that the menu refuses.
 *
 * Every right is the server's answer about that very template or competency, and it asks for it again as the thing is done.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/plans/commands
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isTextField } from "../hubv2/gestures";
const TEMPLATE_ACTIONS = [
  { id: "edit", scope: "node", group: 1, label: "hubplans_edit", icon: "fa-pen", shortcut: { key: "Enter", alt: true } },
  { id: "addcompetencies", scope: "node", group: 1, label: "hubplans_addcompetencies", icon: "fa-plus" },
  { id: "people", scope: "node", group: 1, label: "hubplans_people", icon: "fa-users" },
  { id: "courses", scope: "node", group: 1, label: "hubplans_courses", icon: "fa-graduation-cap" },
  { id: "hide", scope: "node", group: 2, label: "hubplans_hide", icon: "fa-eye-slash" },
  { id: "show", scope: "node", group: 2, label: "hubplans_show", icon: "fa-eye" },
  { id: "duplicate", scope: "node", group: 2, label: "hubplans_duplicate", icon: "fa-copy" },
  { id: "export", scope: "node", group: 2, label: "hubplans_exportone", icon: "fa-download" },
  { id: "delete", scope: "node", group: 3, label: "hubplans_delete", icon: "fa-trash", shortcut: { key: "Delete" }, danger: true }
];
const COMPETENCY_ACTIONS = [
  { id: "moveup", scope: "node", group: 1, label: "hubv2_moveup", icon: "fa-arrow-up", shortcut: { key: "ArrowUp", alt: true } },
  {
    id: "movedown",
    scope: "node",
    group: 1,
    label: "hubv2_movedown",
    icon: "fa-arrow-down",
    shortcut: { key: "ArrowDown", alt: true }
  },
  { id: "moveto", scope: "node", group: 1, label: "hubplans_movetoposition", icon: "fa-arrow-down-1-9" },
  { id: "links", scope: "node", group: 2, label: "hubplans_links", icon: "fa-link" },
  {
    id: "editcompetency",
    scope: "node",
    group: 2,
    label: "hubplans_editcompetency",
    icon: "fa-pen",
    shortcut: { key: "Enter", alt: true }
  },
  { id: "using", scope: "node", group: 2, label: "hubplans_using", icon: "fa-filter" },
  { id: "remove", scope: "node", group: 3, label: "hubplans_removenow", icon: "fa-xmark", shortcut: { key: "Delete" } }
];
const FOR_GOOD = { label: "hubplans_remove", danger: true };
const STEPS = ["moveup", "movedown"];
const TOOLS = ["edit", "people", "moveto", "remove"];
const templateItem = /* @__PURE__ */ __name((row, detail) => ({
  kind: "template",
  visible: row.visible,
  canmanage: row.canmanage,
  canread: detail?.template.id === row.id ? detail.template.canread : void 0
}), "templateItem");
const competencyItem = /* @__PURE__ */ __name(({ template, competencies, courseaccess }, id, by = "plan") => {
  const at = competencies.findIndex((competency) => competency.id === id);
  return {
    kind: "competency",
    canmanage: template.canmanage,
    canedit: competencies[at]?.canedit ?? false,
    at,
    count: competencies.length,
    inplan: by === "plan",
    putback: competencies[at]?.canputback ?? true,
    courses: courseaccess
  };
}, "competencyItem");
const offersTemplate = /* @__PURE__ */ __name((id, { visible, canmanage, canread }) => {
  if (id === "export") {
    return canread !== false;
  }
  return canmanage && (id !== "hide" || visible) && (id !== "show" || !visible);
}, "offersTemplate");
const actionState = /* @__PURE__ */ __name((id, item) => {
  if (!specsOf(item).some((spec) => spec.id === id)) {
    return "hidden";
  }
  if (item.kind === "template") {
    return offersTemplate(id, item) ? "enabled" : "hidden";
  }
  if (id === "using") {
    return "enabled";
  }
  if (id === "links") {
    return item.courses === "none" ? "hidden" : "enabled";
  }
  if (!(id === "editcompetency" ? item.canedit : item.canmanage)) {
    return "hidden";
  }
  const off = !item.inplan && STEPS.includes(id) || id === "moveup" && item.at <= 0 || id === "movedown" && item.at >= item.count - 1 || id === "moveto" && item.count < 2;
  return off ? "disabled" : "enabled";
}, "actionState");
const specsOf = /* @__PURE__ */ __name((item) => {
  if (item.kind === "template") {
    return TEMPLATE_ACTIONS;
  }
  return item.putback ? COMPETENCY_ACTIONS : COMPETENCY_ACTIONS.map((spec) => spec.id === "remove" ? { ...spec, ...FOR_GOOD } : spec);
}, "specsOf");
const offered = /* @__PURE__ */ __name((item) => specsOf(item).map((spec) => ({ spec, state: actionState(spec.id, item) })).filter(({ state }) => state !== "hidden"), "offered");
const menuItems = /* @__PURE__ */ __name((labels, item) => offered(item).map(({ spec, state }, index, all) => ({
  id: spec.id,
  label: labels[spec.label],
  icon: spec.icon,
  shortcut: spec.shortcut,
  danger: spec.danger,
  disabled: state === "disabled",
  separator: index > 0 && all[index - 1].spec.group !== spec.group
})), "menuItems");
const rowTools = /* @__PURE__ */ __name((item) => ({ actions: offered(item).filter(({ spec }) => TOOLS.includes(spec.id)), primary: null, replaces: true }), "rowTools");
const optionItems = /* @__PURE__ */ __name((labels, { sort, withhidden, hidden, cancreate, total }) => [
  { id: "sortname", label: labels.hubplans_sort_name, radio: "sort", checked: sort === "name" },
  { id: "sortdue", label: labels.hubplans_sort_due, radio: "sort", checked: sort === "due" },
  // A reader is told of no hidden one, by their number least of all.
  ...cancreate || hidden > 0 || withhidden ? [{
    id: "showhidden",
    label: labels.central_plans_showdisabled,
    checkbox: true,
    checked: withhidden,
    hint: String(hidden),
    separator: true
  }] : [],
  ...cancreate ? [{ id: "import", label: labels.hubplans_import, icon: "fa-upload", separator: true }] : [],
  ...total > 0 ? [{ id: "exportlist", label: labels.hubplans_exportlist, icon: "fa-download", separator: !cancreate }] : []
], "optionItems");
const EDITS = { list: "edit", competencies: "editcompetency" };
const chordOf = /* @__PURE__ */ __name(({ key, altKey, ctrlKey, metaKey, shiftKey }) => [
  ctrlKey || metaKey ? "mod" : "",
  altKey ? "alt" : "",
  shiftKey && key !== "?" ? "shift" : "",
  key === "Z" ? "z" : key
].filter((part) => part !== "").join("+"), "chordOf");
const CHOOSES = { "Enter": "select", " ": "select" };
const MENU = { "shift+F10": "menu", "ContextMenu": "menu" };
const keyCommand = /* @__PURE__ */ __name((key, pane, rtl) => {
  const [onward, back] = rtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
  const heard = {
    list: { ...CHOOSES, ...MENU, "alt+Enter": EDITS.list, "Delete": "delete", [onward]: "into" },
    competencies: {
      ...CHOOSES,
      ...MENU,
      "alt+Enter": EDITS.competencies,
      "Delete": "remove",
      "Escape": "out",
      "alt+ArrowUp": "moveup",
      "alt+ArrowDown": "movedown",
      [onward]: "courses",
      [back]: "back"
    },
    // A menu of a link is the browser's own.
    courses: { "Enter": "follow", " ": "follow", "Escape": "out", [back]: "back" }
  };
  const commands = { ...heard[pane], "mod+z": "undo", "?": "keys" };
  const command = commands[chordOf(key)] ?? null;
  return command !== null && key.repeat && !STEPS.includes(command) ? "held" : command;
}, "keyCommand");
const takesUndo = /* @__PURE__ */ __name((target, layeropen) => !layeropen && (target === null || !isTextField(target)), "takesUndo");
export {
  COMPETENCY_ACTIONS,
  EDITS,
  STEPS,
  TEMPLATE_ACTIONS,
  actionState,
  competencyItem,
  keyCommand,
  menuItems,
  optionItems,
  rowTools,
  takesUndo,
  templateItem
};
//# sourceMappingURL=commands.dev.js.map
