var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Opening the way to the ends of the relations a line stands for, when they are in closed branches.
 *
 * As many relations as a lens opens the uses of (whereused.ts), and no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { EXPAND_ALL_BOUND, visibleCount } from "./expandall";
import { OPENED } from "./whereused";
const openEnds = /* @__PURE__ */ __name(async (pairs, host) => {
  const first = pairs.slice(0, OPENED);
  const paths = new Map(first.flat().map((id) => [id, host.above(id)]));
  const unknown = [...paths].filter(([, path]) => path === null).map(([id]) => id);
  if (unknown.length > 0) {
    const answers = await host.read(unknown);
    unknown.forEach((id, index) => paths.set(id, answers[index]?.found ? answers[index].pathids ?? [] : null));
  }
  for (const [index, pair] of first.entries()) {
    if (visibleCount(host.tree()) >= EXPAND_ALL_BOUND) {
      return index;
    }
    for (const id of pair) {
      const path = paths.get(id);
      if (path) {
        await host.open(id, path);
      }
    }
  }
  return first.length;
}, "openEnds");
export {
  openEnds
};
//# sourceMappingURL=linebranches.dev.js.map
