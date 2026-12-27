var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a finger's drag on the peek, or on the head of the panel's sheet, comes to: the sheet rises, goes down, or stays.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/sheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const SLOP = 8;
const UP = 24;
const DOWN = 64;
const FLICK = { way: 16, speed: 0.5 };
const endOf = /* @__PURE__ */ __name(({ from, dy, dt }) => {
  if (from === "peek") {
    return dy <= -UP ? "rises" : "stays";
  }
  return dy >= DOWN || dy >= FLICK.way && dy > FLICK.speed * dt ? "falls" : "stays";
}, "endOf");
export {
  SLOP,
  endOf
};
//# sourceMappingURL=sheetdrag.dev.js.map
