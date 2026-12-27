var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What scrolls in a window that holds a list: the list, and in a window as low as a page at 200 per cent the whole window, whose
 * title, tabs, search and foot would leave the list no line. The stylesheet goes by the same class (visibleheight.ts).
 *
 * @module     local_dimensions/hubv2/listscroll
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { LOW } from "./visibleheight";
const scrollerOf = /* @__PURE__ */ __name((list) => list?.closest(`.${LOW} > [role="dialog"]`) ?? list, "scrollerOf");
export {
  scrollerOf
};
//# sourceMappingURL=listscroll.dev.js.map
