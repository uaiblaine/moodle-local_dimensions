var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace's one list of actions, and the one decision of when each is offered.
 *
 * Every action exists in three places, an item's toolbar (itemtools.ts), its menu and the command palette, and
 * all three render from ACTIONS through actionState(), so none of them can offer what another refuses.
 * The keyboard's shortcuts (shortcutAction) name the same ids and pass through the same decision. The
 * decision is a courtesy: every write goes through a core competency service that checks
 * moodle/competency:competencymanage in the competency's own context, whatever the client offered.
 *
 * The framework is the tree's root: its own actions have the `framework` scope and are offered on the root alone;
 * creating and importing a framework, which are not about the one shown, have the `structures` scope. Their forms
 * and services check the capability again, in the framework's context or in the context the tab lists.
 *
 * Pure: Jest pins the availability matrix and the key map without a DOM.
 *
 * @module     local_dimensions/hubv2/commands
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { lensOffered } from "./insights";
import { ROOT } from "./tree";
const contextOf = /* @__PURE__ */ __name((context, item, shownid) => ({
  ...context,
  node: null,
  frameworkcanmanage: item.canmanage,
  frameworkvisible: item.visible,
  elsewhere: item.id !== shownid
}), "contextOf");
const ACTIONS = [
  {
    id: "edit",
    scope: "node",
    group: 1,
    label: "hubv2_edit",
    icon: "fa-pen",
    shortcut: { key: "Enter", alt: true },
    changes: true
  },
  {
    id: "rename",
    scope: "node",
    group: 1,
    label: "hubv2_cmd_rename",
    icon: "fa-i-cursor",
    shortcut: { key: "F2" },
    outlineonly: true
  },
  { id: "addchild", scope: "node", group: 1, label: "managecompetencies_addchild", icon: "fa-plus", changes: true },
  {
    id: "quicksibling",
    scope: "node",
    group: 1,
    label: "hubv2_cmd_quicksibling",
    icon: "fa-turn-down",
    turns: true,
    shortcut: { key: "Enter", mod: true },
    outlineonly: true,
    changes: true
  },
  {
    id: "quickchild",
    scope: "node",
    group: 1,
    label: "hubv2_cmd_quickchild",
    icon: "fa-indent",
    turns: true,
    shortcut: { key: "Enter", mod: true, shift: true },
    outlineonly: true,
    offmenu: true,
    changes: true
  },
  { id: "moveto", scope: "node", group: 2, label: "hubv2_cmd_moveto", icon: "fa-folder-tree", changes: true },
  {
    id: "movepick",
    scope: "node",
    group: 2,
    label: "hubv2_cmd_movepick",
    icon: "fa-arrows-up-down-left-right",
    maponly: true,
    offmenu: true,
    changes: true
  },
  { id: "moveup", scope: "node", group: 2, label: "hubv2_moveup", icon: "fa-arrow-up", shortcut: { key: "ArrowUp", alt: true } },
  {
    id: "movedown",
    scope: "node",
    group: 2,
    label: "hubv2_movedown",
    icon: "fa-arrow-down",
    shortcut: { key: "ArrowDown", alt: true }
  },
  { id: "rule", scope: "node", group: 3, label: "hubv2_cmd_rule", icon: "fa-diagram-project", changes: true },
  { id: "links", scope: "node", group: 3, label: "hubv2_cmd_links", icon: "fa-link", changes: true },
  { id: "appearance", scope: "node", group: 3, label: "hubv2_bulk_appearance", icon: "fa-palette", changes: true },
  { id: "relate", scope: "node", group: 3, label: "hubv2_cmd_relate", icon: "fa-share-nodes" },
  {
    id: "lines",
    scope: "node",
    group: 3,
    label: "hubv2_cmd_lines",
    icon: "fa-bezier-curve",
    maponly: true,
    looks: true,
    drawsmap: true
  },
  {
    id: "onlybranch",
    scope: "node",
    group: 4,
    label: "hubv2_cmd_onlybranch",
    icon: "fa-code-branch",
    maponly: true,
    looks: true,
    drawsmap: true
  },
  {
    id: "delete",
    scope: "node",
    group: 5,
    label: "hubv2_delete",
    icon: "fa-trash",
    shortcut: { key: "Delete" },
    danger: true,
    changes: true
  },
  { id: "fwedit", scope: "framework", group: 1, label: "central_frameworks_edit", icon: "fa-pen" },
  { id: "fwlevels", scope: "framework", group: 1, label: "hubv2_column_edit", icon: "fa-i-cursor" },
  { id: "fwscale", scope: "framework", group: 1, label: "central_frameworks_configurescale", icon: "fa-scale-balanced" },
  { id: "fwhide", scope: "framework", group: 2, label: "hubv2_fw_hide", icon: "fa-eye-slash" },
  { id: "fwshow", scope: "framework", group: 2, label: "hubv2_fw_show", icon: "fa-eye" },
  { id: "fwduplicate", scope: "framework", group: 2, label: "central_frameworks_duplicate", icon: "fa-copy" },
  { id: "fwexport", scope: "framework", group: 2, label: "hubv2_fw_export", icon: "fa-download" },
  { id: "fwdelete", scope: "framework", group: 3, label: "hubv2_fw_delete", icon: "fa-trash", danger: true },
  { id: "moveroot", scope: "link", group: 1, label: "hubv2_moveroot", icon: "fa-turn-up", turns: true, changes: true },
  { id: "relatedone", scope: "link", group: 1, label: "hubv2_cmd_relatedone", icon: "fa-xmark" },
  { id: "reparentdone", scope: "link", group: 1, label: "hubv2_reparent_done", icon: "fa-xmark" },
  {
    id: "undomove",
    scope: "workspace",
    group: 0,
    label: "hubv2_cmd_undomove",
    icon: "fa-rotate-left",
    shortcut: { key: "Z", mod: true }
  },
  { id: "viewoutline", scope: "workspace", group: 1, label: "hubv2_cmd_viewoutline", icon: "fa-list" },
  { id: "viewmap", scope: "workspace", group: 1, label: "hubv2_cmd_viewmap", icon: "fa-sitemap" },
  { id: "viewboth", scope: "workspace", group: 1, label: "hubv2_cmd_viewboth", icon: "fa-table-columns" },
  { id: "expandview", scope: "workspace", group: 1, label: "hubv2_expandview", icon: "fa-expand" },
  { id: "restoreview", scope: "workspace", group: 1, label: "hubv2_restoreview", icon: "fa-compress" },
  {
    id: "arrangecolumns",
    scope: "workspace",
    group: 2,
    label: "hubv2_cmd_arrangecolumns",
    icon: "fa-bars-staggered",
    turns: true
  },
  { id: "arrangeboard", scope: "workspace", group: 2, label: "hubv2_cmd_arrangeboard", icon: "fa-table" },
  { id: "arrangenetwork", scope: "workspace", group: 2, label: "hubv2_cmd_arrangenetwork", icon: "fa-circle-nodes" },
  { id: "wholetree", scope: "workspace", group: 2, label: "hubv2_cmd_wholetree", icon: "fa-sitemap" },
  { id: "expandall", scope: "workspace", group: 2, label: "managecompetencies_expandall", icon: "fa-angles-down" },
  { id: "collapseall", scope: "workspace", group: 2, label: "managecompetencies_collapseall", icon: "fa-angles-up" },
  { id: "addtop", scope: "workspace", group: 3, label: "managecompetencies_addcompetency", icon: "fa-plus", changes: true },
  { id: "pickagain", scope: "workspace", group: 3, label: "hubv2_cmd_pickagain", icon: "fa-square-check" },
  { id: "relatemode", scope: "workspace", group: 3, label: "hubv2_relate", icon: "fa-share-nodes" },
  { id: "reparentmode", scope: "workspace", group: 3, label: "hubv2_reparent", icon: "fa-sitemap" },
  { id: "summary", scope: "workspace", group: 3, label: "hubv2_cmd_summary", icon: "fa-chart-simple" },
  { id: "refresh", scope: "workspace", group: 3, label: "core:refresh", icon: "fa-rotate" },
  { id: "lensnone", scope: "workspace", group: 4, label: "hubv2_cmd_lensnone", icon: "fa-eye-slash" },
  { id: "lensusage", scope: "workspace", group: 4, label: "hubv2_cmd_lensusage", icon: "fa-chart-column" },
  { id: "lensrules", scope: "workspace", group: 4, label: "hubv2_cmd_lensrules", icon: "fa-diagram-project" },
  { id: "lensrelations", scope: "workspace", group: 4, label: "hubv2_cmd_lensrelations", icon: "fa-share-nodes" },
  { id: "simulate", scope: "workspace", group: 4, label: "hubv2_sim", icon: "fa-flask", looks: true },
  { id: "simulatedone", scope: "workspace", group: 4, label: "hubv2_sim_leave", icon: "fa-xmark", looks: true },
  { id: "check", scope: "workspace", group: 5, label: "hubv2_cmd_check", icon: "fa-list-check" },
  {
    id: "nextfinding",
    scope: "workspace",
    group: 5,
    label: "hubv2_cmd_nextfinding",
    icon: "fa-arrow-down",
    shortcut: { key: "F8" }
  },
  {
    id: "prevfinding",
    scope: "workspace",
    group: 5,
    label: "hubv2_cmd_prevfinding",
    icon: "fa-arrow-up",
    shortcut: { key: "F8", shift: true }
  },
  {
    id: "backfindings",
    scope: "workspace",
    group: 5,
    label: "hubv2_cmd_backfindings",
    icon: "fa-arrow-left",
    turns: true
  },
  {
    id: "shortcuts",
    scope: "workspace",
    group: 6,
    label: "hubv2_keys",
    icon: "fa-regular fa-circle-question",
    shortcut: { key: "?" }
  },
  { id: "fwnew", scope: "structures", group: 1, label: "central_frameworks_new", icon: "fa-plus" },
  { id: "fwimport", scope: "structures", group: 1, label: "central_frameworks_import_title", icon: "fa-upload" },
  { id: "bulkappearance", scope: "bulk", group: 1, label: "hubv2_bulk_appearance", icon: "fa-palette", changes: true },
  { id: "bulkmove", scope: "bulk", group: 1, label: "hubv2_bulk_move", icon: "fa-folder-tree", changes: true },
  { id: "bulkdelete", scope: "bulk", group: 2, label: "hubv2_bulk_delete", icon: "fa-trash", danger: true, changes: true }
];
const iconClass = /* @__PURE__ */ __name(({ icon, turns }) => `fa ${icon ?? "fa-circle"}${turns ? " local-dimensions-hubv2-chevron" : ""}`, "iconClass");
const VIEW_ACTIONS = { viewoutline: "outline", viewmap: "map", viewboth: "both" };
const LENS_ACTIONS = {
  lensnone: "none",
  lensusage: "usage",
  lensrules: "rules",
  lensrelations: "relations"
};
const lensAction = /* @__PURE__ */ __name((lens) => Object.keys(LENS_ACTIONS).find((id) => LENS_ACTIONS[id] === lens), "lensAction");
const ARRANGE_ACTIONS = { arrangecolumns: "columns", arrangeboard: "board", arrangenetwork: "network" };
const arrangementOf = /* @__PURE__ */ __name((id) => ARRANGE_ACTIONS[id], "arrangementOf");
const arrangeAction = /* @__PURE__ */ __name((arrangement) => Object.keys(ARRANGE_ACTIONS).find((id) => ARRANGE_ACTIONS[id] === arrangement), "arrangeAction");
const specOf = /* @__PURE__ */ __name((id) => ACTIONS.find((spec) => spec.id === id), "specOf");
const isTaken = /* @__PURE__ */ __name(({ linking, simulating }) => linking !== null || simulating === true, "isTaken");
const isElsewhere = /* @__PURE__ */ __name(({ outlineonly, maponly, drawsmap }, { layout, stacked }) => outlineonly && layout === "map" || maponly && layout === "outline" && !(drawsmap && stacked) || false, "isElsewhere");
const aloneState = /* @__PURE__ */ __name(({ id, haschildren }, { only }) => {
  if (only === id) {
    return "hidden";
  }
  return haschildren ? "enabled" : "disabled";
}, "aloneState");
const nodeState = /* @__PURE__ */ __name((spec, context) => {
  const { node } = context;
  const taken = isTaken(context) && (spec.id !== "rule" || context.linking !== null);
  if (!node || !(node.canmanage || spec.looks) || taken || isElsewhere(spec, context)) {
    return "hidden";
  }
  switch (spec.id) {
    case "rule":
      return node.haschildren ? "enabled" : "disabled";
    case "onlybranch":
      return aloneState(node, context);
    case "lines":
      return context.relations === 0 ? "disabled" : "enabled";
    case "moveup":
      return context.first ? "disabled" : "enabled";
    case "movedown":
      return context.last ? "disabled" : "enabled";
    case "appearance":
      return context.running ? "disabled" : "enabled";
    default:
      return "enabled";
  }
}, "nodeState");
const lensState = /* @__PURE__ */ __name((lens, context) => {
  const current = context.lens ?? "none";
  const offered = lensOffered(lens, { current, usagelevel: context.usagelevel ?? null, canmanage: context.frameworkcanmanage });
  return lens !== current && offered ? "enabled" : "hidden";
}, "lensState");
const arrangeState = /* @__PURE__ */ __name((arrangement, { layout, empty, arrangement: current = "columns" }) => layout === "outline" || empty || arrangement === current ? "hidden" : "enabled", "arrangeState");
const wholeState = /* @__PURE__ */ __name((id, { empty, expanding, layout, arrangement }) => {
  if (empty || layout === "map" && arrangement !== void 0 && arrangement !== "columns") {
    return "hidden";
  }
  return id === "expandall" && expanding ? "disabled" : "enabled";
}, "wholeState");
const coverState = /* @__PURE__ */ __name((id, context) => {
  const offered = id === "restoreview" ? context.expanded : !context.expanded && !context.stacked;
  return offered ? "enabled" : "hidden";
}, "coverState");
const walkState = /* @__PURE__ */ __name((id, context) => (id === "backfindings" ? context.checking : context.findings !== 0) ? "enabled" : "hidden", "walkState");
const managersState = /* @__PURE__ */ __name((id, context) => {
  const offered = id === "addtop" ? !context.elsewhere : !context.picked && (context.lastpicked ?? 0) > 0;
  return context.frameworkcanmanage && !isTaken(context) && offered ? "enabled" : "hidden";
}, "managersState");
const LINK_ACTIONS = {
  relatemode: "relate",
  reparentmode: "parent",
  relatedone: "relate",
  reparentdone: "parent"
};
const beginsState = /* @__PURE__ */ __name((kind, { frameworkcanmanage, linking, empty }) => frameworkcanmanage && !empty && linking?.kind !== kind ? "enabled" : "hidden", "beginsState");
const linkState = /* @__PURE__ */ __name((id, { frameworkcanmanage, linking }) => {
  const offered = id === "moveroot" ? linking?.kind === "parent" && linking.first !== null && linking.first.parentid !== ROOT : linking?.kind === LINK_ACTIONS[id];
  return frameworkcanmanage && offered ? "enabled" : "hidden";
}, "linkState");
const simulateState = /* @__PURE__ */ __name((id, { simulating, empty, rules }) => {
  const offered = id === "simulatedone" ? simulating : !simulating && !empty && rules !== 0;
  return offered ? "enabled" : "hidden";
}, "simulateState");
const OF_TWO = {
  expandview: coverState.bind(null, "expandview"),
  restoreview: coverState.bind(null, "restoreview"),
  arrangecolumns: arrangeState.bind(null, "columns"),
  arrangeboard: arrangeState.bind(null, "board"),
  arrangenetwork: arrangeState.bind(null, "network"),
  expandall: wholeState.bind(null, "expandall"),
  collapseall: wholeState.bind(null, "collapseall"),
  relatemode: beginsState.bind(null, "relate"),
  reparentmode: beginsState.bind(null, "parent"),
  simulate: simulateState.bind(null, "simulate"),
  simulatedone: simulateState.bind(null, "simulatedone")
};
const workspaceState = /* @__PURE__ */ __name((spec, context) => {
  const view = VIEW_ACTIONS[spec.id];
  if (view) {
    return view === context.layout || view === "both" && context.stacked ? "hidden" : "enabled";
  }
  const lens = LENS_ACTIONS[spec.id];
  if (lens) {
    return lensState(lens, context);
  }
  const decides = OF_TWO[spec.id];
  if (decides) {
    return decides(context);
  }
  switch (spec.id) {
    case "wholetree":
      return (context.only ?? null) !== null && context.layout !== "outline" ? "enabled" : "hidden";
    case "undomove":
      return context.undoable ? "enabled" : "hidden";
    case "addtop":
    case "pickagain":
      return managersState(spec.id, context);
    case "nextfinding":
    case "prevfinding":
    case "backfindings":
      return walkState(spec.id, context);
    default:
      return "enabled";
  }
}, "workspaceState");
const frameworkState = /* @__PURE__ */ __name((spec, context) => {
  if (context.node || !context.frameworkcanmanage || isTaken(context)) {
    return "hidden";
  }
  const visible = context.frameworkvisible !== false;
  if (spec.id === "fwhide") {
    return visible ? "enabled" : "hidden";
  }
  if (spec.id === "fwshow") {
    return visible ? "hidden" : "enabled";
  }
  if (spec.id === "fwexport" && context.elsewhere) {
    return "hidden";
  }
  return "enabled";
}, "frameworkState");
const actionState = /* @__PURE__ */ __name((id, context) => {
  const spec = specOf(id);
  if (spec.scope === "node") {
    return nodeState(spec, context);
  }
  if (spec.scope === "framework") {
    return frameworkState(spec, context);
  }
  if (spec.scope === "structures") {
    return context.cancreate ? "enabled" : "hidden";
  }
  if (spec.scope === "bulk") {
    if (!context.frameworkcanmanage || (context.picked ?? 0) === 0 || isTaken(context)) {
      return "hidden";
    }
    return context.running ? "disabled" : "enabled";
  }
  if (spec.scope === "link") {
    return linkState(spec.id, context);
  }
  return workspaceState(spec, context);
}, "actionState");
const waitsForMoves = /* @__PURE__ */ __name((id) => {
  const { scope, looks } = specOf(id);
  return id === "addtop" || !looks && !["workspace", "link"].includes(scope) && id !== "moveup" && id !== "movedown";
}, "waitsForMoves");
const OPENS_NOTHING = ["fwhide", "fwshow", "fwduplicate", "fwexport"];
const opensSomething = /* @__PURE__ */ __name((id) => !OPENS_NOTHING.includes(id), "opensSomething");
const actionsFor = /* @__PURE__ */ __name((scopes, context) => ACTIONS.filter((spec) => scopes.includes(spec.scope)).map((spec) => ({ spec, state: actionState(spec.id, context) })).filter((view) => view.state !== "hidden"), "actionsFor");
const menuActionsFor = /* @__PURE__ */ __name((context) => {
  if (context.node) {
    return !context.node.canmanage || context.simulating ? [] : actionsFor(["node"], context).filter((view) => !view.spec.offmenu);
  }
  return actionsFor(["framework"], context).flatMap((view) => {
    if (view.spec.id === "fwedit") {
      return [{ ...view, spec: { ...view.spec, shortcut: specOf("edit").shortcut } }];
    }
    const add = { spec: { ...specOf("addtop"), group: view.spec.group }, state: actionState("addtop", context) };
    return view.spec.id === "fwscale" && add.state !== "hidden" ? [view, add] : [view];
  });
}, "menuActionsFor");
const withMod = /* @__PURE__ */ __name((key) => !!(key.ctrlKey || key.metaKey), "withMod");
const bare = /* @__PURE__ */ __name((key) => !key.altKey && !key.ctrlKey && !key.metaKey && !key.shiftKey, "bare");
const lookingCommand = /* @__PURE__ */ __name((key) => {
  if (key.altKey || withMod(key)) {
    return null;
  }
  if (key.key === "F8") {
    return key.shiftKey ? "prevfinding" : "nextfinding";
  }
  return key.key === "?" ? "shortcuts" : null;
}, "lookingCommand");
const sharedCommand = /* @__PURE__ */ __name((key) => {
  if (key.key === "F10" && key.shiftKey && !key.altKey && !withMod(key) || key.key === "ContextMenu" && bare(key)) {
    return "menu";
  }
  const letters = { k: "palette", z: "undomove" };
  const letter = letters[key.key.toLowerCase()];
  if (letter && withMod(key) && !key.altKey && !key.shiftKey) {
    return letter;
  }
  const looking = lookingCommand(key);
  if (looking) {
    return looking;
  }
  const alted = { ArrowUp: "moveup", ArrowDown: "movedown", Enter: "edit" };
  if (key.altKey && !withMod(key) && !key.shiftKey && alted[key.key]) {
    return alted[key.key];
  }
  return key.key === "Delete" && bare(key) ? "delete" : null;
}, "sharedCommand");
const authoringCommand = /* @__PURE__ */ __name((key) => {
  if (bare(key)) {
    const plain = { F2: "rename", Insert: "quicksibling" };
    return plain[key.key] ?? null;
  }
  if (key.key === "Enter" && withMod(key) && !key.altKey) {
    return key.shiftKey ? "quickchild" : "quicksibling";
  }
  return null;
}, "authoringCommand");
const shortcutAction = /* @__PURE__ */ __name((key, pane) => sharedCommand(key) ?? (pane === "outline" ? authoringCommand(key) : null), "shortcutAction");
const KEY_CAPS = {
  ArrowUp: "\u2191",
  ArrowDown: "\u2193",
  ArrowLeft: "\u2190",
  ArrowRight: "\u2192",
  Delete: "Del",
  Escape: "Esc",
  ContextMenu: "\u2630"
};
const SPOKEN = { "\u2318": "Command", "\u2325": "Option", "\u21E7": "Shift", "\u2326": "Forward Delete", "\u2630": "Menu" };
const shortcutCaps = /* @__PURE__ */ __name((shortcut, mac) => {
  const held = mac ? [[shortcut.alt, "\u2325"], [shortcut.shift, "\u21E7"], [shortcut.mod, "\u2318"]] : [[shortcut.mod, "Ctrl"], [shortcut.alt, "Alt"], [shortcut.shift, "Shift"]];
  const cap = mac && shortcut.key === "Delete" ? "\u2326" : KEY_CAPS[shortcut.key] ?? shortcut.key;
  return [...held.filter(([on]) => on).map(([, sign]) => sign), cap];
}, "shortcutCaps");
const spokenShortcut = /* @__PURE__ */ __name((shortcut, mac) => shortcutCaps(shortcut, mac).map((cap) => SPOKEN[cap] ?? cap).join("+"), "spokenShortcut");
const ariaShortcut = /* @__PURE__ */ __name((shortcut, mac) => {
  const parts = [];
  if (shortcut.mod) {
    parts.push(mac ? "Meta" : "Control");
  }
  if (shortcut.alt) {
    parts.push("Alt");
  }
  if (shortcut.shift) {
    parts.push("Shift");
  }
  parts.push(shortcut.key);
  return parts.join("+");
}, "ariaShortcut");
const PALETTE_SHORTCUT = { key: "K", mod: true };
const isMac = /* @__PURE__ */ __name(() => /Mac|iPhone|iPad/.test(window.navigator.platform || window.navigator.userAgent), "isMac");
export {
  ACTIONS,
  ARRANGE_ACTIONS,
  LENS_ACTIONS,
  PALETTE_SHORTCUT,
  VIEW_ACTIONS,
  actionState,
  actionsFor,
  ariaShortcut,
  arrangeAction,
  arrangementOf,
  contextOf,
  iconClass,
  isMac,
  lensAction,
  menuActionsFor,
  opensSomething,
  shortcutAction,
  shortcutCaps,
  specOf,
  spokenShortcut,
  waitsForMoves
};
//# sourceMappingURL=commands.dev.js.map
