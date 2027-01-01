var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isWithin } from "./tree";
const placesIn = /* @__PURE__ */ __name((tree) => ({
  /**
   * The parent of a competency.
   *
   * @param {number} id The competency.
   * @returns {number|null} It, null for one the tree does not hold.
   */
  parentOf: /* @__PURE__ */ __name((id) => tree.nodes[id]?.parentid ?? null, "parentOf"),
  /**
   * Whether a competency is in the branch of another.
   *
   * @param {number} id The competency.
   * @param {number} above The other.
   * @returns {boolean} Whether it is.
   */
  inside: /* @__PURE__ */ __name((id, above) => isWithin(tree, id, above), "inside")
}), "placesIn");
const linkView = /* @__PURE__ */ __name((linking, stacked, panes, room) => {
  if (!linking) {
    return { place: null, head: 0, lower: void 0, stays: stacked, pressed: { outline: false, map: false } };
  }
  const over = panes.outline ? "strip" : "map";
  const place = stacked || !panes.map ? "foot" : over;
  return {
    place,
    head: place === "map" ? room : 0,
    lower: place === "strip" ? `${room}px` : void 0,
    stays: stacked || place === "strip",
    pressed: { outline: panes.outline, map: panes.map }
  };
}, "linkView");
const pairsRead = /* @__PURE__ */ __name((index) => index?.pairs ?? null, "pairsRead");
const linkNote = /* @__PURE__ */ __name(({ relates, status, known, waits, many, board = false }) => {
  if (relates && status === "failed") {
    return "unread";
  }
  if (waits) {
    return "waits";
  }
  if (relates && !known) {
    return "reading";
  }
  const some = board ? "board" : "many";
  return relates && many ? some : null;
}, "linkNote");
export {
  linkNote,
  linkView,
  pairsRead,
  placesIn
};
//# sourceMappingURL=linkview.dev.js.map
