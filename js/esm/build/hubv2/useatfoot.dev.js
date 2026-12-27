var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the toolbar of a relation's line stands at the map's foot (lineform.atFoot()), told only as that changes: the map's zoom
 * is told at every step of the wheel.
 *
 * @module     local_dimensions/hubv2/useatfoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { atFoot } from "./lineform";
const useAtFoot = /* @__PURE__ */ __name((narrow, read, subscribe) => {
  const [foot, setFoot] = useState(false);
  useEffect(() => {
    const take = /* @__PURE__ */ __name((view) => setFoot(atFoot(view.zoom, narrow)), "take");
    take(read());
    return subscribe(take);
  }, [narrow, read, subscribe]);
  return foot;
}, "useAtFoot");
export {
  useAtFoot
};
//# sourceMappingURL=useatfoot.dev.js.map
