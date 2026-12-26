var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is known of a parent just before a competency is added under it.
 *
 * Core resets the parent's rule on every creation, without a word, and another manager may have set one since the tree was read. A
 * parent that is not there cannot be added under: core's form would offer the top level in its place. The reading service gives one
 * answer for a competency that is gone and for one whose structure may no longer be read, so the structure's first competency is
 * asked for in the same request: only when that comes back is the parent gone, and may leave the tree.
 *
 * Pure: the reading is given to it.
 *
 * @module     local_dimensions/hubv2/addunder
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ROOT } from "./tree";
const askUnder = /* @__PURE__ */ __name((parent) => ({ nodes: [parent], pages: [{ parent: ROOT, from: 0, count: 1 }] }), "askUnder");
const addUnder = /* @__PURE__ */ __name(({ nodes: [answer], pages }) => {
  if (answer.found && answer.node) {
    return answer.node.ruletype ? { kind: "ask", name: answer.node.shortname } : { kind: "go" };
  }
  return pages.some((page) => page.total > 0) ? { kind: "gone" } : { kind: "unread" };
}, "addUnder");
export {
  addUnder,
  askUnder
};
//# sourceMappingURL=addunder.dev.js.map
