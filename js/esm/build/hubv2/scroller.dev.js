var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where the panes stand
 * one under the other and the list is as tall as its rows. And what of the page is in sight: under the site's own bar and over
 * the window's end, or the bulk dock that stands over it. The panes are taller than that while the page's header is over them.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { pageShift, scrollToShow } from "./outlinerows";
const pageScroller = /* @__PURE__ */ __name(() => document.scrollingElement ?? document.documentElement, "pageScroller");
const scrollerOf = /* @__PURE__ */ __name((list) => {
  let element = list;
  while (element && element !== document.body) {
    if (element.scrollHeight > element.clientHeight && /auto|scroll/.test(window.getComputedStyle(element).overflowY)) {
      return element;
    }
    element = element.parentElement;
  }
  return pageScroller();
}, "scrollerOf");
const SITE_BAR = ".navbar.fixed-top";
const DOCK = ".local-dimensions-hubv2-dock";
const STAND = ".local-dimensions-hubv2-treestand";
const pageSight = /* @__PURE__ */ __name((inside) => {
  const workspace = inside.closest(".local-dimensions-hubv2-layout");
  const bar = workspace?.classList.contains("local-dimensions-hubv2-expanded") ? null : document.querySelector(SITE_BAR);
  const dock = workspace?.querySelector(DOCK);
  return {
    top: Math.max(0, bar?.getBoundingClientRect().bottom ?? 0),
    bottom: Math.min(window.innerHeight, dock?.getBoundingClientRect().top ?? window.innerHeight)
  };
}, "pageSight");
const SIGHT_MARGIN = 4;
const intoWindow = /* @__PURE__ */ __name((list, row, covered, page) => {
  const sight = pageSight(list);
  const stand = list.parentElement?.querySelector(STAND);
  const away = /* @__PURE__ */ __name(() => {
    const { top, bottom } = row.getBoundingClientRect();
    const legend = stand?.getBoundingClientRect();
    const end = Math.min(
      sight.bottom - SIGHT_MARGIN,
      list.getBoundingClientRect().bottom,
      legend && legend.height > 0 ? legend.top : Infinity
    ) - covered;
    return pageShift(top, bottom, sight.top + SIGHT_MARGIN, end);
  }, "away");
  const first = away();
  if (first === 0) {
    return;
  }
  list.scrollTop += first;
  const left = away();
  if (left !== 0 && (page === "always" || page === "keys" && row.matches(":focus-visible"))) {
    window.scrollBy({ top: left, behavior: "instant" });
  }
}, "intoWindow");
const bringIntoSight = /* @__PURE__ */ __name((list, row, covered, page) => {
  if (list.scrollHeight > list.clientHeight) {
    const next = scrollToShow(row.offsetTop, row.offsetHeight, list.scrollTop, list.clientHeight - covered);
    list.scrollTop = next ?? list.scrollTop;
  } else if (list.closest(".local-dimensions-hubv2-stacked")) {
    if (page !== "never") {
      row.scrollIntoView?.({ block: "nearest" });
    }
    return;
  }
  intoWindow(list, row, covered, page);
}, "bringIntoSight");
const showInPart = /* @__PURE__ */ __name((element) => {
  const part = scrollerOf(element);
  if (part === pageScroller()) {
    return;
  }
  const [sight, room, box] = [pageSight(element), part.getBoundingClientRect(), element.getBoundingClientRect()];
  part.scrollTop += pageShift(
    box.top,
    box.bottom,
    Math.max(room.top, sight.top) + SIGHT_MARGIN,
    Math.min(room.bottom, sight.bottom) - SIGHT_MARGIN
  );
}, "showInPart");
export {
  bringIntoSight,
  pageScroller,
  pageSight,
  scrollerOf,
  showInPart
};
//# sourceMappingURL=scroller.dev.js.map
