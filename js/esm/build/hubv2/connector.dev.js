var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The line somebody draws from one card of the map to another while a press links two: which card it is over, where it leaves the
 * one it began on, and how the map moves under it near an edge; how a child is joined to the card that can be its parent; and on
 * which sides of a card what a press on it does is told.
 *
 * A card, the dots on its sides and 8 px round it are one place to aim at, for the press and for the end alike: the dots stand half
 * outside the card, and a hand that means one lands beside it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/connector
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { CARD } from "./graph";
const ROUND = 8;
const WORDS = { wide: 304, high: 72 };
const EDGE_ZONE = 40;
const EDGE_STEP = 12;
const EDGE_WAIT = 300;
const PAST = 48;
const farFrom = /* @__PURE__ */ __name((point, at) => Math.max(
  at.x - point.x,
  point.x - at.x - CARD.width,
  at.y - point.y,
  point.y - at.y - CARD.height,
  0
), "farFrom");
const cardNear = /* @__PURE__ */ __name((point, positions) => {
  const near = Object.keys(positions).map((key) => ({ key, far: farFrom(point, positions[key]) })).filter(({ far }) => far <= ROUND).sort((one, other) => one.far - other.far);
  return near[0]?.key ?? null;
}, "cardNear");
const edgePoint = /* @__PURE__ */ __name(({ x, y, width, height }, to) => {
  const middle = { x: x + width / 2, y: y + height / 2 };
  const [dx, dy] = [to.x - middle.x, to.y - middle.y];
  const inside = Math.min(width / 2 / Math.abs(dx), height / 2 / Math.abs(dy));
  return inside >= 1 ? null : { x: middle.x + dx * inside, y: middle.y + dy * inside };
}, "edgePoint");
const OUT = 20;
const TURN = 6;
const roundPath = /* @__PURE__ */ __name((points, turn) => points.map((at, index) => {
  const [before, after] = [points[index - 1], points[index + 1]];
  if (!before || !after) {
    return `${before ? "L" : "M"}${at.x} ${at.y}`;
  }
  const towards = /* @__PURE__ */ __name((other) => {
    const far = Math.hypot(other.x - at.x, other.y - at.y);
    const part = far === 0 ? 0 : Math.min(turn, far / 2) / far;
    return `${at.x + (other.x - at.x) * part} ${at.y + (other.y - at.y) * part}`;
  }, "towards");
  return `L${towards(before)}Q${at.x} ${at.y} ${towards(after)}`;
}).join(""), "roundPath");
const jointOf = /* @__PURE__ */ __name((child, parent, rtl, zoom) => {
  const way = rtl ? -1 : 1;
  const from = { x: rtl ? child.x + child.width : child.x, y: child.y + child.height / 2 };
  const to = { x: rtl ? parent.x : parent.x + parent.width, y: parent.y + parent.height / 2 };
  const out = OUT * zoom;
  const [leaves, comes] = [from.x - out * way, to.x + out * way];
  const middle = (from.x + to.x) / 2;
  const between = Math.abs(from.y - to.y) > child.height ? (from.y + to.y) / 2 : Math.max(child.y + child.height, parent.y + parent.height) + out / 2;
  const corners = (leaves - comes) * way >= 0 ? [{ x: middle, y: from.y }, { x: middle, y: to.y }] : [{ x: leaves, y: from.y }, { x: leaves, y: between }, { x: comes, y: between }, { x: comes, y: to.y }];
  return { path: roundPath([from, ...corners, to], TURN * zoom), from, to };
}, "jointOf");
const stepAlong = /* @__PURE__ */ __name((at, from, to, [first, last]) => {
  if (at < from || at > to) {
    return 0;
  }
  const [before, after] = [EDGE_ZONE - (at - from), EDGE_ZONE - (to - at)];
  if (before > 0 && before >= after) {
    return Math.min(EDGE_STEP * before / EDGE_ZONE, Math.max(0, from + PAST - first));
  }
  return after > 0 ? 0 - Math.min(EDGE_STEP * after / EDGE_ZONE, Math.max(0, last - (to - PAST))) : 0;
}, "stepAlong");
const edgeStep = /* @__PURE__ */ __name((pointer, seen, cards) => {
  const inside = pointer.x >= seen.left && pointer.x <= seen.right && pointer.y >= seen.top && pointer.y <= seen.bottom;
  return inside ? {
    x: stepAlong(pointer.x, seen.left, seen.right, [cards.left, cards.right]),
    y: stepAlong(pointer.y, seen.top, seen.bottom, [cards.top, cards.bottom])
  } : { x: 0, y: 0 };
}, "edgeStep");
const spreadOf = /* @__PURE__ */ __name((positions, { x, y, zoom }, origin) => {
  const all = Object.values(positions).reduce(({ left, right, top, bottom }, at) => ({
    left: Math.min(left, at.x),
    right: Math.max(right, at.x + CARD.width),
    top: Math.min(top, at.y),
    bottom: Math.max(bottom, at.y + CARD.height)
  }), { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
  return {
    left: origin.x + x + all.left * zoom,
    right: origin.x + x + all.right * zoom,
    top: origin.y + y + all.top * zoom,
    bottom: origin.y + y + all.bottom * zoom
  };
}, "spreadOf");
const wordsBack = /* @__PURE__ */ __name(({ x, width: wide }, width, rtl) => {
  const [toright, toleft] = [width - x, x + wide];
  const [on, back] = rtl ? [toleft, toright] : [toright, toleft];
  return on < WORDS.wide && back > on;
}, "wordsBack");
const wordsOver = /* @__PURE__ */ __name((card, { view, obstacles }, rtl) => {
  const left = rtl === wordsBack(card, view.width, rtl) ? card.x : card.x + card.width - WORDS.wide;
  const near = obstacles.filter(({ x, width, height }) => height > 0 && x < left + WORDS.wide && x + width > left);
  const [head, foot] = [card.y, card.y + card.height];
  const under = Math.min(view.to ?? view.height, ...near.filter(({ y, height }) => y + height > foot).map(({ y }) => y)) - foot;
  const over = head - Math.max(view.from ?? 0, ...near.filter(({ y }) => y < head).map(({ y, height }) => y + height));
  return under < WORDS.high && over > under;
}, "wordsOver");
export {
  EDGE_STEP,
  EDGE_WAIT,
  EDGE_ZONE,
  ROUND,
  WORDS,
  cardNear,
  edgePoint,
  edgeStep,
  jointOf,
  spreadOf,
  wordsBack,
  wordsOver
};
//# sourceMappingURL=connector.dev.js.map
