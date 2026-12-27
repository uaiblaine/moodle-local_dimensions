var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Opening the way to the ends of the relations a line stands for, when they are in closed branches.
 *
 * As many relations as a lens opens the uses of (whereused.ts), and of several no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { EXPAND_ALL_BOUND, visibleCount } from "./expandall";
import { drawnSet } from "./lenses";
import { readEnds } from "./lineends";
import { OPENED } from "./whereused";
const isFull = /* @__PURE__ */ __name((pairs, tree) => pairs.length > 1 && visibleCount(tree) >= EXPAND_ALL_BOUND, "isFull");
const openEnds = /* @__PURE__ */ __name(async (pairs, host) => {
  const first = pairs.slice(0, OPENED);
  const paths = new Map(first.flat().map((id) => [id, host.above(id)]));
  const unknown = [...paths].filter(([, path]) => path === null).map(([id]) => id);
  if (unknown.length > 0) {
    const answers = await host.read(unknown);
    unknown.forEach((id, index) => paths.set(id, answers[index]?.found ? answers[index].pathids ?? [] : null));
  }
  const tried = [];
  for (const pair of first) {
    if (isFull(pairs, host.tree())) {
      break;
    }
    tried.push(pair);
    for (const id of pair) {
      const path = paths.get(id);
      if (path) {
        await host.open(id, path);
      }
    }
  }
  const lost = [...new Set(tried.flat())].filter((id) => host.tree().nodes[id] === void 0);
  const { found, gone, unread } = await readEnds(lost, host.witness(), host.read);
  for (const [id, { pathids }] of found) {
    await host.open(id, pathids ?? []);
  }
  const drawn = drawnSet(host.tree());
  return { opened: first.filter((pair) => pair.every((id) => drawn.has(id))).length, gone, unread };
}, "openEnds");
export {
  isFull,
  openEnds
};
//# sourceMappingURL=linebranches.dev.js.map
