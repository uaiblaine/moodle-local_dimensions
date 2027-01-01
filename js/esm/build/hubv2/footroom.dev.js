var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How much more of the map's foot will be covered once the whole tree is framed: the current card's toolbar comes there with a
 * small zoom (toolgroups.toolsAway()), and the tree framed without it would have its last cards under it.
 *
 * It is asked what zoom the whole comes to, or a map that never loses its cards' toolbars would be drawn smaller for one, and how
 * the foot of a wide map fills its lines with one more thing: where that finds room beside the others it takes nothing of the map.
 * To reserve a line that stays empty draws the map smaller than it can be, until it is framed once more.
 *
 * @module     local_dimensions/hubv2/footroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { opensOnCard, stepOf } from "./cardstep";
import { ZOOM, farRoom, fitOptions, isTight, toolsZoom } from "./toolgroups";
import { coveredFoot } from "./useframing";
import { HAIR } from "./viewportfeed";
const FAR_WIDTH = { fine: { bare: 216, opens: 280 }, coarse: { bare: 276, opens: 352 } };
const FAR_TIGHT = { fine: 112, coarse: 164 };
const GAP = 8;
const footHeight = /* @__PURE__ */ __name((parts, room) => {
  const lines = [];
  parts.forEach(({ width, height }) => {
    const line = lines[lines.length - 1];
    if (line && line.width + GAP + width <= room) {
      line.width += GAP + width;
      line.height = Math.max(line.height, height);
    } else {
      lines.push({ width, height });
    }
  });
  return Math.max(0, lines.reduce((sum, { height }) => sum + height + GAP, -GAP));
}, "footHeight");
const wholeZoom = /* @__PURE__ */ __name((boxes, map) => {
  if (boxes.length === 0) {
    return 1;
  }
  const [left, top] = [Math.min(...boxes.map(({ x }) => x)), Math.min(...boxes.map(({ y }) => y))];
  const right = Math.max(...boxes.map(({ x, width }) => x + width));
  const bottom = Math.max(...boxes.map(({ y, height }) => y + height));
  const { padding } = fitOptions(map.foot, null, map.margin, map.head, map.heads);
  const sides = Object.fromEntries(Object.entries(padding).map(([side, value]) => [side, parseInt(value, 10)]));
  return Math.min(
    1,
    (map.width - sides.left - sides.right) / (right - left),
    (map.height - sides.top - sides.bottom) / (bottom - top)
  );
}, "wholeZoom");
const peekRoom = /* @__PURE__ */ __name((height, low, onmap) => low && onmap ? 0 : height, "peekRoom");
const isPastMap = /* @__PURE__ */ __name((zoom, boxes, map) => zoom <= ZOOM.min + HAIR && wholeZoom(boxes, { ...map, heads: false }) + HAIR < ZOOM.min, "isPastMap");
const farWidth = /* @__PURE__ */ __name((tight, opens, coarse) => {
  const pointer = coarse ? "coarse" : "fine";
  return tight ? FAR_TIGHT[pointer] : FAR_WIDTH[pointer][opens ? "opens" : "bare"];
}, "farWidth");
const comingRoom = /* @__PURE__ */ __name((canvas, boxes, facts) => {
  const { comes, away, opens, stacked, low, coarse } = facts;
  if (!comes || away || stacked) {
    return farRoom(comes && !away, low);
  }
  const foot = canvas?.querySelector(".local-dimensions-hubv2-mapfoot");
  if (!canvas || !foot) {
    return 0;
  }
  const map = { width: canvas.clientWidth, height: canvas.clientHeight, foot: coveredFoot(canvas) };
  const zoom = wholeZoom(Object.values(boxes), map);
  if (zoom >= toolsZoom(false, coarse)) {
    return 0;
  }
  const toolbar = {
    width: farWidth(isTight(low, map.width), opens && !opensOnCard(stepOf(zoom), coarse), coarse),
    height: farRoom(true, false, coarse) - GAP
  };
  const [own, ...rest] = [...foot.children].map((part) => part.getBoundingClientRect());
  return footHeight([own, toolbar, ...rest], foot.clientWidth) - footHeight([own, ...rest], foot.clientWidth);
}, "comingRoom");
export {
  FAR_TIGHT,
  FAR_WIDTH,
  comingRoom,
  footHeight,
  isPastMap,
  peekRoom,
  wholeZoom
};
//# sourceMappingURL=footroom.dev.js.map
