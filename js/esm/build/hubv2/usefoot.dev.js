var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The room under the tree's last row for the message about a move, which lies over it.
 *
 * It is given at once and taken back only as far as nobody stands in it: taken from under a list scrolled to its end, the
 * browser would pull the list down, and another row would be under a pointer that never moved.
 *
 * @module     local_dimensions/hubv2/usefoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useState } from "react";
import { scrollerOf } from "./scroller";
const useFoot = /* @__PURE__ */ __name((list, covered) => {
  const [left, setLeft] = useState(covered);
  useLayoutEffect(() => {
    if (left <= covered) {
      setLeft(covered);
      return void 0;
    }
    const takeBack = /* @__PURE__ */ __name(() => {
      if (list.current) {
        const { scrollHeight, clientHeight, scrollTop } = scrollerOf(list.current);
        const below = Math.max(0, Math.floor(scrollHeight - clientHeight - scrollTop));
        setLeft((room) => Math.max(covered, room - below));
      }
    }, "takeBack");
    takeBack();
    document.addEventListener("scroll", takeBack, true);
    return () => document.removeEventListener("scroll", takeBack, true);
  }, [list, covered, left]);
  return left;
}, "useFoot");
export {
  useFoot
};
//# sourceMappingURL=usefoot.dev.js.map
