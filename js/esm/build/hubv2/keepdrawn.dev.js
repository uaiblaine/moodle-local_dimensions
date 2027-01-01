var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which cards of a large map stay in the page wherever the map stands: those that something goes on from. A card that left the page
 * takes the focus with it, the map's one Tab stop, the finger that is on it, or what its menu hangs from.
 *
 * Whatever has to be there while it is out of sight joins this list; everything else finds a card by its box (graph.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/keepdrawn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { competencyKey, parentKey } from "./graph";
import { ROOT } from "./tree";
const keepDrawn = /* @__PURE__ */ __name(({ stop, last, fingers, current, menu, first }) => /* @__PURE__ */ new Set([
  stop,
  parentKey(current ?? ROOT),
  ...last === null ? [] : [last],
  ...fingers.keys(),
  ...menu === null ? [] : [parentKey(menu)],
  ...first === null ? [] : [competencyKey(first)]
]), "keepDrawn");
export {
  keepDrawn
};
//# sourceMappingURL=keepdrawn.dev.js.map
