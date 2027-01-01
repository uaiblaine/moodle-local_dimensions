var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The shape of a relation's line between two cards of the map.
 *
 * It knows boxes and nothing of the tree, so whatever places the cards can hand it theirs. The line passes under the cards, as the
 * tree's lines do; between two cards of one column, which are those that end at one edge, it is an arc beside them. Where another
 * column follows, the arc stays short of the middle of the gap, on which the tree's own lines run down: a cubic goes out three
 * quarters of its handles.
 *
 * Its points are worked out only for who asks, which is a press or the pointer over a line that may be near: a map may draw
 * thousands of lines.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const OFF_MIDDLE = 12;
const OFF_CORNER = 8;
const GAP_HANDLES = [16, 24, 32];
const WIDE = { least: 34, share: 0.22, most: 150, lane: 8 };
const LOOP = { handle: 24, from: 0.3, to: 0.7 };
const PIECES = 24;
const pointOf = /* @__PURE__ */ __name(([a, b, c, d], at) => {
  const left = 1 - at;
  const [wa, wb, wc, wd] = [left ** 3, 3 * left * left * at, 3 * left * at * at, at ** 3];
  return { x: wa * a.x + wb * b.x + wc * c.x + wd * d.x, y: wa * a.y + wb * b.y + wc * c.y + wd * d.y };
}, "pointOf");
const pointsOf = /* @__PURE__ */ __name(({ bends }) => Array.from({ length: PIECES + 1 }, (nothing, index) => pointOf(bends, index / PIECES)), "pointsOf");
const curveBy = /* @__PURE__ */ __name((bends) => {
  const [a, b, c, d] = bends;
  const xs = bends.map(({ x: x2 }) => x2);
  const ys = bends.map(({ y: y2 }) => y2);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return {
    path: `M${a.x},${a.y} C${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`,
    middle: pointOf(bends, 0.5),
    bends,
    // A cubic never leaves what its four points span.
    box: { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }
  };
}, "curveBy");
const endOn = /* @__PURE__ */ __name(({ y, height }, away) => {
  const middle = y + height / 2 + (away ? -OFF_MIDDLE : OFF_MIDDLE);
  return Math.min(Math.max(middle, y + OFF_CORNER), y + height - OFF_CORNER);
}, "endOn");
const endEdge = /* @__PURE__ */ __name(({ x, width }, rtl) => rtl ? x : x + width, "endEdge");
const curveOf = /* @__PURE__ */ __name((a, b, { rtl, followed, lane, away }) => {
  const out = rtl ? -1 : 1;
  const side = endEdge(a, rtl);
  if (a.x === b.x && a.y === b.y) {
    const [from2, to2] = [a.y + a.height * LOOP.from, a.y + a.height * LOOP.to];
    const bend = side + out * LOOP.handle;
    return curveBy([{ x: side, y: from2 }, { x: bend, y: from2 }, { x: bend, y: to2 }, { x: side, y: to2 }]);
  }
  const [ya, yb] = [endOn(a, away), endOn(b, away)];
  if (side === endEdge(b, rtl)) {
    const wide = WIDE.least + Math.min(WIDE.most, Math.abs(yb - ya) * WIDE.share) + WIDE.lane * lane;
    const bend = side + out * (followed ? GAP_HANDLES[lane] : wide);
    return curveBy([{ x: side, y: ya }, { x: bend, y: ya }, { x: bend, y: yb }, { x: side, y: yb }]);
  }
  const [first, second] = a.x < b.x ? [a, b] : [b, a];
  const [from, to] = [first.x + first.width, second.x];
  const [yfrom, yto] = [endOn(first, away), endOn(second, away)];
  const handle = Math.max(WIDE.least, (to - from) / 2);
  return curveBy([{ x: from, y: yfrom }, { x: from + handle, y: yfrom }, { x: to - handle, y: yto }, { x: to, y: yto }]);
}, "curveOf");
const lanesOf = /* @__PURE__ */ __name((arcs) => {
  const lanes = /* @__PURE__ */ new Map();
  const taken = [[], [], []];
  arcs.map(({ key, from, to }) => ({ key, top: Math.min(from, to), foot: Math.max(from, to) })).sort((one, other) => one.foot - one.top - (other.foot - other.top) || one.top - other.top).forEach(({ key, top, foot }) => {
    const free = taken.findIndex((held) => held.every(([begin, end]) => foot <= begin || top >= end));
    const lane = free < 0 ? 2 : free;
    taken[lane].push([top, foot]);
    lanes.set(key, lane);
  });
  return lanes;
}, "lanesOf");
const distanceTo = /* @__PURE__ */ __name((point, curve) => {
  const points = pointsOf(curve);
  let least = Infinity;
  for (let index = 1; index < points.length; index++) {
    const [a, b] = [points[index - 1], points[index]];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const length = dx * dx + dy * dy;
    const along = length === 0 ? 0 : Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length));
    least = Math.min(least, Math.hypot(point.x - a.x - along * dx, point.y - a.y - along * dy));
  }
  return least;
}, "distanceTo");
export {
  curveOf,
  distanceTo,
  endEdge,
  lanesOf,
  pointsOf
};
//# sourceMappingURL=relationline.dev.js.map
