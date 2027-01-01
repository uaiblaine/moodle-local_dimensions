var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Gives the map its cards back as something comes to lie over its head: what says that a press links two, or marks (Capsule.tsx).
 *
 * A map by columns that stood over the whole tree is put over it again in the room that is left. Any other has the card with the
 * Tab stop come from under it, unless it is on its way to another place already.
 *
 * It is once for each thing that comes, and that is one for as long as its mode lasts, wherever it stands: in a strip over both
 * panes, over the map alone, at a narrow page's foot. What the person moves after that stays where they put it, however tall the
 * thing grows. Once it stands elsewhere by another view, the current card, or the first ones of the map the first time it comes
 * over that, are brought from under it where it comes to lie on them, and nothing else moves.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
const useUncovered = /* @__PURE__ */ __name((mode, stands, map) => {
  const latest = useRef(map);
  latest.current = map;
  const came = useRef(null);
  const over = useRef(null);
  useEffect(() => {
    const { show, leaves, whole, fit, bring, covers } = latest.current;
    if (mode === null) {
      [came.current, over.current] = [null, null];
    }
    if (mode === null || stands === null) {
      return;
    }
    const first = came.current !== mode;
    came.current = mode;
    if (stands !== "map") {
      return;
    }
    const firstover = over.current !== mode;
    over.current = mode;
    if (first) {
      show();
    }
    if (leaves()) {
      return;
    }
    if (whole()) {
      fit();
    } else if (first || covers(firstover)) {
      bring(firstover);
    }
  }, [mode, stands]);
}, "useUncovered");
export {
  useUncovered
};
//# sourceMappingURL=useuncovered.dev.js.map
