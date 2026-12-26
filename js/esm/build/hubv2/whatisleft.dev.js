var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is left of some competencies after core refused something about them all: a set is refused whole when one of them is gone.
 *
 * The service that reads a competency gives one answer for one that is not there and for one the viewer may not read, so one is
 * gone only when something else of the structure was read. When none of them was, the structure's first page decides; when that
 * says nothing either, nothing is known, and nothing may be taken out of the tree for it.
 *
 * Pure: the two readings are given to it.
 *
 * @module     local_dimensions/hubv2/whatisleft
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const LOOK_BATCH = 50;
const whatIsLeft = /* @__PURE__ */ __name(async (ids, read, anything) => {
  const fresh = [];
  const gone = [];
  for (let start = 0; start < ids.length; start += LOOK_BATCH) {
    const batch = ids.slice(start, start + LOOK_BATCH);
    (await read(batch)).forEach(({ found, node }, index) => {
      if (found && node) {
        fresh.push(node);
      } else {
        gone.push(batch[index]);
      }
    });
  }
  const readable = fresh.length > 0 || await anything().catch(() => false);
  return readable ? { fresh, gone } : null;
}, "whatIsLeft");
export {
  LOOK_BATCH,
  whatIsLeft
};
//# sourceMappingURL=whatisleft.dev.js.map
