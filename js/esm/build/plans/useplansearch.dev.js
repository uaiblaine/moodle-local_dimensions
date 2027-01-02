var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The search of the bar: when the service is asked, and what there is of its answer (as hubv2/usesearch.ts).
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text, or of where it is searched, retires the answer that is on its way. Enter pressed before the answer
 * waits for it, and is for that text alone.
 *
 * @module     local_dimensions/plans/useplansearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { isRefusal } from "../hubv2/moves";
import { track } from "../hubv2/pending";
import { searchTemplates } from "./repository";
import { placeOf } from "./store";
const DEBOUNCE_MS = 300;
const QUERY_LEAST = 2;
const IDLE = { status: "idle", found: null };
const hasHits = /* @__PURE__ */ __name((found) => found !== null && found.templates.length + found.competencies.length > 0, "hasHits");
const usePlanSearch = /* @__PURE__ */ __name(({ scope, withhidden }, query) => {
  const [state, setState] = useState(IDLE);
  const [tries, setTries] = useState(0);
  const entered = useRef(null);
  const text = query.trim();
  const contextid = placeOf(scope);
  const children = scope.kind === "locked";
  useEffect(() => {
    entered.current = null;
    if ([...text].length < QUERY_LEAST) {
      setState(IDLE);
      return void 0;
    }
    let retired = false;
    setState(({ found }) => ({ status: "waiting", found: hasHits(found) ? found : null }));
    const timer = window.setTimeout(() => {
      track("plansearch", searchTemplates({ contextid, children, query: text, showhidden: withhidden })).then((answer) => {
        if (!retired) {
          const found = { ...answer, query: text };
          setState({ status: "found", found });
          const run = entered.current;
          entered.current = null;
          run?.(found);
        }
        return null;
      }, (error) => {
        if (!retired) {
          setState({ status: "failed", found: null });
          if (isRefusal(error)) {
            notifyError(error);
          }
        }
        return null;
      }).catch(notifyError);
    }, DEBOUNCE_MS);
    return () => {
      retired = true;
      window.clearTimeout(timer);
    };
  }, [text, contextid, children, withhidden, tries]);
  const again = useCallback(() => setTries((count) => count + 1), []);
  const leave = useCallback(() => {
    entered.current = null;
  }, []);
  const enter = /* @__PURE__ */ __name((run) => {
    if (state.status === "found" && state.found?.query === text) {
      run(state.found);
    } else if (state.status === "waiting") {
      entered.current = run;
    }
  }, "enter");
  return { ...state, again, enter, leave };
}, "usePlanSearch");
export {
  DEBOUNCE_MS,
  QUERY_LEAST,
  usePlanSearch
};
//# sourceMappingURL=useplansearch.dev.js.map
