var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What scrolls in a window that holds a list: the list, and in a window as low as a page at 200 per cent the whole window, whose
 * title, tabs, search and foot would leave the list no line. The stylesheet has the same rule, at the same height.
 *
 * @module     local_dimensions/hubv2/listscroll
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const LOW_WINDOW = "(max-height: 30rem)";
const scrollerOf = /* @__PURE__ */ __name((list) => (typeof window.matchMedia === "function" && window.matchMedia(LOW_WINDOW).matches ? list?.closest('[role="dialog"]') : null) ?? list, "scrollerOf");
export {
  LOW_WINDOW,
  scrollerOf
};
//# sourceMappingURL=listscroll.dev.js.map
