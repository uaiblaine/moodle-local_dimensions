var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A menu's keyboard and its place on the screen, for Menu.tsx, and the place of a popover, for Popover.tsx.
 *
 * The keys are the APG Menu pattern's and the fleet Design System's (menu.md): Up and Down move through
 * every item and wrap, Home and End go to the ends, a printable character moves to the next label it
 * starts (keynav.typeAhead), Enter and Space run the item, Escape and Tab close the menu. A disabled
 * item is reached like the others and runs nothing. An item that opens a page of the menu does so with the arrow towards the
 * line's end too, and on a page the one towards its start goes back.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/menukeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { typeAhead } from "./keynav";
const firstActive = /* @__PURE__ */ __name((items) => {
  if (items.length === 0) {
    return -1;
  }
  const chosen = items.findIndex((item) => item.checked && !item.disabled);
  const index = chosen < 0 ? items.findIndex((item) => !item.disabled) : chosen;
  return index < 0 ? 0 : index;
}, "firstActive");
const sideways = /* @__PURE__ */ __name((item, key, page) => {
  const [into, out] = page.rtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
  if (key === into) {
    return item?.opens && !item.disabled ? "into" : null;
  }
  return key === out && page.inner ? "out" : null;
}, "sideways");
const menuKey = /* @__PURE__ */ __name((items, active, key, query = "", page = { rtl: false, inner: false }) => {
  const stay = { active, run: null, close: false, out: false, handled: true };
  const count = items.length;
  if (key.key === "Escape" || key.key === "Tab") {
    return { ...stay, close: true };
  }
  if (count === 0 || key.altKey || key.ctrlKey || key.metaKey) {
    return { ...stay, handled: false };
  }
  switch (key.key) {
    case "ArrowDown":
      return { ...stay, active: (active + 1) % count };
    case "ArrowUp":
      return { ...stay, active: (active - 1 + count) % count };
    case "Home":
      return { ...stay, active: 0 };
    case "End":
      return { ...stay, active: count - 1 };
    case "Enter":
    case " ":
      return items[active] && !items[active].disabled ? { ...stay, run: active } : stay;
    default:
      break;
  }
  const aside = sideways(items[active], key.key, page);
  if (aside !== null) {
    return aside === "into" ? { ...stay, run: active } : { ...stay, out: true };
  }
  if (key.key.length === 1 && query !== "") {
    const names = items.map((item, index) => ({ key: String(index), name: item.label }));
    const found = typeAhead(names, String(active), query);
    return found === null ? stay : { ...stay, active: Number(found) };
  }
  return { ...stay, handled: false };
}, "menuKey");
const placeAtPoint = /* @__PURE__ */ __name((point, size, view, rtl, margin = 8) => {
  const after = point.x;
  const before = point.x - size.width;
  const fitsafter = after + size.width <= view.width - margin;
  const flip = rtl ? before >= margin : !fitsafter;
  const above = point.y + size.height > view.height - margin && point.y - size.height >= margin;
  const top = above ? point.y - size.height : point.y;
  return {
    left: Math.max(margin, Math.min(flip ? before : after, view.width - margin - size.width)),
    top: Math.max(margin, Math.min(top, view.height - margin - size.height)),
    above
  };
}, "placeAtPoint");
const beside = /* @__PURE__ */ __name((anchor, width, view, onleft, margin) => Math.max(margin, Math.min(onleft ? anchor.left : anchor.right - width, view - margin - width)), "beside");
const placeMenu = /* @__PURE__ */ __name((anchor, size, view, pane, rtl, gap = 6, margin = 8) => {
  const left = beside(anchor, size.width, view.width, rtl, margin);
  const floor = Math.min(view.height, pane ? pane.bottom : view.height) - margin;
  const ceiling = Math.max(0, pane ? pane.top : 0) + margin;
  const below = anchor.bottom + gap;
  const above = anchor.top - gap - size.height;
  if (below + size.height <= floor) {
    return { left, top: below, above: false };
  }
  if (above >= ceiling) {
    return { left, top: above, above: true };
  }
  const roomBelow = view.height - below;
  const roomAbove = anchor.top - gap;
  const top = roomBelow >= roomAbove ? below : above;
  return { left, top: Math.max(margin, Math.min(top, view.height - margin - size.height)), above: roomBelow < roomAbove };
}, "placeMenu");
const placePopover = /* @__PURE__ */ __name((anchor, size, view, rtl, gap = 6, margin = 8) => {
  const width = Math.min(size.width, view.width - 2 * margin);
  const left = beside(anchor, width, view.width, !rtl, margin);
  const below = view.height - margin - (anchor.bottom + gap);
  const above = anchor.top - gap - margin;
  if (below >= size.least) {
    return { left, top: anchor.bottom + gap, width, maxheight: below, foot: null };
  }
  if (above >= size.least) {
    return { left, top: anchor.top - gap - size.least, width, maxheight: size.least, foot: anchor.top - gap };
  }
  const top = Math.max(margin, view.height - margin - size.least);
  return { left, top, width, maxheight: view.height - margin - top, foot: null };
}, "placePopover");
export {
  firstActive,
  menuKey,
  placeAtPoint,
  placeMenu,
  placePopover
};
//# sourceMappingURL=menukeys.dev.js.map
