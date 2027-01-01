var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where a board opens. The whole of it, where that is large enough for its rows to be told apart; else over one domain, that of the
 * current competency, with its frame's top at the head of the map and "Fit everything" one press away.
 *
 * On a narrow workspace, and in a low window, it always opens over a domain: as wide as the map has it, and the edge of the next
 * one in sight. Where the columns are one domain's competencies, its card, which heads them all, is in sight with the first.
 *
 * And where a map by columns stands that was not there as the page opened: by the same rule, over the current card. So does the
 * network of relations, each time it opens, from a lesser zoom, since its cards have their words there.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/firstview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { wholeZoom } from "./footroom";
import { competencyKey } from "./graph";
import { branchTarget, underLine } from "./keynav";
import { ancestors } from "./tree";
import { HAIR } from "./viewportfeed";
const WHOLE_FROM = 0.55;
const OVER_DOMAIN = 0.75;
const NETWORK_FROM = 0.5;
const MARGIN = { narrow: 16, wide: 32 };
const HEAD = 12;
const boardOpening = /* @__PURE__ */ __name(({ boxes, frames, onedomain }, tree, current, narrow, only = null) => {
  const head = onedomain ?? (only === null ? null : competencyKey(only));
  const above = current === null ? [] : [...ancestors(tree, current), current].map(competencyKey);
  return {
    boxes,
    narrow,
    frame: frames.find(({ key }) => above.includes(key)) ?? frames[0] ?? null,
    current: current === null ? null : boxes[competencyKey(current)] ?? null,
    lone: head === null ? null : boxes[head] ?? null
  };
}, "boardOpening");
const LEAST_BOARD = 150;
const across = /* @__PURE__ */ __name((frame, boxes, zoom, width, how) => {
  const { narrow, rtl } = how;
  const margin = narrow ? MARGIN.narrow : MARGIN.wide;
  const [atleft, atright] = [margin - frame.x * zoom, width - margin - (frame.x + frame.width) * zoom];
  const start = rtl ? atright : atleft;
  if (narrow || frame.width * zoom > width - 2 * margin) {
    return start;
  }
  const middle = (width - frame.width * zoom) / 2 - frame.x * zoom;
  const least = width - margin - Math.max(...boxes.map((box) => box.x + box.width)) * zoom;
  const most = margin - Math.min(...boxes.map((box) => box.x)) * zoom;
  if (least > most) {
    return rtl ? least : most;
  }
  return Math.min(most, Math.max(least, middle));
}, "across");
const withLone = /* @__PURE__ */ __name((frame, lone) => {
  if (!lone) {
    return frame;
  }
  const [x, y] = [Math.min(frame.x, lone.x), Math.min(frame.y, lone.y)];
  return { x, y, width: Math.max(frame.x + frame.width, lone.x + lone.width) - x, height: frame.y + frame.height - y };
}, "withLone");
const boardView = /* @__PURE__ */ __name(({ boxes, frame, current, narrow, lone }, map, rtl) => {
  const { view, obstacles, foot, head } = map;
  const all = Object.values(boxes);
  if (!frame || !narrow && wholeZoom(all, { ...view, foot, head, heads: false }) + HAIR >= WHOLE_FROM) {
    return null;
  }
  const filled = /* @__PURE__ */ __name((box) => Math.floor((view.width - 2 * MARGIN.narrow) / box.width * 1e3) / 1e3, "filled");
  const both = withLone(frame, lone);
  const over = narrow && filled(both) < WHOLE_FROM ? frame : both;
  const least = over === frame ? OVER_DOMAIN : WHOLE_FROM;
  const zoom = narrow ? Math.min(1, Math.max(least, filled(over))) : OVER_DOMAIN;
  const opened = {
    x: Math.round(across(narrow ? over : frame, all, zoom, view.width, { narrow, rtl })),
    // Short of the structure's card, which stands over the first line of them; but for the only domain's, beside it.
    y: Math.round(underLine(map, HEAD, LEAST_BOARD) - both.y * zoom),
    zoom
  };
  const target = current && branchTarget(current, [], opened, view, obstacles, rtl);
  return target ? { x: Math.round(view.width / 2 - target.x * zoom), y: Math.round(view.height / 2 - target.y * zoom), zoom } : opened;
}, "boardView");
const isAnswered = /* @__PURE__ */ __name((legend, { reading }, waits = false) => legend?.status !== "reading" && !reading && !waits, "isAnswered");
const ROUND = 16;
const lateView = /* @__PURE__ */ __name((boxes, current, map, rtl, { from, heads } = { from: WHOLE_FROM, heads: true }) => {
  const { view, obstacles, foot, head } = map;
  if (!current || wholeZoom(boxes, { ...view, foot, head, heads }) + HAIR >= from) {
    return null;
  }
  const zoom = OVER_DOMAIN;
  const roof = underLine(map, ROUND, current.height * zoom);
  const floor = Math.min(view.to ?? view.height, view.height - foot) - ROUND;
  const least = floor - Math.max(...boxes.map(({ y, height }) => y + height)) * zoom;
  const most = roof - Math.min(...boxes.map(({ y }) => y)) * zoom;
  const middle = (roof + floor - current.height * zoom) / 2 - current.y * zoom;
  const opened = {
    x: Math.round(across(current, boxes, zoom, view.width, { narrow: false, rtl })),
    y: Math.round(least > most ? most : Math.min(most, Math.max(least, middle))),
    zoom
  };
  const target = branchTarget(current, [], opened, view, obstacles, rtl);
  return target ? { x: Math.round(view.width / 2 - target.x * zoom), y: Math.round(view.height / 2 - target.y * zoom), zoom } : opened;
}, "lateView");
const boardFraming = /* @__PURE__ */ __name((plan, facts) => {
  const { tree, current, only, stacked, low, rtl } = facts;
  const narrow = stacked || low;
  return plan && {
    narrow,
    cards: Object.keys(plan.boxes).length,
    /**
     * Where it opens.
     *
     * @param {object} map The map.
     * @returns {object|null} The view, null for all of it.
     */
    view: /* @__PURE__ */ __name((map) => boardView(boardOpening(plan, tree, current, narrow, only), map, rtl), "view")
  };
}, "boardFraming");
const mostRelated = /* @__PURE__ */ __name((pairs) => {
  const counts = /* @__PURE__ */ new Map();
  pairs.flat().forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  return [...counts.keys()].reduce((best, id) => (counts.get(id) ?? 0) > (best === null ? 0 : counts.get(best) ?? 0) ? id : best, null);
}, "mostRelated");
const networkFraming = /* @__PURE__ */ __name((on, boxes, facts) => {
  const { current, centre = null, pairs, stacked, low, rtl } = facts;
  const over = [current, centre, mostRelated(pairs ?? [])].map((id) => id === null ? void 0 : boxes[competencyKey(id)]).find((box) => box);
  const all = Object.values(boxes);
  return on ? {
    narrow: stacked || low,
    cards: all.length,
    /**
     * Where it opens: nowhere while it has no card, since what is framed then waits for the first of them.
     *
     * @param {object} map The map.
     * @returns {object|null} The view, null for all of it.
     */
    view: /* @__PURE__ */ __name((map) => all.length === 0 ? { x: 0, y: 0, zoom: 1 } : lateView(
      all,
      over ?? all[0],
      map,
      rtl,
      { from: NETWORK_FROM, heads: false }
    ), "view")
  } : null;
}, "networkFraming");
const apartFraming = /* @__PURE__ */ __name((plan, network, boxes, facts) => network ? networkFraming(network, boxes, facts) : boardFraming(plan, facts), "apartFraming");
export {
  NETWORK_FROM,
  OVER_DOMAIN,
  WHOLE_FROM,
  apartFraming,
  boardFraming,
  boardOpening,
  boardView,
  isAnswered,
  lateView,
  mostRelated,
  networkFraming
};
//# sourceMappingURL=firstview.dev.js.map
