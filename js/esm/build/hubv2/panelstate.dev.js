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
 * A hidden panel shows itself for as long as something lives only there: what fills it, a way back; the picks
 * only once they were asked for. It is hidden again after, and nothing of it is saved.
 *
 * Where the panes do not fit side by side the panel is a sheet (PanelSheet.tsx), drawn while it is up and at no other time: the
 * person's own choice to hide it says nothing there. What filled it as it went down waits to be gone back to (lowered()), or
 * "See the details" would open a list.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it. Where the map was left is kept beside it and never in React's state: it changes at every frame of a
 * pan, and the workspace would be drawn at each.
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
const lowered = /* @__PURE__ */ __name((content) => {
  const { filling, ways } = content;
  return filling === null ? content : { ...content, filling: null, ways: [...ways.filter((way) => way !== filling), filling], asked: void 0 };
}, "lowered");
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
const panelDrawn = /* @__PURE__ */ __name(({ stacked, sheet, hidden, filling, ways, asked }) => {
  if (stacked) {
    return sheet;
  }
  return !hidden || [filling, ...ways].some((what) => what !== null && (what !== "picks" || asked === true));
}, "panelDrawn");
const showsSelection = /* @__PURE__ */ __name((facts) => panelDrawn(facts) && facts.filling === null, "showsSelection");
const peekDrawn = /* @__PURE__ */ __name((stacked, picks, several = false, linking = false) => stacked && picks === 0 && !several && !linking, "peekDrawn");
let kept = null;
const keptView = /* @__PURE__ */ __name(() => kept ?? { folds: [], list: null, minimap: false, measure: "courses", expanded: false, narrow: null }, "keptView");
const keepView = /* @__PURE__ */ __name((view) => {
  kept = view;
}, "keepView");
const UNSAID = "columns";
let left = /* @__PURE__ */ new Map();
const mapLeft = /* @__PURE__ */ __name((frameworkid, shape = UNSAID) => {
  const one = shape === null ? void 0 : left.get(shape);
  return one?.frameworkid === frameworkid ? one : null;
}, "mapLeft");
const keepMapLeft = /* @__PURE__ */ __name((now) => {
  if (now === null || [...left.values()].some(({ frameworkid }) => frameworkid !== now.frameworkid)) {
    left = /* @__PURE__ */ new Map();
  }
  if (now) {
    left.set(now.shape ?? UNSAID, now);
  }
}, "keepMapLeft");
let stands = null;
const mapStood = /* @__PURE__ */ __name(() => stands, "mapStood");
const keepMapStood = /* @__PURE__ */ __name((now) => {
  stands = now;
}, "keepMapStood");
const toggleFold = /* @__PURE__ */ __name((folds, key) => folds.includes(key) ? folds.filter((other) => other !== key) : [...folds, key], "toggleFold");
export {
  PLAIN,
  afterPick,
  afterSelection,
  keepMapLeft,
  keepMapStood,
  keepView,
  keptView,
  leftLast,
  lowered,
  mapLeft,
  mapStood,
  opened,
  panelDrawn,
  peekDrawn,
  putAside,
  showsSelection,
  toggleFold,
  wentBack,
  withPicks,
  without
};
//# sourceMappingURL=panelstate.dev.js.map
