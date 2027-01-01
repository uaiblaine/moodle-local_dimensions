var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Gives the map its cards back as something comes to lie over its head: what says that a press links two, or marks (Capsule.tsx).
 *
 * A map by columns that stood over the whole tree is put over it again in the room that is left. Any other has the card with the
 * Tab stop come from under it, unless it is on its way to another place already.
 *
 * It is once for each thing that comes: what the person moves after that stays where they put it, however tall the thing grows.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
const useUncovered = /* @__PURE__ */ __name((over, map) => {
  const latest = useRef(map);
  latest.current = map;
  useEffect(() => {
    const { show, leaves, whole, fit, bring } = latest.current;
    if (over === null) {
      return;
    }
    show();
    if (leaves()) {
      return;
    }
    if (whole()) {
      fit();
    } else {
      bring();
    }
  }, [over]);
}, "useUncovered");
export {
  useUncovered
};
//# sourceMappingURL=useuncovered.dev.js.map
