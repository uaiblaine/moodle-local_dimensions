var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where a block of competencies goes when several are moved to one place, and how many of core's calls that takes.
 *
 * They land one after another, in the tree's order: the first at the place asked for and each next one right after the one before
 * it, which holds though somebody else changes the branch meanwhile (moves.resolvePlace()). The places are counted without any of
 * the ones that move, wherever they stand. At the end those that are under the parent already stay where they are; at a place none
 * does, or the block would be broken.
 *
 * Core has no "put it at place N" (movesteps.ts), so a place far from the end of a long branch costs a call for each step, for each
 * of them. That is the one limit a position for several has.
 *
 * Pure: Jest pins the number of calls against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/blockplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { atTheEnd } from "./movesteps";
const CALLS_SLOW = 50;
const CALLS_MAX = 500;
const among = /* @__PURE__ */ __name((place, own) => own.reduce((at, index) => index <= at ? at + 1 : at, place), "among");
const blockCalls = /* @__PURE__ */ __name((branch, ids, position) => {
  const inside = new Set(branch.own.map(({ id }) => id));
  if (position === "last") {
    return ids.filter((id) => !inside.has(id)).length;
  }
  const row = Array.from({ length: branch.total }, () => 0);
  branch.own.forEach(({ id, index }) => {
    row[index] = id;
  });
  let after = position === 0 ? -1 : among(position - 1, branch.own.map(({ index }) => index).sort((a, b) => a - b));
  let calls = 0;
  ids.forEach((id) => {
    const from = row.indexOf(id);
    if (from >= 0) {
      row.splice(from, 1);
      after -= from <= after ? 1 : 0;
    }
    const start = from >= 0 ? from : row.length;
    after++;
    calls += Math.abs(start - after) + (from >= 0 ? 0 : 1);
    row.splice(after, 0, id);
  });
  return calls;
}, "blockCalls");
const nextPlace = /* @__PURE__ */ __name((place, before, nth) => {
  if (place.position === "last") {
    return atTheEnd(place.parent);
  }
  return before === null ? place : { ...place, position: place.position + nth, after: before };
}, "nextPlace");
export {
  CALLS_MAX,
  CALLS_SLOW,
  among,
  blockCalls,
  nextPlace
};
//# sourceMappingURL=blockplace.dev.js.map
