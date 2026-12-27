var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The form and the place of the toolbar of a relation's line, from the room the map leaves it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lineform
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const GAP = 8;
const ON_LINE = 16;
const FAR = 0.75;
const ROW = { pair: 496, several: 236, branches: 144, icon: 48, next: 80 };
const ICONS = 384;
const TALL = { row: 48, stacked: 92 };
const rowWidth = /* @__PURE__ */ __name(({ several = false, branches, next }, icons) => (several ? ROW.several : ROW.pair) + (branches ? ROW[icons ? "icon" : "branches"] : 0) + (next ? ROW.next : 0), "rowWidth");
const toolsForm = /* @__PURE__ */ __name((room, holds) => {
  const icons = room < ICONS;
  return { stacked: room < rowWidth(holds, icons), icons };
}, "toolsForm");
const largestTools = /* @__PURE__ */ __name((room, all) => {
  const stacked = all.some((holds) => toolsForm(room, holds).stacked);
  return {
    width: stacked ? room : Math.max(0, ...all.map((holds) => rowWidth(holds, room < ICONS))),
    height: stacked ? TALL.stacked : TALL.row
  };
}, "largestTools");
const atFoot = /* @__PURE__ */ __name((zoom, narrow) => narrow && zoom < FAR, "atFoot");
const roomOf = /* @__PURE__ */ __name(({ view, obstacles }) => {
  const [from, to] = [view.from ?? 0, view.to ?? view.height];
  const isHead = /* @__PURE__ */ __name(({ x, y, width, height }) => x <= 0 && y <= 0 && width >= view.width && height < view.height / 2, "isHead");
  return {
    width: view.width,
    from,
    to,
    head: Math.max(from, ...obstacles.filter(isHead).map(({ y, height }) => y + height)),
    foot: Math.min(to, ...obstacles.filter((one) => !isHead(one) && one.height > 0).map(({ y }) => y))
  };
}, "roomOf");
const ALONE = { largest: { width: 0, height: 0 }, rtl: false };
const covered = /* @__PURE__ */ __name((a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)), "covered");
const held = /* @__PURE__ */ __name(({ x, y }, { width, height }, room) => {
  const roof = room.head + GAP;
  const floor = room.foot - GAP - height;
  const least = Math.max(roof, floor >= roof ? floor : room.to - GAP - height);
  return {
    x: Math.round(Math.max(GAP, Math.min(x, room.width - GAP - width))),
    y: Math.round(Math.max(roof, Math.min(y, least)))
  };
}, "held");
const toolsPlace = /* @__PURE__ */ __name((middle, size, room, cards = [], { largest, rtl } = ALONE) => {
  const { width, height } = size;
  const wide = Math.max(0, Math.min(largest.width, room.width - 2 * GAP) - width);
  const tall = Math.max(0, largest.height - height);
  const beside = [middle.x - width / 2, middle.x - ON_LINE, middle.x + ON_LINE - width];
  const [left, right, top, end] = [
    Math.min(...cards.map(({ x }) => x)),
    Math.max(...cards.map(({ x, width: w }) => x + w)),
    Math.min(...cards.map(({ y }) => y)),
    Math.max(...cards.map(({ y, height: h }) => y + h))
  ];
  const places = [
    [cards.length > 0 ? [...beside, right + GAP, left - GAP - width] : beside, middle.y - height / 2],
    ...[top - GAP - height, end + GAP].map((y) => [beside, y])
  ];
  const all = places.flatMap(([xs, y]) => xs.map((x) => {
    const at = held({
      x: rtl ? Math.min(x, room.width - GAP - width - wide) : Math.max(x, GAP + wide),
      y: Math.max(y, room.head + GAP + tall)
    }, size, room);
    return { at, over: cards.reduce((sum, card) => sum + covered({ ...at, ...size }, card), 0) };
  }));
  return all.reduce((best, one) => one.over < best.over ? one : best).at;
}, "toolsPlace");
const cornerOf = /* @__PURE__ */ __name(({ x, y }, { width, height }, rtl) => ({ x: rtl ? x : x + width, y: y + height }), "cornerOf");
const toolsStay = /* @__PURE__ */ __name((end, size, room, rtl) => held({ x: rtl ? end.x : end.x - size.width, y: end.y - size.height }, size, room), "toolsStay");
export {
  FAR,
  GAP,
  atFoot,
  cornerOf,
  largestTools,
  roomOf,
  toolsForm,
  toolsPlace,
  toolsStay
};
//# sourceMappingURL=lineform.dev.js.map
