var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the tab is, for the page: a place chosen in the bar as the list's scope, and what the page keeps of where the store has
 * gone to, in the pane, the address and the saved preference (amd/src/central/plans.js keepPlace()).
 *
 * The page is told once the store is there and never before, so that a place that was refused is written nowhere. It is told of a
 * place only when that is another: the context is the other tab's too, and the whole site leaves it as it is.
 *
 * @module     local_dimensions/plans/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { load, notifyError } from "../hubv2/amd";
import { sameScope } from "./store";
const categoryOf = /* @__PURE__ */ __name(({ contextid, context: { id, name, path, hidden } }, known) => known.get(contextid) ?? { id, name: path || name, ownname: name, hidden, frameworkcount: -1, templatecount: -1, contextid }, "categoryOf");
const usePlace = /* @__PURE__ */ __name(({ context, sitecontextid, start }) => {
  const last = useRef(start.asked.scope);
  const known = useRef(/* @__PURE__ */ new Map());
  return useMemo(() => ({
    /**
     * The scope of a choice.
     *
     * @param {object} choice The choice.
     * @returns {object|null} It.
     */
    scopeOf: /* @__PURE__ */ __name((choice) => {
      if (choice.type === "system") {
        return {
          kind: "context",
          contextid: sitecontextid,
          context: { ...context, type: "system", id: 0, name: "", path: "", hidden: false, needscategory: false }
        };
      }
      const { id, ownname, name, hidden, contextid } = choice.category;
      if (contextid === void 0) {
        return null;
      }
      known.current.set(contextid, choice.category);
      return {
        kind: "context",
        contextid,
        context: { ...context, type: "coursecat", id, name: ownname, path: name, hidden, needscategory: false }
      };
    }, "scopeOf"),
    /**
     * Keep where the store is.
     *
     * @param {object} state The store.
     * @returns {void}
     */
    keep: /* @__PURE__ */ __name(({ detail: { id: templateid }, list: { asked: { scope } } }) => {
      const another = !sameScope(scope, last.current);
      last.current = scope;
      const kept = /* @__PURE__ */ __name(() => {
        if (!another || scope.kind === "locked") {
          return { templateid };
        }
        return scope.kind === "whole" ? { templateid, whole: true } : {
          templateid,
          contexttype: scope.context.type,
          category: scope.context.type === "system" ? null : categoryOf(scope, known.current)
        };
      }, "kept");
      const told = kept();
      load("local_dimensions/central/plans").then((page) => page.keepPlace(told)).catch(notifyError);
    }, "keep")
  }), []);
}, "usePlace");
export {
  usePlace
};
//# sourceMappingURL=useplace.dev.js.map
