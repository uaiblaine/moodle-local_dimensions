var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * When a map is a large one: past it only the cards in sight are made (mapnodes.ts), and the view goes straight to where it is led
 * (motion.ts).
 *
 * One number for whatever is another matter on a large map: up to it a map has every card in the page, where the page's own search,
 * a screen reader and a test find each of them. A tree with more rows than that lays out only those in sight, and keeps every one
 * in the page (Outline.tsx).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapsize
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const MANY = 200;
const isMany = /* @__PURE__ */ __name((cards) => cards > MANY, "isMany");
export {
  MANY,
  isMany
};
//# sourceMappingURL=mapsize.dev.js.map
