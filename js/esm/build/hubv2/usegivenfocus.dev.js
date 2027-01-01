var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which card of the map has the focus because a mode gave it as it began, and not because the person went there: why it cannot be
 * pressed is then told of nobody's doing. It is over once the focus is on another card, a press is refused, or the mode ends.
 *
 * @module     local_dimensions/hubv2/usegivenfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useState } from "react";
const useGivenFocus = /* @__PURE__ */ __name((over) => {
  const [given, setGiven] = useState(null);
  useEffect(() => {
    if (over) {
      setGiven(null);
    }
  }, [over]);
  const came = useCallback((key) => setGiven((now) => now === key ? now : null), []);
  return { given: over ? null : given, give: setGiven, came };
}, "useGivenFocus");
export {
  useGivenFocus
};
//# sourceMappingURL=usegivenfocus.dev.js.map
