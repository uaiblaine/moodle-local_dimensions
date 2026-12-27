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
const toolsForm = /* @__PURE__ */ __name((room, { several = false, branches, next }) => {
  const icons = room < ICONS;
  const away = icons ? ROW.icon : ROW.branches;
  return { stacked: room < (several ? ROW.several : ROW.pair) + (branches ? away : 0) + (next ? ROW.next : 0), icons };
}, "toolsForm");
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
const meets = /* @__PURE__ */ __name((a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, "meets");
const toolsPlace = /* @__PURE__ */ __name((middle, { width, height }, room, cards = []) => {
  const roof = room.head + GAP;
  const floor = room.foot - GAP - height;
  const least = Math.max(roof, floor >= roof ? floor : room.to - GAP - height);
  const y = Math.round(Math.max(roof, Math.min(middle.y - height / 2, least)));
  const places = [middle.x - width / 2, middle.x - ON_LINE, middle.x + ON_LINE - width].map((x2) => Math.round(Math.max(GAP, Math.min(x2, room.width - GAP - width))));
  const x = places.find((left) => !cards.some((card) => meets({ x: left, y, width, height }, card))) ?? places[0];
  return { x, y };
}, "toolsPlace");
export {
  FAR,
  GAP,
  atFoot,
  roomOf,
  toolsForm,
  toolsPlace
};
//# sourceMappingURL=lineform.dev.js.map
