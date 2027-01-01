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
const SIGN_STANDS = 9;
const withOver = /* @__PURE__ */ __name((box, over) => over === 0 ? box : { ...box, y: box.y - over, height: box.height + over }, "withOver");
const liesOver = /* @__PURE__ */ __name(({ place, head, pressed }, foot, simulating) => {
  const covered = place === "foot" && pressed.map ? foot : head;
  if (covered <= 0) {
    return null;
  }
  return simulating ? "marks" : "pairs";
}, "liesOver");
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
  SIGN_STANDS,
  liesOver,
  linkNote,
  linkView,
  pairsRead,
  placesIn,
  withOver
};
//# sourceMappingURL=linkview.dev.js.map
