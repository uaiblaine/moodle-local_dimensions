var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the copy that follows the pointer stands while a row is dragged.
 *
 * It keeps off the pointer, on the side the text runs to, so the row under it stays readable; near an edge of the window it
 * turns to the other side, or above.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/hubv2/ghostplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const GHOST_BESIDE = 14;
const GHOST_BELOW = 10;
const along = /* @__PURE__ */ __name((pointer, gap, length, view, backwards) => {
  const sides = [pointer + gap, pointer - gap - length];
  const fitting = (backwards ? sides.reverse() : sides).find((start) => start >= 0 && start + length <= view);
  return fitting ?? Math.max(0, Math.min(sides[0], view - length));
}, "along");
const ghostPlace = /* @__PURE__ */ __name((pointer, size, view, rtl) => ({
  left: along(pointer.x, GHOST_BESIDE, size.width, view.width, rtl),
  top: along(pointer.y, GHOST_BELOW, size.height, view.height, false)
}), "ghostPlace");
export {
  GHOST_BELOW,
  GHOST_BESIDE,
  ghostPlace
};
//# sourceMappingURL=ghostplace.dev.js.map
