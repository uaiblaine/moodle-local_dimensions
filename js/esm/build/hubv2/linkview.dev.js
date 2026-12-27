var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const isPressTaken = /* @__PURE__ */ __name((moving, linking) => moving !== null || linking, "isPressTaken");
const linkView = /* @__PURE__ */ __name((linking, stacked, panes, room) => {
  if (!linking) {
    return { place: null, head: 0, lower: void 0, stays: stacked, pressed: { outline: false, map: false } };
  }
  const over = panes.outline ? "strip" : "map";
  const place = stacked || !panes.map ? "foot" : over;
  return {
    place,
    head: place === "map" ? room : 0,
    lower: place === "strip" ? `${room}px` : void 0,
    stays: stacked || place === "strip",
    pressed: { outline: panes.outline, map: panes.map }
  };
}, "linkView");
const pairsRead = /* @__PURE__ */ __name((index) => index?.pairs ?? null, "pairsRead");
const linkNote = /* @__PURE__ */ __name(({ status, known, waits, many }) => {
  if (status === "failed") {
    return "unread";
  }
  if (waits) {
    return "waits";
  }
  if (!known) {
    return "reading";
  }
  return many ? "many" : null;
}, "linkNote");
export {
  isPressTaken,
  linkNote,
  linkView,
  pairsRead
};
//# sourceMappingURL=linkview.dev.js.map
