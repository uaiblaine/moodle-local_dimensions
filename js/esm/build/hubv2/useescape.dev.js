var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The Escape that ends the area tool or the picks, wherever the focus is in the workspace, and on nothing at all: the tool's button
 * is pressed with a mouse, to which WebKit gives no focus.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, as the workspace over the whole page does
 * (useexpanded.ts): one Escape ends one thing. A key held down goes on being pressed after what it ended: it does not count.
 *
 * @module     local_dimensions/hubv2/useescape
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { escapeUse } from "./escape";
const useEscape = /* @__PURE__ */ __name((on, host) => {
  const latest = useRef(host);
  latest.current = host;
  useEffect(() => {
    if (!on) {
      return void 0;
    }
    let noted = null;
    const note = /* @__PURE__ */ __name((event) => {
      noted = event.key === "Escape" && !event.repeat ? escapeUse({ ...latest.current.uses(), expanded: false }) : null;
    }, "note");
    const take = /* @__PURE__ */ __name((event) => {
      const end = noted === null ? void 0 : latest.current.ends[noted];
      if (end && !event.defaultPrevented) {
        event.preventDefault();
        end();
      }
    }, "take");
    document.addEventListener("keydown", note, true);
    document.addEventListener("keydown", take);
    return () => {
      document.removeEventListener("keydown", note, true);
      document.removeEventListener("keydown", take);
    };
  }, [on]);
}, "useEscape");
export {
  useEscape
};
//# sourceMappingURL=useescape.dev.js.map
