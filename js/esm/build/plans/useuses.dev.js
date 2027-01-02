var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the chosen competency is used, read for the panel: as one is chosen, and again once the template was read again, since what
 * was written may have changed that. A panel that is not drawn asks for nothing (hubv2/useusage.ts).
 *
 * @module     local_dimensions/plans/useuses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef } from "react";
import { useUsage } from "../hubv2/useusage";
const useUses = /* @__PURE__ */ __name((access, { competency, detail: { serial, status } }, shown) => {
  const usage = useUsage(access, shown);
  const { read, clear } = usage;
  const last = useRef({ competency: null, serial });
  useEffect(() => {
    const before = last.current;
    if (competency === null) {
      last.current = { competency, serial };
      if (before.competency !== null) {
        clear();
      }
    } else if (competency !== before.competency || status === "ready" && serial !== before.serial) {
      last.current = { competency, serial: status === "ready" ? serial : before.serial };
      read(competency);
    }
  }, [competency, serial, status, read, clear]);
  const now = useRef(usage.state);
  now.current = usage.state;
  const confirm = useCallback((kind, { total, partial }) => {
    const { competencyid, cells } = now.current;
    const cell = cells[kind];
    if (competencyid !== null && cell?.status === "ready" && cell.list && (cell.list.total !== total || cell.list.partial !== partial)) {
      read(competencyid);
    }
  }, [read]);
  return { ...usage, confirm };
}, "useUses");
export {
  useUses
};
//# sourceMappingURL=useuses.dev.js.map
