var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The list of the workspace's keys, and of what the mouse does beside them: which rows, for whom, on which platform.
 *
 * It says nothing of its own of an action's key: every action of commands.ts with a shortcut has a row, under its own name, for
 * whoever has the action. What is no action, the tree's walk, the picks and the panes, is OTHER_KEYS, where each row names what
 * hears it. shortcuts.test.tsx presses every row and finds something that takes it, and presses every key there is and finds it in
 * a row: a new key joins the list, or the test fails.
 *
 * Pure but for Element.closest(): Jest pins it. ShortcutsWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/shortcuts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ACTIONS, PALETTE_SHORTCUT, actionState, shortcutAction, shortcutCaps, spokenShortcut } from "./commands";
import { isTextField } from "./gestures";
const ZOOM_KEYS = ["Control", "Meta"];
const ASKED_FROM = '[role="treeitem"], .react-flow__node, [data-region="hub-bar"]';
const asksForKeys = /* @__PURE__ */ __name((key, target) => shortcutAction(key, "map") === "shortcuts" && !isTextField(target) && target.closest(ASKED_FROM) !== null, "asksForKeys");
const GROUPS = ["walk", "item", "pick", "find", "panes", "link"];
const OTHER_KEYS = [
  { id: "step", group: "walk", words: "hubv2_keys_step", heard: "keyAction", chords: [{ key: "ArrowUp" }, { key: "ArrowDown" }] },
  { id: "open", group: "walk", words: "hubv2_keys_open", heard: "keyAction", turns: true, chords: [{ key: "ArrowRight" }] },
  { id: "close", group: "walk", words: "hubv2_keys_close", heard: "keyAction", turns: true, chords: [{ key: "ArrowLeft" }] },
  { id: "ends", group: "walk", words: "hubv2_keys_ends", heard: "keyAction", chords: [{ key: "Home" }, { key: "End" }] },
  { id: "blocks", group: "walk", words: "hubv2_keys_blocks", heard: "keyAction", chords: [{ key: "PageDown" }, { key: "PageUp" }] },
  { id: "letters", group: "walk", words: "hubv2_keys_typeahead", heard: "isTypeAheadKey", chords: [{ gesture: "letters" }] },
  { id: "show", group: "walk", words: "hubv2_keys_show", heard: "keyAction", who: "manager", chords: [{ key: "Enter" }] },
  {
    id: "showspace",
    group: "walk",
    words: "hubv2_keys_show",
    heard: "keyAction",
    who: "reader",
    chords: [{ key: "Enter" }, { key: " " }]
  },
  { id: "mark", group: "walk", words: "hubv2_keys_mark", heard: "keyAction", chords: [{ key: "Enter" }, { key: " " }] },
  {
    id: "menu",
    group: "item",
    words: "hubv2_keys_menu",
    heard: "shortcutAction",
    who: "manager",
    chords: [{ key: "F10", shift: true }, { key: "ContextMenu" }, { gesture: "rightclick" }]
  },
  {
    id: "move",
    group: "item",
    words: "hubv2_keys_move",
    of: "hubv2_cmd_moveto",
    heard: "pointer",
    who: "manager",
    chords: [{ gesture: "drag" }]
  },
  {
    id: "pick",
    group: "pick",
    words: "hubv2_keys_pick",
    heard: "pickGesture",
    who: "manager",
    chords: [{ key: " " }, { gesture: "click", mod: true }]
  },
  {
    id: "pickon",
    group: "pick",
    words: "hubv2_keys_pickon",
    heard: "pickGesture",
    who: "manager",
    chords: [{ key: "ArrowUp", shift: true }, { key: "ArrowDown", shift: true }]
  },
  {
    id: "pickto",
    group: "pick",
    words: "hubv2_keys_pickto",
    heard: "pointer",
    who: "manager",
    chords: [{ gesture: "click", shift: true }]
  },
  {
    id: "picklevel",
    group: "pick",
    words: "hubv2_keys_picklevel",
    heard: "pickGesture",
    who: "manager",
    chords: [{ key: "A", mod: true }]
  },
  {
    id: "pickarea",
    group: "pick",
    words: "hubv2_keys_pickarea",
    heard: "pointer",
    who: "manager",
    chords: [{ gesture: "drag", shift: true }]
  },
  { id: "palette", group: "find", words: "hubv2_commands", heard: "shortcutAction", chords: [PALETTE_SHORTCUT] },
  { id: "zoom", group: "panes", words: "hubv2_keys_zoom", heard: "pointer", chords: [{ gesture: "wheel", mod: true }] },
  {
    id: "resize",
    group: "panes",
    words: "hubv2_keys_resize",
    heard: "keyWidth",
    chords: [{ key: "ArrowLeft" }, { key: "ArrowRight" }]
  },
  { id: "widest", group: "panes", words: "hubv2_keys_widest", heard: "keyWidth", chords: [{ key: "Home" }, { key: "End" }] },
  { id: "firstwidth", group: "panes", words: "hubv2_keys_firstwidth", heard: "Splitter", chords: [{ gesture: "doubleclick" }] },
  { id: "hide", group: "panes", words: "hubv2_keys_hide", heard: "Splitter", chords: [{ key: "Enter" }] },
  { id: "escape", group: "panes", words: "hubv2_keys_escape", heard: "escapeUse", chords: [{ key: "Escape" }] },
  {
    id: "choose",
    group: "link",
    words: "hubv2_keys_choose",
    heard: "keyAction",
    who: "manager",
    chords: [{ key: "Enter" }, { key: " " }]
  },
  { id: "connect", group: "link", words: "hubv2_keys_connect", heard: "pointer", who: "manager", chords: [{ gesture: "drag" }] }
];
const ALSO = { edit: [{ gesture: "doubleclick" }], quicksibling: [{ key: "Insert" }] };
const NOT_ON_A_MAC = ["Insert", "ContextMenu"];
const TURNED = { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" };
const turned = /* @__PURE__ */ __name((chord) => "key" in chord ? { ...chord, key: TURNED[chord.key] ?? chord.key } : chord, "turned");
const sample = /* @__PURE__ */ __name((canmanage) => ({
  node: { id: 2, parentid: 1, canmanage, haschildren: true },
  frameworkcanmanage: canmanage,
  linking: null,
  first: false,
  last: false,
  layout: "both",
  empty: false,
  expanding: false,
  undoable: canmanage,
  findings: null
}), "sample");
const rowOf = /* @__PURE__ */ __name((spec) => ({
  id: spec.id,
  group: spec.scope === "node" || spec.id === "undomove" ? "item" : "find",
  ...spec.outlineonly ? { words: "hubv2_keys_intree", of: spec.label } : { words: spec.label },
  chords: [spec.shortcut, ...ALSO[spec.id] ?? []],
  heard: "shortcutAction"
}), "rowOf");
const isThere = /* @__PURE__ */ __name((chord, { mac, pointer }) => "gesture" in chord ? pointer || chord.gesture === "letters" : !mac || !NOT_ON_A_MAC.includes(chord.key), "isThere");
const keyRows = /* @__PURE__ */ __name((viewer) => {
  const context = sample(viewer.canmanage);
  const actions = ACTIONS.filter((spec) => spec.shortcut && actionState(spec.id, context) !== "hidden");
  const other = OTHER_KEYS.filter(({ who }) => who === void 0 || who === "manager" === viewer.canmanage).map((row) => ({
    id: row.id,
    group: row.group,
    words: row.words,
    of: row.of,
    heard: row.heard,
    chords: row.turns && viewer.rtl ? row.chords.map(turned) : row.chords
  }));
  const rows = [
    ...actions.filter((spec) => spec.scope === "node").map(rowOf),
    ...other,
    ...actions.filter((spec) => spec.scope !== "node").map(rowOf)
  ].map((row) => ({ ...row, chords: row.chords.filter((chord) => isThere(chord, viewer)) }));
  return GROUPS.flatMap((group) => rows.filter((row) => row.group === group && row.chords.length > 0));
}, "keyRows");
const GESTURES = {
  letters: "hubv2_keys_letters",
  click: "hubv2_keys_click",
  doubleclick: "hubv2_keys_doubleclick",
  rightclick: "hubv2_keys_rightclick",
  drag: "hubv2_keys_drag",
  wheel: "hubv2_keys_wheel"
};
const named = /* @__PURE__ */ __name((chord, labels) => {
  if ("gesture" in chord) {
    return { key: labels[GESTURES[chord.gesture]], mod: chord.mod, shift: chord.shift };
  }
  return chord.key === " " ? { ...chord, key: labels.hubv2_keys_space } : chord;
}, "named");
const chordWords = /* @__PURE__ */ __name((chord, mac, labels) => {
  const shortcut = named(chord, labels);
  return { caps: shortcutCaps(shortcut, mac), said: spokenShortcut(shortcut, mac) };
}, "chordWords");
export {
  GROUPS,
  ZOOM_KEYS,
  asksForKeys,
  chordWords,
  keyRows
};
//# sourceMappingURL=shortcuts.dev.js.map
