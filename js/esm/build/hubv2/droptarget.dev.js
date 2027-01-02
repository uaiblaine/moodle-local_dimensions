var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where a dragged row would land, from the row and the part of it the pointer is on.
 *
 * A row's top is before it, its middle inside it, its bottom after it. Under the last row of an open
 * branch "after" can mean after that row or after any of its ancestors: the level starts at the row's own when the pointer
 * gets there and climbs one for each 16 pixels it then travels towards the start, wherever the row was taken hold of.
 *
 * A target is a place to ask for, never a promise: moves.ts reads the branch again before anything is sent.
 *
 * Pure: the caller measures the rows and mirrors the distances where the text runs from right to left.
 *
 * @module     local_dimensions/hubv2/droptarget
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { parentKey } from "./graph";
import { ROOT, ancestors, childrenOf, isWithin } from "./tree";
const TOP_UNTIL = 0.3;
const BOTTOM_FROM = 0.7;
const CLIMB = 16;
const DWELL_MS = 600;
const EDGE_ZONE = 32;
const EDGE_STEP = 10;
const EDGE_EVERY = 30;
const EDGE_WAIT = 250;
const EDGE_PULL = 18;
const FIRST_LEVEL = 2;
const zoneOf = /* @__PURE__ */ __name((ratio) => {
  if (ratio < TOP_UNTIL) {
    return "top";
  }
  return ratio < BOTTOM_FROM ? "middle" : "bottom";
}, "zoneOf");
const pointAt = /* @__PURE__ */ __name((gap, row, ratio, inset) => {
  if (zoneOf(ratio) !== "bottom") {
    return { gap: null, pointed: { row, ratio, climb: 0 } };
  }
  const kept = gap && gap.row === row ? gap : { row, inset };
  return { gap: kept, pointed: { row, ratio, climb: kept.inset - inset } };
}, "pointAt");
const lastOf = /* @__PURE__ */ __name((ids, source) => ids.filter((id) => id !== source).pop() ?? null, "lastOf");
const under = /* @__PURE__ */ __name(({ rows, tree, source }, parent, after, line) => {
  if (parent !== ROOT && isWithin(tree, parent, source)) {
    return { kind: "refused" };
  }
  const branch = tree.branches[parent] ?? { ids: [], total: 0 };
  const others = branch.ids.filter((id) => id !== source);
  const own = branch.ids.indexOf(source);
  const total = branch.total - (own < 0 ? 0 : 1);
  const position = after === "last" ? total : others.indexOf(after ?? source) + 1;
  if (position === own) {
    return { kind: "same" };
  }
  const inside = rows.findIndex((row) => row.key === parentKey(parent));
  const known = tree.branches[parent] ? total : childrenOf(tree, parent);
  return {
    kind: "place",
    place: after === "last" ? { parent, position: after, after: others[total - 1] ?? null, before: null } : { parent, position, after, before: others[position] ?? null },
    line,
    inside: inside < 0 ? null : inside,
    total: known === null ? null : known + 1
  };
}, "under");
const onCompetency = /* @__PURE__ */ __name((scene, index, zone, climb) => {
  const { rows, tree, source } = scene;
  const { id, level } = rows[index];
  const lowest = rows[index + 1]?.level ?? FIRST_LEVEL;
  const isopen = lowest > level;
  if (id === source && (zone !== "bottom" || isopen)) {
    return { kind: "same" };
  }
  if (zone === "middle") {
    return under(scene, id, "last", null);
  }
  if (zone === "top") {
    const parent = tree.nodes[id].parentid;
    const siblings = tree.branches[parent].ids;
    return under(scene, parent, lastOf(siblings.slice(0, siblings.indexOf(id)), source), { row: index - 1, level });
  }
  if (isopen) {
    return under(scene, id, null, { row: index, level: level + 1 });
  }
  const reached = Math.min(level, Math.max(lowest, level - Math.floor(climb / CLIMB)));
  const after = [...ancestors(tree, id), id][reached - FIRST_LEVEL];
  return after === source ? { kind: "same" } : under(scene, tree.nodes[after].parentid, after, { row: index, level: reached });
}, "onCompetency");
const dropTarget = /* @__PURE__ */ __name((rows, tree, source, pointed) => {
  const scene = { rows, tree, source };
  if (pointed === "below") {
    return under(scene, ROOT, "last", null);
  }
  const row = pointed && rows[pointed.row];
  if (!row) {
    return { kind: "none" };
  }
  const zone = zoneOf(pointed.ratio);
  if (row.kind === "competency") {
    return onCompetency(scene, pointed.row, zone, pointed.climb);
  }
  if (row.kind === "more") {
    if (!tree.branches[row.id]) {
      return { kind: "none" };
    }
    return under(scene, row.id, lastOf(tree.branches[row.id].ids, source), { row: pointed.row - 1, level: row.level });
  }
  return zone === "bottom" ? under(scene, ROOT, null, { row: 0, level: FIRST_LEVEL }) : under(scene, ROOT, "last", null);
}, "dropTarget");
const flatTarget = /* @__PURE__ */ __name((ids, source, pointed) => {
  const own = ids.indexOf(source);
  if (pointed === null || own < 0) {
    return { kind: "none" };
  }
  const slot = pointed === "below" ? ids.length : pointed.row + (pointed.ratio < 0.5 ? 0 : 1);
  if (slot === own || slot === own + 1) {
    return { kind: "same" };
  }
  const position = slot > own ? slot - 1 : slot;
  return {
    kind: "place",
    place: { parent: ROOT, position, after: ids[slot - 1] ?? null, before: ids[slot] ?? null },
    line: { row: slot - 1, level: FIRST_LEVEL },
    inside: null,
    total: ids.length
  };
}, "flatTarget");
const cueOf = /* @__PURE__ */ __name((rows, place) => {
  const inside = rows.findIndex((row2) => row2.key === parentKey(place.parent));
  const cue = { line: null, inside: inside < 0 ? null : inside };
  if (place.position === "last" || inside < 0) {
    return cue;
  }
  const { level } = rows[inside];
  if (place.after === null) {
    return { ...cue, line: { row: inside, level: level + 1 } };
  }
  let row = rows.findIndex((other) => other.kind === "competency" && other.id === place.after);
  if (row < 0) {
    return cue;
  }
  while (rows[row + 1]?.level > level + 1) {
    row++;
  }
  return { ...cue, line: { row, level: level + 1 } };
}, "cueOf");
const opensOnRest = /* @__PURE__ */ __name((rows, tree, source, pointed) => {
  const row = pointed === null || pointed === "below" ? void 0 : rows[pointed.row];
  if (!row || pointed === null || pointed === "below" || row.kind === "framework" || isWithin(tree, row.id, source)) {
    return null;
  }
  if (row.kind === "more") {
    return { kind: "more", parent: row.id };
  }
  return row.expandable && !row.expanded && zoneOf(pointed.ratio) === "middle" ? { kind: "open", parent: row.id } : null;
}, "opensOnRest");
const edgeStep = /* @__PURE__ */ __name((y, top, bottom) => {
  const above = top + EDGE_ZONE - y;
  const below = y - (bottom - EDGE_ZONE);
  if (above <= 0 && below <= 0) {
    return 0;
  }
  return above > below ? -EDGE_STEP : EDGE_STEP;
}, "edgeStep");
const meansEdge = /* @__PURE__ */ __name((been, y, top, bottom) => {
  const step = edgeStep(y, top, bottom);
  return step !== 0 && (step > 0 ? y - been.high : been.low - y) >= EDGE_PULL;
}, "meansEdge");
export {
  CLIMB,
  DWELL_MS,
  EDGE_EVERY,
  EDGE_PULL,
  EDGE_STEP,
  EDGE_WAIT,
  EDGE_ZONE,
  cueOf,
  dropTarget,
  edgeStep,
  flatTarget,
  meansEdge,
  opensOnRest,
  pointAt
};
//# sourceMappingURL=droptarget.dev.js.map
