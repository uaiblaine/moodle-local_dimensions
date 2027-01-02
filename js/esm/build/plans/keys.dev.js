var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The rows of the list of the keys, as ShortcutsWindow.tsx draws them, for the Learning plans tab: which, and for whom.
 *
 * An action's key comes from commands.ts, under its own name, for whoever has the action. What is no action is OTHER: keys.test.ts
 * presses every row, and every key there is, so a new one joins the list or the test fails.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/keys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { COMPETENCY_ACTIONS, EDITS, TEMPLATE_ACTIONS, actionState } from "./commands";
const WHERE = "hubplans_keys_where";
const NOT_ON_A_MAC = ["ContextMenu"];
const OTHER = {
  walk: [
    { id: "step", words: "hubv2_keys_step", heard: "walk", chords: [{ key: "ArrowUp" }, { key: "ArrowDown" }] },
    { id: "ends", words: "hubv2_keys_ends", heard: "walk", chords: [{ key: "Home" }, { key: "End" }] },
    { id: "letters", words: "hubplans_keys_letters", heard: "walk", chords: [{ gesture: "letters" }] },
    { id: "show", words: "hubplans_keys_show", heard: "keyCommand", chords: [{ key: "Enter" }, { key: " " }] },
    { id: "into", words: "hubplans_keys_into", heard: "keyCommand", turns: true, chords: [{ key: "ArrowRight" }] },
    {
      id: "courses",
      words: "hubplans_keys_courses",
      heard: "keyCommand",
      told: true,
      turns: true,
      chords: [{ key: "ArrowRight" }]
    },
    { id: "follow", words: "hubplans_keys_follow", heard: "keyCommand", told: true, chords: [{ key: "Enter" }, { key: " " }] },
    { id: "back", words: "hubplans_keys_back", heard: "keyCommand", told: true, turns: true, chords: [{ key: "ArrowLeft" }] },
    { id: "out", words: "hubplans_keys_out", heard: "keyCommand", turns: true, chords: [{ key: "ArrowLeft" }, { key: "Escape" }] }
  ],
  item: [
    { id: "drag", words: "hubplans_keys_drag", heard: "pointer", manager: true, chords: [{ gesture: "drag" }] },
    {
      id: "menu",
      words: "hubv2_keys_menu",
      heard: "keyCommand",
      chords: [{ key: "F10", shift: true }, { key: "ContextMenu" }, { gesture: "rightclick" }]
    },
    { id: "undo", words: "hubplans_keys_undo", heard: "keyCommand", manager: true, chords: [{ key: "Z", mod: true }] }
  ],
  panes: [
    { id: "resize", words: "hubv2_keys_resize", heard: "keyWidth", chords: [{ key: "ArrowLeft" }, { key: "ArrowRight" }] },
    { id: "widest", words: "hubv2_keys_widest", heard: "keyWidth", chords: [{ key: "Home" }, { key: "End" }] },
    { id: "firstwidth", words: "hubv2_keys_firstwidth", heard: "Splitter", chords: [{ gesture: "doubleclick" }] },
    { id: "hide", words: "hubv2_keys_hide", heard: "Splitter", chords: [{ key: "Enter" }] },
    { id: "keys", words: "hubv2_keys", heard: "keyCommand", chords: [{ key: "?" }] }
  ]
};
const TURNED = { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" };
const actionRows = /* @__PURE__ */ __name(({ canmanage, canedit, courses }) => {
  const items = [
    { kind: "template", visible: true, canmanage },
    { kind: "competency", canmanage, canedit, at: 1, count: 3, inplan: true, putback: true, courses }
  ];
  return [TEMPLATE_ACTIONS, COMPETENCY_ACTIONS].flatMap((specs, index) => specs.flatMap((spec) => spec.shortcut && actionState(spec.id, items[index]) === "enabled" ? [{
    id: spec.id,
    words: spec.label,
    heard: "keyCommand",
    chords: [spec.shortcut, ...Object.values(EDITS).includes(spec.id) ? [{ gesture: "doubleclick" }] : []]
  }] : []));
}, "actionRows");
const keyGroups = /* @__PURE__ */ __name((viewer) => {
  const { canmanage, courses, mac, rtl, pointer } = viewer;
  const theirs = /* @__PURE__ */ __name((row, turns = false) => ({
    id: row.id,
    words: row.words,
    heard: row.heard,
    chords: row.chords.filter((chord) => "gesture" in chord ? pointer || chord.gesture === "letters" : !mac || !NOT_ON_A_MAC.includes(chord.key)).map((chord) => turns && rtl && "key" in chord ? { ...chord, key: TURNED[chord.key] ?? chord.key } : chord)
  }), "theirs");
  const other = Object.entries(OTHER).map(([id, rows]) => ({
    id,
    rows: rows.filter(({ manager, told }) => (!manager || canmanage) && (!told || courses !== "none")).map((row) => theirs(row, row.turns))
  }));
  return other.map(({ id, rows }) => ({
    id,
    words: id === "panes" ? "hubplans_keys_panes" : `hubv2_keys_group_${id}`,
    rows: [...id === "item" ? actionRows(viewer).map((row) => theirs(row)) : [], ...rows].filter(({ chords }) => chords.length > 0)
  }));
}, "keyGroups");
export {
  WHERE,
  keyGroups
};
//# sourceMappingURL=keys.dev.js.map
