var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Hears what the windows of the page's script changed, and reads it again.
 *
 * A window outlives the workspace that opened it, so none is given anything of this one: each ends by an event of the document,
 * which whatever workspace is there by then hears. Reading again draws no pane, so an open form, menu or question is safe, and
 * nothing waits for it to close.
 *
 * @module     local_dimensions/plans/usechanges
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { fill } from "../hubv2/strings";
import { takeMade } from "./arrival";
const PLANS_CHANGED = "local_dimensions:plans-changed";
const take = /* @__PURE__ */ __name((host, { what, templateid, created, token }) => {
  const { labels, plans, notice, list, competencies } = host;
  const open = plans.now().detail.id;
  notice.end();
  switch (what) {
    case "saved":
      if (created) {
        takeMade(host, {
          id: templateid,
          token: token ?? -1,
          filtered: false,
          /**
           * What is said of it.
           *
           * @param {string} name What it is called.
           * @returns {string} The words.
           */
          words: /* @__PURE__ */ __name((name) => fill(labels.hubplans_created, name), "words")
        }).catch(notifyError);
        return;
      }
      plans.readList();
      if (templateid === open) {
        plans.readTemplate(open).catch(notifyError);
      }
      return;
    case "deleted":
      list.rescue();
      plans.remove(templateid);
      return;
    case "imported":
      plans.refresh();
      return;
    case "competencies":
    case "competency":
      competencies.rescue();
      plans.readTemplate(templateid).catch(notifyError);
      return;
    case "people":
      plans.readTemplate(templateid).catch(notifyError);
  }
}, "take");
const useChanges = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  useEffect(() => {
    const hear = /* @__PURE__ */ __name((event) => take(latest.current, event.detail), "hear");
    document.addEventListener(PLANS_CHANGED, hear);
    return () => document.removeEventListener(PLANS_CHANGED, hear);
  }, []);
}, "useChanges");
export {
  PLANS_CHANGED,
  useChanges
};
//# sourceMappingURL=usechanges.dev.js.map
