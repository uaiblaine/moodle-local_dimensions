var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Picking by area on the map: which press begins a rectangle, how far it goes before it is one, and which cards it touches.
 *
 * The rectangle is the plugin's. React Flow's own unselects the current card first, which here would move what the panel
 * describes, and reports each card it catches as selected.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/areapick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { withinReach } from "./gestures";
import { CARD, competencyOf } from "./graph";
const startsArea = /* @__PURE__ */ __name(({ pointer, button, shift, other, tool, may, onmap }) => may && onmap && pointer !== "touch" && button === 0 && !other && (tool || shift), "startsArea");
const travelled = /* @__PURE__ */ __name((from, to) => !withinReach(from, to), "travelled");
const rectOf = /* @__PURE__ */ __name((from, to) => ({
  x: Math.min(from.x, to.x),
  y: Math.min(from.y, to.y),
  width: Math.abs(to.x - from.x),
  height: Math.abs(to.y - from.y)
}), "rectOf");
const heldTo = /* @__PURE__ */ __name((point, box) => ({
  x: Math.min(Math.max(point.x, box.left), box.right),
  y: Math.min(Math.max(point.y, box.top), box.bottom)
}), "heldTo");
const caught = /* @__PURE__ */ __name((rect, positions, viewport) => {
  const [left, top] = [(rect.x - viewport.x) / viewport.zoom, (rect.y - viewport.y) / viewport.zoom];
  const [right, bottom] = [left + rect.width / viewport.zoom, top + rect.height / viewport.zoom];
  return Object.entries(positions).flatMap(([key, { x, y }]) => {
    const id = competencyOf(key);
    return id !== null && x <= right && x + CARD.width >= left && y <= bottom && y + CARD.height >= top ? [id] : [];
  });
}, "caught");
export {
  caught,
  heldTo,
  rectOf,
  startsArea,
  travelled
};
//# sourceMappingURL=areapick.dev.js.map
