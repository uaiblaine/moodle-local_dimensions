var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The search for competencies by a text, for the search of the bar and for the commands' list: when the service is asked, and what
 * there is of its answer.
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text retires the answer that is on its way. What was found before stays until the next answer, so that a
 * list does not go and come at each letter; a search that found nothing, or that failed, says nothing of the next text.
 *
 * @module     local_dimensions/hubv2/usesearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { notifyError } from "./amd";
import { isRefusal } from "./moves";
import { searchable } from "./paletteitems";
import { track } from "./pending";
import { search } from "./repository";
const DEBOUNCE_MS = 300;
const IDLE = { status: "idle", found: null };
const useSearch = /* @__PURE__ */ __name((frameworkid, query, onAnswer) => {
  const [state, setState] = useState(IDLE);
  const [tries, setTries] = useState(0);
  const text = query.trim();
  const answered = useRef(onAnswer);
  answered.current = onAnswer;
  useEffect(() => {
    if (!searchable(text)) {
      setState(IDLE);
      return void 0;
    }
    let retired = false;
    setState(({ found }) => ({ status: "waiting", found: found && found.items.length > 0 ? found : null }));
    const timer = window.setTimeout(() => {
      track("search", search(frameworkid, text)).then((answer) => ({ status: "found", found: { query: text, ...answer } }), (error) => {
        if (!retired && isRefusal(error)) {
          notifyError(error);
        }
        return { status: "failed", found: null };
      }).then((next) => {
        if (!retired) {
          setState(next);
          answered.current?.();
        }
        return null;
      }).catch(notifyError);
    }, DEBOUNCE_MS);
    return () => {
      retired = true;
      window.clearTimeout(timer);
    };
  }, [text, frameworkid, tries]);
  const again = useCallback(() => setTries((count) => count + 1), []);
  return { ...state, again };
}, "useSearch");
export {
  useSearch
};
//# sourceMappingURL=usesearch.dev.js.map
