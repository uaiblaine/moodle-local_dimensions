var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The keys that are the whole tab's: the one that undoes the last thing done, and "?" for the list of the keys.
 *
 * The first is heard on the document, since the focus may be on nothing after a press; it is the tab's while the focus is in the
 * workspace or on nothing, in no text field and with nothing over the page. A list whose row took the key did its work already. "?"
 * is heard on a row and on the buttons of the bar alone (hubv2/shortcuts.ts asksForKeys()).
 *
 * @module     local_dimensions/plans/usetabkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { asksForKeys } from "../hubv2/shortcuts";
import { keyCommand, takesUndo } from "./commands";
const useTabKeys = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  useEffect(() => {
    const hear = /* @__PURE__ */ __name((event) => {
      const { root, covered, undo } = latest.current;
      const target = event.target;
      const ours = target === document.body || root.current?.contains(target);
      if (!event.defaultPrevented && ours && keyCommand(event, "list", false) === "undo" && takesUndo(target, covered()) && undo()) {
        event.preventDefault();
      }
    }, "hear");
    document.addEventListener("keydown", hear);
    return () => document.removeEventListener("keydown", hear);
  }, []);
  return (event) => {
    const { covered, keys } = latest.current;
    if (!event.defaultPrevented && !covered() && asksForKeys(event, event.target)) {
      event.preventDefault();
      keys();
    }
  };
}, "useTabKeys");
export {
  useTabKeys
};
//# sourceMappingURL=usetabkeys.dev.js.map
