var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a part of the workspace has to know of the map's view, told again only when that changes: the view itself changes at every
 * frame of a pan, and whoever took it whole would be drawn at each.
 *
 * @module     local_dimensions/hubv2/useviewvalue
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
const useViewValue = /* @__PURE__ */ __name((read, subscribe, of) => {
  const [held, setHeld] = useState(() => ({ of, value: of(read()) }));
  useEffect(() => {
    const take = /* @__PURE__ */ __name((viewport) => {
      const value = of(viewport);
      setHeld((before) => before.of === of && before.value === value ? before : { of, value });
    }, "take");
    take(read());
    return subscribe(take);
  }, [read, subscribe, of]);
  return held.of === of ? held.value : of(read());
}, "useViewValue");
export {
  useViewValue
};
//# sourceMappingURL=useviewvalue.dev.js.map
