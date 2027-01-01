var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What each item shows while a rule is simulated, in the place of what the rules lens says of it: a sign (SimSign.tsx), a look, and
 * how far its own rule is; what the legend counts; and what a press on it does, by the pointer.
 *
 * What a child gives is read from the rule its parent is judged by (simulation.partOf()) and not from the lens's answer: with two
 * readings a card could say three points where its parent counted two.
 *
 * The chain stops at a parent only once something of it is done: one that is set to do nothing stops it from the start, but there
 * is no chain there yet.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { MARK_CLASSES, MARK_REACH, childLine, givenWords } from "./lenses";
import { cardWords, isLacking, stateWords } from "./simwords";
import { fill, fillObject } from "./strings";
import { ROOT } from "./tree";
const stopsIn = /* @__PURE__ */ __name((sim) => new Set(sim.touched.filter((id) => sim.standingOf(id)?.stops)), "stopsIn");
const signIn = /* @__PURE__ */ __name((sim, stops, id) => {
  if (sim.marked.has(id)) {
    return "marked";
  }
  if (sim.byrule.has(id)) {
    return "byrule";
  }
  const standing = sim.standingOf(id);
  const waits = standing !== null && isLacking(standing) ? "lacks" : "open";
  return stops ? "stops" : waits;
}, "signIn");
const signOf = /* @__PURE__ */ __name((sim, id) => signIn(sim, sim.touched.includes(id) && sim.standingOf(id)?.stops === true, id), "signOf");
const lookOf = /* @__PURE__ */ __name((sign, standing, part) => {
  if (sign === "marked" || sign === "byrule") {
    return "done";
  }
  if (sign === "stops") {
    return "stops";
  }
  if (standing) {
    return standing.state === "never" ? "cannotfire" : "ruled";
  }
  return part ? "counted" : "quiet";
}, "lookOf");
const STATES = {
  marked: "hubv2_sim_ismarked",
  byrule: "hubv2_sim_isdone",
  stops: "hubv2_sim_stopshere",
  lacks: "",
  open: ""
};
const givenSaid = /* @__PURE__ */ __name(({ labels, nameOf, parentOf }, { points, required }, id) => {
  const name = nameOf(parentOf(id) ?? ROOT);
  return points === null ? fill(labels.hubv2_lens_rule_countedsaid, name) : fillObject(labels.hubv2_lens_rule_childsaid, { points: childLine(labels, { points, required }), name });
}, "givenSaid");
const markOf = /* @__PURE__ */ __name((context, sim, stops, id) => {
  const { labels } = context;
  const [standing, part, sign] = [sim.standingOf(id), sim.partOf(id), signIn(sim, stops, id)];
  const look = lookOf(sign, standing, part);
  const own = standing && cardWords(labels, standing);
  const given = part && givenWords(
    labels,
    part.points === null ? void 0 : { points: part.points, required: part.required },
    standing !== null
  );
  const line = [...own?.line ?? [], ...given?.line ?? []].join(" \xB7 ");
  const state = STATES[sign] === "" ? [] : [labels[STATES[sign]]];
  return {
    className: MARK_CLASSES[look],
    reach: MARK_REACH[look],
    icon: "",
    line,
    full: [...own?.line ?? [], ...given?.full ?? []].join(" \xB7 "),
    // Whoever goes down a branch to see what is marked hears that before the numbers.
    said: [...state, ...standing ? stateWords(labels, standing) : [], ...part ? [givenSaid(context, part, id)] : []].join(", "),
    meta: { text: own ? own.lead : line, icon: "", dashed: false, sign, kept: own?.kept ?? "" },
    ...standing ? { ruled: true } : {}
  };
}, "markOf");
const simMarks = /* @__PURE__ */ __name((context, sim, ids) => {
  const stops = stopsIn(sim);
  return new Map(ids.map((id) => [id, markOf(context, sim, stops.has(id), id)]));
}, "simMarks");
const flowsUp = /* @__PURE__ */ __name((sim, id) => sim.isDone(id) && sim.partOf(id) !== null, "flowsUp");
const simEntries = /* @__PURE__ */ __name((labels, sim, never) => {
  const lacks = sim.touched.map(sim.standingOf).filter((standing) => standing && !standing.marked && isLacking(standing)).length;
  const signs = [
    ["marked", labels.hubv2_sim_entry_marked, sim.marked.size],
    ["byrule", labels.hubv2_sim_entry_byrule, sim.byrule.size],
    ["stops", labels.hubv2_sim_entry_stops, stopsIn(sim).size],
    ...lacks > 0 ? [["lacks", labels.hubv2_sim_card_lacks, lacks]] : []
  ];
  return [
    ...signs.map(([sign, label, count]) => ({ key: sign, swatch: "", reach: 0, line: null, label, count, row: null, sign })),
    // It has no sign of its own: it is told by its card, as in the lens.
    ...never > 0 ? [{
      key: "cannotfire",
      swatch: MARK_CLASSES.cannotfire,
      reach: MARK_REACH.cannotfire,
      line: null,
      label: labels.hubv2_lens_rule_cannotfire,
      count: never,
      row: null
    }] : []
  ];
}, "simEntries");
const simLooks = /* @__PURE__ */ __name((labels, { marked, byrule }) => {
  const refused = { look: "refused", words: labels.hubv2_sim_structure, said: labels.hubv2_sim_structure };
  const open = { look: "open", words: labels.hubv2_sim_press, said: "" };
  const taken = { look: "told", words: labels.hubv2_sim_unpress, said: "" };
  const completed = { look: "told", words: labels.hubv2_sim_already, said: "" };
  return (id) => {
    if (id === ROOT) {
      return refused;
    }
    if (marked.has(id)) {
      return taken;
    }
    return byrule.has(id) ? completed : open;
  };
}, "simLooks");
export {
  flowsUp,
  signOf,
  simEntries,
  simLooks,
  simMarks,
  stopsIn
};
//# sourceMappingURL=simmarks.dev.js.map
