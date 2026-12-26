var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker, a lens's list or the list of the picks, and what is selected is then not
 * described. Once something is selected the panel describes it, with the way back over its name, or what fills it stays, or it
 * ends: AFTER says which, for each of them. More than one can be gone back to; the one left last is offered.
 *
 * The picks fill the panel that would describe what is selected (withPicks()), and nobody asked for that: so they take the place
 * of nothing that a press opened, but wait behind it, and they open no panel that a person hid.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a way back, a move in progress; the picks
 * only once they were asked for. It is hidden again after, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const PLAIN = { filling: null, ways: [], trail: null };
const AFTER = {
  // A structure is mended finding by finding, looking at others meanwhile: only its own cross and button end it.
  checker: { led: "stays", chosen: "back", followed: "stays", displaced: "back" },
  list: { led: "back", chosen: "ends", followed: "ends", displaced: "ends" },
  // They end with the last of them, never by what the person looks at meanwhile.
  picks: { led: "back", chosen: "back", followed: "stays", displaced: "waits" }
};
const withPicks = /* @__PURE__ */ __name((content, some) => {
  if (some) {
    return content.filling === null && !content.ways.includes("picks") ? { ...content, filling: "picks" } : content;
  }
  return content.asked ? { ...without(content, "picks"), asked: void 0 } : without(content, "picks");
}, "withPicks");
const waiting = /* @__PURE__ */ __name(({ filling, ways }, some) => some && filling !== null && filling !== "picks" && !ways.includes("picks"), "waiting");
const waysAfter = /* @__PURE__ */ __name(({ filling, ways }, cause) => [
  ...ways.filter((way) => AFTER[way][cause] !== "ends"),
  ...filling !== null && AFTER[filling][cause] === "back" ? [filling] : []
], "waysAfter");
const afterSelection = /* @__PURE__ */ __name((content, cause, some = false) => {
  const behind = waiting(content, some) && AFTER.picks[cause] === "back" ? ["picks"] : [];
  const ways = [...behind, ...waysAfter(content, cause)];
  const filling = content.filling !== null && AFTER[content.filling][cause] === "stays" ? content.filling : null;
  return { ...content, filling, ways, trail: ways.includes("list") ? content.trail : null };
}, "afterSelection");
const afterPick = /* @__PURE__ */ __name((content) => ({ ...content, ways: content.ways.filter((way) => way !== "picks") }), "afterPick");
const putAside = /* @__PURE__ */ __name((content) => ({ ...content, filling: null, ways: [...content.ways.filter((way) => way !== "picks"), "picks"], asked: void 0 }), "putAside");
const opened = /* @__PURE__ */ __name((content, filling) => {
  const ways = content.filling === filling ? content.ways : waysAfter(content, "displaced");
  return { ...content, filling, ways: ways.filter((way) => way !== filling), trail: null };
}, "opened");
const wentBack = /* @__PURE__ */ __name((content, filling) => ({ ...opened(content, filling), trail: filling === "list" ? content.trail : null }), "wentBack");
const without = /* @__PURE__ */ __name((content, over) => {
  if (content.filling !== over && !content.ways.includes(over)) {
    return content;
  }
  return {
    ...content,
    filling: content.filling === over ? null : content.filling,
    ways: content.ways.filter((way) => way !== over),
    trail: over === "list" ? null : content.trail
  };
}, "without");
const leftLast = /* @__PURE__ */ __name(({ filling, ways }) => filling === null ? ways.at(-1) ?? null : null, "leftLast");
const panelDrawn = /* @__PURE__ */ __name(({ stacked, hidden, moving, filling, ways, asked }) => stacked || !hidden || moving || [filling, ...ways].some((what) => what !== null && (what !== "picks" || asked === true)), "panelDrawn");
const showsSelection = /* @__PURE__ */ __name((facts) => panelDrawn(facts) && facts.filling === null, "showsSelection");
let kept = null;
const keptView = /* @__PURE__ */ __name(() => kept ?? { folds: [], list: null, minimap: false, measure: "courses", expanded: false }, "keptView");
const keepView = /* @__PURE__ */ __name((view) => {
  kept = view;
}, "keepView");
const toggleFold = /* @__PURE__ */ __name((folds, key) => folds.includes(key) ? folds.filter((other) => other !== key) : [...folds, key], "toggleFold");
export {
  PLAIN,
  afterPick,
  afterSelection,
  keepView,
  keptView,
  leftLast,
  opened,
  panelDrawn,
  putAside,
  showsSelection,
  toggleFold,
  wentBack,
  withPicks,
  without
};
//# sourceMappingURL=panelstate.dev.js.map
