var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the competencies in use are, for "See where it is used" of a branch and of a structure.
 *
 * The usage lens marks each competency with its own use and never with that of what is below it (lenses.ts), so a closed branch
 * whose uses are all further down reads as not used. What holds them is opened, as far as the panes can take: a structure may have
 * thousands in use, and those that stay closed are marked as the person opens them.
 *
 * @module     local_dimensions/hubv2/whereused
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { treeOrder } from "./bulk";
import { EXPAND_ALL_BOUND, visibleCount } from "./expandall";
import { usageOf } from "./insights";
import { ROOT, ancestors, isWithin } from "./tree";
const OPENED = 20;
const PLACE_BATCH = 50;
const PLACE_REQUESTS = 10;
const measureInUse = /* @__PURE__ */ __name((index, measure) => [measure, "courses", "templates", "plans"].find((one) => index?.answer.usage.some((row) => row[one] > 0)) ?? null, "measureInUse");
const usesIn = /* @__PURE__ */ __name(async (within, measure, index, host) => {
  const tree = host.tree();
  const found = treeOrder(tree).filter((id) => usageOf(index, id, measure) > 0 && (within === ROOT || isWithin(tree, id, within))).map((id) => ({ id, pathids: ancestors(tree, id) }));
  const unread = index.answer.usage.filter((row) => row[measure] > 0 && !tree.nodes[row.competencyid]).map((row) => row.competencyid).slice(0, PLACE_BATCH * PLACE_REQUESTS);
  while (unread.length > 0 && found.length < OPENED) {
    const batch = unread.splice(0, PLACE_BATCH);
    const answers = await host.read(batch);
    batch.forEach((id, index2) => {
      const pathids = answers[index2]?.found ? answers[index2].pathids ?? [] : null;
      if (pathids && (within === ROOT || pathids.includes(within))) {
        found.push({ id, pathids });
      }
    });
  }
  return found.slice(0, OPENED);
}, "usesIn");
const openUses = /* @__PURE__ */ __name(async (within, measure, host) => {
  let uses = [];
  for (const again of [false, true]) {
    const index = uses.length === 0 ? await host.insights(again) : null;
    uses = index ? await usesIn(within, measure, index, host) : uses;
  }
  if (uses.length === 0 && within !== ROOT) {
    host.openBranch(within);
  }
  const opened = /* @__PURE__ */ new Set();
  for (const { id, pathids } of uses) {
    if (visibleCount(host.tree()) >= EXPAND_ALL_BOUND) {
      break;
    }
    await host.open(id, pathids);
    opened.add(id);
  }
  return treeOrder(host.tree()).find((id) => opened.has(id)) ?? null;
}, "openUses");
export {
  OPENED,
  PLACE_BATCH,
  measureInUse,
  openUses
};
//# sourceMappingURL=whereused.dev.js.map
