var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How the competencies of a template are drawn: in the plan's order, or under their structures. It is kept for the visit and
 * written in no preference: somebody who finds the drag gone the next day would not know why.
 *
 * @module     local_dimensions/plans/userowsby
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useState } from "react";
let kept = "plan";
const keepRowsBy = /* @__PURE__ */ __name((by) => {
  kept = by;
}, "keepRowsBy");
const useRowsBy = /* @__PURE__ */ __name(() => {
  const [by, setBy] = useState(() => kept);
  const change = useCallback((next) => {
    keepRowsBy(next);
    setBy(next);
  }, []);
  return [by, change];
}, "useRowsBy");
export {
  keepRowsBy,
  useRowsBy
};
//# sourceMappingURL=userowsby.dev.js.map
