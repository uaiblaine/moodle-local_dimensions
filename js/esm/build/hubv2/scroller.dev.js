var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where one pane is shown
 * at a time and the list is as tall as its rows. And what of the page is in sight: under the site's own bar and over the window's
 * end, or the bulk dock or the peek that stands there. The panes are taller than that while the page's header is over them.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { pageShift, scrollToShow } from "./outlinerows";
import { inSight } from "./visibleheight";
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
const COVERS = ".local-dimensions-hubv2-dock, .local-dimensions-hubv2-peek, .local-dimensions-hubv2-capsule--foot";
const BAR = ".local-dimensions-hubv2-bar-stacked";
const STRIP = ".local-dimensions-hubv2-capsule--strip";
const STAND = ".local-dimensions-hubv2-treestand";
const pageSight = /* @__PURE__ */ __name((inside) => {
  const workspace = inside.closest(".local-dimensions-hubv2-layout");
  const bar = workspace?.classList.contains("local-dimensions-hubv2-expanded") ? null : document.querySelector(SITE_BAR);
  const cover = workspace?.querySelector(COVERS);
  const own = workspace?.querySelector(`${BAR}, ${STRIP}`);
  return {
    top: Math.max(0, bar?.getBoundingClientRect().bottom ?? 0, own?.getBoundingClientRect().bottom ?? 0),
    bottom: Math.min(window.innerHeight, cover?.getBoundingClientRect().top ?? window.innerHeight)
  };
}, "pageSight");
const siteBarHeight = /* @__PURE__ */ __name(() => document.querySelector(SITE_BAR)?.offsetHeight ?? 0, "siteBarHeight");
const pageHead = /* @__PURE__ */ __name((pane) => {
  const workspace = pane.closest(".local-dimensions-hubv2-layout");
  const own = workspace?.querySelector(`${BAR}, ${STRIP}`);
  const { position, top } = own ? window.getComputedStyle(own) : { position: "static", top: "" };
  if (own && position === "sticky") {
    return own.offsetHeight + (parseFloat(top) || 0);
  }
  return workspace?.classList.contains("local-dimensions-hubv2-expanded") ? 0 : siteBarHeight();
}, "pageHead");
const ENOUGH = 240;
const showPane = /* @__PURE__ */ __name((pane) => {
  const [sight, box] = [pageSight(pane), pane.getBoundingClientRect()];
  if (Math.min(box.bottom, sight.bottom) - Math.max(box.top, sight.top) >= Math.min(ENOUGH, box.height)) {
    return;
  }
  scrollerOf(pane).scrollBy({ top: box.top - pageHead(pane), behavior: "instant" });
}, "showPane");
const SIGHT_MARGIN = 4;
const intoWindow = /* @__PURE__ */ __name((list, row, covered, page) => {
  const stand = list.parentElement?.querySelector(STAND);
  const may = page === "always" || page === "keys" && row.matches(":focus-visible");
  const endOf = /* @__PURE__ */ __name(() => {
    const legend = stand?.getBoundingClientRect();
    return Math.min(
      pageSight(list).bottom - SIGHT_MARGIN,
      list.getBoundingClientRect().bottom,
      legend && legend.height > 0 ? legend.top : Infinity
    ) - covered;
  }, "endOf");
  const away = /* @__PURE__ */ __name(() => {
    const { top, bottom } = row.getBoundingClientRect();
    return pageShift(top, bottom, pageSight(list).top + SIGHT_MARGIN, endOf());
  }, "away");
  const { top: head } = list.getBoundingClientRect();
  if (may && endOf() - head < row.offsetHeight && head > pageHead(list)) {
    window.scrollBy({ top: head - pageHead(list), behavior: "instant" });
  }
  const first = away();
  if (first === 0) {
    return;
  }
  list.scrollTop += first;
  const left = away();
  if (left !== 0 && may) {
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
const overKeyboard = /* @__PURE__ */ __name((list, element) => {
  const [view, { height }] = [window.visualViewport, inSight()];
  if (!view || height >= window.innerHeight) {
    return;
  }
  const away = /* @__PURE__ */ __name(() => {
    const [{ top, bottom }, sight] = [element.getBoundingClientRect(), pageSight(list)];
    const from = view.pageTop - window.scrollY;
    const [head, foot] = [Math.max(from, sight.top) + SIGHT_MARGIN, Math.min(from + height, sight.bottom) - SIGHT_MARGIN];
    return pageShift(top, bottom, head, foot) === 0 ? 0 : top - Math.max(head, (head + foot - (bottom - top)) / 2);
  }, "away");
  list.scrollTop += away();
  const left = away();
  if (left !== 0) {
    window.scrollBy({ top: left, behavior: "instant" });
  }
}, "overKeyboard");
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
  overKeyboard,
  pageHead,
  pageScroller,
  pageSight,
  scrollerOf,
  showInPart,
  showPane,
  siteBarHeight
};
//# sourceMappingURL=scroller.dev.js.map
