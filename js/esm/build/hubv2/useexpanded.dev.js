var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace over the whole page: what is under it out of reach (coverpage.ts), and the Escape that gives the page back.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, and the page comes back only if the key was
 * nobody else's and nobody took it. A key held down goes on being pressed after what it closed: it does not count.
 *
 * @module     local_dimensions/hubv2/useexpanded
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { coverPage } from "./coverpage";
import { escapeUse } from "./escape";
const useExpanded = /* @__PURE__ */ __name((root, expanded, host) => {
  const latest = useRef(host);
  latest.current = host;
  useLayoutEffect(() => expanded && root.current ? coverPage(root.current) : void 0, [root, expanded]);
  useEffect(() => {
    if (!expanded) {
      return void 0;
    }
    let noted = null;
    const note = /* @__PURE__ */ __name((event) => {
      noted = event.key === "Escape" && !event.repeat ? escapeUse({ ...latest.current.uses(), expanded: true }) : null;
    }, "note");
    const take = /* @__PURE__ */ __name((event) => {
      if (noted === "expanded" && !event.defaultPrevented) {
        event.preventDefault();
        latest.current.leave();
      }
    }, "take");
    document.addEventListener("keydown", note, true);
    document.addEventListener("keydown", take);
    return () => {
      document.removeEventListener("keydown", note, true);
      document.removeEventListener("keydown", take);
    };
  }, [expanded]);
}, "useExpanded");
export {
  useExpanded
};
//# sourceMappingURL=useexpanded.dev.js.map
