var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where the panes stand
 * one under the other and the list is as tall as its rows.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { scrollToShow } from "./outlinerows";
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
const bringIntoSight = /* @__PURE__ */ __name((list, row, covered, page) => {
  if (list.scrollHeight > list.clientHeight) {
    const next = scrollToShow(row.offsetTop, row.offsetHeight, list.scrollTop, list.clientHeight - covered);
    list.scrollTop = next ?? list.scrollTop;
  } else if (page) {
    row.scrollIntoView?.({ block: "nearest" });
  }
}, "bringIntoSight");
export {
  bringIntoSight,
  pageScroller,
  scrollerOf
};
//# sourceMappingURL=scroller.dev.js.map
