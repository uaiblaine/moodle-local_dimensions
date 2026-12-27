var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The relations made in this visit, the newest first, so that a wrong one is undone some pairs later: with their branches closed
 * nothing on the map tells one from another. They are kept with the names they were made with, and in memory alone.
 *
 * One is in it when the write itself made it: of a pair that was there, or that nobody answered for, nothing says whose it is. What
 * was undone goes, wherever it was undone, and comes back when that is undone too. What was read since it was made wins over it: a
 * pair a colleague undid is none any more, though this visit made it, and a press on the two relates them anew.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/madepairs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { currentFirst, pairName, pairOf, relatedOf } from "./relationlines";
const madeSince = /* @__PURE__ */ __name((made, pairs, id = null) => {
  const read = new Set(pairs.map((pair) => pairName(...pair)));
  const left = made.filter(({ pair }) => id !== null && !pair.includes(id) || read.has(pairName(...pair)));
  return left.length === made.length ? made : left;
}, "madeSince");
const madeAfter = /* @__PURE__ */ __name((all, { a, b, names = {} }, end) => {
  const { kind } = end;
  if (kind === "gone") {
    return all.filter(({ pair }) => !pair.some((id) => end.gone.includes(id)));
  }
  const made = "after" in end ? madeSince(all, end.after.map((item) => pairOf(a, item.id)), a) : all;
  const without = made.filter(({ pair }) => pairName(...pair) !== pairName(a, b));
  if (kind === "made" && end.undo) {
    return [{ pair: pairOf(a, b), names }, ...without];
  }
  return (kind === "undone" || kind === "notthere") && without.length !== made.length ? without : made;
}, "madeAfter");
const undoOf = /* @__PURE__ */ __name((made, pair, current) => {
  const [a, b] = currentFirst(pair, current);
  return { a, b, on: false, names: made.find((other) => pairName(...other.pair) === pairName(...pair))?.names };
}, "undoOf");
const partnersOf = /* @__PURE__ */ __name((id, facts, made) => /* @__PURE__ */ new Set([...relatedOf(id, facts), ...made.map(({ pair }) => pair).filter((pair) => pair.includes(id)).map(([one, other]) => one === id ? other : one)]), "partnersOf");
export {
  madeAfter,
  madeSince,
  partnersOf,
  undoOf
};
//# sourceMappingURL=madepairs.dev.js.map
