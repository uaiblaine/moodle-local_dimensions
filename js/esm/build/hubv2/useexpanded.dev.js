var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace over the whole page: what is under it out of reach (coverpage.ts), and the Escape that gives the page back.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, and the page comes back only if the key was
 * nobody else's and nobody took it. A key held down goes on being pressed after what it closed: it does not count.
 *
 * Only a workspace on the screen covers anything. The tab may be drawn after the person has gone to another one, and what it
 * would put out of reach is then what they are looking at.
 *
 * @module     local_dimensions/hubv2/useexpanded
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { coverPage } from "./coverpage";
import { escapeUse } from "./escape";
import { keepView, keptView } from "./panelstate";
const HIDDEN_PANE = ".tab-pane:not(.active)";
const WORKSPACE_REGION = '[data-region="structure"]:not([data-view="list"])';
const useExpanded = /* @__PURE__ */ __name((root, expanded, host) => {
  const latest = useRef(host);
  latest.current = host;
  useLayoutEffect(() => {
    if (!expanded || !root.current) {
      return void 0;
    }
    if (root.current.closest(HIDDEN_PANE)) {
      latest.current.leave();
      return void 0;
    }
    return coverPage(root.current);
  }, [root, expanded]);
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
const useExpandedVisit = /* @__PURE__ */ __name((root) => {
  useEffect(() => {
    const tab = root.current?.closest("[data-tab-content]") ?? null;
    return () => {
      if (tab && !tab.querySelector(WORKSPACE_REGION)) {
        keepView({ ...keptView(), expanded: false });
      }
    };
  }, [root]);
}, "useExpandedVisit");
export {
  useExpanded,
  useExpandedVisit
};
//# sourceMappingURL=useexpanded.dev.js.map
